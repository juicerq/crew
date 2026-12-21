interface Target {
	webSocketDebuggerUrl: string;
	type: string;
}

interface Reply {
	id?: number;
	result?: { result?: { value?: unknown }; exceptionDetails?: unknown };
	error?: { message: string };
}

interface Session extends AsyncDisposable {
	evaluate: (expression: string) => Promise<unknown>;
}

function freePort(): number {
	const probe = Bun.listen({ hostname: "127.0.0.1", port: 0, socket: { data() {} } });
	const port = probe.port;
	probe.stop(true);

	return port;
}

async function pageTarget(port: number, app: Bun.Subprocess): Promise<Target> {
	const signal = AbortSignal.timeout(3000);

	while (!signal.aborted && app.exitCode === null) {
		try {
			const targets: Target[] = await (await fetch(`http://127.0.0.1:${port}/json`, { signal })).json();
			const page = targets.find((candidate) => candidate.type === "page");

			if (page) {
				return page;
			}
		} catch {
			if (signal.aborted) {
				break;
			}
		}
		await Bun.sleep(25);
	}

	throw new Error("no window appeared");
}

async function connect(socket: WebSocket): Promise<Session["evaluate"]> {
	const ready = Promise.withResolvers<void>();
	const pending = new Map<number, PromiseWithResolvers<unknown>>();
	let nextId = 0;

	socket.onopen = () => ready.resolve();
	socket.onclose = socket.onerror = () => {
		const error = new Error("Electron debugger disconnected");
		ready.reject(error);
		for (const request of pending.values()) {
			request.reject(error);
		}
	};
	socket.onmessage = (event) => {
		const reply: Reply = JSON.parse(String(event.data));
		const request = reply.id === undefined ? undefined : pending.get(reply.id);
		if (reply.error || reply.result?.exceptionDetails) {
			request?.reject(new Error(reply.error?.message ?? JSON.stringify(reply.result?.exceptionDetails).slice(0, 400)));
		} else {
			request?.resolve(reply.result?.result?.value);
		}
	};

	const timer = setTimeout(() => ready.reject(new Error("Electron debugger did not connect")), 3000);
	try {
		await ready.promise;
	} finally {
		clearTimeout(timer);
	}

	async function evaluate(expression: string): Promise<unknown> {
		if (socket.readyState !== WebSocket.OPEN) {
			throw new Error("Electron debugger disconnected");
		}
		const id = ++nextId;
		const request = Promise.withResolvers<unknown>();
		pending.set(id, request);
		const timer = setTimeout(() => request.reject(new Error(`Renderer timed out: ${expression.slice(0, 100)}`)), 10000);
		try {
			socket.send(
				JSON.stringify({
					id,
					method: "Runtime.evaluate",
					params: { expression, awaitPromise: true, returnByValue: true },
				}),
			);
			return await request.promise;
		} finally {
			clearTimeout(timer);
			pending.delete(id);
		}
	}

	return evaluate;
}

export async function launch(
	command: readonly string[],
	cwd: string,
	extraEnv: Record<string, string> = {},
): Promise<Session> {
	await using cleanup = new AsyncDisposableStack();
	const port = freePort();
	const env = { ...process.env, ...extraEnv };
	delete env.ELECTRON_RUN_AS_NODE;
	const app = Bun.spawn(
		[...command, "--ozone-platform=headless", "--mute-audio", "--disable-gpu", `--remote-debugging-port=${port}`],
		{ cwd, env, stdout: "ignore", stderr: "pipe" },
	);

	let diagnostics = "";
	const log = new AbortController();
	const sink = new WritableStream<Uint8Array>({
		write(chunk) {
			if (diagnostics.length < 600) {
				diagnostics += new TextDecoder().decode(chunk.subarray(0, 600 - diagnostics.length));
			}
		},
	});
	void app.stderr.pipeTo(sink, { signal: log.signal }).catch((error) => {
		if (!log.signal.aborted) {
			console.error(error);
		}
	});

	cleanup.defer(async () => {
		app.kill();
		const timer = setTimeout(() => app.kill("SIGKILL"), 1000);
		await app.exited;
		clearTimeout(timer);
		log.abort();
	});

	const page = await pageTarget(port, app).catch((error) => {
		if (diagnostics) {
			console.error(diagnostics);
		}
		throw error;
	});
	const socket = new WebSocket(page.webSocketDebuggerUrl);
	cleanup.defer(() => socket.close());
	const evaluate = await connect(socket);
	const session = cleanup.move();
	return { evaluate, [Symbol.asyncDispose]: () => session.disposeAsync() };
}
