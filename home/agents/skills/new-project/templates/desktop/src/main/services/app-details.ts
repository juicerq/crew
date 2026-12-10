import { Context, Effect, Layer } from "effect";
import { app } from "electron";
import type { AppInfo } from "@shared/app-info";

export class AppDetails extends Context.Service<
	AppDetails,
	{ readonly get: Effect.Effect<AppInfo> }
>()("__NAME__/main/AppDetails") {
	static readonly layer = Layer.succeed(
		AppDetails,
		AppDetails.of({
			get: Effect.sync(() => ({ name: app.getName(), version: app.getVersion() })),
		}),
	);
}
