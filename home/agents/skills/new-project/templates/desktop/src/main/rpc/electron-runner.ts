import { Cause, Effect, Exit, Fiber, Layer, Queue, Scope } from "effect";
import type { WorkerError } from "effect/workers/WorkerError";
import { WorkerRunnerPlatform } from "effect/workers/WorkerRunner";
import type { PlatformMessage, WorkerRunner } from "effect/workers/WorkerRunner";
import { ipcMain } from "electron";
import type { IpcMainEvent, MessagePortMain } from "electron";

function isFrame<I>(data: unknown): data is PlatformMessage<I> {
	return Array.isArray(data) && (data[0] === 0 || data[0] === 1);
}

function make<O, I>(channel: string): Effect.Effect<WorkerRunner<O, I>, WorkerError> {
	return Effect.gen(function* () {
		const disconnects = yield* Queue.make<number>();
		const ports = new Map<number, MessagePortMain>();
		let nextPortId = 0;

		const sendUnsafe = (portId: number, message: O): void => {
			ports.get(portId)?.postMessage([1, message]);
		};

		const release = (portId: number): void => {
			const port = ports.get(portId);

			if (!port) {
				return;
			}

			ports.delete(portId);
			Queue.offerUnsafe(disconnects, portId);
			port.close();
		};

		const run = <A, E, R>(
			handler: (portId: number, message: I) => Effect.Effect<A, E, R> | void,
		) =>
			Effect.scopedWith((scope) =>
				Effect.gen(function* () {
					const services = yield* Effect.context<R>();
					const runFork = Effect.runForkWith(services);
					const track = Fiber.runIn(scope);

					const report = (exit: Exit.Exit<A, E>): void => {
						if (Exit.isFailure(exit) && !Cause.hasInterruptsOnly(exit.cause)) {
							runFork(Effect.logError("rpc handler failed", exit.cause));
						}
					};

					const connect = (port: MessagePortMain): void => {
						const portId = nextPortId++;
						ports.set(portId, port);

						port.on("message", (event) => {
							const frame: unknown = event.data;

							if (!isFrame<I>(frame)) {
								return;
							}

							if (frame[0] === 1) {
								release(portId);
								return;
							}

							const result = handler(portId, frame[1]);

							if (Effect.isEffect(result)) {
								const fiber = runFork(result);
								fiber.addObserver(report);
								track(fiber);
							}
						});
						port.on("close", () => release(portId));
						port.start();
						port.postMessage([0]);
					};

					const accept = (event: IpcMainEvent): void => {
						const [port] = event.ports;

						if (port && event.senderFrame === event.sender.mainFrame) {
							connect(port);
						}
					};

					ipcMain.on(channel, accept);

					yield* Scope.addFinalizer(
						scope,
						Effect.sync(() => {
							ipcMain.removeListener(channel, accept);

							for (const portId of ports.keys()) {
								release(portId);
							}
						}),
					);

					return yield* Effect.never;
				}),
			);

		return {
			run,
			send: (portId: number, message: O) => Effect.sync(() => sendUnsafe(portId, message)),
			sendUnsafe,
			disconnects,
		};
	});
}

export const layerIpcMain = (channel: string): Layer.Layer<WorkerRunnerPlatform> =>
	Layer.succeed(WorkerRunnerPlatform, {
		start: <O, I>() => make<O, I>(channel),
	});
