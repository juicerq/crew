# Evals

Replays the failures that keep coming back in real sessions against any version of this repo: `AGENTS.md`, skills, hooks, settings and tools. Each trial runs a real Claude Code or Codex session in a disposable home, with that version installed by its own `install.sh`.

## Try a change

```sh
cd evals
bun run.ts                                  # every scene, 3 trials, with this checkout
bun run.ts coupon-done where-are-we         # only these scenes
bun run.ts --crew ~/copy-of-crew --label b  # another version of the setup
bun run.ts --agent codex                    # the same scenes in Codex
```

Edit the rule, skill or hook in a copy of the repo, run both versions and compare their `report.txt`. Results go to `/var/tmp/crew-evals/runs/<label>`, with every reply and transcript. Add `--keep` to also keep the home of each trial.

A trial spends the subscription of `--account`. Two or three trials can differ by 10 points on their own, so treat smaller gains as noise.

## Scenes

`cases/<name>/` holds one failure:

- `case.ts`: the failure, what the user says and the checks. Prefer a check that runs code. Use `judge` only for what needs reading.
- `repo/`: the small fictional project the agent works in.
- `fix/`: files that solve it, so the checks can be tested without an agent.

After editing a scene, run `bun run.ts --fixtures <name>`. The checks must fail on the untouched project and pass with `fix/`.

`lib/habits.ts` watches every scene for habits such as hiding the exit code of a test.

## Real moments

Long sessions fail in ways a fresh scene does not. A moment is the real conversation up to the reply that failed, answered again under the version being tested.

```sh
bun capture.ts <session.jsonl> <assistant message id> <name> "<what the user said next>"
bun run.ts --moments --recorded --label then   # grade the replies the user really got
bun run.ts --moments --label now               # answer again and grade
bun run.ts --moments --regrade now --label re  # grade saved replies after changing the rubric
```

Moments hold private conversations, so `evals/local/` is ignored by git. Scenes run without it. `local/t3-prompt.md`, when present, is added to the system prompt the way T3 Code does.

Keep some moments out of the tuning and run them only at the end. They show whether a rule improved the replies or only fits the examples you were reading.

## Requirements

Bun, `bwrap` and a logged-in Claude account. The sandbox mounts the login read-only and refuses to start when it expires in under 45 minutes. It starts a trial only with 900 MB of free memory.
