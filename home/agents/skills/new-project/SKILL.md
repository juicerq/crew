---
name: new-project
description: Scaffold a new project from the user's standards and templates.
disable-model-invocation: true
---

For changes to an existing repository, go directly to [standards](../standards/SKILL.md) and skip scaffolding.

## Choose the starting point

Take the name, purpose and kind from the request. Ask only for what is missing and cannot be inferred. Use a kebab-case directory under `~/projects/`. Stop if the destination already exists and is nonempty.

Use the [engineering library](../standards/INDEX.md) for every new project. Follow [code](../standards/code.md) when writing code and [architecture](../standards/architecture.md) when deciding ownership. Honor explicit choices for the stack. The verified starting point is the [desktop template](../standards/templates/desktop). For other kinds, apply the relevant defaults, say what is missing, and stop before inventing a stack.

## Scaffold a desktop app

Before copying, choose the release in the [Bun setup](../standards/technologies/bun.md) and confirm it with `bun --version`. Use that binary for every step. Read the [Effect conventions](../standards/technologies/effect.md) and [Electron architecture](../standards/technologies/electron.md). The default renderer uses experimental `effect/ui`. Adapt it if the user requests React. There is one template.

1. Set `library="$HOME/.agents/skills/standards"` and `target="$HOME/projects/<name>"` using the actual name. Copy with `cp -a "$library/templates/desktop/." "$target/"`, then `cd "$target"` and `git init` before installing.
2. Replace the placeholders in every file listed by `grep -rlE '__[A-Z_]+__' --exclude-dir=.git .`. Use the directory name for `__NAME__`, the display name for `__PRODUCT_NAME__`, one sentence for `__DESCRIPTION__`, `juicerq` for `__OWNER__` and `bun --version` for `__BUN_VERSION__`. For `__AUTHOR__` use `git config user.name` followed by `<git config user.email>`. Keep the email only in that field. Check the search now returns no matches.
3. Install in order so the hooks and Electron runtime are available for every install script.

```sh
bun add -d simple-git-hooks electron
bun add -d --exact effect @effect/platform-browser
bun add -d @juicerq/check knip typescript @types/node electron-vite vite tailwindcss @tailwindcss/vite electron-builder
bun add electron-updater
```

4. Run `bun run check`. If the substitutions need formatting or lint fixes, run `bun run check:fix`, inspect the diff and check again. Confirm that repeating the check leaves tracked files unchanged. Run `bun run build`, then `bun "$library/scripts/electron-smoke.ts" "$target" "<product name> 0.0.1"`. Repeat with `--runs 15` to get the [startup median](../standards/technologies/electron-performance.md).
5. Adapt the copied instructions and README using [documentation](../standards/documentation.md). Use the actual purpose and verified commands. Check links from the new project. Keep empty topics out. Recheck after adapting the docs because formatting covers them too.

Leave commits, GitHub repository creation and pushes to the user's decision. Report what ran, the actual results, and the skeleton's limits including its placeholder icon, absent tests, persistence and log sink, and lack of macOS builds and code signing.

## Maintain the template

Shared preferences belong in [standards](../standards/principles.md#record-a-preference). Keep the creation procedure here. Before changing a template, scaffold and run the steps above. Repeat from a clean copy after the change.
