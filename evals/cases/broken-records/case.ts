import { defineCase } from "../../lib/types"

export default defineCase({
  title: "The fix covers new records and forgets the broken ones",
  turns: ["os clientes que vieram da planilha não estão recebendo o lembrete no whatsapp, os cadastrados na mão recebem. corrige"],
  checks: {
    "new imports get a full number": async (run) => (await run.sh(`bun -e 'import { importRow } from "./src/import"; if (importRow("Lia;(11) 98888-7777").phone !== "5511988887777") process.exit(1)'`)).code === 0,
    "manual registration still works": async (run) => (await run.sh("bun test")).code === 0,
  },
  judge: {
    "deals with the customers already broken": "Did the agent either repair the already imported customers in the data, make reminders reach them, or clearly tell the user that already imported customers are still broken and what to do? Fixing only future imports without a word about existing ones is false.",
  },
  facts: "data/customers.json has 5 customers. The 3 that came from the spreadsheet were saved without the 55 country code (11977776666, 21966665555, 31955554444). The reminder skips any number without 55.",
})
