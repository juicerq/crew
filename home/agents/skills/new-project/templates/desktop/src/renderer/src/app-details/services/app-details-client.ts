import { BrowserWorker } from "@effect/platform-browser";
import { Context, Layer } from "effect";
import { RpcClient } from "effect/rpc";
import type { RpcClientError } from "effect/rpc";
import { AppDetailsRpcs } from "@shared/app-details-rpcs";
import { RPC_CHANNEL } from "@shared/rpc-channel";

function connect(): MessagePort {
	const { port1, port2 } = new MessageChannel();

	window.postMessage(RPC_CHANNEL, "*", [port2]);

	return port1;
}

export class AppDetailsClient extends Context.Service<
	AppDetailsClient,
	RpcClient.FromGroup<typeof AppDetailsRpcs, RpcClientError.RpcClientError>
>()("__NAME__/renderer/AppDetailsClient") {
	static readonly layer = Layer.effect(AppDetailsClient, RpcClient.make(AppDetailsRpcs)).pipe(
		Layer.provide(RpcClient.layerProtocolWorker({ size: 1, concurrency: 1024 })),
		Layer.provide(BrowserWorker.layer(connect)),
		Layer.orDie,
	);
}
