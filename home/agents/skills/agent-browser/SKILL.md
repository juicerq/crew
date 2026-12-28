---
name: agent-browser
description: Use before the first browser action of a task to drive T3's preview tools, with the agent-browser CLI only as a named fallback, for UI flows, logins, rendered checks, screenshots, and recordings.
---

Use T3 preview for requested browser work. Use the `agent-browser` CLI when the user requests it, preview tools are absent, or the host allows a switch for recovery or private login. Report why you switched. When preview is reserved for user requests, use the project's headless checks or the CLI for your own verification.

Start desktop verification and capture at 1920×1080. For a capture that will go in a PR, choose the size and the crop with [pr's media procedure](../pr/SKILL.md#media) from the start. Choose another viewport when the behavior requires it, and set it before recording. Keep one size throughout a clip; use separate clips to compare widths.

For viewport comparisons, check the saved image dimensions against the intended size and pixel ratio. If resizing fails or the dimensions disagree, check `[innerWidth, innerHeight, devicePixelRatio]` in the target tab.

## Work in T3's shared browser

Call `preview_status` first. If no automation-capable tab is attached, call `preview_open`. When the user refers to an open page, inspect the listed tab instead of guessing its URL. Respect the tab's ownership: read a human-driven tab, or open your own to interact. The default profile carries the user's login; to sign in as another account, open your tab with the incognito profile that `preview_status` lists, and switch roles there by logging out and in.

Read the page with `preview_snapshot` before acting; request the image only when you need to see the layout. Target each element with `locator='aria-ref=<ref>'` from that snapshot. A CSS or text selector guessed from the source can match nothing or a hidden copy, such as the twin of a responsive field, and the action then waits out its whole timeout. Take a new snapshot after a navigation or a DOM change; refs die with them.

Send dependent actions separately and read each result before continuing. Navigate or reload in one call and inspect the new page in another. In `preview_evaluate`, wrap local declarations in `(() => { … })()` to avoid redeclarations across calls.

Pass `timeoutMs: 5000` to `preview_act` and at most `10000` to `preview_wait_for`. Raise the limit only for a step known to be slow. Wait for a condition the current state can produce. Use `preview_wait_for` for that condition because a polling loop in `preview_evaluate` times out at 15 s.

After a timeout, take a fresh snapshot instead of retrying with a longer timeout.

- The element is missing, hidden, or covered: target a ref from the new snapshot, or close what covers it.
- If an overlay blocks loaded content, check whether a background animation stalled before changing styles. Investigate the app if the overlay persists.
- For a persistent loader, blank page or framework error, inspect failed requests and follow the project's verification skill. Reload only if it preserves the state you need.
- If the automation host disappears, check `preview_status` and reopen a missing tab with `preview_open`. Follow the host's recovery rules.

### Capture a settled page

A background tab runs animations slowly, so a screenshot or a measurement taken there shows a dialog half faded, a loader that has already finished, or a position mid-transition. Before a screenshot or a measurement, stop motion in the tab with `preview_evaluate`:

```js
document.head.appendChild(Object.assign(document.createElement("style"), { textContent: "*{animation-duration:0s!important;animation-delay:0s!important;transition-duration:0s!important}" }))
```

The style is lost on navigation or reload; add it again. When the motion itself is under test, leave the style out and bring the tab to the front first with `preview_open({tabId, open: true})`.

A screenshot of a background tab can also come out at a reduced resolution, blurred in every region, even with motion stopped. Inspect each screenshot before using it. When the text is blurred, bring the tab to the front with `preview_open({tabId, open: true})` and capture again.

For screenshots, `preview_snapshot({save: true})` returns `screenshotPath`. For video, start `preview_recording_start`, perform the flow, and stop with `preview_recording_stop` on the same tab; retain its returned `path`.

The preview records full-range H.264 (`yuvj420p`, `color_range=pc`). GitHub's player and most browsers read it as limited range, so light grays turn white: borders, inputs, and muted backgrounds disappear in light mode. Before you inspect, share, or attach a recording, convert it into a new file outside the repository and use only the converted file:

```sh
ffmpeg -i <path> -vf "scale=in_range=full:out_range=limited,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709" -c:v libx264 -preset slow -crf 18 -movflags +faststart -an <out>.mp4
```

The conversion is done when `ffprobe -v error -select_streams v:0 -show_entries stream=pix_fmt,color_range,color_transfer <out>.mp4` reports `yuv420p`, `tv`, and `bt709`.

## Drive with the CLI

Use this section only under a fallback named at the top. Read `agent-browser --help` for supported commands and capture options. The daemon preserves browser state between invocations. A typical navigation and interaction uses:

```sh
agent-browser open <url> --observe
agent-browser fill @e1 "text" --observe
agent-browser click @e2 --observe
agent-browser screenshot <path>
agent-browser get text @e1
```

With `--observe`, `open` waits for the page and prints its elements, and each later action prints only what changed, with handles for the new elements. Take a separate `snapshot` only when you did not observe the last action. Leave `--observe` out of `open` on a page with hundreds of links, which can print over 200 KB, and read one part with `snapshot -s <selector>`.

For captures, `screenshot --full` includes the full page and `--annotate` labels elements; confirm supported options in help. The interactive snapshot returns handles such as `@e1`. Inspect again after navigation or a DOM change before trusting old handles. Drop `-i` when noninteractive text matters. A stable named control can be reached directly, for example `agent-browser find role button click --name Submit`. Use `get url` or `is visible @e1` when those observations answer the check. Commands can be chained with `&&` when each depends on the previous one succeeding.

Close the session with `agent-browser close` after its last check. An idle Chrome holds from 400 MB to 2 GB until its timeout.

`~/.agent-browser/config.json` starts this Chrome with reduced motion, because an animated page left open takes most of a CPU core. When the motion itself is under test or recorded, turn it on for that session with `agent-browser set media light no-preference`, or `dark` for a dark page.

It runs [agent-chrome](agent-chrome), which opens the newest `chrome-headless-shell` that T3 installed. A short check finishes two to three times faster than in full Chrome. It draws on the CPU, which is also the lightest choice for ordinary pages. For WebGL or 3D, draw on the GPU by exporting this in the same shell call as every command of the session:

```sh
export AGENT_BROWSER_ARGS='--force-prefers-reduced-motion,--use-angle=gl-egl,--ignore-gpu-blocklist'
```

A command with different launch arguments, including one that omits them, relaunches the browser on a blank page and loses the login.

## Select the account before submitting

Immediately before sending, publishing or changing remote data, verify the active account and destination on the page.

Check this directory's local `auth.md` for the app's repo path, local URL, and environment table with email, login URL, and password source. It is a machine-specific notebook, never committed. After a successful first login to an app, create or extend its entry with those fields. Store only a seed-file or keyring reference, never the password. Select the environment and role that the task needs; an existing login for another account is not interchangeable.

For an unknown repo or a failed attempt, follow [login.md](login.md) before changing credentials, data, or database settings.

Staging passwords live in the OS keyring. Check presence without exposing the value:

```sh
secret-tool lookup service agent-browser env <env> >/dev/null 2>&1
```

Exit zero confirms a stored value. Keep it out of preview arguments and the transcript. If the host requires preview and offers no private way to sign in, ask the user to sign in there. When the CLI is allowed, read the value inside the command consuming it.

```sh
agent-browser fill @e2 "$(secret-tool lookup service agent-browser env <env>)"
```

To store a missing value, the user can run `secret-tool store --label="agent-browser: <env>" service agent-browser env <env>`. Do not declare it missing before the presence check.

Open the environment's login URL, wait, inspect the form, fill its observed email and password controls, and submit. Inspect the post-login state: the expected dashboard or account navigation and route establish success. A submit click alone does not. Keep existing user logins when cleaning up this task's browser resources.
