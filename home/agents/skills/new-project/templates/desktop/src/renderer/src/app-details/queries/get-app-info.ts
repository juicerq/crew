import { UiRpc } from "effect/ui";
import { AppDetailsClient } from "@renderer/app-details/services/app-details-client";
import { AppDetailsRpcs } from "@shared/app-details-rpcs";

export class GetAppInfo extends UiRpc.QueryService<GetAppInfo>()("__NAME__/GetAppInfo", {
	group: AppDetailsRpcs,
	client: AppDetailsClient,
	tag: "GetAppInfo",
	staleTime: "1 hour",
}) {}
