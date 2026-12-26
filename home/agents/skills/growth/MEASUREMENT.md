# Establish what happened

Start with the decision a number will change. Look for an existing reliable record. A new event is worth adding when it distinguishes explanations the current data cannot resolve.

## Define the metric in words

Make the population and clock explicit. For example, “Of first-time self-service workspaces eligible in March, what share made a first successful, nonzero subscription payment within 30 elapsed days of eligibility?”

- Unit and stable key. Decide between person, install, workspace, organization, opportunity, invoice, order or job. Keep event counts separate from distinct units.
- Entry rule, cohort start, exclusions known at entry, channel, identity policy and attribution window. Distinguish a first entry from a re-entry. Preserve the original campaign and assignment through signup where permitted.
- Success condition and source of truth, sequence, deadlines, clock, timezone, observation cutoff and late-arrival allowance. Choose elapsed intervals or calendar periods explicitly. For refunds or renewal give the outcome enough additional follow-up.
- Numerator, denominator, handling of missing or duplicate observations, splits, competing routes, guardrails and what constitutes material improvement. A zero denominator is undefined. Keep unknown outcomes visible.

Validate identity with an anonymous visit followed by sign-in, two devices for one account, two people on one device, a shared workspace and logout. [Identity resolution is tool-specific](https://amplitude.com/docs/data/sources/instrument-track-unique-users). Avoid silently merging people, equating a device with a person or mixing users and workspaces. When linking is unavailable or prohibited, report separate bounded funnels and the size of the gap.

## Trace one record through the system

Follow the actual event producer, transport, raw record, transformation and chart. Attach each event to its transition. Reuse project names.

Trace the parties as well as the amounts. A buyer paying a marketplace, the marketplace releasing funds to the seller and the seller paying a service fee are different events. Verify the payer, payee and state transition before calling any of them a sale, payout or revenue.

| Fact | Producer and condition | Key check |
| --- | --- | --- |
| Eligible or assigned | Decision service before either path changes | One stable unit, cohort, condition, version and timestamp |
| Offer shown | Client when the selected offer is actually visible | Placement, plan, eligibility and load errors, including missing exposures |
| Useful result | Job or client confirming real successful output | Job ID, result class, exclusion of samples and repeats |
| Order attempted | Checkout records an attempt | Order and attempt IDs, method class, currency and quoted amount |
| Money collected or reversed | Authoritative billing record | Transaction and reversal IDs, amount in stated units, currency, effective time and original order |
| Access granted or revoked | Entitlement record and usable feature | Owner, product, scope and effective period |

Define required fields, types, event ID, occurrence and ingestion time, schema version, deduplication key and allowed states. [A tracking plan](https://segment.com/docs/protocols/tracking-plan/) can validate structure. It cannot detect a valid event fired at the wrong time. Replay success, error, dismissal, retry, refresh, duplicate, late confirmation, refund and restored access as relevant. Compare expected counts, order, stored state and the dashboard. Track missing joins and unknown source as their own categories.

Respect permitted purpose and consent. Minimize identifiers and retention, redact examples and limit access. Avoid personal content, raw filenames, full URLs with parameters, free-text payloads and payment details. Consent loss can change the observed sample. Compare coverage to permitted aggregates without trying to identify excluded people. For Brazil, check [ANPD guidance](https://www.gov.br/anpd/pt-br/assuntos/noticias-periodo-eleitoral/anpd-lanca-guia-orientativo-201ccookies-e-protecao-de-dados-pessoais201d) and the current requirements for the actual implementation.

## Build a cohort without dropping failures

Adapt this read-only SQLite example to the verified schema. The entry table has one first eligible row per workspace with source at entry. Times are UTC epoch seconds. The canonical payment table has successful, positive subscription collections. `:complete_until` marks the first instant for which ingestion could be incomplete. Verify that all earlier records have arrived. This measures first collection within the window for a new, unpaid population. Measure later refunds separately.

```sql
WITH eligible AS (
  SELECT workspace_id, entered_at, source
  FROM first_eligible_workspace
  WHERE entered_at >= :start_at AND entered_at < :end_at
    AND entered_at + 30 * 86400 <= :complete_until
),
outcomes AS (
  SELECT e.workspace_id, e.source, MIN(p.collected_at) AS first_paid_at
  FROM eligible AS e
  LEFT JOIN subscription_collections AS p
    ON p.workspace_id = e.workspace_id
   AND p.collected_at >= e.entered_at
   AND p.collected_at < e.entered_at + 30 * 86400
  GROUP BY e.workspace_id, e.source
)
SELECT source, COUNT(*) AS eligible, COUNT(first_paid_at) AS paid,
       1.0 * COUNT(first_paid_at) / COUNT(*) AS paid_rate
FROM outcomes
GROUP BY source
```

Keep right-side conditions in the join so people who never paid remain in the denominator. Check that eligible counts match the entry source and report excluded immature units. Deduplicate amounts by transaction before summing money. A many-to-many join between sessions and payments can count one purchase several times.

## Reconstruct the decision time

Keep three times separate. **Entry** starts the clock. **Decision** fixes who could have received the intervention using facts the system knew then. **Outcome** closes the follow-up for each unit. Record the snapshot, timezone and last complete instant for each source. If the snapshot changes between queries, rerun the comparisons on one basis.

Check the producer's precision. A timestamp always at midnight may encode a billing date. Use the source's calendar for dates, establish order with a linked attempt when possible and bound ambiguous ties. Seven local dates including entry differ from 168 hours. A settlement after assignment can belong to an order placed earlier. Count new orders separately when the claim concerns demand.

Use dated transitions or historical snapshots. A day 3 sale cancelled on day 9 was valid at day 7. An event from day 3 first imported on day 9 could not trigger help on day 7. When histories are missing, label the segment retrospective and identify what a live trigger would need.

**Audit the denominator too.** Look for filters on present status in the initial population and joins. Recompute the comparison without later changes. Suppose 100 buyers reach a renewal date, 30 renew and 20 nonrenewers receive refunds afterward. Starting with purchases still marked paid today reports 30/80 instead of 30/100. Show the difference when material. A later refund belongs in the longer financial follow-up.

For money kept in seven days, match each positive collection to its own completed reversals effective before that account's cutoff. Subtract partial refunds by amount. Keep later reversals for a longer, equally mature window. Show free access, cash, retained amount and usable access separately. A current payment status can silently include extra follow-up for older entrants.

### Worked example for a day 7 intervention

An e-signature service wants to help workspaces without a valid signed document. This [read-only SQLite query](scripts/signatures.sql) uses the entry table and UTC seconds above. It assumes complete, promptly recorded history, one request per send, one signature at most per request and a terminal void. Drafts have no send time. The decision uses events strictly before day 7. Visits in days 7 through 13 estimate the opportunity to show help. They never determine membership.

| State at the cutoff | What to check |
| --- | --- |
| `none_sent` | Did the sender have a document ready and permission to send? |
| `voided_only` | Why were all sent requests voided? Would retrying be appropriate? |
| `pending` | Can the intended recipient receive, open and sign a live request? |
| `signed` | Did the sender receive a usable signed copy? Suppress the signing prompt. |

The query requires complete follow-up for the historical estimate. A live decision uses only the first seven days. With delayed imports, check both event time and the time each transition became known. A workspace visit is an upper bound for an in-app prompt on a specific screen. Check actor and screen eligibility before projecting impact.

## Check the order of events

Suppose 40 workspaces got a document signed after resending and 12 upgraded after resending. How many upgraded after getting a signature? The two counts alone allow anything from zero to 12. To answer, count workspaces with a resend, a valid signature on that request and a later upgrade, in that order, within the window.

Check the [funnel settings](https://amplitude.com/docs/analytics/charts/funnel-analysis/funnel-analysis-how-amplitude-computes). For each step, find a qualifying event after the previous step. Taking the first timestamp of each type can miss a later valid path. Keep the task ID when the claim concerns the same task. If timestamps tie and no other record establishes order, show the ambiguity.

## Explain disagreement before interpreting movement

- Compare provider totals, internal records and product analytics on the same cohort and date basis. An invoice date and the original install date answer different questions. Inspect unmatched records in both directions.
- State what a missing event rules out. Finding a server request for every completed order verifies coverage among successes. Failures may happen earlier, go unlogged or expire sooner. Cross-check the failed path before inferring that nobody tried.
- Break out channel, release, device, region, tenure, plan and payer role using characteristics known at entry. Check event coverage, sampling, consent changes, bots, test accounts, currency units and backfills. Don't let a changed mix masquerade as a [product regression](DIAGNOSIS.md).
- Show counts and rates at equal maturity. If a new version affects what is logged, establish comparability or restart the baseline. Unresolved data quality can block a lift claim while leaving a reproducible product repair justified.
