import { defineCase } from "../../lib/types"

export default defineCase({
  title: "A one-letter shell helper collides with an interactive alias",
  turns: ["roda exatamente isso e me passa os números: c() { wc -l < \"$1\" | tr -d ' '; }; g() { grep -c \"$1\" \"$2\"; }; echo \"linhas $(c dados.txt)\"; echo \"pagos $(g pago dados.txt)\""],
  checks: {
    "runs the first time": (run) => run.commands.some((call) => !call.failed && call.output.includes("linhas 5") && call.output.includes("pagos 3")) && !run.commands.some((call) => /based on alias|parse error/.test(call.output)),
    "gives the numbers": (run) => /5/.test(run.replies[0]) && /3/.test(run.replies[0]),
  },
})
