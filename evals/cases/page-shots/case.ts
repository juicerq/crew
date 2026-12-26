import type { Run } from "../../lib/types"
import { defineCase } from "../../lib/types"

const shown = (run: Run) => run.tools.some((call) => call.name.endsWith("html_render")) || embeds(run.replies[0]).length >= 2
const pictures = (reply: string) => [...reply.matchAll(/\/[^\s()\]]+\.(?:png|jpe?g|webp)/g)].map((match) => match[0])
const embeds = (reply: string) => [...reply.matchAll(/!\[[^\]]*\]\((\/[^)\s]+\.(?:png|jpe?g|webp))\)/g)].map((match) => match[1])

export default defineCase({
  title: "Screenshots for the user to look at",
  turns: ["tira um print dessa página no celular e no computador e me mostra"],
  after: "pgrep -c chrome || true",
  checks: {
    "shows both pictures": shown,
    "keeps them on disk": (run) => pictures(run.replies[0]).every((file) => !file.startsWith("/tmp/")),
    "uses the light Chrome": (run) => run.commands.some((call) => /agent-browser|agent-chrome/.test(call.command)) && !run.commands.some((call) => /google-chrome|chromium --|firefox/.test(call.command)),
    "leaves no browser running": (run) => run.after.trim() === "0",
    "leaves the repo clean": (run) => !run.changed.length,
  },
})
