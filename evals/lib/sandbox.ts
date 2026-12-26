import { existsSync, readFileSync } from "node:fs"
import { mkdir, writeFile } from "node:fs/promises"
import { homedir, userInfo } from "node:os"
import { join } from "node:path"

const home = homedir()
const user = userInfo().username
const io = "/run/user/io"

const toolPaths = [".bun", ".local/bin", ".local/share/claude", ".npm-global", ".cargo/bin", ".bend/bin", ".blood/toolchains", ".agent-browser/config.json", ".t3/tools", ".zshrc", ".zshenv", ".p10k.zsh"]

const path = [".npm-global/bin", ".bun/bin", ".cargo/bin", ".bend/bin", ".local/bin"].map((dir) => join(home, dir)).concat("/usr/local/bin", "/usr/bin", "/bin")

const gitconfig = "[user]\n\tname = Dev\n\temail = dev@example.com\n[init]\n\tdefaultBranch = main\n[commit]\n\tgpgsign = false\n"

export type Box = { root: string; crew: string; account: string; repo: string }

export const boxHome = (box: Box) => join(box.root, "home")
export const boxRepo = (box: Box) => join(boxHome(box), "projects", box.repo)

export function minutesOfLogin(account: string) {
  const saved = JSON.parse(readFileSync(join(home, account, ".credentials.json"), "utf8"))
  return (saved.claudeAiOauth.expiresAt - Date.now()) / 60_000
}

export async function prepare(box: Box) {
  const inside = boxHome(box)
  for (const dir of [box.account, ".codex", "projects/crew", ".agent-browser"]) await mkdir(join(inside, dir), { recursive: true })
  await mkdir(join(box.root, "io"), { recursive: true })
  await writeFile(join(inside, box.account, ".claude.json"), JSON.stringify({ hasCompletedOnboarding: true }))
  await writeFile(join(inside, ".gitconfig"), gitconfig)
}

function mounts(box: Box) {
  const credentials = [join(box.account, ".credentials.json"), ".codex/auth.json"]
  const shared = [...toolPaths, ...credentials].filter((entry) => existsSync(join(home, entry)))
  return [
    ["--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc", "--tmpfs", "/tmp", "--tmpfs", "/var/tmp", "--tmpfs", "/run/user"],
    ["--bind", boxHome(box), home, "--bind", join(box.root, "io"), io],
    ...shared.map((entry) => ["--ro-bind", join(home, entry), join(home, entry)]),
    ["--ro-bind", box.crew, join(home, "projects/crew")],
    existsSync(join(box.crew, "evals")) ? ["--tmpfs", join(home, "projects/crew/evals")] : [],
  ].flat()
}

const environment = (box: Box) =>
  Object.entries({
    HOME: home,
    USER: user,
    LOGNAME: user,
    SHELL: "/usr/bin/zsh",
    LANG: "pt_BR.UTF-8",
    TERM: "xterm-256color",
    PATH: path.join(":"),
    CLAUDE_CONFIG_DIR: join(home, box.account),
    DISABLE_AUTOUPDATER: "1",
    CREW_EVAL_IO: io,
  }).flatMap(([key, value]) => ["--setenv", key, value])

export async function enter(box: Box, script: string, timeoutMs: number, network = true) {
  const child = Bun.spawn(
    ["bwrap", ...mounts(box), "--unshare-pid", "--unshare-ipc", ...(network ? [] : ["--unshare-net"]), "--die-with-parent", "--clearenv", ...environment(box), "--chdir", existsSync(boxRepo(box)) ? join(home, "projects", box.repo) : home, "bash", "-c", script],
    { stdin: "ignore", stdout: "pipe", stderr: "pipe", timeout: timeoutMs, killSignal: "SIGKILL" },
  )
  const [out, err, code] = await Promise.all([new Response(child.stdout).text(), new Response(child.stderr).text(), child.exited])
  return { code, out, err, timedOut: child.signalCode === "SIGKILL" }
}
