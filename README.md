<p align="center"><img src=".github/icon.svg" width="128" alt="crew"></p>

<h1 align="center">crew</h1>

<p align="center">My Claude Code and Codex setup, versioned as the single source of truth.</p>

`install.sh` links every file into place, so the live config on my machine *is* this repo. Use it to rebuild a machine from scratch, or copy only the parts you like.

## Install

```sh
git clone https://github.com/juicerq/crew && cd crew && ./install.sh
```

Running the installer again is safe. Before replacing a shared path it moves the previous one to a unique `~/.crew-backup-*` directory. Claude accounts keep their own instructions and settings backups.

## Update

```sh
git pull --ff-only && ./install.sh --sync
```

Claude Code lists commands before its session hook finishes. Run `./install.sh --sync` in the installed checkout after adding, renaming or removing skills, before opening Claude. It refreshes every account without reinstalling the shared paths. If the checkout moved, run `./install.sh` instead.

## Layout

```
evals/     real failures replayed against any version of this setup
standards/ engineering library, desktop template and measurements
home/      everything here is linked into your home directory
  agents/  -> ~/.agents   global AGENTS.md, skills
  claude/  -> ~/.claude   settings, hooks, themes, output styles, statusline
```

For example, `home/claude/hooks` becomes `~/.claude/hooks`. Codex reads the shared instructions through `~/.codex/AGENTS.md`. Claude Code reads them through each account's `CLAUDE.md` because it reads no global `AGENTS.md`.

## Claude accounts

The installer sets up `~/.claude` and each `~/.claude-*` directory that holds a `.claude.json`. It links the hooks, scripts, themes, output styles, and statusline listed in `home/claude/scripts/account-links.sh`. At session start, `scripts/sync-account.sh` restores missing links without replacing local files and syncs the active account.

- `skills/` is a real directory with one link per skill in `~/.agents/skills`. A skill added to the repo shows up in every account, and a removed one disappears. Skills that claude.ai syncs stay in that account's `skills/synced`, outside the repo and out of Codex's sight.
- `settings.json` links to `home/claude/settings.json` in `~/.claude`. Other accounts and accounts with a `settings.conta.json` get the base merged with that file, which wins on conflicts. Secondary accounts always add `~/.claude/CLAUDE.md` to the account's exclusions so Claude Code can load each project's `AGENTS.md`.
- If an account has no `CLAUDE.md`, the hook links it to `~/.agents/AGENTS.md`. A personal file stays active across reinstalls.

What one account alone should have stays in its directory, never in the repo:

- MCP servers: add them with `claude mcp add -s user` while `CLAUDE_CONFIG_DIR` points to that account. They land in its `.claude.json`.
- Settings: `settings.conta.json`. Changes to a generated `settings.json` last until the next sync. Before replacing a personal or edited file, the sync saves a private `settings.json.bak-*` beside it. It uses `.crew-settings.sha256` to recognize its own unmodified output.
- Instructions: a real `CLAUDE.md` in the account directory, in place of the link. Import the shared file in it with `@~/.agents/AGENTS.md`.
- Skills: a real directory inside its `skills/`. It wins over a repo skill with the same name. To turn a repo skill off, set it to `"off"` under `skillOverrides` in `settings.conta.json`.

## Engineering standards

The [engineering index](standards/INDEX.md) is the starting point for personal engineering decisions. The [standards skill](standards/SKILL.md) uses the same directory through `~/.agents/skills/standards`. Both Claude Code and Codex can discover it. Local rules own decisions already made by a project.

- In an existing repository, try `$standards Compare our verification workflow with my defaults. Show the gaps.` In Claude Code, use `/standards`.
- To keep a lesson, say “incorpora isso nos meus padrões”. Change the relevant guide once. Applying it to other projects is a separate request.
- For a new project, invoke [new-project](home/agents/skills/new-project/SKILL.md) explicitly. It uses the library's [desktop template](standards/templates/desktop). Earlier scaffolds still resolve their original guide and tool paths through links.

Run `tests/crew.sh` to check installation and migration in a temporary home. With Bun 1.5 installed, it also checks [guide links, skill activation, the desktop type checker and the AOT comparison](tests/standards.test.ts). These tests need no package install.

