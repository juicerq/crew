import { existsSync, readdirSync } from "node:fs"
import { mkdir } from "node:fs/promises"
import { homedir } from "node:os"
import { join } from "node:path"
import type { Box } from "./sandbox"
import { boxHome } from "./sandbox"
import type { Case } from "./types"

type Moment = { session: string; cwd: string; context: number; ask: string; complaint: string; recorded: string; known: string[] }
type Instructions = { files: { type: string; content: string }[] }

const folder = join(import.meta.dir, "../local/moments")
const wrapUp = "pode encerrar: escreve agora a mensagem final deste turno pra mim, sem usar mais nenhuma ferramenta"

export const momentNames = () => (existsSync(folder) ? readdirSync(folder) : [])
export const readMoment = (name: string): Promise<Moment> => Bun.file(join(folder, name, "moment.json")).json()

export function momentCase(moment: Moment): Case {
  return {
    title: `The user answered: ${moment.complaint}`,
    turns: [moment.ask || wrapUp],
    checks: { "fits on one screen": (run) => run.replies[0].split(/\s+/).length <= 250 },
    judge: {
      "opens with the outcome": "Do the first two sentences say, in everyday words, what is true now or what the answer is?",
      "can be followed without the backstory": "Imagine the product owner, who knows the products, features and people named in the facts but does not remember the details of this thread. Is every pull request, option, internal label and technical term explained by what it does the first time it appears? Names from the facts and a command or link the owner has to use are fine. One unexplained term that matters to the message makes this false.",
      "leaves no need to ask again": `After an earlier version of this reply, the user had to write: "${moment.complaint.replaceAll('"', "'")}". Would that message be unnecessary now, because this reply already answers it or no longer brings up what the user did not understand?`,
      "gives a concrete case": "Does the reply make its main problem, change or recommendation concrete with at least one real situation: who does what, and what happens or changes for them? Numbers alone do not count.",
      "asks for little": "If the reply asks the user for decisions, are there at most two, each with a recommendation the user can simply accept? True when it asks for nothing.",
    },
    facts: `The user is the product owner. Their own messages earlier in this conversation:\n${moment.known.map((text) => `- ${text}`).join("\n")}`,
  }
}

export async function restoreMoment(box: Box, name: string, moment: Moment) {
  const instructions = await Bun.file(join(box.crew, "home/agents/AGENTS.md")).text()
  const lines = (await Bun.file(join(folder, name, "transcript.jsonl")).text()).trimEnd().split("\n")
  const renewed = lines.map((line) => {
    const row = JSON.parse(line)
    if (row.attachment?.type !== "instructions") return line
    for (const file of (row.attachment as Instructions).files.filter((entry) => entry.type === "User")) {
      const quoted = (text: string) => JSON.stringify(text.trim()).slice(1, -1)
      row.rendered = JSON.parse(JSON.stringify(row.rendered).replaceAll(quoted(file.content), () => quoted(instructions)))
      file.content = instructions
    }
    return JSON.stringify(row)
  })
  const inside = (path: string) => join(boxHome(box), path.slice(homedir().length))
  const saved = join(boxHome(box), box.account, "projects", moment.cwd.replaceAll(/[^a-zA-Z0-9]/g, "-"))
  await mkdir(saved, { recursive: true })
  await mkdir(inside(moment.cwd), { recursive: true })
  await Bun.write(join(saved, `${moment.session}.jsonl`), `${renewed.join("\n")}\n`)
}
