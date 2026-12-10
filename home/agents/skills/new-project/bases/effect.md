# Effect

Every project is built on Effect 4. This file records which parts to trust, how the user's rules meet Effect's idioms, and what was verified. For API usage, read the guide that ships with the installed package, not memory.

## Read the installed guide first

`node_modules/effect/AGENTS.md` and `node_modules/effect/ai-docs/src/` are written for the installed version, with one runnable example per topic. Read the example for the topic before writing code.

Names changed from Effect 3, and an old habit fails at the typecheck: `Effect.catchAll` is now `Effect.catch`, `Effect.fork` is `Effect.forkChild`, and `Effect.Service`, `Context.Tag`, and `Context.GenericTag` no longer exist; a service extends `Context.Service`. `Effect.makeSemaphore` is `Semaphore.make` from the `Semaphore` module, `Exit.hasInterrupt` is `Exit.hasInterrupts`, and `Stream.retry` takes a schedule and has no `while` option: to retry only some errors, handle the others first with `Stream.catchTag`.

One wrong name makes TypeScript widen every call that depends on it to `unknown`, so a single mistake in a file prints ten errors in cascade (`unknown` is not assignable, a parameter implicitly has type `any`, a `Scope` is not assignable to `never`). Fix the first error in the file, run `tsc --build` again, and only then read the rest.

## Versions and what can break

Effect 4 ships as the single `effect` package. `effect/http`, `rpc`, `sql`, `cli`, `ai`, `cluster`, `schema`, and the rest are import paths inside it. The packages `@effect/platform`, `@effect/rpc`, `@effect/sql`, `@effect/cluster`, and `@effect/cli` still exist on npm, and their `latest` is the old 0.x line, so do not install them. The packages that stay separate (`@effect/platform-browser`, `@effect/platform-node`, `@effect/platform-bun`, `@effect/sql-sqlite-node`, `@effect/sql-sqlite-bun`, `@effect/vitest`, `@effect/opentelemetry`) take the same version as `effect`.

Install every Effect package with `--exact`. A module's stability decides how it may change:

| Stability | Modules | May change |
| --- | --- | --- |
| stable | `Effect`, `Layer`, `Context`, `Schema`, `Stream`, `ManagedRuntime`, `Config`, `Logger`, `Schedule`, `DateTime`, `Scope`, `Fiber`, `Queue`, `Ref`, `Option`, `Cause`, `Exit`, `Match`, `Predicate` | strict semver |
| unstable | `effect/http`, `http-api`, `rpc`, `sql`, `cli`, `observability`, `workers`, `cluster`, `FileSystem`, `Path`, `schema/Model`, and every package outside `effect` | breaking changes in minor releases |
| experimental | `effect/ui` | breaking changes in patch releases |

Put unstable and experimental modules behind a local module, a service or a slice, so a bump touches one place. Before changing an Effect version, read `https://github.com/Effect-TS/effect/blob/main/packages/effect/CHANGELOG.md` from the current version up.

## Decisions

- One service per owner: a `Context.Service` class with a static `layer`, identified as `"<project>/<process>/<Name>"`. Methods are `Effect.fn("Name.method")(function* () {...})` and inline code is `Effect.gen`. Do not write a function that only wraps `Effect.gen`.
- Data that crosses a process boundary is a `Schema.Struct`, never a `Schema.Class`. JSON and structured clone deliver plain objects, and a class type would claim an instance that does not exist. Classes are for errors (`Schema.TaggedError`) and for definitions the library builds as classes, such as `RpcGroup`.
- An expected failure is a `Schema.TaggedError` in the error channel, handled with `Effect.catchTag`. An unexpected one is a defect (`Effect.orDie`, `Effect.die`). Neither is swallowed ([code.md](code.md)).
- A process is one Effect program: `Effect.runFork(program)` once at its entry, with every service supplied by `Effect.provide(layer)`. An RPC handler, a window, and an updater run inside it and use services directly, and the program's scope closes what they opened. Use a `ManagedRuntime` only when code outside the program must call back in, and dispose it on quit.
- Two processes talk through `effect/rpc`: one `RpcGroup` per service in a file both sides import, handlers written as `Group.toLayer(Effect.gen(...))` that capture their services once, and a typed client built with `RpcClient.make(Group)`. The group's schemas validate both directions, so nobody decodes a reply by hand.
- Write `readonly T[]`, not `ReadonlyArray<T>`; the lint rewrites the second form.
- Time and randomness come from `Clock`, `DateTime`, and `Random`, so `TestClock` can drive them.

## Tests

The scaffold has none; they come last. The setup arrives with the first test file, not before: a `tsconfig.test.json` whose `include` matches nothing fails `tsc --build` with TS18003.

1. `bun add -d --exact vitest @effect/vitest`. `@effect/vitest` 4.x needs vitest 5.
2. Add `"test": "vitest run"` and this `vitest.config.ts`, whose aliases mirror the tsconfig paths:

```ts
import { resolve } from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
	resolve: {
		alias: {
			"@main": resolve(import.meta.dirname, "./src/main"),
			"@renderer": resolve(import.meta.dirname, "./src/renderer/src"),
			"@shared": resolve(import.meta.dirname, "./src/shared"),
		},
	},
	test: { include: ["tests/**/*.test.ts"] },
});
```

3. Add `tsconfig.test.json`: extends `tsconfig.base.json`, `lib` `["ES2024", "DOM", "DOM.Iterable"]`, `types` `["node", "vite/client"]`, the same `paths` as the web config plus `@main/*`, `include: ["tests/**/*"]`. List it in the root `tsconfig.json`. Without it, a type error inside `tests/` passes `typecheck`.
4. A service test is `it.effect("...", () => Effect.gen(function* () {...}).pipe(Effect.provide(Service.layer)))`. Assert a typed failure with `Effect.flip`. A tagged error carries a `message` field, so compare its `_tag` and the fields you care about, not the whole object with `deepStrictEqual`.
5. A main-process module imports `electron`, which does not load under vitest. Alias `electron` to a stub in `vitest.config.ts` (`electron: resolve(import.meta.dirname, "./tests/support/electron.ts")`, exporting only what the code under test calls), and add the stub to the `entry` list in `knip.json`: knip does not follow vitest aliases and reports the stub as an unused file.
6. A component test is a `Story` from `effect/ui/testing`. Export the component's `...NoDeps` variant, its message enum, and its Commands only when a test needs them. A Story refuses to run until every query the component declares has a result, so start with `s.loaded("<query>", value)`.

## Not evaluated yet

`@effect/tsgo`, the Effect language service with its oxlint rules, supports TypeScript 7.0.2, and whether its rules fit inside `juicerq-check` has not been tried. Neither has `effect/sql` with a SQLite driver for persistence.
