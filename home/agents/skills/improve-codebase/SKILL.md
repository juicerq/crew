---
name: improve-codebase
description: The user requests structural simplification with the exact phrase "roda o improve codebase", alone or with a scope as in "roda o improve codebase no checkout".
---

Run only on a direct request using “roda o improve codebase”, `$improve-codebase` or `/improve-codebase`. Skip ordinary requests like “melhora esse código”, quoted examples and discussions of the skill itself.

Eliminate unnecessary complexity. Encapsulate the complexity that remains. Choose one structural change using the project's vocabulary and code conventions, including its `code-practices` skill or `CODE_STANDARDS.md` when available.

## Trace a real operation

Use the user's named path, feature, diff, PR or pain point. Without a scope, start with the current diff against the base branch and the code it touches. If that gives no useful lead, look at the most frequently changed paths over six months.

```bash
bash -o pipefail -c 'git log --since=6.months --name-only --format= | sed "/^$/d" | sort | uniq -c | sort -rn | sed -n "1,30p"'
```

Use history to choose where to read. Establish the problem by following a real operation from its callers through the code that owns the data and back to the observable result. Resolve unclear product concepts with [domain-modeling](../domain-modeling/SKILL.md).

## Eliminate compensating code

What design would have made this work unnecessary? Trace guards, fallbacks, retries, sleeps, repeated validation, state reconciliation and special cases to the condition each handles. Group workarounds by their common cause. A retry may cover a race we control or a real network failure. Keep handling failures the system can still encounter.

Identify the invariant, owner, data shape or boundary that would prevent the problem. For example, deriving a live cart total from its items removes every write that keeps the total in sync. A price charged at checkout is a historical fact and must survive later changes.

## Deepen modules

Which rules do callers still have to know? Look for callers that coordinate the same sequence across modules or need to understand an implementation to use its interface. Give each shared rule one owner behind a simpler operation.

Apply the deletion test to existing and proposed modules. Would removing the module force callers to reproduce a rule, manage a lifecycle or understand a protocol? If only the name of the call changes, the wrapper hides no decisions.

## Choose and show one change

Choose the change that removes the most unnecessary work or caller knowledge for its migration cost and risk. Either approach can stand alone. If the evidence supports no worthwhile change, explain what you found and stop.

Before editing, show only your chosen refactor in the user's language. Follow [HTML-REPORT.md](HTML-REPORT.md) for a compact before and after view. If visual output is unavailable, give the same explanation in chat. Never ask the user to choose among options.

## Implement and verify

Once the user can see the preview, proceed without waiting for confirmation unless they asked to review or approve first. Respect requests for analysis or design only.

Update the affected code and its callers. Exercise the original sequence and check that observable behavior is preserved. For a workaround, reproduce the triggering case and confirm no layer needs the compensation. For a deeper module, verify that callers no longer coordinate the rule. Report what changed, what you checked and any remaining uncertainty.
