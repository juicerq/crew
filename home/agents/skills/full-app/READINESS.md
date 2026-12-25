# Check the whole app

A council scores the whole app. The members and how to start them come from [council](../council/SKILL.md). This file decides what they judge and when the check ends. Each member uses its own copy of the app and changes no code. In every round, each one finishes the whole walk, so the round that ends the check is also the final walk. If only one member can run, a fresh agent on another model does the second walk.

## Prepare

- Freeze a commit whose checks pass. Give each member a copy of it, with its own rehearsal server, data and clock, so one never sees what the other did. When a copy needs an emulator or a native build, build once, start the second member only after the first reports, and return the emulator or simulator to its clean state between them, clock included.
- Drop the topics the app does not have, such as money and the presentation page when it does not earn, or the other side and most of trust when only its owner uses it. For that app, read the scale for one person instead of a thousand. Add the topic that decides this app's success if the list lacks it.

## Topics

1. **The promise.** The walk from start to end, with nobody helping the app. Whether the best work went to the pain this person has most often, compared with what the rivals already do.
2. **First minutes.** A stranger understands what it is, reaches something useful, and knows the price before giving effort.
3. **Every day.** What the person does again and again, including on a busy day and out of order: undo, correct yesterday, plan far ahead.
4. **The other side.** Whoever takes part without choosing the app, such as a guest, a client or a partner. They always learn when something that concerns them changed.
5. **Look.** Cool, modern and impeccable, not only tidy, in every state at 320 px, at phone size and on a computer.
6. **Ease and accessibility.** Focus, names for screen readers, contrast, large text, keyboard.
7. **Words.** Every sentence is true, says what to do next, and sounds like a person.
8. **Trust.** Privacy, terms, who sells, contact, deleting the account, a lost phone, and what a hostile visitor or script can do.
9. **Data.** Offline, two devices at once, a lost answer, a copy outside the machine and its restore.
10. **Speed.** Opening and the main action on a slow phone and a slow network.
11. **Ready to run.** Publishing and going back, errors that reach someone, release signing, and no path of the real build that leads to a fake.
12. **Money.** Paying, being refused, paying twice, refund, whether this person would pay, and whether the app counts what tells if it earns.
13. **Presentation page.** It sells the whole promise, shows the price, starts the app at its first action, claims nothing the app does not do, and works from where the visitors come, such as a search result or a shared link.

## Brief for each member

Give the promise, the walk, who uses the app, the look the user picked, what was left out on purpose and why, how to open the copy and move its clock, and the topics. Do not give your opinion or the other member's. Ask them to use the app before reading its code, and to answer with:

- A score for each topic, on this scale:
  - **10**: nothing to change.
  - **9.5**: you would put it in front of a thousand people tomorrow. Only details remain.
  - **9**: one modest gap that some people meet.
  - **8**: a gap many people meet, or a severe one that few meet.
  - **7 or less**: something prevents the launch or makes people leave.
- For each topic under 9.5, what holds it there, worst first: what happens, to whom, how often, what they did or read that proves it, and the smallest change that solves it. No finding without evidence.
- What only the user can provide, apart, without lowering the score. The repository must be ready to receive it.
- Any topic missing from the list that would decide whether the app succeeds.
- What they did not check.

## Decide and repeat

Reproduce each finding before fixing it. Fix what [earns work](SKILL.md#what-earns-work). A new capability needs more than a score: it enters only when the promise fails without it. A finding against something the user chose goes to the user with its evidence, and their choice stands.

Later rounds receive the earlier findings, what you fixed and what you declined with the reason, and look first at the fixes. Score again only the topics under the bar and those the changes touched.

The check ends when every member that ran gives at least 9.5 to every topic, when a round leaves nothing that earns work, or after 5 rounds and one last recheck of what the fifth changed. When the same gap holds a topic after two real fixes, stop working on it and continue with the others.

Report each topic with its last scores, what holds the ones under 9.5 and what you recommend for them, any member that could not run, and any fix nobody rechecked. The user decides whether to accept a topic under 9.5.
