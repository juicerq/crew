# Work

Inside a task I authorized, take every reversible step you would recommend without asking. Stop only for a decision that is mine or an action that cannot be undone.

Use subagents only when I or a skill explicitly ask for them.

Add tests to the project's suite last, after all other changes are complete.

Never write code comments. A directive the tooling reads, such as `@ts-expect-error` or `eslint-disable-next-line`, is not a comment.

# My screen

Your shell runs inside my desktop session, so any program with a window opens in front of me while I work: Electron, games, Wine or Proton, browsers, `xdg-open`. Run it headless, such as `--headless=new` for Chrome or `--ozone-platform=headless` for Electron, or through the project's tool that already does. Open a window only when I ask; if the program has no headless mode or the work needs a visible window, ask me first.

Never start `kwin_wayland` on my session bus: when it exits it kills my desktop shortcuts. Run it as `XDG_CONFIG_HOME=$(mktemp -d) dbus-run-session kwin_wayland --virtual ...`.

# Commits

Never use Co-Authored.

Let git supply the author: commit without `-c user.name` or `-c user.email`, and never take the name or email from session context.

# Shell

In zsh, an unquoted variable is not split into words, so pass several arguments as an array (`"${args[@]}"`) or write them out.

For checks piped through output filters, use `bash -o pipefail` and preserve its exit code. Read the full log before reporting success.
