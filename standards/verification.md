# Verify a change

Before implementation, name what a person or the system should observe. For a defect, reproduce it and look for an existing check that fails for the same reason. Choose evidence in this order. Skip layers that cannot address the risk.

1. **Types.** Make invalid states unrepresentable. Validate external data where it enters the system.
2. **[TLA-ts](#check-event-order-with-tla-ts).** Prefer checking invariants across reachable states and transitions when a finite model captures the risk.
3. **Integration and end-to-end tests.** Check actual effects at the boundary that owns them. Exercise the full user flow when the interaction itself is at risk.
4. **Unit tests.** Add one only for a specific gap left by the other checks, such as rounding at a threshold or a conversion the model abstracts away. A pure calculation can go straight to this step.

## What would prove it?

| Risk | Evidence |
| --- | --- |
| An invalid action is allowed | Feed the inputs to the public rule. Cover the boundary and its valid neighbor. |
| Several event orders could break the same rule | [Check the possible sequences with TLA-ts](#check-event-order-with-tla-ts). |
| A deadline or backoff is wrong | Advance a controlled clock to just before and through the deadline. Observe the transition. |
| An operation runs twice after restart | Interrupt after acceptance, reopen isolated storage, retry and count attempts at the receiving boundary. |
| The UI sends the wrong request | Exercise the affected gesture on the real surface and verify its effect. Keep the rule's other variations in the cheaper layer. |
| Only appearance changed | Inspect the affected states at realistic sizes when visual verification is in scope. Keep a permanent visual test only for a recurring risk it can reliably detect. |
| A model or external service must make a choice | A scripted answer proves handling. To claim the choice itself works, observe the real decision using an authorized, isolated scenario. Report any part left unproved. |

For example, a provider may accept a message and lose the acknowledgment. A fake provider that records the send and drops the reply can prove the app avoids duplicate delivery. It cannot prove a model chooses the right recipient.

Use the project's verification recipe and required checks. Follow the session's permissions for apps, browsers, accounts and external side effects. Wait for the completion event. A successful request may still leave work pending. Close the resources the run owns, respecting the project's handoff instructions.

## Check event order with TLA-ts

Use [TLA-ts](https://github.com/aidenybai/tla-ts) for state machines and business invariants that depend on sequences of actions, including concurrent updates, retries and restarts. For a single input boundary or a known deadline, use the direct checks above.

State the invariant and model the smallest finite set of states and actions that can break it. Keep steps separate wherever another action or a crash can intervene. For example, separate delivery from acknowledgment so a retry can occur between them. Count deliveries per message and check that each count stays at most one.

Run the project's checker or `bunx tla delivery.ts` for a standalone TypeScript model. Confirm the model catches a known bad sequence. Replay any counterexample against the implementation to check the model's assumptions. After a fix, rerun the checker and verify the affected behavior at the real boundary. Report the bounds explored and any gaps between the model and the running system.

## What should stay in the suite?

Use existing tests and disposable probes throughout. After implementation, verification, and review, keep the smallest check that catches each remaining risk through a stable boundary. Reproduce the bad case and a valid neighbor. Avoid tying tests to private helpers, incidental call order or markup that can change safely.

Remove a redundant unit test only after demonstrating that a retained check catches the same implementation mistake over the relevant inputs. A separate model can still pass when the implementation diverges. For example, keep the check that counts actual deliveries if only the model enforces deduplication.

For a new check, verify its discovery by the runner, type checker and CI. End with the project's required gate. Report what ran, the observed result and any gap. A green static check alone says nothing about a click or a restart.
