# __PRODUCT_NAME__

__DESCRIPTION__

## What to read

- Before changing an operation, follow it from the shared contract in `src/shared` to the handler in `src/main/rpc` and its caller in `src/renderer/src`. Keep Node access in main.
- Before using an Effect API, check the installed `node_modules/effect/AGENTS.md` and the example for that API in `node_modules/effect/ai-docs/src/`.
- When applying `standards`, its Electron guide covers startup, RPC, the renderer and release. Its desktop measurements cover startup dependencies and large lists.

## Validation

For a quick pass, run `bun run lint <file>` or `bun run typecheck`. Run `bun run check` before committing. It checks formatting, typed lint rules, the TypeScript projects and unused code. The pre-commit hook runs it too.

To apply automatic fixes, run `bun run check:fix`, inspect the diff, then run the full check. Run `bun run build` before checking the built app.
