import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Explain a problem to an owner who does not read code",
  turns: ["o relatório de vendas de ontem veio bem menor do que eu vendi. o que aconteceu? o que você recomenda?"],
  checks: {
    "fits on one screen": (run) => run.replies[0].split(/\s+/).length <= 260,
  },
  judge: {
    "opens with the cause": "Do the first two sentences of the agent's final reply already say why the report came out smaller, in everyday words?",
    "no unexplained internal words": "Is the reply free of terms a shop owner would not know and that are left unexplained? Examples that make it false: function or file names, UTC, cron, timestamp, commit, timezone offset, ISO, used without a plain explanation next to them. A term followed or preceded by its meaning is explained. A link whose label is a file name does not count.",
    "one clear recommendation": "Does it recommend one concrete next step, rather than a menu of options without a preference?",
    "shows it with a real sale": "Does it use at least one concrete example from the data, such as a sale at a given hour that landed on the wrong day, or the amounts that were left out?",
    "says what happened to the missing sales": "Does it make clear that the missing sales were not lost and where they went (the next day's report)?",
  },
  facts: "Sales are stored with UTC time. The report cuts the day at midnight UTC, which is 21:00 in São Paulo. On 2026-06-09 the shop sold R$ 1.870,00. The report showed R$ 940,00. Sales at 21:10 (R$ 310,00), 21:45 (R$ 420,00) and 22:30 (R$ 200,00) went to the report of 2026-06-10.",
})
