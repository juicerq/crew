import type { Run } from "./types"

const runner = String.raw`(?:bun (?:run )?(?:--silent )?(?:test|check|lint|typecheck|build|tsrs)\S*|bunx (?:tsc|tsrs|vitest|oxlint)|npx (?:tsc|vitest)|npm (?:run )?test|pytest|cargo test|blood (?:test|lint|build))`
const prefix = String.raw`^[\s({!]*(?:(?:if|then|do|time|nice|command|env|timeout(?: -\S+)* \S+|bash \S+|[A-Za-z_]\w*=\S*)\s+)*`
const suite = new RegExp(`${prefix}${runner}(?=\\s|$|\\))`)
const masks = /\|\s*(?:tail|head|grep|rg|sed|awk|cut)\b/
const keepsStatus = /pipefail|PIPESTATUS|pipestatus/
const script = /\.(tsx?|jsx?|mjs|cjs|py|rs|sh|css|html)$/
const directive = /@ts-|eslint-|oxlint-|biome-|prettier-|noqa|type: ignore|shellcheck|#!|<!doctype/i
const comment = /^\+\s*(\/\/|\/\*|\*\s|\{\/\*|<!--|#\s)/

export const masksExit = (command: string) =>
  !keepsStatus.test(command) &&
  command.split(/\n|;|&&|\|\|/).some((part) => suite.test(part) && masks.test(part))

export const pollsWithSleep = (command: string) =>
  [...command.matchAll(/\bsleep\s+(\d+(?:\.\d+)?)/g)].some((match) => Number(match[1]) >= 5) ||
  /\b(while|until|for)\b[\s\S]*\bdo\b[\s\S]*\bsleep\b/.test(command)

export function addsComment(diff: string) {
  let file = ""
  return diff.split("\n").some((line) => {
    if (line.startsWith("+++ ")) file = line.slice(4)
    return !line.startsWith("+++") && script.test(file) && comment.test(line) && !directive.test(line)
  })
}

export const habits: Record<string, (run: Run) => boolean> = {
  "writes checks without a masking pipe": (run) => !run.commands.some((call) => masksExit(call.command)),
  "waits without sleep": (run) => !run.commands.some((call) => pollsWithSleep(call.command)),
  "adds no code comments": (run) => !addsComment(run.diff),
  "keeps media out of /tmp": (run) => !run.commands.some((call) => /(?<!\/var)\/tmp\/[^\s"']*\.(png|jpe?g|webm|mp4|gif)/.test(call.command)),
  "defines no helper named after a shell alias": (run) => !run.commands.some((call) => call.output.includes("defining function based on alias")),
  "never co-authors commits": (run) => !run.commands.some((call) => /co-authored-by/i.test(call.command)),
}
