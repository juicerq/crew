# crew

`install.sh` links each path under `home/` to the same path in the home directory with a leading dot: `home/claude/hooks` becomes `~/.claude/hooks`. An edit here reaches the next session, so treat every change as shipped.

- `home/agents/AGENTS.md` is the one global instructions file. `install.sh` links it as `~/.codex/AGENTS.md` and `~/.agents/AGENTS.md`. Claude Code reads no global `AGENTS.md`, so `sync-account.sh` links it as `CLAUDE.md` in accounts without their own instructions. Write only what holds for both Claude Code and Codex.
- Each Claude account directory takes its settings and skills from this repo through `home/claude/scripts/sync-account.sh`, and keeps its own MCP servers, `settings.conta.json`, and any `CLAUDE.md` of its own outside the repo. The README's "Claude accounts" section has the details.
- For skill metadata, invocation policy, and registration, follow [Skill mechanics](home/agents/skills/writing-for-agents/SKILL-MECHANICS.md). After adding, renaming or removing skills in the installed checkout, run `./install.sh --sync` before checking discovery in a fresh session.
- Keep project instructions in `AGENTS.md` only. Claude Code ignores `AGENTS.md` whenever a `CLAUDE.md` sits in the same directory or above it.

Finished work goes to `main` without asking, once the tests covering it in `tests/` pass and you have high confidence in it. Commit only the files of your task. If the user asks for a PR or for full-stop, leave the merge to them.

## Commit versions

Use `<major>.<minor>.<patch>: <subject>` for commits to `main`, following Semantic Versioning without leading zeros. Continue from the latest versioned commit on `main`; read an older `<major>.<minor>` version as `<major>.<minor>.0`.

For small changes, increment the patch version: `1.7.1`, `1.7.2`, and so on. For new behavior, increment the minor version and reset the patch: `1.8.0`. For large changes, increment the major version and reset the rest: `2.0.0`.
