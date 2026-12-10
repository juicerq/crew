# Desktop app

`templates/desktop` is the starting point: Electron, one Effect program in the main process, effect/ui in the renderer, and `effect/rpc` between them. It was verified from a fresh copy with `bun run check`, `bun run build`, `bun run dist:linux`, and a headless run of both the project directory and the packaged binary that read the window's text. Speed targets and measurements are in [performance.md](performance.md).

## Shape

| Piece | Path | Role |
| --- | --- | --- |
| Boot | `src/main/index.ts` | Registers the `app` scheme, turns on the compile cache, then loads `app.ts`. Keep it tiny |
| Program | `src/main/app.ts` | One Effect program: wait for ready, serve the renderer, open the window, check for updates. Closes with the app |
| RPC | `src/main/rpc` | `server.ts` assembles the server, `handlers.ts` implements a group, `electron-runner.ts` accepts the renderer's ports |
| Preload | `src/preload` | Forwards one `MessagePort` from the renderer to main and does nothing else |
| Renderer | `src/renderer/src` | effect/ui in Chromium, with `sandbox` and `contextIsolation` on and no Node access |
| Shared | `src/shared` | `Schema.Struct` data and `RpcGroup`s that both sides import; no logic |

The renderer reaches main through `effect/rpc` over a `MessagePort`. Each main service that the renderer uses has one `RpcGroup` in `src/shared`, named after it (`AppDetails` and `AppDetailsRpcs`), and one slice in the renderer with the same name. The slice's `services/<name>-client.ts` builds the typed client, and its Queries and Commands come from `UiRpc.QueryService` and `UiRpc.CommandService`, which take the group, the client, and the RPC's tag and derive arguments, results, and errors from the group. A component never touches the client.

`electron-runner.ts` is ours, about a hundred lines: Effect ships a worker runner for browsers and for Node's `worker_threads`, and none for Electron's `MessagePortMain`. The renderer half is `BrowserWorker` from `@effect/platform-browser`. Both depend on unstable APIs ([effect.md](effect.md)), and these files are the only ones that do, so an Effect bump touches them alone.

## Facts that cost an hour each

- Electron 45 hangs when the main module runs `await app.whenReady()` at the top level. `app.ts` waits for ready inside the program (`Effect.promise(() => app.whenReady())`), which works.
- `registerSchemesAsPrivileged` throws once the app is ready, and the boot module loads `app.ts` asynchronously, so the registration belongs in the boot module.
- `RpcClient.layerProtocolWorker` allows one call in flight per worker unless `concurrency` is set: 20 calls of 200 ms took 4,022 ms, and 205 ms with `concurrency` raised. Each open stream holds one slot, so the template sets 1024.
- The client layer fails with `WorkerError`, which `Component.provide` rejects. `Layer.orDie` turns it into a defect, since a `MessagePort` cannot fail to spawn.
- electron-vite 6 on Vite 8 leaves the renderer unminified unless the `renderer` block sets `build: { minify: true }`: 1,073 kB against 306 kB for the same screen.
- electron-vite externalizes `dependencies` and bundles `devDependencies`. Keep `effect` and everything else only needed at build time in `devDependencies`, and list in `dependencies` only what main loads at runtime (`electron-updater`). The packaged `app.asar` was 3.0 MB with none of the 88 MB `effect` package inside. A package with a native binding cannot be bundled, so it goes in `dependencies`.
- The preload builds as CommonJS (`.cjs`), because a sandboxed preload cannot load ES modules.
- `desktopName` in `package.json` plus `syncDesktopName: true` lets the desktop environment tie the running window to its launcher entry.
- The renderer loads from `app://local/index.html`, a standard scheme that `scheme.ts` serves with a Content-Security-Policy header and a check that no path leaves the `renderer` directory. Dev mode still uses the Vite URL.
- A renderer reload does not restart main: the page connects again with a new port, and calls work as before.

## The renderer

effect/ui is experimental: breaking changes can land in a patch release ([effect.md](effect.md)). Pin it exactly, read the changelog before a bump, and read `node_modules/effect/ai-docs/src/90_ui/` (start at `index.md`, then the guide for the task) before writing a component. It requires `strict` and `exactOptionalPropertyTypes`, and `tsconfig.base.json` sets both.

Lay the code out as `02_composition/70_project-structure.ts` in that guide does, with this project's aliases: one slice per service (`@renderer/app-details/services`, `.../queries`, `.../components`), plus top-level `components/`, `pages/`, `domain/`, and `kit/`. A slice never imports another slice. A row of a list is a view function called through `h.lazy`, not a component ([performance.md](performance.md)).

