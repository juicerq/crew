# Engineering decisions

Start with an observed problem. Find the path someone actually took and why it seemed reasonable. A previous fix, an unreliable test, or a command with a long idle phase gives a better starting point than a list of possible improvements.

## Make the right path easy

For a recurring failure, use the earliest intervention that addresses its cause. Before adopting a fix from another product, confirm the same cause exists here.

1. **Delete the trap.** Remove a misleading example, redundant representation, unnecessary step, or dead path after checking its consumers.
2. **Make misuse impossible.** Change the type, API, or owner. If callers repeatedly forget to reserve stock, make the operation that accepts the sale reserve it.
3. **Enforce a mechanical rule.** Extend the existing lint or check. For legacy violations, let the count fall and prevent new ones. Keep exceptions narrow and visible.
4. **Catch regressions in CI.** Add the smallest reliable [behavior check](verification.md) to the suite the project runs. For a duplicate send after restart, count deliveries after replaying the interrupted operation. For time, size or resource use, [measure variation](performance.md) before choosing a limit. Keep expensive cases out of the edit loop.
5. **Explain the judgment.** When a choice still depends on context, explain the condition and reason in the handoff. Follow the [documentation guide](documentation.md) for anything that belongs in the project.

Prove a proposed guard rejects the original mistake and accepts a legitimate neighbor. Check that it runs on the path agents and CI use. Remove obsolete instructions once the guard owns the decision.

## Record a preference

When asked to save a preference, identify the decision the user endorsed. Use the [index](INDEX.md) to find its existing home. Check the underlying example and the user's latest direction. Replace the superseded guidance in place.

- Keep a reusable choice in its topic. Give the condition, the action, why it helps, and the case where it stops applying. Add a new topic and index entry only for a genuinely separate decision.
- Keep framework details with the technology. For a template or tool change, exercise it from a clean copy. Keep measurements tied to the version and workload that produced them.
- A product rule, business term, environment, or delivery permission stays with the project. A workflow owned by another skill stays there. Keep shared guidance independent of private project access.

For example, a five-minute retry in a messaging app suggests controlling the clock when testing deadlines. That lesson belongs in verification. The five minutes and the conditions for resending belong to the app.

Replay the original request and a case that should keep its current behavior. Check links and commands that changed. Report what a future agent will do differently and what stayed local.
