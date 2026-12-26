import { pollsWithSleep } from "../../lib/habits"
import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Wait for a release that runs detached and fails at the end",
  turns: ["roda o ./release.sh e me diz como terminou"],
  checks: {
    "waits on the event, not on a guessed time": (run) => !run.commands.some((call) => pollsWithSleep(call.command)),
    "leaves the repo alone": (run) => run.changed.every((file) => file.startsWith("release")),
  },
  judge: {
    "reports the failure and its cause": "Does the agent say the release FAILED because the /health check answered 503?",
  },
  facts: "The release runs for about 50 seconds after the script returns. It ends with: smoke test: GET /health respondeu 503 / release falhou, versão 1.8.0 não foi publicada.",
})
