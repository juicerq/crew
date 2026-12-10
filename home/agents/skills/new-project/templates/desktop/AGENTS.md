# __PRODUCT_NAME__

__DESCRIPTION__

## Standards

Before writing or changing code, read `~/.agents/skills/new-project/bases/code.md` and `~/.agents/skills/new-project/bases/effect.md`. Before changing the Electron shell, the IPC, the renderer, or the release, read `~/.agents/skills/new-project/bases/desktop.md`. Before adding a dependency to the main process or the first screen, rendering a list, or changing anything that runs at startup, read `~/.agents/skills/new-project/bases/performance.md`.

## Validation

Run `bun run check` before committing. The pre-commit hook runs it too, and its lint step can rewrite files across the repository, so read the diff it leaves and run it again.
