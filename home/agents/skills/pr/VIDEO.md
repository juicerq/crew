# Video of a new flow

A narrated film of about 30 seconds: what was missing, the flow in the real app, the exception that matters, and the choice still open. The tools in [video](video) record the app, speak the captions, and render the film in the product's colors.

The film persuades more than it informs, so it never says the change is good or ready. It ends on the open choice, or on the exception when nothing is open.

## 1. Prepare

The renderer needs `bun`, `uv`, and `ffmpeg`. Run `bun install --frozen-lockfile` once in the `video` directory. The first film downloads 350 MB of voice models to `~/.cache/crew-pr-video`.

Run the changed app with fictional data. To show how things were, run the base revision too, in another checkout. Keep the film's files in `/var/tmp/<project>-pr-video`.

## 2. Record

Write a script that drives the app with [capture.ts](video/capture.ts), one take per folder:

```ts
import { openTake } from "<this skill>/video/capture.ts";

const take = await openTake({ folder: "/var/tmp/salon-pr-video/takes/after" });
await take.page.goto("http://localhost:3000/tuesday");
await take.screen("day");
await take.touch(take.page.getByRole("button", { name: "Close this day" }), "close");
await take.screen("question");
console.log(await take.box(take.page.getByText("Two bookings stay in place")));
await take.close();
```

`screen` saves a still. `touch` acts on the element and records the transition that follows. `box` returns the coordinates to highlight. The size defaults to a phone, 390×844; pass `width: 1366, height: 768` for a computer. Every take in one film has the same size.

Look at each still before writing the film: wrong data or a loading state there reaches the film.

## 3. Write

```json
{
	"product": "Salon",
	"topic": "Closing a day",
	"note": "Fictional data",
	"logo": "logo.svg",
	"font": { "100 900": "inter.woff2" },
	"color": "#6d3bd1",
	"accent": "#ffd48a",
	"voice": "af_heart",
	"recommendedLabel": "Recommended",
	"takes": "takes",
	"scenes": [
		{
			"part": "The problem",
			"mood": "vivid",
			"title": "Two clients,|one day off.",
			"caption": "Ana wants Tuesday off,|and two clients are booked.",
			"steps": [{ "screen": "after/day" }]
		},
		{
			"part": "The change",
			"caption": "Now she closes the whole day,|and both bookings stay in place.",
			"steps": [
				{ "screen": "after/day", "touch": "close" },
				{ "screen": "after/question", "at": 0.45, "marks": [[18, 552, 300, 34]] }
			]
		},
		{
			"part": "Your decision",
			"mood": "dark",
			"title": "Message clients|right away?",
			"caption": "One question is left:|should clients hear about it right away?",
			"options": [
				{ "title": "When she saves", "detail": "One tap less, but a sent message has no undo." },
				{ "title": "When she asks", "detail": "She checks the day before anyone hears from her." }
			]
		}
	]
}
```

- Take the logo, font, and colors from the product's own files. `font` maps each weight to a file, and the film uses 600, 700, and 800. Paths are relative to this file.
- `voice` is `pf_dora` for Portuguese and `af_heart` for English. Write captions in the language of the PR.
- `caption` is what the voice says, in at most two lines split by `|`. When a number or a symbol must be spoken in words, add `speech` with the spoken version.
- Boxes are `[x, y, width, height]` in the page's own pixels. `focus` is what has to stay visible, and the camera frames it; without it, the camera follows the marks and the touch. Under a title, a phone always shows the top of its screen. `marks` outlines what the caption is talking about, so leave a few pixels around the element.
- `at` places a step along the caption, from 0 to 1. Leave at least 1.2 seconds between steps, or the camera never rests.
- To recommend an option, repeat the scene with `"recommended": <index>` and a caption with the reason.
- `mood` is `light` when omitted. Use `vivid` for the problem and `dark` for the decision.
- When a service is simulated, such as a payment or a message, say so in `note`.

Use about seven scenes. Write captions about people and what happens to them, with no implementation terms.

## 4. Render and check

```sh
bun <this skill>/video/film.ts /var/tmp/salon-pr-video/script.json
```

It writes `film.mp4` in under a minute and `sheet.jpg`, with three moments of each scene, beside the script. Inspect the sheet: every caption is readable, each mark surrounds its element, no caption covers what it describes, and no number contradicts the app. You cannot judge how the voice sounds; say so in the handoff.

Attach the film as described in [SKILL.md](SKILL.md#attach-to-github). When a later commit changes what a scene shows, record that take again or remove the film.
