# Work

Use subagents only when I or a skill explicitly ask for them.

Add tests to the project's suite last, after the change is built, verified, and reviewed, so the work aims at the right behavior instead of at making tests pass.

Never write code comments. A directive the tooling reads, such as `@ts-expect-error` or `eslint-disable-next-line`, is not a comment.

# User experience

For UI changes, inspect the rendered interface at the screen sizes it supports. Refine the visual hierarchy, typography, spacing, alignment, and contrast until every state looks intentional and crafted.

Make user experience feel seamless and almost magical, like “it just works”. UX are the most powerfull thing and changes everything, a good ideia with a bad UX is the same as a horrible idea. Even a bad idea with a good, magical, seamless UX, satisfy users.

# Commits

Never use Co-Authored.

Let git supply the author: commit without `-c user.name` or `-c user.email`, and never take the name or email from session context.

# Shell

In zsh, an unquoted variable is not split into words, so pass several arguments as an array (`"${args[@]}"`) or write them out.

For checks piped through output filters, use `bash -o pipefail` and preserve its exit code. Read the full log before reporting success.

To wait for something, run `tocaia` instead of `sleep` or a polling loop. It returns the moment the thing happens:

- `tocaia pid <pid>...` or `tocaia proc '<regex>'`: the processes exited. `proc` ignores your own shell, which `pgrep -f` would match.
- `tocaia log <file> '<regex>'`: a line matched, and it prints that line. Write a regex that also matches failure, such as `'^exit=|error'`, and add `--while-pid <pid>` to stop if the process that writes the log dies.
- `tocaia file <path>`: the file has content.
- `tocaia cmd '<command>'`: the command succeeded, such as `curl -sf <url>`.

It exits 124 after 9 minutes; change that with `--timeout 30m`. When your harness reports a background command's end by itself, end your turn instead of waiting for it.

`/tmp` lives in RAM, so every file there takes memory from my desktop until reboot. Put screenshots, video frames, recordings, renders, and benchmark output in `/var/tmp/<project>-<purpose>`, which is on disk; keep `/tmp` for small, short-lived files such as logs and lock files. Delete the directory when the task no longer needs it.
