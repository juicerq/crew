# Ask for a purchase at the right moment

Reproduce the exact entry, including source, task, plan, account, store, region, currency and offer eligibility. Compare what the user was promised with the offer returned by the provider and the next screen. If customers accepted the offer but lost access, go to [checkout](CHECKOUT.md).

## Choose the moment

| What is true? | Candidate placement | Protect |
| --- | --- | --- |
| A visitor knows the job and can evaluate proof before using the service | Upfront terms with a representative sample, preview or demo | Transparency before install or effort, sign-in and restore |
| Value is hard to judge before seeing personal output | Show a meaningful preview, explain the paid step before work starts | Saved input, truthful sample limits and a route back |
| A useful free job leads to a distinct premium need | At an explicit premium action or a visible usage threshold | Advance notice, continuation of the free job and the pending action |
| A team needs approval or has exhausted a shared allowance | At the account boundary, with a request for the right owner | Existing rights, who gets charged and the path for non-admins |
| Silence, refusal or expiry | Return to the task, a usable free state or a clear explanation of what remains accessible | No repeated trap, lost drafts or invented urgency |

An early wall changes the audience that experiences the product. A later wall selects motivated survivors. Compare all eligible entrants from **before** the placements diverge. [RevenueCat’s cross-app comparison](https://www.revenuecat.com/state-of-subscription-apps-2026/) observes higher early paid conversion among hard-paywall apps. Category, acquisition intent, free distribution and selection can all differ. A rule to put every wall first does not follow.

## Review the offer as a contract

Check the rendered screen, platform confirmation, account page and receipt together. Before asking people to proceed, make these answers apparent.

1. What exact task or result becomes available? Show it in context. Explain which limit triggered the offer and what happens to the work already done.
2. Which option is selected, what is included, who may use it and for how long? Distinguish usage, seats, platform and update limits. Give a reason for a recommendation. With many variants, simplify comparison along meaningful differences. [One meta-analysis](https://academic.oup.com/jcr/article-abstract/37/3/409/1827647) found large variation in choice overload. [Later work](https://insight.kellogg.northwestern.edu/article/what-predicts-consumer-choice-overload) points to complexity, uncertainty and difficulty. There is no universal plan count.
3. What is due now, on what date does a trial or offer end, what full amount and currency will be billed, how often and under what renewal terms? Show any introductory term and subsequent price. Keep a monthly equivalent secondary to the annual amount billed. Bind displayed terms and action to the same current product and eligibility.
4. What does the action do next? Name a trial, purchase or review accurately. Keep decline, close or return clear. If access requires payment, say so. Make purchase restoration, existing sign-in, cancellation instructions, applicable terms, support and privacy reachable.
5. Can someone understand and act on those terms with large text, a small screen, assistive technology or another locale? Check scrolling, sticky actions, contrast, focus and reading order. A floating button must not cover the price or decline path.

Before implementation or release, recheck the current [Apple subscription rules](https://developer.apple.com/app-store/subscriptions/), [Google Play policy](https://support.google.com/googleplay/android-developer/answer/9900533?hl=en) and the rules for the actual storefront, purchase route and market. Treat [the FTC’s examples of hidden terms and cancellation barriers](https://www.ftc.gov/news-events/news/press-releases/2022/09/ftc-report-shows-rise-sophisticated-dark-patterns-designed-trick-trap-consumers) as patterns to remove. No fake social proof, hidden annual debit, obstructed exit or false trial eligibility.

[Defaults can steer choice](https://business.columbia.edu/sites/default/files-efs/citation_file_upload/when-and-why-defaults-influence-decisions-a-meta-analysis-of-default-effects.pdf) because people read a preselection as advice or simply keep it. Check whether customers notice the billing period, can change it easily and would choose it with full understanding. If needs differ substantially, ask for an explicit choice. Inspect accidental long commitments and refunds alongside annual uptake.

## Write and test the states

Illustrative Brazilian Portuguese for a reporting product. Here a verified eligible customer starts on 10 May, the first charge is 17 May, renewal is annual and the provider confirms these terms. Derive actual dates, locale, cancellation conditions and prices at runtime.

> **Envie o relatório toda segunda, sem refazer os filtros.**
>
> Pro anual · Relatórios agendados para até 5 destinatários.
>
> Hoje, R$ 0. Em 17 de maio, R$ 288. A assinatura se renova por R$ 288 por ano até você cancelar.
>
> **Iniciar 7 dias grátis** · Continuar no plano grátis
>
> Gerenciar ou cancelar assinatura · Restaurar compra

For a returning customer with no trial, remove every free-trial claim, state the immediate amount and use “Assinar por R$ 288 ao ano” if that is what the action authorizes. If the next step only reviews terms, label it accordingly. For a lifetime desktop license, replace renewal language with devices, edition, update rights and transfer conditions.

Test unavailable prices, changing selection, expired eligibility, stale discounts, a current subscriber on another device, pending transactions, declined payments, dismissal and return. When the provider cannot confirm the terms, show retry or another safe path. After purchase or restore, verify the exact gated job resumes with the correct account and no duplicate action.

## Decide whether a change helped

Trace eligibility, assignment, successful offer load, actual visibility, selection, checkout, confirmed trial or purchase, first money collected, usable access, renewal and refunds. Keep people who never saw a successfully loaded wall in the assigned population. Diagnose by placement and journey. Use [mature contribution per entrant](ECONOMICS.md), paid and retained use, refunds, complaints and lost sharing. Do not optimize trial starts in isolation.

[Mimo’s account of explaining trial timing](https://www.revenuecat.com/blog/growth/optimize-funnel-metrics-mimo/) connects offer clarity to plan mix and later value. In [FitnessAI’s reported test](https://www.revenuecat.com/blog/growth/paywall-tests-grow-app-revenue/), both placement and video changed. Treat that result as evidence about a bundle. For this product, choose an [experiment](EXPERIMENTS.md) that can answer the disputed decision.
