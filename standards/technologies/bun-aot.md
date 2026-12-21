# When to compile a Bun program

Try the experimental [Bun 1.5 AOT compiler](https://bun.com/docs/compiler/compatibility) for a short, frequently invoked Bun CLI with stable inputs, or a compiled program you intend to distribute. `bun compile` is the shorthand for `bun build --compile --aot`. `bun build --compile` alone packages the program without AOT. Electron's main process, preload and renderer keep their own build.

## Measure a local command

Use a deterministic, read-only command with no interactive input. The [comparison script](../scripts/compare-aot.ts) executes it **14 times** in the current directory. Use disposable data. Keep writes, paid calls and messages out of this benchmark.

```sh
bun check --no-script --aot ./tools/report.ts
bun "$HOME/.agents/skills/standards/scripts/compare-aot.ts" ./tools/report.ts --summary
```

Substitute the actual entry and arguments. Resolve compiler diagnostics first. The script times one build and seven launches per mode in alternating order. It stops on a failed command, a 60-second timeout per process, or any difference in stdout or stderr. Verify files read, resources and behavior separately, including a bad input. Equal output alone cannot prove those.

- `firstFasterRun` estimates when the accumulated median savings exceed one build. `null` means the compiled median did not win. Compare that count with real invocations **between rebuilds**. Repeat the measurement for a close call.
- The script uses `--compile-in-place --no-compile-runtime` to preserve local paths and reuse the exact Bun binary with `--aot-program-file`. It removes the temporary program. To reuse a build, invalidate it when the Bun revision, target, checkout path, sources, dependencies, build options, embedded assets or environment inputs change. Keep build output out of Git.
- For a distributable, measure the actual standalone executable on each target from outside the checkout. Check dynamic imports, native dependencies, assets and paths. AOT defaults to production and skips runtime `.env` and `bunfig.toml` autoloading. Make required configuration explicit.

Time `bun test --aot` from process start through exit, including compilation. Compare test identities and failures with the project runner. Prefer the faster equivalent run. A speedup on a CLI says little about recompiling a suite on each edit.
