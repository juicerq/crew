# First tests in the Effect desktop template

Choose the regression using [verification](../verification.md). Existing projects keep their configured runner. The template gets a test project with its first test file because an empty `include` fails the build.

## Start with Bun

Use `bun:test` for a rule or service that can run outside Electron. Install `@types/bun` matching the selected release, for example `bun add -d --exact @types/bun@1.5.0`.

1. Create `tsconfig.test.json` from `tsconfig.web.json`. Keep the base config, libraries and aliases. Add `"@main/*": ["./src/main/*"]` to `compilerOptions.paths`, set `types` to `["bun", "vite/client"]` and `include` to `["tests/**/*"]`. Reference it from the root `tsconfig.json`.
2. Add `"test": "bun test --tsconfig-override tsconfig.test.json --isolate ./tests"`. The override resolves the aliases at runtime. Isolation keeps a file's mocks out of its neighbors.
3. Supply dependencies with layers and run the scoped program at the test boundary. For a typed error use `Effect.flip` and compare the tag and relevant fields. Await asynchronous assertions.

When testing the template's real `AppDetails` layer, replace Electron before loading the service. This checks the service's reply. Run the [headless smoke](electron.md) to check the built app with Electron.

```ts
import { expect, mock, test } from "bun:test";
import { Effect } from "effect";

await mock.module("electron", () => ({ app: { getName: () => "Crew Bench", getVersion: () => "0.0.1" } }));
const { AppDetails } = await import("@main/services/app-details");

test("delivers the running app name and version", async () => {
	const value = await Effect.runPromise(
		AppDetails.use((service) => service.get).pipe(Effect.provide(AppDetails.layer), Effect.scoped),
	);
	expect(value).toEqual({ name: "Crew Bench", version: "0.0.1" });
});
```

## When the test needs Vitest

Keep Vitest when the suite already uses it or the test relies on `@effect/vitest` fixtures. Match `@effect/vitest` to Effect and check its Vitest peer dependency. `bun add -d --exact vitest @effect/vitest` worked with Effect 4.2.1 and Vitest 5.1.2.

- Use the same test project with `types` set to `["node", "vite/client"]`. Set `"test": "vitest run"`. Match the aliases in `vitest.config.ts` to `tsconfig.test.json`. Running the file directly with Bun can bypass Vite's aliases.
- For an Electron stub, add `electron: resolve(import.meta.dirname, "./tests/support/electron.ts")` to `resolve.alias` using `resolve` from `node:path`. Export only the calls the test needs. Add the stub to `entry` in `knip.json` if Knip misses it.
- For a service use `it.effect` with `Effect.gen` and `Effect.provide(Service.layer)`. For a component use a `Story` from `effect/ui/testing`. Supply each declared query with `s.loaded("<query>", value)`. Export the component's `...NoDeps` variant, its message enum and Commands only when a test needs them.

## Verify the first test

Check that a wrong result fails `bun run test` and a type error under `tests/` fails `bun run typecheck`. Restore the correct case and run `bun run check` and `bun run test`. Add `bun run test` to the generated project's [PR workflow](../templates/desktop/.github/workflows/pr.yml) alongside the static check.
