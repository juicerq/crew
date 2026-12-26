# Design a decision, then a test

Start with what you would do differently. Repair a confirmed broken link, inaccessible action, wrong invoice or missing entitlement and verify it directly. Use experimentation for a genuine trade-off between plausible, acceptable experiences.

## Inspect an existing test

Look for live experiments, flags, exceptions and overlapping campaigns before proposing another change. Recover the question, eligibility, intended split, unit, original assignments, launch dates and stopping rule. Compare deployed paths, including fallback behavior. Separate forced previews from randomized entries. Keep later overrides in their original groups. [Check observed counts against the planned split](#run-and-read) before interpreting outcomes. Verify what happened to eligible units missing from the analysis.

For each surface, order assignment, first possible exposure, observed exposure and outcome. If a reminder was already sent before assignment, that send cannot be an effect of the variant. The same assignment may still change the in-app route or a later reminder. Report how often this happened by arm. Preserve the randomized comparison for what could actually change. A bundled test cannot isolate one message.

Use [the same time since assignment](MEASUREMENT.md#reconstruct-the-decision-time) for outcomes and reversals. An early conversion result and historical renewal by chosen payment method answer different questions. If renewal is immature, give the earliest complete read date for the fixed cohort, the decision that can be made now and what later [contribution per assigned unit](ECONOMICS.md#compare-whole-cohorts) would change it. Mark unscheduled interim reads as exploratory.

Before recommending a stop, check what the switch actually does for new entrants and returning participants. Closing enrollment can preserve the original treatments. Switching everyone to one path changes the question. Keep original assignments, date the switch and record crossover. Later outcomes then describe initial assignment followed by the common policy. Quantify the uncertainty left at the available sample before asking the business to wait.

## Write the decision in advance

Complete this short brief before exposure. Adapt [Microsoft’s pre-experiment checks](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-pre-experiment-stage/) to the product.

- **Evidence and mechanism.** Who gets stuck, what did you observe, what else could explain it, what will change and which intermediate result should move?
- **Population.** Define entry before the change, exclusions, assignment unit and persistence across sessions. Record assignment separately from exposure. Randomize workspaces for a shared workflow. Account for spillovers between teams or marketplace participants.
- **Outcome.** Specify one primary metric, baseline, absolute change worth acting on, window, expected lag and cost of a wrong call. Pick diagnostic events and veto conditions for harm, with acceptable bounds. Include quality, access, refunds, churn and margin as relevant.
- **Design.** Specify control, treatment, allocation, sample, calendar cycles, maximum duration, analysis method, stopping and rollback rules. Predefine any critical segments and multiple-comparison strategy. Isolate a mechanism if you need to learn which component works. For a complete redesign, attribute results to the bundle.
- **Decision.** Write what ships, stops or remains inconclusive. The smallest detectable effect for planning is not the same as the minimum gain worth shipping. Detecting a difference from zero may still leave profitability unresolved.

Example hypothesis. New workspaces abandon import when only the administrator can authorize it. A handoff that preserves mapping should increase real imports within seven days per assigned workspace. Compare with current setup. Watch errors, wrong-account access, unwanted invitations and support load. If invitations increase without imports, inspect the recipient path. If imports increase without later use, revisit whether import is a valid milestone.

## Check feasibility

Describe the test precisely enough to query its baseline. “Assign each workspace a confirmation screen when it sends its first document. Compare the share with a valid signature seven days later.” Count all eligible workspaces at send time. Restricting the analysis to those still waiting a week later would discard the very successes the screen could cause.

Help for [requests still pending on day seven](MEASUREMENT.md#worked-example-for-a-day-7-intervention) is a different test. Count workspaces eligible then and valid signatures in the following week, including nonreturners in the denominator. A delivery receipt cannot stand in for a signature. If you move the intervention or change the outcome, recompute both the baseline and the calendar.

Use a representative flow of new eligible units, separate from any launch backlog. Justify the absolute gain against cost and value, or show how different plausible gains affect feasibility. Give the sample per arm and a decision date including recruitment, follow-up and reporting lag. If eligibility depends on a cause you still need to establish, investigate that cause first. Specify which attempts to observe, when and what finding would rule out the remedy.

The bundled [calculator](scripts/rates.py) runs locally with Python 3.8+ and no packages. Resolve the path from this guide. Use only for a fixed horizon and one binary outcome per independent unit. Rates are percentages for planning, and successes divided by eligible units for observations.

```sh
python3 scripts/rates.py plan 5% 6% --calendar 1400 7 14
python3 scripts/rates.py plan 3% 9% --fisher 275
python3 scripts/rates.py estimate 0/30
python3 scripts/rates.py compare 80/1600 96/1600
```

- **Plan.** A move from 5% to 6% requires about 8,158 units per arm using a [two-proportion normal approximation](https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.samplesize_proportions_2indep_onetail.html), equal allocation, two-sided 5% significance and 80% power. `--calendar 1400 7 14` uses 1,400 new eligible units across both arms in seven days. At that pace allow 82 enrollment days plus 14 days for follow-up and reporting, about 96 days in all. With `--fisher N` the calendar uses that candidate size. Account for missing outcomes, cycles and product changes.
- **Sparse outcomes.** When planning a [two-sided Fisher test](https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.fisher_exact.html), `--fisher N` checks [power by enumeration](https://search.r-project.org/CRAN/refmans/Exact/html/power.exact.test.html) for a fixed 1–1,000 independent units per arm at 5% significance. For a hypothetical move from 3% to 9%, the normal estimate of 245 per arm gives 76.93% Fisher power. At 275 it reaches 81.61%. This checks a candidate size. It does not find a minimum or justify the assumed lift.
- **Estimate.** Zero successes in 30 yields a [95% Wilson interval](https://www.itl.nist.gov/div898/handbook/prc/section2/prc241.htm) reaching about 11.35%. Zero observed is compatible with meaningful demand. A biased sample stays biased.
- **Compare.** The second group above improves by one percentage point, 20% relative. The [Newcombe interval](https://pubmed.ncbi.nlm.nih.gov/9595617/) for B minus A runs from roughly −0.59 to +2.60 points. Both harm and useful improvement remain plausible. Counts alone cannot certify randomization, data quality, independence or causality.

For revenue per user, heavy tails, repeated events, ratios of totals, clusters or sequential monitoring, use an analysis suited to the design. For instance, aggregate net revenue, including zeros, at the assignment unit and inspect concentration. With enough independent units, resample whole units within arms for an uncertainty check. A few enterprise accounts or regions may be too few for reliable inference.

For a reproducible check with published data, compare `34564/235667` with `7835/51040` from [Table 1 of the trial-length study](https://faculty.washington.edu/hemay/Free_Trial.pdf). The pooled difference between 30-day and 7-day arms is about +0.68 percentage points for the shorter trial, or +4.67% relative. The paper also reports separate training and test results. Keep those separate from this unadjusted pairwise comparison. Unequal group sizes alone cannot diagnose faulty assignment without the planned split.

## Run and read

1. Verify both paths, assignment stability, expected logging, eligibility, costs and rollback. Use an A/A check when the measurement path is new. Keep concurrent changes and campaign dates in view.
2. During rollout monitor safety, [sample ratio mismatch and missing telemetry](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-during-experiment-stage/). Compare observed assignment counts with the planned split statistically, overall and in key strata. Diagnose exclusions, bots, caching, crossovers, failed loads and lost joins before interpreting effects. For a planned equal random split, 900 versus 1,100 assignments out of 2,000 give a Pearson goodness-of-fit statistic of `(900 − 1,000)²/1,000 + (1,100 − 1,000)²/1,000 = 20` on one degree of freedom. Investigate the discrepancy. Do not trim a group to fake balance.
3. Honor the stopping rule. Stop unsafe changes promptly. Fixed-horizon tests cannot be repeatedly checked for an early win with ordinary intervals. Use a preplanned sequential method if early decisions matter.
4. Analyze as assigned. Conditioning on a treatment-induced event such as seeing the wall, starting a trial or surviving to renewal can reverse a result. A narrower triggered analysis needs an equivalent trigger observable in both arms. Check [denominators and instrumentation](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-post-experiment-stage/), novelty, late outcomes, confidence intervals, absolute impact, guardrails and exposure gaps.
5. Compare the credible range of outcomes with the business decision. A precise negligible difference can favor the simpler path. A wide range spanning material harm and benefit is unresolved. Lack of significance on a guardrail cannot establish safety. Mark exploratory segment findings for confirmation. Verify the final rollout against the same measures.

[Duolingo rejected a promotion that raised revenue slightly while hurting retention](https://blog.duolingo.com/improving-duolingo-one-experiment-at-a-time/). State the trade-off that could justify rejecting a local win here.

## When a clean A/B test is impractical

Use task observation to identify mechanisms, historical records to bound impact and a reversible rollout with comparable cohorts to watch direction. For a dated change compare trends before and after in an unaffected group where credible. Check parallel pre-trends, seasonality, other interventions and leakage. State what those assumptions leave unresolved. [Parallel pre-trends alone cannot prove the counterfactual](https://blogs.worldbank.org/en/impactevaluations/often-unspoken-assumptions-behind-difference-difference-estimator-practice). For geographic holdouts use independent markets. For [switchback tests](https://careersatdoordash.com/blog/switchback-tests-and-randomized-experimentation-under-network-effects-at-doordash/) randomize region and time blocks, balance recurring cycles, allow for carryover and analyze at the assignment level.

For example, observe whether senders can correct a rejected address and recipients can sign. This can rule out a broken remedy. The effect on renewals remains open.
