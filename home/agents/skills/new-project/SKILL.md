---
name: new-project
description: Scaffold a new project from the user's standards and templates.
disable-model-invocation: true
---

Create the project the user describes, following their standards. The standards live in `bases/`, one file per concern, and `templates/` holds a verified starting point for each kind of project that has one. Every project, scaffolded or not, reads the bases that apply; the bases are also the reference for working in a project made earlier.

## Decide the kind

Take the project's name, purpose, and kind from the request. Ask only for what is missing and cannot be inferred. A name is kebab-case and becomes the directory `~/projects/<name>`; stop if that directory exists and is not empty.

| Kind | Starting point | Bases to read |
| --- | --- | --- |
| Desktop app | [templates/desktop](templates/desktop) | [toolchain](bases/toolchain.md), [code](bases/code.md), [effect](bases/effect.md), [desktop](bases/desktop.md), [performance](bases/performance.md) |
| Anything else | none yet | [toolchain](bases/toolchain.md), [code](bases/code.md), [effect](bases/effect.md) |

For a kind without a template, apply the bases, say which base is missing, and stop before inventing a stack. The user has not chosen one for web services, CLIs, or libraries.

## Scaffold a desktop app

1. `cp -a templates/desktop ~/projects/<name>`, then `git init` inside it. The hook installer needs the repository before any install.
2. Replace the placeholders in every file `grep -rlE '__[A-Z_]+__' .` lists: `__NAME__` is the directory name, `__PRODUCT_NAME__` the display name, `__DESCRIPTION__` one sentence, `__OWNER__` is `juicerq`, `__AUTHOR__` is `git config user.name` followed by `<git config user.email>`, `__BUN_VERSION__` is `bun --version`. The same grep must then find nothing. Do not write the email anywhere else.
3. Install in this order, as [toolchain](bases/toolchain.md) explains:

```sh
bun add -d simple-git-hooks electron
bun add -d --exact effect @effect/platform-browser
bun add -d @juicerq/check typescript @types/node electron-vite vite tailwindcss @tailwindcss/vite electron-builder
bun add electron-updater
```

4. Run `bun run check` until it passes, reading the diff its lint step leaves, then `bun run build`, then `bun scripts/electron-smoke.ts ~/projects/<name> "<product name> 0.0.1"` from this skill's directory to see the app render, headless ([desktop](bases/desktop.md)), and once more with `--runs 15` to get the startup median ([performance](bases/performance.md)).
5. Write the purpose into `README.md`. Add `CONTEXT.md` only when the project already has domain terms to define.

Do not commit, create a GitHub repository, or push; the user decides when. Report what ran, with its real output, and what the skeleton leaves open: a placeholder icon, no tests, no persistence, no log sink, no macOS build, no code signing.

## The renderer is effect/ui

The template renders with `effect/ui`, Effect's own UI framework. It is experimental and can break in a patch release, which [effect](bases/effect.md) explains. When the user asks for the React stack instead, use `~/projects/bankai` as the reference, since no template exists for it.

## Keep the bases current

When the user states a preference or a project settles one, put it in the one base that owns it and delete whatever it replaces. Change a template only after scaffolding from it and running the steps above, because every claim in these files was checked that way.
