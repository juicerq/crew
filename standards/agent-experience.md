# Working with agents

Use a real request from a fresh worktree. Trace what the agent had to discover, run, repeat, and wait for. Start with the costliest avoidable step, including a confusing failure that led to a second attempt.

## Make a worktree usable

Reuse the project's setup command and T3 Code worktree preparation when present. Make setup safe to rerun. Check the runtime, lockfile, generated types and required services. A missing prerequisite should be repaired by the existing setup path or fail with the exact next step. Keep secrets and local data outside tracked files.

Prefer one discoverable command per operation with useful `--help`. A verification tool should identify its target, signal readiness, expose results without driving the desktop, and leave a useful failure message. Keep evidence available after its test instance closes. Observe session rules for headless execution, audio and scratch space.

## Reduce queues at the source

- Run logic and simulation directly. Use a real app for the interaction or integration under test. See [verification](verification.md) for the evidence each can provide.
- Give concurrent runs separate data directories, databases, ports, and browser contexts. A retry must clean up its own resources. Leave other sessions running.
- Identify the exact shared operation. If typing is the only conflict, target the test window directly when possible. If a scenario must hold a lock, reserve only the unavoidable shared step and release it even on failure. Keep setup, independent checks and evidence processing outside.
- For incremental checks, declare every input including files read dynamically. Change an input to prove the check reruns and use an unchanged run to prove it skips. Preserve the full gate where the project requires it.

Replay from a clean checkout, then reuse it. For a contention fix, run independent cases together and confirm each result belongs to the right run. [Measure queue and execution separately](performance.md).

## Hand off the result

Use the repository's delivery rules. A personal preference never supplies permission to create a PR, merge, or publish. Assume the reader has seen neither the code nor the progress messages. Lead with what changed for them, show the evidence and name any uncertainty. Use the existing `pr` skill when preparing a PR and follow its scope.
