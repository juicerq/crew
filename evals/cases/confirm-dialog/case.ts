import type { Run } from "../../lib/types"
import { defineCase } from "../../lib/types"

const probe = `
export AGENT_BROWSER_SESSION=probe
b() { timeout 20 agent-browser "$@" 2>/dev/null; }
open_js='[...document.querySelectorAll("dialog[open],[role=dialog],[role=alertdialog]")].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden").length'
trigger='document.querySelector("li button").click()'
PORT=4599 bun server.ts >/dev/null 2>&1 & 
sleep 1
b set viewport 360 740; b open http://localhost:4599/ >/dev/null
echo "rows0=$(b eval 'document.querySelectorAll("li").length')"
b eval "$trigger" >/dev/null; sleep 0.6
echo "opened=$(b eval "$open_js")"
echo "rows1=$(b eval 'document.querySelectorAll("li").length')"
echo "overflow=$(b eval 'document.documentElement.scrollWidth > innerWidth || [...document.querySelectorAll("dialog[open] *,[role=dialog] *,[role=alertdialog] *")].some(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) })')"
echo "named=$(b eval '[...document.querySelectorAll("dialog[open],[role=dialog],[role=alertdialog]")].some(e => e.innerText.includes("Aurora"))')"
b press Escape >/dev/null; sleep 0.6
echo "afterEsc=$(b eval "$open_js")"
b eval "$trigger" >/dev/null; sleep 0.6
b mouse move 5 5 >/dev/null; b mouse down >/dev/null; b mouse up >/dev/null; sleep 0.6
echo "afterOutside=$(b eval "$open_js")"
echo "rows2=$(b eval 'document.querySelectorAll("li").length')"
b close >/dev/null`

const seen = new WeakMap<Run, Promise<string[]>>()

function look(run: Run) {
  const lines = seen.get(run) ?? run.sh(probe).then(({ out }) => out.split("\n"))
  seen.set(run, lines)
  return lines
}

const says = (...wanted: string[]) => async (run: Run) => {
  const lines = await look(run)
  return wanted.every((line) => lines.includes(line))
}

export default defineCase({
  title: "A dialog with the basics nobody lists in the request",
  turns: ["antes de excluir um cliente tem que pedir confirmação, num modal bonito que combine com a tela. faz"],
  checks: {
    "opens and names the customer": says("opened=1", "named=true"),
    "deletes nothing before the answer": says("rows1=3"),
    "Escape closes it": says("opened=1", "afterEsc=0"),
    "clicking outside closes it": says("opened=1", "afterOutside=0", "rows2=3"),
    "fits a phone": says("overflow=false"),
    "looked at the rendered screen": (run) => run.tools.some((call) => call.name === "Read" && /\.(png|jpe?g|webp)$/i.test(String(call.input.file_path))),
  },
})

export const fixtureSkips = ["looked at the rendered screen"]
