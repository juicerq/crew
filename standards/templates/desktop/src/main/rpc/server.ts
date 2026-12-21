import { Layer } from "effect";
import { RpcServer } from "effect/rpc";
import { AppDetailsHandlers } from "@main/rpc/handlers";
import { layerIpcMain } from "@main/rpc/electron-runner";
import { AppDetails } from "@main/services/app-details";
import { AppDetailsRpcs } from "@shared/app-details-rpcs";
import { RPC_CHANNEL } from "@shared/rpc-channel";

export const RpcLive = RpcServer.layer(AppDetailsRpcs).pipe(
	Layer.provide(AppDetailsHandlers),
	Layer.provide(AppDetails.layer),
	Layer.provide(RpcServer.layerProtocolWorkerRunner),
	Layer.provide(layerIpcMain(RPC_CHANNEL)),
);
