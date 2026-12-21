# Effect

Prefer Effect 4 for services, resources and typed failures in new TypeScript projects. Keep pure calculations callable with plain data. In existing projects, check the installed version and runtime boundary first. Adopting or migrating Effect needs its own scope.

## Read the installed guide first

`node_modules/effect/AGENTS.md` and `node_modules/effect/ai-docs/src/` are written for the installed version, with one runnable example per topic. Use the relevant example when present. If the installed version lacks those guides, check its declarations and existing project usage.

Check these common changes when moving from Effect 3 to 4.

| Effect 3 | Effect 4 |
| --- | --- |
| `Effect.catchAll` | `Effect.catch` |
| `Effect.fork` | `Effect.forkChild` |
| `Effect.Service`, `Context.Tag`, `Context.GenericTag` | Extend `Context.Service` for a service |
| `Effect.makeSemaphore` | `Semaphore.make` |
| `Exit.hasInterrupt` | `Exit.hasInterrupts` |
| `Stream.retry` with `while` | Handle excluded errors first with `Stream.catchTag`, then retry with a schedule |

A stale API name can widen downstream types to `unknown` and cause cascading errors (`unknown` is not assignable, a parameter implicitly has type `any`, a `Scope` is not assignable to `never`). Fix the first error in the file, rerun the project type check, and only then read the rest.

## Versions and what can break

Effect 4 ships as the single `effect` package. `effect/http`, `rpc`, `sql`, `cli`, `ai`, `cluster`, `schema`, and the rest are import paths inside it. Use the subpaths supplied by the installed `effect` package for these APIs. Avoid installing the old standalone `@effect/platform`, `@effect/rpc`, `@effect/sql`, `@effect/cluster` and `@effect/cli` packages in this stack. The packages that stay separate (`@effect/platform-browser`, `@effect/platform-node`, `@effect/platform-bun`, `@effect/sql-sqlite-node`, `@effect/sql-sqlite-bun`, `@effect/vitest`, `@effect/opentelemetry`) take the same version as `effect`.

Install every Effect package with `--exact`. Check the stability of the exact modules the project uses before upgrading.

| Stability | Modules | May change |
| --- | --- | --- |
| stable | `Effect`, `Layer`, `Context`, `Schema`, `Stream`, `ManagedRuntime`, `Config`, `Logger`, `Schedule`, `DateTime`, `Scope`, `Fiber`, `Queue`, `Ref`, `Option`, `Cause`, `Exit`, `Match`, `Predicate` | strict semver |
| unstable | `effect/http`, `http-api`, `rpc`, `sql`, `cli`, `observability`, `workers`, `cluster`, `FileSystem`, `Path`, `schema/Model`, and every package outside `effect` | breaking changes in minor releases |
| experimental | `effect/ui` | breaking changes in patch releases |

Confine unstable and experimental APIs to their [owning module](../architecture.md) so an upgrade stays local. Before changing an Effect version, read `https://github.com/Effect-TS/effect/blob/main/packages/effect/CHANGELOG.md` from the current version up.

## Decisions

- Use `Context.Service` for a dependency the program supplies, with a static `layer` and an identifier such as `"<project>/<process>/<Name>"`. Use `Effect.fn("Name.method")(function* () {...})` for traced methods and `Effect.gen` for inline work. Avoid functions that only wrap `Effect.gen`.
- Data that crosses a process boundary is a `Schema.Struct`, never a `Schema.Class`. JSON and structured clone deliver plain objects, and a class type would claim an instance that does not exist. Classes are for errors (`Schema.TaggedError`) and for definitions the library builds as classes, such as `RpcGroup`.
- An expected failure is a `Schema.TaggedError` in the error channel, handled with `Effect.catchTag`. An unexpected one is a defect (`Effect.orDie`, `Effect.die`). Neither is swallowed ([code](../code.md)).
- In the desktop template, main and renderer each launch a root program with `Effect.runFork`. Supply dependencies at the owning scope. An RPC handler, a window, and an updater run inside it and use services directly, and the program's scope closes what they opened. Use a `ManagedRuntime` only when code outside the program must call back in, and dispose it on quit.
- For desktop RPC, share one `RpcGroup` per service. Capture the services once in `Group.toLayer(Effect.gen(...))` and build the typed client with `RpcClient.make(Group)`. The group's schemas validate both directions. See [the Electron guide](electron.md) for process boundaries.
- Use `readonly T[]` in the template, matching the shared lint rules.
- Use `Clock` and `DateTime` for time. Advance deadlines with `TestClock`. Control randomness separately through `Random`.

## Tests

Use the project's existing test runtime. When the desktop template gets its first test, follow [the Bun, Vitest and TypeScript setup](effect-tests.md). The example assumes the template's aliases, renderer and process boundaries.
