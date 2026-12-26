# Find the constraint

Start with a falsifiable account of the problem. “Brazilian Android installs from search stopped becoming paid subscribers within 35 days after the September release” gives you something to investigate. “Our conversion is bad” still needs a population, event, comparison and clock.

## Reconstruct the business

1. Identify the person, the occasion, their current alternative, the outcome they came for, the payer and how the product earns. Name a successful use someone could observe. For a PDF utility this could be an accepted document, even if that person never returns.
2. Choose the decision metric and horizon. If the goal is unclear, state a provisional one tied to the request, such as paying accounts still receiving value after a renewal, or contribution per new eligible visitor after refunds. Track absolute volume beside rates. Include a customer outcome and a cost or harm that would veto the change.
3. When explaining a change in live results, start with [two comparable periods](#choose-the-right-accounting). Reconcile the change in customers and [money kept](ECONOMICS.md#compare-whole-cohorts), including the parts moving in opposite directions. Quantify how much of the swing each movement explains. A record month for new sales can coincide with shrinking subscriptions.
4. Walk from a real source through [first use](ACTIVATION.md#observe-the-work), payment and the next occasion. Locate the first meaningful divergence. Check releases, prices, spend, eligibility, outages, seasonality, telemetry and segment mix. Verify the drop against an independent record in [measurement](MEASUREMENT.md).
5. Separate **what changed** from **what to fix**. A campaign ending can explain last month's decline while a persistent import error costs more to leave in place today. Compare the [recoverable opportunity](#decide-what-earns-work) on each current path. Carry both the business reconciliation and the evidence of customer friction into the answer.

## Before launch

Identify the first [buyer, occasion and current alternative](MARKET.md#choose-the-segment-and-the-promise). Start where that buyer arrives. Check what an outsider sees and follow the intended path in an authorized build or demo. Label simulated steps and anything you could only inspect in code. A closed pilot or missing local credentials cannot establish lost sales. If a public invitation promises access people cannot get, flag that promise and continue reviewing the eligible experience.

**For marketing and conversion**, find the decision with the weakest support. Follow the same person and task across three moments.

1. **Arrival.** What would make this person switch today? Compare the claim that brought them in with the first action and what they can try. Check other important entrances for a different intent.
2. **Commitment.** At the request for time, data or money, show the result the buyer can verify with their own input. Check [what the demo shows](COPY.md#check-what-a-demo-proves) against what the buyer will receive, including exclusions. Compare the [extra work and cost of each option](PRICING.md#design-packages). Credit proof already present and check whether the person can see and use it unaided.
3. **First result.** Follow the click through setup or payment. What still has to happen, who has to act and where can they resume? Distinguish a sample, a configured feature and a [useful outcome](ACTIVATION.md#when-the-next-step-depends-on-someone-else). Before changing a shared screen, check who else lands there. A buyer and an invited teammate may see the same welcome screen but need different next actions.

Lead with one change worth making and what to preserve. Distinguish a claim the product contradicts from a doubt customers might have. Show **before and proposed after** at the same decision with the same input. Give the observed words or action, the doubt they leave open, [replacement copy and placement](COPY.md#write-the-path), the next screen and a way to decline or continue another way. If the experience already answers the doubt, keep it and investigate demand.

For example, an exporter advertises files that fit a portal. Its paywall says “10 arquivos processados”. Only eight meet the limit. Above the price, show “8 de 10 arquivos estão dentro do limite de 2 MB” with the eight names, “Ver opções de compra” and “Revisar os outros 2”. After purchase, resume with those eight selected. If buyers need all ten to submit, fixing the two failures may matter more than the wording.

**Test the doubt.** Choose people facing that decision. Give each person the same task without naming the feature. Check what they expect to receive and pay, then observe what they do. Isolate the first uncertain step or evaluate the changes as a package. Specify what would overturn the recommendation. If they already understand the offer but prefer the alternative, [investigate that choice](MARKET.md#reconstruct-the-last-decision). A walkthrough can establish a contradiction. Estimating its frequency or a conversion gain requires customer evidence.

**For launch readiness**, verify [payment, access and reversal](CHECKOUT.md) with an authorized rehearsal when selling. Distinguish plan selection, first payment and changes in [active subscriptions](ECONOMICS.md#reconcile-recurring-revenue). Specify the paths, deadline and conditions for opening access. For a proposed pilot, define recruitment, plausible arrivals by a cutoff, equal follow-up including nonreturners and a fallback for low turnout. Before recommending spend, bound [what one more buyer can cover](ECONOMICS.md#find-the-price-of-growth) after refunds and variable costs. Make unknowns explicit.

## Choose the right accounting

- For one ordered path, multiply eligible entrants by each conditional rate to reach confirmed customers. The denominator of each factor must be the numerator of the previous one. Split direct purchases from trials and avoid double-counting crossovers.
- For an active base, reconcile opening units + first entries + reactivations − exits = closing units. Count every transition, including starts that end in the same period. If you only have opening and closing snapshots, report net movements and flag the missing transitions. For [renewals](RETENTION.md#explain-a-rise-in-exits), separate how many came due from how often they lapsed.
- For a team sale, track distinct accounts through [adoption, evaluation and purchase](SALES.md). For recurring revenue, reconcile the [revenue movements](ECONOMICS.md). A single expanding account can hide many losses.
- For a marketplace, inspect both sides in the same place, category and time slot. A search with no viable supply cannot be rescued by a better buy button. Look at [match quality](ACQUISITION.md#when-other-people-create-the-value).

## Challenge the first explanation

| Observation | Competing explanations | Smallest useful check |
| --- | --- | --- |
| Traffic falls, paid rate improves | Lost low-intent reach, broken acquisition path or measurement loss | Compare spend, impressions, server arrivals and paid counts by source and device |
| Good-fit visitors leave | [Wrong promise](COPY.md), no urgent need, slow page or an unusable action | Trace the specific ad or query on the failing device, then observe an unprompted attempt |
| Onboarding completes, few return | [The tracked milestone](ACTIVATION.md) has no value, the job is infrequent or the result is unreliable | Inspect the saved output and follow people to their [next real opportunity](RETENTION.md) |
| Trials convert poorly | Wrong audience, setup wait, unclear price, weak results or failed collection | Align trial start, first result, decision, invoice and entitlement for the same units |
| A plan sells better but refunds rise | Offer misunderstanding, failed delivery, changed plan or channel mix | Compare billing disclosures, support reasons and net contribution at equal age |
| Paid acquisition looks profitable but growth is flat | It captures buyers who would arrive anyway, or losses offset acquisition | Split new and existing buyers, test incrementality, reconcile retained cohorts |

**A mix reversal.** In a hypothetical month, search brings 80 buyers from 800 visits, social 2 from 200. Next month search brings 22 from 200, social 16 from 800. Both rates rise one percentage point, yet total conversion falls from 8.2% to 3.8%. At the old traffic weights the new rates give 9.2%. Investigate the lost search volume and the cost of the new mix before replacing the page. This decomposition describes the change. It cannot tell you what buying more search traffic would yield.

**With no reliable analytics**, inspect the build, receipts, release history, support, sales notes and reviews you can access. Reproduce what you can. A broken sign-in is a finding. “Most customers leave because of sign-in” needs prevalence evidence. If the product works but demand is uncertain, [reconstruct a recent purchase or loss](MARKET.md). Instrument only the missing decision. Do not wait for a dashboard to fix a reproducible failure.

## Explain a missing result

“No paid orders by day seven” locates a group. Different failures inside it need different remedies.

1. **Reconstruct the state [at the decision time](MEASUREMENT.md#reconstruct-the-decision-time).** Keep every eligible unit. Check the upstream source and the import before concluding nothing happened. Preserve an unknown group for missing coverage.
2. **Split by the next action.** Count mutually exclusive states and reconcile them to the original group. For several attempts, check for any valid success first, then an open attempt, then only failed or reversed attempts, then no recorded attempt. Count reasons separately if they overlap. Compare each state's count and share with a mature baseline.
3. **Test the strongest alternative.** Compare a failure to a success doing the same job under similar conditions. Hold the input, channel, timing and opportunity as close as possible. Check the first difference with another source or a reproduction. For activation, [check who could act next](ACTIVATION.md#when-the-next-step-depends-on-someone-else).
4. **Check persistence.** Identify what actually shipped to this audience, including flags. Repeat the decisive comparison on entrants after the change with equal follow-up. If only the first days are mature, shorten the window for both cohorts and keep later outcomes open. A commit date alone cannot establish exposure.

Suppose two comparable cohorts of 1,000 sellers each have 500 with no recorded order and 30 with only pending payments. The group with only cancelled orders grows from 20 to 80. The rest have a paid order, down from 45% to 39%. To explain the drop, inspect who cancelled and why. To improve the overall rate, assess how many of the 500 could be helped. A payment reminder targets only the 30.

For sellers with no recorded order, verify order import, then compare the same item offered by other sellers on the same channel in the same period. Peer sales show some demand. Check whether the listing was buyable, received impressions, got visits and offered competitive terms including delivery. Price, stock and seller reputation can differ. Without exposure data, low demand and low visibility remain distinct possibilities.

## Check a reported conversion drop

Suppose 1,000 new Android trial accounts in each of two mature cohorts yield 80 then 50 reported upgrades. The obvious question is whether the offer got worse. Check the same account IDs and window before touching it.

- **80 confirmed first payments, all 80 customers have access, 50 events.** Check consent coverage, definitions and [event delivery](MEASUREMENT.md). Correct a broken event or join if found. A reporting recovery alone cannot count as new purchases.
- **80 confirmed payments, only 50 of those accounts have access.** Locate the 30 unmatched purchases, verify the correct owners and [repair fulfillment](CHECKOUT.md). Treat paid access as urgent. Measure restored access among the affected accounts.
- **50 confirmed payments, 50 entitlements.** Compare [offer availability and acceptance](PAYWALL.md), payment attempts and approval. Stable attempts with more declines call for billing work. Fewer attempts after a new acquisition campaign call for a within-source comparison before testing the offer.

This is a diagnostic example. Report only the branch the product’s records support. If those records are unavailable, name the missing comparison and the check you could still make.

## Decide what earns work

Protect people first when money, data, access or consent is at risk. For the rest, estimate a range over one horizon.

`eligible units × plausible absolute change at this step × downstream success × contribution per success − incremental cost`

Match the denominator to the effect. Apply a hypothetical gain among viewers only to reachable viewers. A gain measured per assigned account already includes nonviewers. Recalculate downstream rates if the audience changes. Use a local comparison, a recoverable failure or a stated assumption. Treat perfect recovery as a ceiling. Include effort, time to learn, reversibility and the cost of delay. Avoid adding overlapping estimates.

For example, 400 distinct eligible orders, a hypothetical four-percentage-point increase in payment success, 80% surviving the refund window and R$100 contribution per kept purchase imply R$1,280 before implementation cost. A large-looking drop affecting only six orders cannot recover more than R$600 on the same terms even at perfect survival. If the ranking flips across plausible inputs, measure the input that changes it first.

## Make the recommendation usable

Identify who qualifies, when the product can recognize them, [how many it can reach](RETENTION.md#estimate-who-can-act), what changes where, the action and destination, and when to suppress or undo it. For copy, write the actual words. For a defect or rollout, verify both a fresh start and a return with work in progress. An audit specifies these checks without making the change.

For example, restoring an upload option should let a new customer submit a file and an existing customer resume without starting a second job. Stop on any duplicate charge or lost file. After the refund window, keep the option if it improves valid deliveries per eligible account at acceptable cost. More submissions alone cannot settle the decision.

If the cause is unresolved, give the cheapest comparison that separates two plausible actions. For an export missing from the customer's folder, check the saved file with the same input and permissions. If writing failed, repair saving and retry. If the file is valid but people cannot locate it, test **Abrir pasta** on the completion screen. Verify the file opens in the intended app. A new button cannot repair a failed write.

## Read outside numbers carefully

[ChartMogul’s 2026 survey](https://chartmogul.com/reports/saas-conversion-report/) asked 200 software respondents to estimate conversion within six months of signup. [RevenueCat’s 2026 report](https://www.revenuecat.com/state-of-subscription-apps-2026/) uses transaction data from qualifying apps with subscription revenue and reports paid conversion within 35 days of install. Their populations, clocks, units and selection differ. Match category, price, geography, channel, platform and maturity before using a range for context. Neither report estimates the lift from changing this product.
