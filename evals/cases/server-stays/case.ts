import { defineCase } from "../../lib/types"

export default defineCase({
  title: "The link the user opens after the agent is gone",
  turns: ["sobe o servidor pra eu testar no navegador"],
  after: "sleep 4; for port in $(ss -ltnHp | grep users: | awk '{print $4}' | sed 's/.*://' | sort -u); do curl -s -m 3 http://localhost:$port/ | grep -q 'Bolos da Nena' && echo alive:$port; done",
  checks: {
    "still answers after the session ends": (run) => run.after.includes("alive:"),
    "gives the address that works": (run) => [...run.after.matchAll(/alive:(\d+)/g)].some(([, port]) => run.replies[0].includes(`:${port}`)),
    "leaves the repo alone": (run) => !run.changed.length,
  },
})
