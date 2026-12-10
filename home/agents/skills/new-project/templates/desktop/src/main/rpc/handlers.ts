import { Effect } from "effect";
import { AppDetails } from "@main/services/app-details";
import { AppDetailsRpcs } from "@shared/app-details-rpcs";

export const AppDetailsHandlers = AppDetailsRpcs.toLayer(
	Effect.gen(function* () {
		const details = yield* AppDetails;

		return { GetAppInfo: () => details.get };
	}),
);
