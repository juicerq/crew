# Performance

Identify what the faster path skips. Compare the original and candidate on the target case and a nearby case that needs the skipped work. If one request can combine both, test it as a single operation. Check the result and side effects before counting a speedup. If they differ outside the requested change, discard the shortcut and report any remaining gap.

For example, an order summary can skip delivery estimates for digital goods. A cart containing both a download and a physical item still needs a delivery date for the physical item. Check the mixed cart as well as each type alone.

Measure the wait the person or agent experiences. Define what starts the clock and which observable result stops it. “Visible” might mean the first usable screen, “saved” might require reopening the record, and a command can exit before its work is complete.

## Find the cost

1. Reproduce the same operation on the same build type, hardware, input and concurrency. Separate cold start from a warm repeat.
2. Break elapsed time into queueing, setup, execution and cleanup. In parallel work, measure the path that delays completion. Adding overlapping intervals overstates the wait.
3. Change one cause at a time. Interleave the baseline and candidate when machine load varies. Record sample counts, median, spread, failures and what each run actually produced. For a shared limit, overlap two operations and measure their combined use at the resource that enforces it.
4. Check the tradeoff. Faster startup can postpone work until the first interaction. Caching must survive a changed input. Shorter lock time must preserve isolation. A benchmark that stops before output changes measures the wrong thing.

## Keep the gain

Remove needless work before adding concurrency or caches. Prefer events to polling, reuse unchanged data, and narrow shared resources to their real lifetime. For a repeated Bun command, [include the cost of compiling it](technologies/bun-aot.md). For test queues, use [agent experience](agent-experience.md). For Electron startup, RPC and list rendering, use [the desktop measurements and tools](technologies/electron-performance.md).

Set a budget only after observing normal variation and the regression it should catch. Reuse the project's existing check. Keep noisy or heavy measurements out of the tight edit loop. Tie every claim to its workload and environment, including headless rendering and software graphics where applicable.
