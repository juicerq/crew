# Performance

Speed is a requirement of every project, set when the project starts and checked as it grows. The numbers here were measured on 2026-12-10 on one Linux machine with Electron 45.7, effect 4.2.1, React 19.3.1, and Vite 8.4.2, headless with software rendering, so they show differences between choices and are not promises about a user's machine. Rerun the tools before relying on a number after a version bump.

## Measure

- Startup: `bun ~/.agents/skills/new-project/scripts/electron-smoke.ts <app-dir | packaged executable> "<text>" --runs 15` prints the median time from launch until the window shows the text. Compare it with an empty Electron app measured the same way, since Electron's own start dominates.
- Renderer throughput: `scripts/ui-bench` renders and updates a 1,000 and 10,000 row table in effect/ui and in React, and prints the median of each operation across 15 rounds by default. Copy it to a fresh directory under `/var/tmp`, run `bun add --exact effect`, `bun add react react-dom`, `bun add -d vite electron`, `node node_modules/electron/install.js` (Bun skips Electron's own install script), `bunx vite build`, then `bun run.ts react` and `bun run.ts effect`.

## Startup

| | Median to first text |
| --- | --- |
| Empty Electron app | 107 ms |
| `templates/desktop` | 180 ms |

The template adds 73 ms to the floor. What the template does about it, each step measured in an A/B that interleaved the variants for seven rounds of 10 launches and dropped the first round:

| Variant | Median |
| --- | --- |
| `file://` renderer, no cache | 199.5 ms |
| `app://` scheme, no cache | 211.5 ms |
| `app://` with V8 code cache for the renderer | 192 ms |
| `app://` with the code cache and a compile cache for main | 180.5 ms |

So the custom scheme alone costs 12 ms against `file://`, the renderer's code cache returns 20 ms, and the main process's compile cache returns another 11 ms: 19 ms, about 10 percent, against the plain setup. The caches fill on the first launch, so only later launches gain. The scheme also gives the renderer a standard origin and a Content-Security-Policy, which `file://` cannot.

The rules that keep it fast:

- `index.ts` imports nothing heavy. It registers the scheme, enables the compile cache, and then `import()`s the program, so the cache covers the whole bundle.
- Nothing waits before the window exists except `ready`. The update check runs in a forked fiber, and the window stays hidden until `ready-to-show`.
- The main process is bundled into one chunk with its dependencies, so the packaged `app.asar` holds 3.0 MB and no `node_modules` for them.
- The main bundle is minified (`main.build.minify: true`), as the renderer's is. Effect keeps its doc comments in the bundle: the template's main chunk drops from 617 kB to 190 kB and its median from 177 to 171 ms (three interleaved rounds of 10 launches). The cost of parsing grows with the program, and a chat app with two providers, 1.1 MB unminified, measured 248 ms against 193 ms minified.
- A new dependency in main or in the first screen needs a startup measurement before it stays.

## Process calls

`effect/rpc` over a `MessagePort`, from the renderer to the main process and back, with the template's client:

| Measure | Result |
| --- | --- |
| One call, averaged over 500 | 0.12 ms |
| 20 concurrent calls that each take 200 ms | 205 ms |
| A stream of 10,000 numbers | 10 ms |

The client must set `concurrency`. Its default is one call in flight, which turned the 20 concurrent calls into 4,022 ms.

## Renderer

Historical measurements from headless Electron with keyed rows and a forced layout. In the original script, a 15-round run measured the 10,000-row operations seven times and the counter twice. The replacement measurement is omitted because the old script could finish before the rows changed. React was 19.3.1 production with `memo` rows and `useReducer`. effect/ui used `h.lazy` rows, as its guide shows.

| Operation | React | effect/ui |
| --- | --- | --- |
| create 1,000 rows | 13.7 ms | 12.4 ms |
| update every 10th of 1,000 | 2.0 ms | 1.8 ms |
| select a row | 0.4 ms | 0.3 ms |
| swap two rows | 13.4 ms | 1.6 ms |
| remove a row | 1.6 ms | 1.4 ms |
| append 1,000 rows | 14.7 ms | 13.9 ms |
| clear 1,999 rows | 5.7 ms | 3.5 ms |
| create 10,000 rows | 261 ms | 142 ms |
| clear 10,000 rows | 28 ms | 17 ms |
| 10,000 clicks on a counter | 54 ms | 27 ms |

The largest gaps in these runs favored effect/ui for swaps, large lists, and bursts of messages. The same table minified is 180 kB for effect/ui and 220 kB for React, and the template's renderer is 324 kB (110 kB gzipped) with effect/rpc and Schema. This does not cover real GPU painting, `VirtualList`, a long-running session, or Windows.

The rules that keep a screen fast:

- A row of a list is a view function called with `h.lazy(row, item, flag)` and a key. A component instance owns a Model and a Scope, so a row that holds no state is not one.
- Keep an unchanged item the same object across updates, so `h.lazy` can skip it.
- Past a few thousand rows, use the kit's `VirtualList`; it was not measured here.
- Import by name (`import { Schema } from "effect"`). Bundlers drop what is unused, and the whole `effect` index, when kept, weighs 896 kB.

## Memory

All processes of the template together use 259 MB of proportional memory against 234 MB for an empty Electron app, headless. The Chromium processes are the floor.

## Not measured

Frame times with a GPU, `VirtualList`, memory growth over hours, Windows, and `effect/sql`. Rune's claims of 10 to 100 times Electron's speed were not tested, because Rune is Rust-only and cannot host Effect.
