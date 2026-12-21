# __PRODUCT_NAME__

__DESCRIPTION__

## Development

Use the Bun version pinned in `package.json`.

```sh
bun install
bun run dev
bun run check
```

Run `bun run check` for the same checks as the pre-commit hook and CI. To apply fixes, run `bun run check:fix`, review the diff and check again. Use `bun run typecheck` to recheck types after an edit.

## Release

Bump the version with `npm version patch` (or `minor`, `major`) and push it with `git push --follow-tags`. The `v*` tag starts `.github/workflows/release.yml`, which builds the Linux AppImage and the Windows installer and publishes them to GitHub Releases. Installed copies check for updates on start and every six hours through `electron-updater`.

Replace `build/icon.png` with the real 1024×1024 icon before the first release.
