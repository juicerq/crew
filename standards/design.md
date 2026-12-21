# Product and interface

Trace the action through completion, including what the person can do if it fails. Show the latest state the system can confirm. An export can acknowledge a click immediately, show “Queued” when accepted and offer the file when ready. Calling it “Saved” on acceptance hides a later failure.

Use the product's own words, design system, components, motion and accessibility conventions. A dense operations screen, a conversation and a game can all make one decision easy to see. A visual choice from one product stays there unless the same constraint applies.

- Put the object, status and relevant action together. For a failed payment, show which payment failed, what happened and what a retry will do.
- Keep frequent paths short. Preserve the user's input and place after a recoverable error. Make duplicate or irreversible actions clear before commitment.
- Use realistic content. Check long names, slow responses, empty results and failures where they change the flow. Inspect keyboard focus, contrast and reduced motion for the affected interaction.

Use `frontend-design` when shaping a screen and `show-options` when the user wants to choose. Keep variants comparable by using the same data, viewport and state. Verify the [effect of a gesture](verification.md) separately from its appearance. Say which states were actually observed.
