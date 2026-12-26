# Check whether growth pays

Choose the decision, unit, currency, cost boundary and horizon first. A cash question, an accounting question and a product decision can have different answers. Use the company’s definitions and reconcile any alternative calculation. Do not present a planning estimate as booked revenue.

## Compare whole cohorts

For a route or offer, start before the first intervention. Count each eligible visitor, install or account once, including people who never pay. Use the same completed horizon for money, costs and returns. Accrue a provision or show sensitivity when material refunds or service costs are still outstanding.

When a forecast depends on an average, check which accounts and plans drive it. Recalculate the decision without the largest contributor or at a comparable plan mix. Keep the full result primary. If the choice flips, show both estimates and what evidence would resolve it. A one-off upgrade can dominate a small cohort's apparent renewal value.

| Measure | Calculation and interpretation |
| --- | --- |
| Collected revenue per entrant | Successful money collected, less refunds, reversals, pass-through tax and discounts not already netted, divided by eligible entrants. State how fees and currency conversion are handled. |
| Contribution before acquisition | Subtract applicable variable delivery, processing, store, usage, fulfillment, support, partner and incentive costs exactly once. Include costs of free users and failed jobs. Show total and per entrant. |
| CAC | Matched acquisition spend divided by new paying customers or accounts. State whether media only or fully loaded with creative, labor, tools and sales. Align the spend cohort with its sales lag. If no wins, show the cost and zero wins. |
| Payback | First age at which cumulative contribution before acquisition covers matched acquisition cost. Show cash and service-period views separately when timing differs. If the cohort has not reached payback, give the observed shortfall. |
| Incremental return | Additional contribution caused by a change, less additional acquisition and operating costs. Report the counterfactual and avoid subtracting spend twice. Attributed return alone cannot answer this. |

[RevenueCat’s realized LTV per customer](https://www.revenuecat.com/docs/dashboard-and-metrics/charts/realized-ltv-per-customer-chart) includes nonpayers and accounts for refunds. It still differs from contribution. [Stripe’s payback guide](https://stripe.com/resources/more/what-is-the-cac-payback-period) gives the simple steady-state calculation. For volatile or young cohorts use actual cumulative flows. Include renewal timing, usage variance, servicing and one-off implementation costs.

**Same reach, worse business.** Suppose both offers receive 1,000 eligible visitors over the same mature window. In A, 200 start and 20 pay. In B, 80 start and 16 pay. Conversion among starters doubles from 10% to 20%, while visitor-to-paid falls from 2% to 1.6%. If each payer contributes R$60 before acquisition and each starter costs R$1 extra, A leaves R$1,000 and B leaves R$880. B would need R$67.50 per payer just to match A. This is a sensitivity calculation. A causal verdict needs a valid comparison.

## Find the price of growth

Estimate the largest affordable cost of one more visitor from expected contribution at the chosen payback horizon, less the required surplus. If only buyers incur variable costs and each contributes R$80, a R$2 visit requires 2.5% paid conversion to break even. An extra R$0.40 in delivery cost for **every** visitor raises it to 3%. Include these costs only if not already in unit contribution.

For a marketplace separate gross merchandise value from platform revenue. Reconcile completed orders, effective take rate, refunds, payment costs, incentives on both sides and support. For software sold once, reserve for support and updates. For AI usage, inspect the distribution of cost per useful output across accounts, including unusually heavy accounts. Average margin can hide losses on the customers most likely to grow.

Model lifetime value from observed contribution by age per original customer, including churned customers in the denominator. Show realized value and any extrapolated tail separately, with conservative and optimistic assumptions about survival, expansion, costs and discounting. A shortcut based on monthly margin divided by churn assumes stable hazards and economics. It can explode for young cohorts or nonpositive net revenue churn. [Skok discusses these limitations](https://www.forentrepreneurs.com/ltv/). Do not impose a universal LTV/CAC ratio.

## Reconcile recurring revenue

Use contracted monthly recurring value at consistent exchange rates. Normalize an annual R$1,200 recurring contract to R$100 MRR. Keep cash collection, nonrecurring setup, perpetual licenses and uncommitted consumption separate. State treatment of discounts, pauses, delinquency, cancellations pending expiry and variable usage. Do not count the same account’s plan replacement as both a full churn and a new sale.

One consistent snapshot convention uses an opening set of paying accounts. For each opening account compare final recurring value with initial value. Classify a drop to zero as churn, a smaller positive value as contraction, and an increase as expansion. Track accounts absent at opening that finish paid as new or reactivated. Keep within-period starts and losses visible separately. With `S` for opening MRR,

- `Ending MRR = S − churn − contraction + expansion + reactivated + new`
- `GRR = (S − churn − contraction) / S`
- `NRR = (S − churn − contraction + expansion) / S` for this fixed opening cohort
- `Logo retention = opening accounts still paying at close / opening accounts`

Use positive magnitudes for losses and mark an empty denominator undefined. Some systems [include reactivation in NRR](https://help.chartmogul.com/article/143-chart-net-mrr-retention). [Gross retention](https://help.chartmogul.com/article/142-chart-gross-mrr-retention) excludes expansion. Reconcile account definitions, timing, currency and movements before comparing reports.

With R$100k opening MRR, R$12k churn, R$3k contraction, R$20k expansion, R$2k reactivation and R$10k new, ending MRR is R$117k. GRR is 85% and fixed-cohort NRR is 105%. Inspect concentration and lost logos before describing retention as strong. For renewal decisions, also show accounts due and renewed by contract vintage, separately from the snapshot.
