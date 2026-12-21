import { join } from "node:path";
import { Effect } from "effect";
import { app, BrowserWindow } from "electron";
import { APP_SCHEME } from "@main/scheme";

const here = import.meta.dirname;

export const openWindow = Effect.gen(function* () {
	const win = new BrowserWindow({
		width: 1024,
		height: 768,
		show: false,
		webPreferences: {
			preload: join(here, "../preload/index.cjs"),
			sandbox: true,
			contextIsolation: true,
			nodeIntegration: false,
		},
	});

	win.once("ready-to-show", () => win.show());

	const devUrl = process.env.ELECTRON_RENDERER_URL;

	if (!app.isPackaged && devUrl) {
		yield* Effect.tryPromise(() => win.loadURL(devUrl));
		return;
	}

	yield* Effect.tryPromise(() => win.loadURL(`${APP_SCHEME}://local/index.html`));
});
