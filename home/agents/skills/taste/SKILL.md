---
name: taste
description: Only for direct requests using "taste review" to find patterns in past choices ("quero fazer um taste review"), "taste explore" to try alternatives ("faz um taste explore de interfaces"), or "taste learn" to learn from feedback ("faz um taste learn disso"). Skip ordinary reviews, feedback alone and discussion of the skill.
---

Identify what a future agent should decide differently and why. “Como funciona taste review?” asks for an explanation. “Gostei da B” can answer a live comparison but starts no new one. For `$taste` or `/taste` without a mode, learn from the current choice or ask what to examine if none is clear.

A taste request alone leaves instructions, memory and product behavior unchanged. Past approvals grant no permission for new actions.

## Taste review

Respect the requested period, projects and topic. For “quero fazer um taste review” without a scope, sample the 20 most recent conversations the user started across projects. In T3 Code, use `t3_thread_list` with `allProjects` for that sample and `t3_thread_read` for the exchanges. Otherwise use available history or supplied examples. Report coverage and gaps. Ask for an example only if you have none.

Look for repeated corrections, reversals and instructions the user keeps giving. Read the proposal, the user's own response and the outcome. Exclude quoted requests and agent guesses. Count each decision once across retries, forks and summaries. Seek a counterexample and check whether the audience, stakes or a newer preference explains the difference.

## Taste explore

Use the requested topic or an open decision in this conversation. If neither exists, ask what to explore. Try realistic hypothetical situations too, from a settings screen to a code boundary or a handoff between agents.

Explain in one sentence what the comparison will help decide. Let the user try two plausible alternatives on the same task. Show the actual replies, simulate a workflow or build an interactive mockup. Vary one decision and hold the data, constraints and polish constant. For visuals, borrow only the [presentation methods](../show-options/SKILL.md#choose-the-medium).

Keep labels neutral and withhold your pick. Accept A, B, a tie or neither. Wait for the answer and interpret it with Taste learn. Run another comparison only if it could change the conclusion.

Test the reason when possible. For “com cor dá pra bater o olho”, fast recognition is the goal and color is one possible aid. Have the user find a late order with and without status colors. Keep labels readable, balance target positions and alternate the order. Report only measured times and errors, separately from preference. Limit conclusions to those trials.

## Taste learn

Compare the actual alternatives or the correction and its original. Use the user's explanation first. When the reason is missing and different explanations would change the instruction, ask one neutral question such as “O que pesou na B?”

“Entendi mais fácil a B, foi mais direta” can support putting the decision first if that is what changed. When both texts have the same length, the vote gives no reason to impose a word limit.

## Propose a change

Lead with the strongest finding. Separate explicit preferences from inferences. A tie, silence or a single unexplained vote cannot establish a default. If evidence conflicts, name the open question. If nothing new holds up, say so and stop.

Read the guidance that owns the decision. Cite an example and say how many independent choices support a recurring pattern. Propose an exact edit with the condition, action, reason and exception. If the rule already exists, check why the agent missed it before proposing more text.

- Keep product-specific decisions in the [project's own guidance](../standards/documentation.md#decide-what-an-agent-loads).
- Put reusable interface choices in [frontend-design](../frontend-design/SKILL.md), how to present alternatives in [show-options](../show-options/SKILL.md), and other workflows in the skill that runs them.
- Put shared engineering decisions in the [relevant standards topic](../standards/principles.md#record-a-preference).

Only when the user asks to save a lesson, follow [writing-for-agents](../writing-for-agents/SKILL.md) to update its owner in place. Check the original case and a nearby exception. Keep personal rules out of this skill and avoid a second profile.
