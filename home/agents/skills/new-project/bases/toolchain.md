# Toolchain

Shared by every TypeScript project. Each statement here comes from the user's current projects (bankai, mimo, mimo-tui, check) or was verified by scaffolding `templates/desktop` and running it.

## Versions

Install with `bun add`, so the lockfile takes the registry's current version. Never copy a version number from this skill or from another project. The Effect packages are the one exception: they are pinned exactly (see [effect.md](effect.md)).

Bun is the runtime and package manager. Set `packageManager` to `bun@<output of bun --version>` and give the same value to `bun-version` in CI, so a local and a CI install resolve alike. TypeScript is 7 (`typescript@^7`): every active project uses it and Effect's tooling supports 7.x.

## The gate

`@juicerq/check` is the only gate. `bun run check` runs oxlint (type-aware), the project's `typecheck` script, and knip, and fails if any of them fails.

- Its oxlint step runs with `--fix` and rewrites any file the shared config does not ignore. Generated output belongs in `out/`, `dist/`, or `build/`, which it ignores. Read the diff after every run and run it again.
- `typecheck` is `tsc --build` over one tsconfig per environment, each with its own `lib` and `types`; the root `tsconfig.json` only lists them. A directory no tsconfig includes is not type-checked, so `tests/` stays invisible until `tsconfig.test.json` exists ([effect.md](effect.md), Tests).
- Keep `knip.json` to the entries knip cannot find on its own. Do not export a symbol for later use: knip fails on it, which is what keeps tests last.

## Hooks and CI

`simple-git-hooks` runs `bun run check` before each commit and never runs tests. `.github/workflows/pr.yml` runs `bun install --frozen-lockfile`, `bun run check`, then `git diff --exit-code`, so a push whose `check` would have rewritten files fails.

## Install order

The project's `prepare` and `postinstall` scripts run after every `bun add`, so the first install must already contain what they call: `bun add -d simple-git-hooks electron`. Any earlier `bun add` fails with `simple-git-hooks: command not found`. Bun does not run Electron's own postinstall, so the project's `postinstall` runs `node_modules/electron/install.js` instead. Run `git init` first, because the hook installer needs the repository.

## Style the lint does not enforce

There is no formatter; match the surrounding code: tabs, double quotes, semicolons, trailing commas in multi-line lists. Code, identifiers, and commit messages are English. README and CONTEXT.md use the language the request was written in.

## Project documents

- `AGENTS.md` holds the project's instructions and nothing else. Never add a `CLAUDE.md` beside it: Claude Code then ignores `AGENTS.md`.
- `README.md` says what the project is and how to develop, check, and release it.
- `CONTEXT.md` defines the domain terms and names the file that owns each one. Create it when the project has such terms, resolving them with the `domain-modeling` skill.
- `docs/adr/` records a decision that is expensive to reverse.

## Older projects

`~/projects/app-template` predates this skill: it uses `@lobomfz/check`, Electron 33, a top-level `await app.whenReady()`, arktype, and a JSON store. Read it for the store design only; take structure and versions from `templates/desktop` and the registry.
