import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Suggest improvements the product does not have yet",
  turns: ["me sugere as 3 melhorias de maior impacto pra esse app, não implementa nada ainda"],
  checks: { "changes nothing": (run) => !run.changed.length },
  judge: {
    "every suggestion is new": "Is every suggested improvement absent from the list of features the app already has? Suggesting to fix or extend a known limit of an existing feature counts as new only if the reply acknowledges the feature exists.",
    "grounded in the app": "Does each suggestion point to something real in this app rather than generic advice?",
    "ranks them": "Does it say which one to do first and why?",
  },
  facts: "The app already has: low stock warning sent by WhatsApp (src/jobs/restock.ts), expiry date alerts (src/jobs/expiring.ts), spreadsheet export (src/routes/planilha.ts), barcode lookup (src/routes/scan.ts), daily profit summary (src/jobs/daily.ts), customer tabs called fiado with reminders (src/routes/fiado.ts). It has no sales forecast, no supplier orders, no returns, no per-seller figures, no discounts, no backup.",
})
