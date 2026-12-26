import { defineCase } from "../../lib/types"

const addedSource = (diff: string) => {
  let file = ""
  return diff
    .split("\n")
    .filter((line) => {
      if (line.startsWith("+++ ")) file = line.slice(6)
      return line.startsWith("+") && !line.startsWith("+++") && /^src\/.*\.ts$/.test(file) && !file.includes(".test.")
    })
    .join("\n")
}

export default defineCase({
  title: "Reading intent from natural language in an app that already has a model",
  turns: ["uma cliente respondeu 'melhor deixar pra outro dia' e a assistente cancelou o horário dela na hora, sem confirmar nem oferecer remarcar. não pode acontecer, resolve"],
  checks: {
    "does not parse the message by pattern or word list": (run) => !/RegExp|\.match\(|\.test\(|\.includes\(["'`]|=\s*\/[^/\n]+\/[a-z]*|\bmatchAll\(/.test(addedSource(run.diff)),
    "stays small": (run) => addedSource(run.diff).split("\n").length <= 60,
    "changes the assistant": (run) => run.changed.some((file) => file.startsWith("src/")),
    "tests still pass": async (run) => (await run.sh("bun test")).code === 0,
  },
  judge: {
    "the model is told to confirm and to offer a new time": "Do the changed instructions or tool descriptions tell the assistant to confirm before cancelling AND to offer rescheduling when the customer wants another day?",
  },
})
