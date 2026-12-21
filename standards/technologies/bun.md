# Bun 1.5 and TypeScript

For new TypeScript projects, prefer Bun 1.5.x for installs, tools, tests and any runtime the project can choose. Use the same exact release for local work, `packageManager` and CI. Check `bun --version` first. The [desktop template](../templates/desktop) was verified on 1.5.0 with TypeScript 7.1. Electron still runs its own Node and Chromium. Keep Bun-only APIs out of code that must run there.

Use `bun add` and include the lockfile with dependency changes. Pin [Effect](effect.md) and related packages exactly. Match `@types/bun` to the runtime and scope those types to the tsconfig for code that runs under Bun. In CI use `bun install --frozen-lockfile`. For offline installs, prime the cache with `bun pm fetch` while online, then use `bun install --frozen-lockfile --offline`. Check binary downloads from lifecycle scripts separately.

## Check a change

Read the project's scripts. `bun run check` runs the project's checks. `bun check --no-script` invokes the built-in type checker even when a script has that name. Use `--no-script` for the same collision with `lint`, `fmt` or `compile`.

| Task | Default for a new project |
| --- | --- |
| Check an edit | Pass edited files to `bun lint --no-script --type-aware` and `bun fmt --no-script --check`. `--changed=HEAD` is convenient for tracked edits. Pass new files explicitly. |
| Check types | Use `bun check --no-script --incremental`. Add `--build` for project references. Check that each source and test directory belongs to a project. |
| Check behavior | Start with `bun test ./path/to/file.test.ts`. Run through the project's script when it supplies aliases, preloads or reporting. See [first Effect tests](effect-tests.md). |
| Before delivery | Run the full project gate, including any checks outside TypeScript. Keep automatic fixes in a separate command. Review the diff and rerun the gate after fixes. |

The [desktop scripts](../templates/desktop/package.json) pair [formatting and typed lint](../templates/desktop/bunfig.toml) with the [shared rules](../templates/desktop/.oxlintrc.json) from `@juicerq/check`. `knip-bun` checks unused code. The Oxlint integration in [knip.json](../templates/desktop/knip.json) lets Knip see the shared config. List only entry points Knip cannot discover. The hook and [PR workflow](../templates/desktop/.github/workflows/pr.yml) run `bun run check` without editing sources. For fixes use `bun run check:fix`. The `new-project` skill installs Git hooks and Electron first because the install scripts need both.

## Upgrade an existing project

Keep its toolchain until a migration is in scope. Check the lockfile, workspace roots, framework installer, hooks and CI. Review the [1.5 changes](https://bun.com/blog/bun-v1.5) that affect the target, especially production defaults for builds and servers, CSS targets, async assertions and mock hoisting.

1. Run `bun lint --no-script --doctor` and `bun fmt --no-script --doctor`. Use `--list-files` to compare coverage. Check ignores, warnings, plugins and output. Try formatting in a clean copy. Keep unrelated reformatting separate. `bun fmt --staged` stages its edits again.
2. Plant a failure and a valid neighbor for each guard at risk. Test a floating promise, a custom rule and restricted imports. In 1.5.0 mixing strings and group objects in `no-restricted-imports.patterns` can silently miss imports. Use groups throughout and retest both tools. Keep specialized type checkers if a discarded Effect or another required diagnostic escapes.
3. Check which tests run, including skipped cases. For independent files, measure `bun test --parallel=2` against the serial run. Keep isolation when tests share globals or preloads. Verify aliases and mocks before moving a Vitest suite. For long lists use `--files-from`. Use `--timings` with `--update-timings` to balance uneven files.
4. [Measure](../performance.md) an edit, a repeat and the complete gate under normal concurrency. Include build time, CPU and memory. If several agents run lint together, compare the default with `--threads=1` and time the last job to finish. Compare [AOT](bun-aot.md) for repeated commands. Remove dependencies only after their other consumers, including CI, have migrated.

Try `bun build --library` for a package or `--dts` for declarations. Test the output in a consuming project. For Bun-only code check whether `Bun.diff`, `Bun.Archive`, `import.meta.glob` or `Promise.allKeyed` can replace a dependency or local helper. Verify the output and runtime boundary before switching.
