# Electron performance

Use [the measurement method](../performance.md) with the [desktop template](../templates/desktop) or an app with the same entry points. The examples below are observations on Linux with headless Chromium and software rendering. Establish a baseline on the target app before setting a budget.

## Startup

Build the app. Choose text that appears only after data has made the round trip from main to the renderer. The [headless startup probe](../scripts/electron-smoke.ts) accepts an app directory or packaged executable. The following command runs from the built project's root with the template's product name and version substituted.

```sh
bun ~/.agents/skills/standards/scripts/electron-smoke.ts . "<product name> 0.0.1" --runs 15
```

Measure the first launch separately when caches matter. Compare an empty Electron app with the same flags. On 2026-12-10 with Electron 45.7 the empty app took 107 ms and the template 180 ms. In seven interleaved rounds of ten launches, dropping the first round, the medians showed where warm startup time went.

| Variant | Median to first text |
| --- | --- |
| `file://` renderer, no cache | 199.5 ms |
| `app://` scheme, no cache | 211.5 ms |
| `app://` with V8 code cache for the renderer | 192 ms |
| `app://` with renderer and main compile caches | 180.5 ms |

Keep the boot module small. Register the scheme and enable the compile cache before importing the program. Let the window open while updates run in the background. Bundle and minify main and the renderer. Minifying main saved 6 ms in the starter and 55 ms in a larger chat app. Measure again when adding a dependency to either startup path.

## Process calls

Check concurrency on `RpcClient.layerProtocolWorker`. The default of one in-flight call per worker serialized twenty 200 ms calls into 4,022 ms. Raising concurrency let them complete in 205 ms. Count open streams when choosing a limit. A request and response through the template's `MessagePort` averaged 0.12 ms over 500 calls. Streaming 10,000 numbers took 10 ms.

## Renderer

Copy the [UI benchmark](../scripts/ui-bench) into a fresh directory under `/var/tmp`. From the copy, run

```sh
bun add --exact effect
bun add react react-dom
bun add -d vite electron
node node_modules/electron/install.js
bunx vite build
bun run.ts effect 15
bun run.ts react 15
```

Check the reported round count and the actual changed rows. A probe that returns before replacement finishes undercounts that operation. Record the versions, workload and limits alongside any comparison.

In two runs on 2026-12-20 with Electron 45.8.2, Vite 8.4.4, Effect 4.2.1 and React 19.3.1, both renderers completed 15 rounds per operation each time. Median time to create 10,000 keyed rows varied from 161.7 to 204.3 ms with `effect/ui` and from 263.6 to 311.7 ms with React. Selecting one row took 0.3 ms and 0.5 ms respectively in both runs. Recheck any proposed limit across runs. The benchmark forces layout. It cannot establish GPU frame times, memory growth over long sessions or performance on another platform.

- Keep unchanged objects stable. A keyed, stateless row can use `h.lazy(row, item, flag)`. Reserve components with a Model and Scope for stateful work.
- For very long lists, measure the kit's `VirtualList` on the actual screen. The benchmark uses ordinary rows.
- Import by name so bundlers can remove unused code. Check the built chunks.

For memory, sum proportional usage across processes and compare against an empty app. On the original Linux run the template used 259 MB and the empty app used 234 MB. Account for Chromium's baseline before attributing the whole figure to application code.
