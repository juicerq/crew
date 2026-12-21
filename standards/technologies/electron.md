# Electron desktop app

The [desktop template](../templates/desktop) uses Electron, one Effect program in the main process, effect/ui in the renderer, and `effect/rpc` between them. When changing packaging, also run `bun run dist:linux` and verify the packaged binary headlessly. See [Electron measurements](electron-performance.md) for startup and renderer performance.

## Shape

| Piece | Path | Role |
| --- | --- | --- |
| Boot | `src/main/index.ts` | Registers the `app` scheme, turns on the compile cache, then loads `app.ts`. Keep it tiny |
| Program | `src/main/app.ts` | The program waits for ready, serves the renderer, opens the window, checks for updates and closes with the app |
| RPC | `src/main/rpc` | `server.ts` assembles the server, `handlers.ts` implements a group, `electron-runner.ts` accepts the renderer's ports |
| Preload | `src/preload` | Forwards one `MessagePort` from the renderer to main and does nothing else |
| Renderer | `src/renderer/src` | effect/ui in Chromium, with `sandbox` and `contextIsolation` on and no Node access |
| Shared | `src/shared` | Data schemas and RPC groups imported by both sides. Keep logic in the owning process |

The renderer reaches main through `effect/rpc` over a `MessagePort`. Each main service that the renderer uses has one `RpcGroup` in `src/shared`, named after it (`AppDetails` and `AppDetailsRpcs`), and one slice in the renderer with the same name. The slice's `services/<name>-client.ts` builds the typed client, and its Queries and Commands come from `UiRpc.QueryService` and `UiRpc.CommandService`, which take the group, the client, and the RPC's tag and derive arguments, results, and errors from the group. A component never touches the client.

The template's `electron-runner.ts` adapts Electron's `MessagePortMain` to the worker protocol. The renderer uses `BrowserWorker` from `@effect/platform-browser`. These two files isolate the unstable worker APIs. Check both on an [Effect upgrade](effect.md).

## Failure modes seen in the template

- Electron 45 hangs when the main module runs `await app.whenReady()` at the top level. `app.ts` waits for ready inside the program (`Effect.promise(() => app.whenReady())`), which works.
- `registerSchemesAsPrivileged` throws once the app is ready, and the boot module loads `app.ts` asynchronously, so the registration belongs in the boot module.
- Set `concurrency` on `RpcClient.layerProtocolWorker` to avoid [serializing independent calls](electron-performance.md#process-calls). Each open stream holds one slot. The template sets 1024.
- The client layer can fail with `WorkerError`, which `Component.provide` rejects. The template uses `Layer.orDie` for failures creating the port. Recoverable RPC errors still belong in the contract.
- electron-vite 6 on Vite 8 leaves the renderer unminified unless the `renderer` block sets `build: { minify: true }`. The same screen shrank from 1,073 kB to 306 kB.
- electron-vite externalizes `dependencies` and bundles `devDependencies`. Keep `effect` and everything else only needed at build time in `devDependencies`, and list in `dependencies` only what main loads at runtime (`electron-updater`). The packaged `app.asar` was 3.0 MB with none of the 88 MB `effect` package inside. A package with a native binding cannot be bundled, so it goes in `dependencies`.
- The preload builds as CommonJS (`.cjs`), because a sandboxed preload cannot load ES modules.
- `desktopName` in `package.json` plus `syncDesktopName: true` lets the desktop environment tie the running window to its launcher entry.
- The renderer loads from `app://local/index.html`, a standard scheme that `scheme.ts` serves with a Content-Security-Policy header and a check that no path leaves the `renderer` directory. Dev mode still uses the Vite URL.
- A renderer reload leaves main running. The page reconnects with a new port.

## The renderer

Follow the [version policy for experimental APIs](effect.md#versions-and-what-can-break) when using `effect/ui`. Before writing a component, start with `node_modules/effect/ai-docs/src/90_ui/index.md` and read the example for the task. Keep `strict` and `exactOptionalPropertyTypes` enabled in `tsconfig.base.json`.

Follow `02_composition/70_project-structure.ts` with the project's aliases. Group each service’s client, queries and components in a slice such as `@renderer/app-details`. Add top-level `components/`, `pages/`, `domain/` and `kit/` only as needed. A slice never imports another slice. Use [keyed lazy views](electron-performance.md#renderer) for stateless rows.

Style with Tailwind v4 classes through `h.<element>.class(...)`. The kit components in `effect/ui/kit` are unstyled and accessible, so style them once in app view functions.

## Adding a feature

For a new operation that needs main, follow the existing service through these layers. Keep renderer-only interactions in the renderer. Run focused checks as the pieces connect, then `bun run check` and [verify the behavior](../verification.md).

1. The schemas in `src/shared`, and the `RpcGroup` that carries them.
2. The main service with its layer, and the group's handlers in `src/main/rpc/handlers.ts`, captured once with `Group.toLayer(Effect.gen(...))`. Add the group to `server.ts`.
3. The renderer slice's client service, with the group's layer provided to it.
4. A `UiRpc.QueryService` for a read or a `UiRpc.CommandService` for a write. A Command declares which Queries to refresh after the write.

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

`UiRpc.CommandService` accepts only RPCs without `stream: true`, and `UiRpc.StreamService` replaces its entry with each element, so neither folds a stream of deltas. For a chat with token streaming, use the pattern verified with this template.

- A write is a plain RPC that returns at once (`SendMessage`, `Stop`). The work runs as a fiber in the main process and publishes events to a `PubSub`.
- Use one stream RPC per watched entity (`WatchConversation`). In main, subscribe to `PubSub` before reading the snapshot so no update is lost between the two. Emit `Stream.concat(Stream.make(snapshot), Stream.fromSubscription(subscription))`. An event may already be in the snapshot. Use a revision or idempotent update to avoid applying it twice.
- The renderer reads it with a `Query.StreamService` whose `toLayer` folds events into one state with `Stream.mapAccum`. Keep unchanged messages stable so `h.lazy` can skip their rows. On a transport failure the query marks itself reconnecting and subscribes again. The next `Snapshot` rebuilds state.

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

When handling `RpcClientError` directly, narrow its `reason` before rendering the failure.

## Running it

`bun run dev` opens a window, so verify with `bun ~/.agents/skills/standards/scripts/electron-smoke.ts <app-dir | packaged executable> "<text the window must show>"`. It starts Electron with `--ozone-platform=headless --disable-gpu`, reads the page text over the debug protocol, kills the process, prints how long the text took, and exits non-zero when the text is missing. It needs `bun run build` first. With `--runs <n>` it launches `n` times and prints the median, which is how startup is measured.

When starting Electron by hand, pass each flag as its own argument. zsh does not split an unquoted variable, and Electron aborts on `--ozone-platform=headless --disable-gpu` received as one word.

## Development data

A development run uses its own data directory, never the installed app's. When the project gets persistence, let `DATA_DIR` override the location and set it in the dev script.

## Release

For an authorized release, follow the [project release instructions](../templates/desktop/README.md#release). The `v*` tag runs [the release workflow](../templates/desktop/.github/workflows/release.yml), which builds the AppImage and the NSIS installer and publishes them to GitHub Releases, and installed copies update through `electron-updater`. There is no macOS target and no code signing, so Windows shows SmartScreen on the first install. Replace `build/icon.png`, a 1024×1024 placeholder, before the first release.

## Not in the skeleton

The starter leaves out persistence, a log sink and tests. For a versioned JSON store, the older `~/projects/app-template/src/main/store` is a reference for the store alone. Use the current template for process startup and dependencies.
