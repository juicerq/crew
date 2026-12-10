import { resolve } from "node:path";
import { Cause, Effect, Fiber } from "effect";
import { app } from "electron";
import { autoUpdate } from "@main/auto-update";
import { RpcLive } from "@main/rpc/server";
import { serveRenderer } from "@main/scheme";
import { openWindow } from "@main/window";

const rendererRoot = resolve(import.meta.dirname, "../renderer");

const program = Effect.gen(function* () {
	yield* Effect.promise(() => app.whenReady());
	yield* Effect.sync(() => serveRenderer(rendererRoot));
	yield* openWindow;
	yield* autoUpdate;

	return yield* Effect.never;
}).pipe(
	Effect.provide(RpcLive),
	Effect.scoped,
	Effect.onError((cause) => {
		if (Cause.hasInterruptsOnly(cause)) {
			return Effect.void;
		}

		return Effect.logError("app:start-failed", cause).pipe(
			Effect.andThen(Effect.sync(() => app.quit())),
		);
	}),
);

const fiber = Effect.runFork(program);

app.once("before-quit", (event) => {
	event.preventDefault();
	void Effect.runPromise(Fiber.interrupt(fiber)).finally(() => app.exit());
});

app.on("window-all-closed", () => app.quit());
