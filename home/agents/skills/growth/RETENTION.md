# Explain why people return or leave

Define the next occasion on which a satisfied customer should need the product. A tax filing tool may succeed once a year. A backup service may work for months without a visit. Reopening a broken flow can inflate daily activity.

## Measure recurrence honestly

Choose a meaningful start, a separate return event, the unit, timezone and a fixed observation horizon. Estimate cadence from real jobs, including people who never repeat. [Usage intervals among repeaters](https://amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-interpret-usage) can inform a hypothesis but omit people who did not come back.

- **Daily or weekly behavior.** Measure the share repeating the valuable action on a specified day or within a defined week. Show depth and quality beside it.
- **Episodic work.** Use another eligible occasion, repurchase, successful export, upgrade, recommendation or support burden. If opportunities are invisible, say so. Conditioning only on people who return to the app hides losses.
- **Background service.** Measure ongoing coverage, successful jobs, errors caught and recoverability. Separate visits prompted by failure from successful service.
- **Subscriptions.** Keep behavioral return, voluntary renewal intent, actual paid renewal and revenue retained separate. Compare like billing intervals and eligible renewals. Upcoming annual renewals are unknown. Show unresolved retries separately.

Day 7, days 7 through 13, any return by day 7, and a return on or after day 7 through day 30 answer four different questions. Use mature cohorts and a common end for the last measure. [Amplitude’s calculation guide](https://amplitude.com/docs/analytics/charts/retention-analysis/retention-analysis-calculation) shows how denominators change. Plot by start cohort and age. Check whether a flat aggregate hides poor recent starts or an old group of loyal customers.

## Explain a rise in exits

Group cycles by scheduled renewal date, including early payers. Allow the same follow-up under comparable billing and grace rules. Separate first renewals, later cycles, returns after a gap and changes of contract. Count opportunities due, paid continuations, lapses and unresolved cases. A recurring payment mandate and a manual renewal involve different actions.

Define the event before counting it. A second payment could be a replacement purchase. Match the next invoice to the contract to measure renewal. When only repeat payment is known, report that. Label estimated due dates and [freeze eligibility before later refunds](MEASUREMENT.md#reconstruct-the-decision-time).

For continuous access, merge overlapping or touching coverage periods under the product's grace rules. Carry the furthest end forward. Three passes for the same service covering days 1–30, 5–10 and 25–60 give uninterrupted access through day 60. Classify that exit once, using the same end date for the total and its segments. A return after a gap starts a new period.

For mature periods, exits equal opportunities due times the lapse rate. If 100 of 500 lapse, then 180 of 600, applying the earlier 20% rate to 600 gives 120 exits. Volume accounts for 20 additional exits and the rate difference for 60. Repeat within comparable segments to check mix. Neither number estimates what a fix would recover.

Within lapses, separate explicit stop requests still in force from the rest. Absence of a request leaves intent unknown. Cross [billing evidence](CHECKOUT.md#verify-renewals-and-plan-changes) with useful activity **before** expiry. When activity stopped earlier, [trace the missing result](DIAGNOSIS.md#explain-a-missing-result) before adding a reminder.

## Match the intervention to the loss

| Pattern | Check first | Action to test |
| --- | --- | --- |
| Early cliff | Failed first result, accidental or incentive-driven acquisition, poor promise match | Fix the [first task](ACTIVATION.md) or change the audience |
| Value once, no second occasion | One-off need, seasonality, difficult re-entry or repeating setup | Choose a more fitting [business model](PRICING.md), preserve work or prepare the next real job |
| Long-running decline | Quality, reliability, team turnover, lost integration or replacement | Compare recent failing jobs with successful ones. Restore continuity, ownership and trust |
| Cancellation around the first bill | Trial confusion, missing result, affordability or unrecognized charge | Clarify the [offer](PAYWALL.md), inspect activation and invoice errors, improve reminders |
| Usage continues, collection fails | Expired method, authentication, hard decline or provider outage | Separate [payment recovery](CHECKOUT.md) from voluntary churn |
| Paid, no visible activity | Background value, another team member, prepaid term or inertia | Verify outcomes and make renewal, pausing and exit understandable |

For a repeated job, find its natural cue, smallest useful action, visible payoff and what makes next time easier. Saving a reusable mapping after the first import may beat adding reminders. [Duolingo tested separating a daily goal from keeping a streak](https://blog.duolingo.com/improving-the-streak/). The transferable idea is to remove a barrier to meaningful practice. A streak for occasional tasks can pressure people to do work they do not need.

## Estimate who can act

Rebuild the [eligible audience at the trigger](MEASUREMENT.md#reconstruct-the-decision-time). Apply role, consent, cancellation and success exclusions for that intervention. Count how many could encounter the proposed surface while the action would still help. Check what already reaches them, including [experiments in progress](EXPERIMENTS.md#inspect-an-existing-test).

For example, of 90 stalled accounts, 10 have opted out of the proposed help. If only 24 of the remaining 80 visit the relevant screen before expiry, an in-app change alone could have reached at most those 24 on the observed path. Check how many visitors could actually resolve the issue. Compare an earlier trigger by rebuilding eligibility there. A larger reachable group alone cannot establish lift. Keep all assigned accounts, including nonvisitors, in a trial randomized at eligibility.

## Write a lifecycle intervention

Specify the triggering state, audience and exclusions, expected next action, allowed channel, timing in local time, frequency cap, expiry, deep link, suppression rule, measurement and owner. Check user preferences and authorization. Keep essential service notices separate from marketing. Use [platform guidance for notifications](https://developer.apple.com/design/human-interface-guidelines/managing-notifications) and [mail provider requirements](https://support.google.com/mail/answer/81126?hl=en) for the actual audience and sender.

Example for an import that stops on three unmapped columns.

> **Faltam 3 colunas para concluir a importação**
>
> Suas escolhas ficaram salvas. Confira as três colunas pendentes para terminar.
>
> **Continuar importação**

Send only if those facts remain true, the channel is allowed and the recipient can resolve the issue. Recheck at send time. Suppress after success, deletion, changed access or a newer message for the same job. Avoid exposing sensitive details on lock screens. Resume the exact task after sign-in. If a defect caused the failure, fix it first.

For optional campaigns, compare eligible recipients with a [randomized holdout](https://www.braze.com/docs/user_guide/audience/global_control_group). Keep mandatory, transactional and safety messages intact. Measure incremental completed jobs, subsequent return, opt-outs, complaints and channel fatigue. An [experiment on tailored notifications](https://pubmed.ncbi.nlm.nih.gov/30497999/) measured engagement in the following 24 hours. That horizon cannot establish durable retention. [Field experiments on email personalization](https://www.gsb.stanford.edu/faculty-research/working-papers/personalization-email-marketing-role-non-informative-advertising) measured leads as well as opens. Test a useful detail against a generic message with the same offer, using only information people expect you to use. [Mail privacy features](https://support.apple.com/guide/icloud/use-mail-privacy-protection-mm90f7d05c96/1.0/icloud/1.0) can obscure opens. Do not infer inactivity or trigger reminders from unopened status alone.

## Handle loss and recovery

Make cancellation easy to find and finish. Show effective date, remaining access, exports, next billing state and confirmation. Keep the reason optional. Offer pause or downgrade only where it solves the stated problem, with restart terms and an unobstructed exit. Follow a sample through the next billing date. Watch repeat cancellation attempts, support, disputes and refunds alongside saves.

For failed payments, distinguish retryable failures from those needing a different method or customer action. Use [provider-supported recovery](https://docs.stripe.com/billing/revenue-recovery/smart-retries) and one consistent billing path. Measure recovered invoices among eligible failures after a fixed window and continued paid use, net of fees and later reversals.

For win-back, identify what materially changed since departure. Match the remedy to the reason, preserve preferences and avoid discounting people who would return anyway. Compare durable paid return and contribution with a holdout. For expansion, verify broader customer value in [the account](SALES.md). Reconcile [gross retention, net retention and new business](ECONOMICS.md) before declaring a healthier base.
