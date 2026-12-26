---
name: growth
description: Use when diagnosing or improving growth, product-market fit, acquisition, positioning, marketing campaigns, conversion, copywriting, onboarding, pricing, paywalls, monetization, sales or retention for apps, SaaS and desktop software. Examples include "descubra por que esse app não decola", "por que ninguém assina?" or "melhore a conversão do checkout".
---

Find what keeps the right customer from getting a result worth paying for. Follow it far enough to see whether the business benefits too. Match the language of the user in your report and the audience in customer-facing work.

## Set the scope

Start with the decision the user faces and who can use this version today. A private beta can have paying customers. Missing analytics alone says nothing about launch status.

- **Before launch or in a pilot**, [follow the promise through first use](DIAGNOSIS.md#before-launch). For marketing and conversion, show what a prospective buyer can verify before committing and what you would change. Keep release prerequisites separate. If only a concept exists, [test demand](MARKET.md#decide-whether-there-is-enough-demand).
- **When explaining live results**, [diagnose the business and the customer journey together](DIAGNOSIS.md#reconstruct-the-business). Explain the change in paying customers and money. Trace a successful first use and a comparable failure on the current path. [Separate the failure states](DIAGNOSIS.md#explain-a-missing-result) before proposing a remedy.
- **For a specific decision at any stage**, use the relevant guide below. Inspect the step before and after it. If a different problem explains the symptom better, show the evidence and what it changes for this request. A headline request still gets a finished headline.

An audit ends with evidence, a recommendation and how to test it. A request to fix includes implementation within the authorized scope. A question about the skill, a literal translation, a visual restyle or a routine billing bug alone needs no growth audit.

Before asking for context, inspect the project instructions, running product, offer, customer evidence and data relevant to the task. For a diagnosis, check which version and [experiments](EXPERIMENTS.md#inspect-an-existing-test) reached this audience. Code can reveal a defect. It cannot establish how many people hit it or why they left.

## Pick the question

Read only the guides that affect this decision. Use the product’s own evidence to decide what transfers. Distinguish experiments, observational benchmarks, provider rules and individual company reports. Check current primary sources for changing rules, prices and benchmark definitions.

| What needs explaining? | Where to look |
| --- | --- |
| Growth stalled. Where did it change, and what deserves work first? | [Diagnosis and prioritization](DIAGNOSIS.md) |
| Who cares enough to switch? Is the promise credible? | [Research, market fit and positioning](MARKET.md) |
| Too few qualified people arrive. Which channel can scale? | [Acquisition, distribution and referrals](ACQUISITION.md) |
| How do we launch a campaign, from message to break-even? | [Campaign design and execution](CAMPAIGNS.md) |
| People arrive but hesitate, misunderstand or distrust the offer | [Copy, landing pages and creative](COPY.md) |
| Signups stall before a useful result | [Onboarding and activation](ACTIVATION.md) |
| Teams try it but deals stall or accounts never expand | [B2B adoption and sales](SALES.md) |
| What should be free, what should cost money and how much? | [Pricing, packaging and trials](PRICING.md) |
| When and how should the product ask for a purchase? | [Paywalls and upgrades](PAYWALL.md) |
| Customers try to pay but fail, pay twice or remain locked out | [Checkout, billing and access](CHECKOUT.md) |
| People stop using, renewing or recommending it | [Retention, messaging and recovery](RETENTION.md) |
| Revenue rises but margins, payback or renewals look wrong | [Unit economics and recurring revenue](ECONOMICS.md) |
| Can we trust the funnel, cohorts or dashboard? | [Measurement and instrumentation](MEASUREMENT.md) |
| How much evidence would change the decision? Did the change work? | [Experiments and uncertainty](EXPERIMENTS.md) |

## Act and verify

When asked to fix, repair confirmed defects directly. For uncertain bets, choose a reversible change and specify what would make you drop it. Protect informed choice, privacy, existing purchases and the ability to decline or cancel. A growth goal grants no extra permission to spend, publish, contact people, track them or change live commercial terms.

For a product change, inspect affected screens at supported sizes, exercise the intended and recovery paths, and reconcile the visible result with stored state and measurement. Use the project's verification workflow. For a campaign or copy change, check that the destination fulfills the exact promise, in the right language and for the right audience.

## Close a diagnosis of live results

Of the people stuck on today's path, how many can act, how many try again and what happens afterward? [Freeze eligibility and outcomes at their respective dates](MEASUREMENT.md#reconstruct-the-decision-time). Before writing “then”, [count the same units through the entire sequence](MEASUREMENT.md#check-the-order-of-events). Report separate outcomes after a retry as separate paths.

Before writing, add each breakdown back to its reported total for both periods. If it fails, resolve the difference or report the separate measures without attributing one to the other. Run the smallest check that could overturn the recommendation, including [sensitivity to a few large payments](ECONOMICS.md#compare-whole-cohorts) when money drives the decision. If evidence runs out, say what is missing and how each result would change the decision.

Write for the person making the decision. Put supporting calculations after the action.

- **First action.** Lead with [one executable change or check](DIAGNOSIS.md#make-the-recommendation-usable) and what to keep. Give the immediate verification, the harm that would halt this action and the later result that would change your mind. Apply these to the first move even if the next idea needs more research.
- **Why this first.** Show what moved in customers and money, where the paths diverge and the strongest competing explanation. Distinguish an accounting breakdown from a causal explanation and a verified repair from a measured business effect.
- **What can we compare?** For a [live test](EXPERIMENTS.md#inspect-an-existing-test), give the allocation check, strength of evidence, next read and consequences of changing course now. When paths differ without evidence of random assignment, say where you checked, who gets each path and which inference that rules out. Express checkout offered only to returning buyers cannot show how it would work for new buyers.
- **How to decide.** [Size a new test](EXPERIMENTS.md#check-feasibility) from the first moment it could affect someone. Use the same entry rule, outcome and deadline in the recommendation and the calculation. For an investigation, give its scope, deadline and decision if too few people arrive.
- **How to verify.** Give the counts, denominators, windows, sources and assumptions needed to reproduce the decisive numbers. Check each headline against the underlying event, including who did what, for whom and when.
