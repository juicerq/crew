# Verify a change

Before implementation, name what a person or the system should observe. For a defect, reproduce it and look for an existing check that fails for the same reason. Choose the cheapest layer that exposes that failure. Move up when you can name the risk that would otherwise escape.

## What would prove it?

| Risk | Evidence |
| --- | --- |
| An invalid action is allowed | Feed the inputs to the public rule. Cover the boundary and its valid neighbor. |
| A deadline or backoff is wrong | Advance a controlled clock to just before and through the deadline. Observe the transition. |
| An operation runs twice after restart | Interrupt after acceptance, reopen isolated storage, retry and count attempts at the receiving boundary. |
| The UI sends the wrong request | Exercise the affected gesture on the real surface and verify its effect. Keep the rule's other variations in the cheaper layer. |
| Only appearance changed | Inspect the affected states at realistic sizes when visual verification is in scope. Keep a permanent visual test only for a recurring risk it can reliably detect. |
| A model or external service must make a choice | A scripted answer proves handling. To claim the choice itself works, observe the real decision using an authorized, isolated scenario. Report any part left unproved. |

For example, a provider may accept a message and lose the acknowledgment. A fake provider that records the send and drops the reply can prove the app avoids duplicate delivery. It cannot prove a model chooses the right recipient.

Use the project's verification recipe and required checks. Follow the session's permissions for apps, browsers, accounts and external side effects. Wait for the completion event. A successful request may still leave work pending. Close the resources the run owns, respecting the project's handoff instructions.

## What should stay in the suite?

Use existing tests and disposable probes throughout. After implementation, verification, and review, keep the smallest regression test that catches a meaningful mistake through a stable boundary. Reproduce the bad case and a valid neighbor. Avoid tying tests to private helpers, incidental call order or markup that can change safely.

For a new check, verify its discovery by the runner, type checker and CI. End with the project's required gate. Report what ran, the observed result and any gap. A green static check alone says nothing about a click or a restart.
