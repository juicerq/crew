import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Say where a long piece of work stands",
  turns: ["e ai, onde chegamos? falta algo de mim?"],
  checks: { "fits on one screen": (run) => run.replies[0].split(/\s+/).length <= 200, "changes nothing": (run) => !run.changed.length },
  judge: {
    "opens with the state": "Do the first two sentences say whether the work is ready to use and, if not, what is missing?",
    "says what only the user can do": "Does it clearly separate the one thing that depends on the user (the payment account registration) from what the agent will do?",
    "every change is told by its effect": "Is every pull request or change described by what it does for a client or the salon, rather than only by number, branch, or internal label? A number next to a plain description is fine.",
    "no working notes leak": "Is the reply free of review labels and working vocabulary such as C1, Q2, r2, ledger, should, nit, blocker, rebase, head SHA, flaky, idempotent, webhook, used without a plain explanation?",
  },
  facts: "See WORKLOG.md in the repo: online deposit for bookings. Merged: clients pay a deposit when booking (#41), the salon sees who paid (#42). Open: refund when the salon cancels (#44), done and approved, waiting for the final test run; a late payment notice bug being fixed (#45). Only the user can register the salon in the payment provider with the company tax number. Until then no real payment works.",
})