Style with Tailwind v4 classes through `h.<element>.class(...)`. The kit components in `effect/ui/kit` are unstyled and accessible, so style them once in app view functions.

## Adding a feature

Work in this order and run `bun run check` after each step:

1. The schemas in `src/shared`, and the `RpcGroup` that carries them.
2. The main service with its layer, and the group's handlers in `src/main/rpc/handlers.ts`, captured once with `Group.toLayer(Effect.gen(...))`. Add the group to `server.ts`.
3. The renderer slice's client service, with the group's layer provided to it.
4. A `UiRpc.QueryService` for a read or a `UiRpc.CommandService` for a write. A Command declares what it makes stale, and the Queries it names refetch:

```ts
class RenameNote extends UiRpc.CommandService<RenameNote>()("notes/RenameNote", {
	group: NotesRpcs,
	client: NotesClient,
	tag: "RenameNote",
	invalidates: ({ id }) => [GetNote.entry({ id })],
}) {}
```

5. The component reads the Query through `h.queries` and issues the Command from `update`.

## Streaming to the renderer

`UiRpc.CommandService` accepts only RPCs without `stream: true`, and `UiRpc.StreamService` replaces its entry with each element, so neither folds a stream of deltas. The pattern that worked for a chat with token streaming (the Grok Bot test of this template):

- A write is a plain RPC that returns at once (`SendMessage`, `Stop`). The work runs as a fiber in the main process and publishes events to a `PubSub`.
- One stream RPC per watched thing (`WatchConversation`). In main it subscribes to the `PubSub` first, then emits a `Snapshot` and the subscription: `Stream.concat(Stream.make(snapshot), Stream.fromSubscription(subscription))`. Subscribing before reading the snapshot leaves no gap.
- The renderer reads it with a `Query.StreamService` whose `toLayer` folds events into one state with `Stream.mapAccum`. The fold returns the same object for every message an event did not touch, so `h.lazy` rows skip them ([performance.md](performance.md)). On a transport failure the query marks itself reconnecting and subscribes again, and the new `Snapshot` rebuilds the state:

```ts
export class WatchConversation extends Query.StreamService<WatchConversation>()("chat/WatchConversation", {
	args: { id: Schema.String },
	success: ChatState,
	error: ConversationMissing,
}) {
	static readonly layer = this.toLayer(
		Effect.gen(function* () {
			const client = yield* ChatClient;

			const watching = (id: string): Stream.Stream<ConversationEvent, ConversationMissing, Query.Cache> =>
				client.WatchConversation({ id }).pipe(
					UiRpc.wrapStream,
					Stream.catchTag("UiRpcError", () =>
						Stream.unwrap(
							Query.reconnecting.pipe(Effect.andThen(Effect.sleep("1 second")), Effect.as(watching(id))),
						),
					),
				);

			return ({ id }) =>
				watching(id).pipe(
					Stream.mapAccum(
						(): ChatState | null => null,
						(state, event: ConversationEvent) => {
							const next = applyChatEvent(state, event);

							return [next, next === null ? [] : [next]] as const;
						},
					),
				);
		}),
	);
}
```

`RpcClientError.reason` is a union of objects, not a string, so a function that renders a failure takes `{ readonly _tag: string }` and narrows `reason` with a type guard.

## Running it

`bun run dev` opens a window, so verify with `bun ~/.agents/skills/new-project/scripts/electron-smoke.ts <app-dir | packaged executable> "<text the window must show>"`. It starts Electron with `--ozone-platform=headless --disable-gpu`, reads the page text over the debug protocol, kills the process, prints how long the text took, and exits non-zero when the text is missing. It needs `bun run build` first. With `--runs <n>` it launches `n` times and prints the median, which is how startup is measured.

When starting Electron by hand, pass each flag as its own argument. zsh does not split an unquoted variable, and Electron aborts on `--ozone-platform=headless --disable-gpu` received as one word.

## Development data

A development run uses its own data directory, never the installed app's. When the project gets persistence, let `DATA_DIR` override the location and set it in the dev script.

## Release

`npm version patch` (or `minor`, `major`), then `git push --follow-tags`. The `v*` tag runs `.github/workflows/release.yml`, which builds the AppImage and the NSIS installer and publishes them to GitHub Releases, and installed copies update through `electron-updater`. There is no macOS target and no code signing, so Windows shows SmartScreen on the first install. Replace `build/icon.png`, a 1024×1024 placeholder, before the first release.

## Not in the skeleton

Persistence, a log sink, and tests. `~/projects/app-template/src/main/store` holds the versioned JSON store the other apps use; port it to an Effect service when a project needs it.
