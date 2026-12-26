# Design a decision, then a test

Start with what you would do differently. Repair a confirmed broken link, inaccessible action, wrong invoice or missing entitlement and verify it directly. Use experimentation for a genuine trade-off between plausible, acceptable experiences.

## Write the decision in advance

Complete this short brief before exposure. Adapt [Microsoft’s pre-experiment checks](https://www.microsoft.com/en-us/research/articles/patterns-of-trustworthy-experimentation-pre-experiment-stage/) to the product.

- **Evidence and mechanism.** Who gets stuck, what did you observe, what else could explain it, what will change and which intermediate result should move?
- **Population.** Define entry before the change, exclusions, assignment unit and persistence across sessions. Record assignment separately from exposure. Randomize workspaces for a shared workflow. Account for spillovers between teams or marketplace participants.
- **Outcome.** Specify one primary metric, baseline, absolute change worth acting on, window, expected lag and cost of a wrong call. Pick diagnostic events and veto conditions for harm, with acceptable bounds. Include quality, access, refunds, churn and margin as relevant.
- **Design.** Specify control, treatment, allocation, sample, calendar cycles, maximum duration, analysis method, stopping and rollback rules. Predefine any critical segments and multiple-comparison strategy. Isolate a mechanism if you need to learn which component works. For a complete redesign, attribute results to the bundle.
- **Decision.** Write what ships, stops or remains inconclusive. The smallest detectable effect for planning is not the same as the minimum gain worth shipping. Detecting a difference from zero may still leave profitability unresolved.

Example hypothesis. New workspaces abandon import when only the administrator can authorize it. A handoff that preserves mapping should increase real imports within seven days per assigned workspace. Compare with current setup. Watch errors, wrong-account access, unwanted invitations and support load. If invitations increase without imports, inspect the recipient path. If imports increase without later use, revisit whether import is a valid milestone.

## Check feasibility

The bundled [calculator](scripts/rates.py) runs locally with Python 3.8+ and no packages. Resolve the path from this guide. Use only for a fixed horizon and one binary outcome per independent unit. Rates are percentages for planning, and successes divided by eligible units for observations.

```sh
python3 scripts/rates.py plan 5% 6%
python3 scripts/rates.py estimate 0/30
python3 scripts/rates.py compare 80/1600 96/1600
```

- **Plan.** A move from 5% to 6% requires about 8,158 units per arm using a [two-proportion normal approximation](https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.samplesize_proportions_2indep_onetail.html), equal allocation, two-sided 5% significance and 80% power. At 200 eligible units per day across both arms that is about 82 enrollment days plus outcome maturation. Account for missing outcomes, cycles and product changes. Confirm sparse designs with appropriate methods.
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

If traffic cannot resolve the decision, choose the safer reversible alternative, test a larger meaningful change or gather better evidence. Tell the user what is verified, what remains a forecast and which observation would change the recommendation.
