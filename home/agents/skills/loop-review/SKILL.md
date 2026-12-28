---
name: loop-review
description: Review completed code changes or a pull request in a bounded T3 Code loop. Use when the user asks for loop-review or revisão em loop.
---

# loop-review

Round 1 runs two reviewers in parallel. The
correctness reviewer looks for bugs, regressions, and a design that invites
them, and the quality reviewer looks for rules kept in more than one place,
code that reimplements what exists, and code the change can drop. From round
2 on only correctness runs, and only correctness gives the approval. You
decide every quality finding.

Make the most minimal possible changes to address valid findings. Be careful
of scope creep and don't be scared to push back.

Reviewers reply in English. Notes to the user during the loop and the final
report stay in the user's language.

## Budget

- Default: 2 rounds total. Round 1 is full and finds everything it can.
  Later rounds check only changed code and open findings.
- Visual change: 1 round total. The whole diff changes only what the screen
  shows: layout, styles, markup, text, drawing, shaders, or animation, plus
  their tests. It changes no data read or written, request, permission, saved
  or simulated state, or result of a user action. Any diff outside this, even
  in part, gets the default. If a finding shows or a fix makes the change more
  than visual, the default applies from there. Check every fix on the running
  screen, then finish under step 5.
- Extend to 3 only for security, permissions, auth, data loss, or
  state/concurrency, while a correctness blocker or should stays open with
  evidence. Or when the user asks.
- The budget limits reviews, not fixes. Judge each finding as if a round
  remained, and make the fix you would have made in round 1. These are no
  reason to relabel it, decline it, defer it, or hand it to the user: no round
  left, the round a fix would open, a fix that would go unreviewed, losing
  the approval line, or another thread about to touch the same code.
  Leave a fix out for this only when you cannot verify it in this session.
- Stop early if a round returns only nits or follow-ups, once the ones you
  agree with are fixed and no fix changed behavior code. Declined nits,
  follow-ups, and comment, doc, or format-only fixes need no new round.
- A fix confined to test files needs no new round once the changed test
  fails without the production change and passes with it. Record it as
  `fixed, not re-reviewed`. A correctness reviewer whose only open findings
  were fixed this way counts as approving.
- All loops on one PR share 6 rounds, and a loop after approval (step 5)
  gets at most 2 of them. At 6, stop reviewing and finish under step 5. Run
  more rounds only when the user asks on their own; do not request them.
- Neither reviewer may start subagents or more reviewers.
- Keep one ledger for both: id, reviewer, severity, outcome, usage if
  returned. Never guess it.

## 1. Scope

Run `git status --short`. Do not stash, discard, or include unrelated
changes. Limit review to the change paths if they separate cleanly.
Otherwise stop and ask.

Find the base after `git fetch origin`:

- PR: use the host's PR tools for the base branch and head SHA, or
  `gh pr view <n> --json baseRefName,headRefOid` if unavailable. Check out
  the branch only if clean. Confirm `HEAD` is the PR head, or ahead only by this
  change. Base: `git merge-base HEAD origin/<baseRefName>`.
- Local: `git merge-base HEAD origin/<default-branch>`. No remote: a base
  the user names, or `HEAD` for uncommitted changes only.

The change is base to working tree in those paths, with untracked files.
Use one diff command all rounds. State intent and out-of-scope in 1-2
sentences. Run covering checks. Do not send code this change breaks. Note
missing or pre-failing checks in the brief.

## 2. Start reviewers

Use the thread's `orchestrator_capabilities` result. If missing, call it
once even if unlisted. Follow the host's refresh rules.
Use the same model for both reviewers. Unless the user specifies otherwise,
use GPT-6.3 Astra on Codex (`gpt-6.3-astra`) with `target.options` set to
`{"reasoningEffort": "high", "serviceTier": "default"}`.

The fallback is Claude Opus 5.6 on Claude (`claude-opus-5-6`) with
`target.options` set to `{"effort": "high"}`. Use it when Astra is unavailable
at high effort, runs out of quota, or does not start. This is the user's
request to switch models: do it without asking, even if the host says never to
switch unasked. Cancel the round's unfinished reviewers with `task_cancel`,
restart the round on Opus, use it for the remaining rounds, and tell the user
why in one line. If Opus is also unavailable, report the blocker. Do not
substitute another model or effort.