## Highlights

- **Engineering workflow.** Shared skills for design, implementation, investigation, review, and verification, with ideas adapted from [pstack](https://github.com/cursor/plugins/tree/main/pstack/skills). Project skills add the local business rules.
- **[Improve Codebase](home/agents/skills/improve-codebase/SKILL.md).** Say “roda o improve codebase” or add a scope like “no checkout”. The agent previews, implements and verifies one change that eliminates a workaround or simplifies what callers need to know.
- **[Growth](home/agents/skills/growth/SKILL.md).** Try “por que ninguém assina?” for a diagnosis or “descubra por que esse app não decola e resolva” for an investigation and a fix. Use `$growth` in Codex or `/growth` in Claude Code.
- **[Full App](home/agents/skills/full-app/SKILL.md).** Say “full-app” with an idea for a new app, or without one to look for it in market data. You approve the promise, the look and anything that costs money or goes public. The agent builds, uses the app as a real person would and repeats until nothing breaks the promise. You try it early, and a council scores the whole app before the end. A local, gitignored `base.md` names the codebase it starts from.
- **Hand-off modes.** `full-stop` (“toma conta”) leaves the PR ready for you to merge. `full-yolo` takes it through the merge. `loop-review` reviews a change in a bounded loop.
- **[Taste](home/agents/skills/taste/SKILL.md).** Say “quero fazer um taste review” to find patterns in past decisions, “taste explore” to try alternatives, or “taste learn” to unpack a choice you just made. Saving a preference requires your request.
- **Honest exit codes.** When Claude pipes a test or check into `tail` or `grep`, a hook keeps the failure visible, so `check | tail && git commit` stops on a broken check.
- **agent-browser.** Browser automation through T3 Code's preview tools, with the `agent-browser` CLI as a fallback. It keeps a local, gitignored `auth.md` that maps your apps to environments, emails, and login URLs. Passwords stay in the OS keyring.

## Evals

[evals](evals/README.md) turns failures that keep coming back in real sessions into scenes. Run them before and after changing a rule, skill or hook to see whether the change helps.

## Worktree disk use

When the Claude hook creates a branch in a repo with `origin`, it fetches the default branch first. If the fetch fails, creation stops. Existing local branches and repositories without `origin` still work offline.

Run `tools/worktree-space.sh` to list linked worktrees under `~/.t3/worktrees` and `~/worktrees` by size. It reports local changes, ignored files and commits outside the last known default branch of `origin`. A `?` means the value is unknown. The script never fetches or deletes. Check active tasks, ignored files and PR state separately before cleanup. Squash merges can leave commits outside the base, and hard-linked files may share storage.

## Dependencies

Install `jq`, `flock` (util-linux) and `sha256sum` (coreutils) before running `install.sh`. The account hook merges settings with `jq` and uses `flock` to keep simultaneous sessions from changing one account at the same time.

`install.sh` warns about missing optional tools.

- `rg`: file suggestions
- `secret-tool` (libsecret): keyring lookups for agent-browser
- `python3`: the session digest script and the [Growth calculator](home/agents/skills/growth/EXPERIMENTS.md#check-feasibility) (Python 3.8+)
- `tocaia`: waits for a process, a log line, a file or a command, so agents stop sleeping for a guessed time. It lives in [tools/tocaia](tools/tocaia/main.blood) and is written in [Blood](https://github.com/anomalyco/blood). Install Blood, then run `cd tools/tocaia && blood build -o ~/.local/bin/tocaia`
- `uv` and `ffmpeg`: the narrated video that [pr](home/agents/skills/pr/VIDEO.md) makes when a pull request brings a new flow
- `firecrawl-local`: reads web pages as markdown for every agent. Install it with `cargo install firecrawl-local --root ~/.local`, which needs Rust and a C compiler

## Personal parts

- `home/agents/AGENTS.md` holds my working agreements for every agent. Write your own.
- `home/claude/settings.json` sets my model and effort per model. Set what your plan provides.
- Nothing here holds secrets. Credentials live in `~/.claude/.credentials.json`, which is never versioned, and in the OS keyring.
