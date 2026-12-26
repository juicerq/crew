# Follow the money through to usable access

Separate wanting the offer, submitting an order, payment confirmation, granting the right product and completing the original task. A click cannot prove a charge. A receipt cannot prove the customer got value.

## Find the first unequal count

Reconcile unique people or accounts, orders, payment attempts, confirmed payments, refunds and delivered entitlements for the same product and window. One customer may have several attempts and one order may produce several notifications. Inspect both missing and extra records. Use permitted test data, redacted IDs and provider sandboxes. Preserve existing billing rules until a commercial change is authorized.

| First break | Check | Repair and verify |
| --- | --- | --- |
| Selection → checkout | Stale offer, loading failure, wrong plan, country, currency, stock or role | Render a valid offer, explain unavailability, preserve selection across refresh |
| Checkout → submission | Unexpected total, required account, autofill, validation, unsupported method, mobile keyboard | Show the full obligation early, remove unnecessary fields, keep required review and retain safe input after errors |
| Submission → authorization | Decline, authentication, browser or bank handoff, regional support | Separate customer cancellation from technical failure. Give a safe next action and resume the order on return |
| Authorization → confirmed money | Pending settlement, expiry, delayed confirmation, failed capture, trial or zero-value invoice | Show real status and reconcile against the provider before another charge |
| Confirmed money → entitlement | Wrong account, missed event, fulfillment failure, stale cache or plan mapping | Repair idempotent delivery, restore or reconcile. Do not ask a paid customer to buy again |
| Entitlement → result | Controlled feature still blocked, wrong workspace or lost state | Verify the original action with the correct limits, persisted output and recovery |

[Baymard’s guest checkout findings](https://baymard.com/research-articles/make-guest-checkout-prominent) are a reason to test delayed account creation where purchases can still be recovered. If identity is essential for a shared license, explain why. Follow [W3C’s form feedback patterns](https://www.w3.org/WAI/tutorials/forms/notifications/) for specific, accessible errors and [review or correction before consequential transactions](https://www.w3.org/WAI/WCAG22/Understanding/error-prevention-legal-financial-data.html). Avoid recording payment credentials, bank details, session contents or raw personal data in analytics.

## Test the actual payment path

For web checkout, compare the customer-visible return with server confirmation. Close the tab immediately after authorization, refresh the return, retry after a timeout and simulate delayed, duplicated or reordered notifications in the test environment. Check provider state and the business record. [Stripe’s fulfillment guide](https://docs.stripe.com/checkout/fulfillment) covers delayed payments and repeat delivery. [Its event documentation](https://docs.stripe.com/webhooks) explains why ordering is unsafe to assume. Use the active provider’s supported verification and reconciliation mechanisms.

For a Brazilian buyer, distinguish an ordinary Pix charge from an authorized recurring mandate. With a pay-by-code flow, check same-device copy, bank switch, expiry, payment at the boundary and safe return. With recurring payment, verify authorization, schedule, status, revocation and the effect on the service contract. Check [Banco Central’s Pix Automático guidance](https://www.bcb.gov.br/pix-automatico) and [the provider’s actual support](https://docs.stripe.com/payments/pix) before offering it.

For mobile, test eligible and ineligible offers, already owned, pending, cancelled, interrupted, restored on a second device and refunded. Distinguish store identity from app identity. Verify what a family member or team member actually owns. Keep store confirmation, durable entitlement, analytics and visible access consistent.

For installed software, follow download, supported OS and architecture, package trust, install, first launch, license delivery, activation, offline use, reinstalls and device transfer. Check email delays, opening on another device and losing the browser session. A receipt link that only works in the purchase browser is a delivery defect. Confirm purchase scope after an update or downgrade.

## Verify renewals and plan changes

For a missed renewal, identify the exact contract, cycle, invoice and payer. A charge near the expected date is a candidate match. Check for replacement contracts, retries and changes of method. Keep ambiguous matches separate.

| Claim | Evidence needed at that time |
| --- | --- |
| Charge created | A matching billing record with amount and due date |
| Payment possible | An open charge on an eligible contract, a valid method and a working path for that payer during the payment window. For automatic collection, check the mandate and schedule. |
| Customer reached the step | Evidence of the relevant screen or control being displayed to that payer. Message delivery alone cannot establish this. |
| Payment attempted | A linked submission. Separate confirmed failures and their reasons from pending or unknown outcomes. |
| Renewal succeeded | Confirmed payment applied to the intended cycle and continued usable access |

Report only the states supported by evidence. Reproduce the payer's route in a test environment when possible. Today's successful replay cannot establish past availability. With invoice records alone, report “charges recorded” and leave availability, exposure and intent unknown.

Build a small state table for the provider and the product policy. For each state record money collected, access until, next action and what the customer sees. Check the transitions that could explain the loss.

- Trial → first invoice, including extra approval required, a failed charge or no payment method. Separate invoiced, collected and nonzero paid. [Stripe’s lifecycle events](https://docs.stripe.com/billing/subscriptions/webhooks) provide one mapping.
- Renewal failure → retry or required action → recovered, suspended or expired. Entitlement rules can change by state. For example, [Google Play distinguishes grace from account hold](https://developer.android.com/google/play/billing/lifecycle/subscriptions).
- Cancellation now versus at period end. Confirm renewal status and actual access cutoff, including reversal before expiry. A request to stop renewal need not mean immediate lost access. Check [provider cancellation behavior](https://docs.stripe.com/billing/subscriptions/cancel).
- Upgrade, downgrade or seat change. Check current and next invoice, tax, currency, discounts, usage resets, credits, unpaid invoices and [proration behavior](https://docs.stripe.com/billing/subscriptions/prorations). Preview before commitment.
- Refund, reversal or dispute. Reconcile net money and access per policy. Check support and measurement receive the correct status without a second fulfillment.

Report a verified repair with the before-and-after order state, expected number of charges and grants, and usable result. Name untested production methods or store behavior. A sandbox pass establishes behavior in that environment. Estimate prevalence and [measure any conversion change](MEASUREMENT.md) separately.
