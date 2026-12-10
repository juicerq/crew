import { Rpc, RpcGroup } from "effect/rpc";
import { AppInfo } from "@shared/app-info";

export class AppDetailsRpcs extends RpcGroup.make(Rpc.make("GetAppInfo", { success: AppInfo })) {}
