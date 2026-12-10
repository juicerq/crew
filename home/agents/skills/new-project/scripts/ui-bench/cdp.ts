interface Target {
	webSocketDebuggerUrl: string;
	type: string;
}

interface Reply {
	id?: number;
	result?: { result?: { value?: unknown }; exceptionDetails?: unknown };
}

export interface Session {
	evaluate: (expression: string) => Promise<unknown>;
	close: () => Promise<void>;
}

async function freePort(): Promise<number> {
	const probe = Bun.listen({ hostname: "127.0.0.1", port: 0, socket: { data() {} } });
	const port = probe.port;
	probe.stop(true);

	return port;
}

async function pageTarget(port: number): Promise<Target> {
	for (let attempt = 0; attempt < 200; attempt++) {
		try {
			const targets: Target[] = await (await fetch(`http://127.0.0.1:${port}/json`)).json();
			const page = targets.find((candidate) => candidate.type === "page");

			if (page) {
				return page;
			}
		} catch {
			await Bun.sleep(50);
		}
	}

	throw new Error("no page appeared");
}

export async function launch(
	command: readonly string[],
	cwd: string,
	extraEnv: Record<string, string>,
): Promise<Session> {
	const port = await freePort();
	const env = {
		...Object.fromEntries(Object.entries(process.env).filter(([name]) => name !== "ELECTRON_RUN_AS_NODE")),
		...extraEnv,
	};
	const app = Bun.spawn(
		[...command, "--ozone-platform=headless", "--disable-gpu", `--remote-debugging-port=${port}`],
		{ cwd, env, stdout: "ignore", stderr: "ignore" },
	);

	const page = await pageTarget(port);
	const socket = new WebSocket(page.webSocketDebuggerUrl);
	await new Promise((resolve) => socket.addEventListener("open", resolve, { once: true }));

	let nextId = 0;
	const pending = new Map<number, (reply: Reply) => void>();

	socket.addEventListener("message", (event) => {
		const reply: Reply = JSON.parse(String(event.data));
		const resolve = reply.id === undefined ? undefined : pending.get(reply.id);
		resolve?.(reply);
	});

	const evaluate = (expression: string) =>
		new Promise<unknown>((resolve, reject) => {
			const id = ++nextId;
			pending.set(id, (reply) => {
				if (reply.result?.exceptionDetails) {
					reject(new Error(JSON.stringify(reply.result.exceptionDetails).slice(0, 400)));
					return;
				}

				resolve(reply.result?.result?.value);
			});
			socket.send(
				JSON.stringify({
					id,
					method: "Runtime.evaluate",
					params: { expression, awaitPromise: true, returnByValue: true },
				}),
			);
		});

	const close = async () => {
		socket.close();
		app.kill();
		await app.exited;
	};

	return { evaluate, close };
}