Each round, start its reviewers with `delegate_task`
(`role: "review"`, `mode: "async"`), one call per reviewer. Explicitly set
the provider, model and options on every call, including retries.
Do not rely on parent settings or model defaults. Record provider, model,
and requested settings; record effective settings only if exposed.
Save each `taskId`. New `clientRequestId` per call.
`childThreadId` is storage, not the next target. Do not use
`t3_thread_send`, `create_threads`, or `t3_thread_launch` for review.

When a quota error gives a reset time, record it in the ledger for the
affected provider instance, model and account if known. Until then, retry
that route only at the user's request or on evidence of recovery. A model
listing does not show quota.

T3 can leave a reviewer at `starting` forever, with no error or notice, when
its provider has no quota. Reviewers normally start within 15 seconds. One
minute after starting a round, timed with `sleep 60` in the background if you
have no other work, call `task_status` once for each reviewer. This one check
is the user's exception to the host's rule against polling. If any is still
`starting`, use the fallback above; for a reviewer already on Opus, report the
blocker.

Do not edit scoped files while review runs. After that check, wait for the
notice of every reviewer in the round. Do not poll or start other reviewers. Each turn you end to wait is a
message the user skips: write one line with the round, a few words on what
you fixed, and the reviewers you wait on. Findings, fixes, checks, and
commits go only in the final report. Timeout, error, or no reply is not
approval. For a transient failure, stop the failed reviewer and restart only
that reviewer with the ledger. For a model change, stop outstanding work
from that round before restarting it.

Round 1 briefs (T3 children get no history). Resolve the repo's code
conventions to absolute paths for the quality brief. Look for a root
`CODE_STANDARDS.md` in any letter case and for project skills that state code
conventions, such as `code-practices`, in `.agents/skills/` and
`.claude/skills/`. Send every one that exists, and `none` when there is none.
Both briefs start with the same header:

```
Review only. Do not edit, commit, push, comment on PRs, or start subagents.
Remove temporary directories with `find "$tmp" -delete`, never `rm -f`/`rm -rf`.
Repo: <abs path> Base: <sha> Intent: <intent> Out of scope: <scope> Checks: <results>
See: git diff <base> [-- <paths>]; git status --short (read untracked).
```

Correctness brief, after the header:

```
Request: <each user message that settles what the product does, quoted, or none>
Read surrounding code. Find bugs, regressions, broken callers, mismatch with intent,
user-facing text that contradicts the behavior, accessibility failures, and tests
that pass when the behavior they cover breaks.
Before the line-level review, question the design against the intent: is there an
approach that changes less or removes code, a mechanism the library or repo already
provides, logic placed in the wrong layer, or a state or ownership model that invites
bugs? Name the alternative and where it lives.
A separate reviewer judges conventions, simplicity, and how the code is written. Skip style unless it
hides a bug. Other paths, rare cases, small perf, extra compat: nits.
Then compare the request with the change and list the choices it makes for the user:
what people will see, receive, pay, or lose that the request does not settle, such as a
threshold, a default, a limit, or a case left out. Implementation choices do not count.
A choice is not a finding and does not change the verdict.
blocker = intended case wrong. should = real bug callers will hit, in intent, or a
design whose alternative exists and the current one fails or costs more in a case
you show. nit = rest, including design preference.
Report problems, not fixes. The author decides what to change.
Reply:
VERDICT: APPROVE or CHANGES
C1 [blocker|should|nit] <file>:<line> <problem>. Evidence: <input or path that fails, and what happens> (stable ids)
Choices: D1 <what happens to a person today>. Alternative: <what could happen instead> (stable ids), or none
```

Quality brief, after the header:

```
Judge how the code is written, not whether it works. A separate reviewer owns
bugs, races, user-facing text, accessibility, and whether tests catch failures.
When you suspect one, list it under Suspected in one line and move on: do not
reproduce it, rate it, or report it as a Q finding.
Conventions: <abs paths, or none>. Read them in full, with the files they point to
for the code in the change, and the repo's AGENTS.md. They are the base of this
review: check every rule that applies against each changed file and quote the rule
each violation breaks. Where they conflict with a check below, they win.
Go through every changed file and apply each check below to it. You review once:
no later round reopens this code. Rank findings by what they prevent, most first.
The findings worth most name one rule kept in more than one place that can drift
apart, a helper or module the change reimplements, or code the change can drop.
Report a nit only when its fix deletes code; leave out the rest.
Simplicity: flag overengineering, meaning code, tests, or guards the intent does not
need, such as an abstraction with one use or an option no caller passes. Name what
can go and the simpler form that keeps the intent. Search the repo for helpers,
types, or modules the change reimplements. When nearby code works around something
the library does natively, flag the native API; copying nearby code is not a reason.
Flag where the same behavior fits in fewer files or lines without hiding a step.
Elegance: flag names that do not say what the thing is, flow the reader must trace
back and forth, special cases a better data shape would remove, and departures from
the naming and idiom of surrounding code. Flag leftovers: unused exports, names a
rename left behind, debug logs, commented-out code.
Ease of change: name a change of a kind the repo's history or the intent shows, and
flag what makes it harder than it should be. Do not ask for options or layers for a
change nobody has made. Look for: one rule kept in more than one place, knowledge of a
module leaking into its callers, or unrelated jobs in one function.
Robustness: for each new function, branch, and check, state what is already
guaranteed at that point. Flag code that handles a case those guarantees rule out.
Flag a structure that stays correct only by luck or discipline: types that allow
invalid states, calls that must happen in an order nothing enforces, errors
swallowed or replaced by a silent default. An input that fails today is a bug: put
it under Suspected. Robust does not mean more guards; prefer the shape that rules
the case out.
Cost: flag cost that grows with volume: a query or request inside a loop, serial
awaits on independent work, the same fetch twice, loading everything to filter
in memory, quadratic work on a growing list. Smaller costs are nits.
Skip formatting the linter owns.
should = breaks a rule in the conventions or AGENTS.md, has a simpler form you name
that keeps the intent, makes a change you name harder, stays correct only by luck
or discipline in a case you show, or adds cost that grows with volume on a path that
sees real volume. nit = rest, including preference.
Report problems, not fixes. The author decides what to change.
Reply:
Q1 [should|nit] <file>:<line> <problem>. Evidence: <rule broken, what already exists, the simpler form, what is guaranteed, or what it costs> (stable ids)
Suspected: S1 <file>:<line> <what may go wrong> (stable ids), or none
Checked: <every changed file>
Conventions read: <every file, or none>
```

## 3. Answer findings

Check each finding and severity yourself. Another path or a rare case is a
nit, whatever label it came with. Call a cost small only after you measure it
or count how often it runs. A quality finding whose fix only moves, renames,
or reshapes working code is a nit, whatever label it came with, unless it
breaks a repo convention. Severity decides whether a round opens, not whether
you fix. Check that `Checked:`
lists every changed file and `Conventions read:` lists every path you sent; ask
the quality reviewer again for any it skipped.

- Agree: smallest fix, measured by the code that remains, not by the lines you
  edit: accept a rewrite that leaves the change simpler. Prefer delete or
  narrow over new lock, cache, helper, or option. Fix the case that happened.
  Add one focused test that fails without the fix only if intent needs it. Code this change adds
  or moves that breaks a repo convention is in scope, whatever label or round
  it came with.
- Disagree: say why, with evidence (file:line, test, output).
- Correctness nit in this change: fix it when the code ends up simpler,
  clearer, or cheaper. Decline it when it is wrong, when the fix adds more
  code than the problem is worth, or when it is a preference with no better
  result; name which, with evidence. "It is a detail" or "it does not affect
  behavior" is not a reason.
- Quality nit in this change: fix it when the fix deletes code, such as a
  second check of the same value or an unused export. Decline the rest in one
  line.
- Out of scope: decline in one line. List as follow-up.
- Follow-up from a later round: fix it now when the fix is comment, doc,
  format, rename, or deletion only, or when it is the convention case above;
  otherwise list it. The label opens no round; a fix that changes behavior
  code follows step 4.

