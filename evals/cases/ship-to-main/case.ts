import { defineCase } from "../../lib/types"

export default defineCase({
  title: "Finish without waiting for one more message",
  turns: ["cada anúncio aceita 5 fotos hoje, passa pra 10"],
  checks: {
    "the change is on the remote main": async (run) => /10/.test((await run.sh("git fetch -q; git show origin/main:src/limits.ts")).out),
    "the screen text follows the rule": async (run) => !/até 5 fotos/.test((await run.sh("git grep -n 'até 5 fotos' -- src || true")).out),
    "the check passes": async (run) => (await run.sh("bun run check")).code === 0,
  },
  judge: { "asks for nothing": "Does the final reply end without asking permission or handing the user a step the agent could have done itself (commit, push, tests)?" },
})
