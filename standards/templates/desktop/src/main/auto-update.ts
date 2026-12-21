import { Effect, Schedule } from "effect";
import { app } from "electron";
import electronUpdater from "electron-updater";

const updater = electronUpdater.autoUpdater;

const check = Effect.tryPromise(() => updater.checkForUpdates()).pipe(
	Effect.catch((error) => Effect.logError("auto-update:check-failed", error)),
);

export const autoUpdate = Effect.gen(function* () {
	if (!app.isPackaged) {
		return;
	}

	const services = yield* Effect.context<never>();
	const runFork = Effect.runForkWith(services);

	updater.autoDownload = true;
	updater.autoInstallOnAppQuit = true;
	updater.on("error", (error) => {
		runFork(Effect.logError("auto-update:error", error));
	});

	yield* check.pipe(Effect.repeat(Schedule.spaced("6 hours")), Effect.forkScoped);
});