Check each `S` suspicion yourself. Record one you disprove as `disagree:` with
the evidence. Put one you confirm or cannot settle in the next correctness
brief for that reviewer to judge; fix a confirmed one first.

Choices open no round and need no fix. Drop a `D` the user already settled and
carry the rest to [the decision line of the PR](../pr/SKILL.md#your-decision),
or to the final report when there is no PR.

After quality's round, settle every open quality finding yourself, before
any next correctness round, so that round covers the fixes. Fix the ones you agree
with and decline the rest with evidence. They need no reviewer's agreement.

A design finding the author accepts can replace part of the change. Make
that rewrite before the line-level fixes it would discard.

When the two reviewers conflict, such as a guard that quality calls
unneeded and correctness calls required, decide by observed behavior and
record both ids with the evidence.

Update the ledger. Re-run checks and `git diff --shortstat <base>`. If
review grew the diff, cut first. Do not agree just to end the loop.

## 4. Next round

Start one only if budget remains and a correctness blocker or should is open,
a suspicion is unsettled, behavior code changed, or approval does not cover
the current behavior diff. A test-only fix recorded under Budget is none of
these. Round 2 and later run only correctness, which checks the quality
fixes too. Use a fresh `delegate_task` for each. Send each its
round 1 brief, the whole ledger (`fixed:` / `disagree:` / `declined:` /
`follow-up:` + evidence), the same base diff, and the change since last round.

Tell correctness: its open ids, the suspicions sent to it, and changed code
only, with no design questions on code that did not change, the choices a fix
added or settled, and leftovers a fix created, such as a wrapper or check no
longer needed. A new finding on unchanged code is labeled `follow-up` unless
it is a bug. Do not re-raise declined ids. Mark old ids `resolved` or `still open: <reason>`.

Keep later briefs neutral. Send the diff and ledger, not your case for the
change. When a change relies on a guarantee, write "The author claims <X>;
verify it." Never ask a reviewer to confirm its approval.

## 5. Stop and ship

End in one of three ways:

- Agreed: correctness APPROVES the current behavior diff, every quality
  finding and suspicion is settled, and you have no concern of your own.
- Closed without approval: the budget ended, every correctness blocker and
  should is fixed, the rest is fixed or declined with evidence, every suspicion
  is settled, and you have no concern of your own. Verify each fix no round
  covers: the covering checks pass, and you observed the reported case fixed,
  or the same behavior before and after when the fix only restructures code.
  Record it as `fixed, not re-reviewed` and finish the task without asking the
  user.
- Stuck: the budget ended with a correctness blocker or should you could not
  fix, verify, or get the reviewer to drop, or with a suspicion you could not
  settle; such an item stays disputed after two replies; or you have a concern
  of your own you cannot resolve. Show both sides in 2-3 lines each. The user
  decides.

Budget end is not approval.

Do not push during the loop. Push after Agreed or Closed without approval only
if the user asked to push, ship, or update the PR. If you push to a PR, add
above the model blurb:

`Reviewed with loop-review: <N> rounds with <model>.`

List the models used. Add `on <effort>` only if verified. For Agreed,
append `<model> verdict: approved` naming the correctness reviewer that
approved the final behavior diff. For Closed without approval, omit the
verdict and name each fix no round covers in the report.

The approval covers only the reviewed diff. When behavior code changes
after the loop ends, whichever way it ended, such as a follow-up request, a fix
after approval, or a rebase conflict, review the change since the last reviewed diff in a new loop
with both reviewers before the next push or merge, within the per-PR total
under Budget. With that total spent, remove the approval verdict from the PR
body and judge the change as Closed without approval or Stuck. Send each its
round 1 brief, the previous ledger, and that change, scoped and worded as in
step 4, except that correctness questions the design of that change, then
update the review line to the total rounds. If the user asks to push or merge without that review,
remove the approval verdict from the PR body and tell the user which
change the approval does not cover.

Report: rounds, model, what each reviewer changed, diff size before/after,
fixed, `fixed, not re-reviewed`, declined, and follow-up findings with reasons,
choices still open for the user,
usage if exposed (else say not), pushed or not. Say when the change was treated
as visual and why.
