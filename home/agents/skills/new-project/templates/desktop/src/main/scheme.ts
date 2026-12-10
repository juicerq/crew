import { join, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { net, protocol } from "electron";

export const APP_SCHEME = "app";

const CONTENT_SECURITY_POLICY = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:";

export function registerAppScheme(): void {
	protocol.registerSchemesAsPrivileged([
		{
			scheme: APP_SCHEME,
			privileges: { standard: true, secure: true, supportFetchAPI: true, codeCache: true },
		},
	]);
}

export function serveRenderer(root: string): void {
	protocol.handle(APP_SCHEME, async (request) => {
		const file = join(root, decodeURIComponent(new URL(request.url).pathname));

		if (!file.startsWith(root + sep)) {
			return new Response("forbidden", { status: 403 });
		}

		const response = await net.fetch(pathToFileURL(file).toString());
		const headers = new Headers(response.headers);
		headers.set("Content-Security-Policy", CONTENT_SECURITY_POLICY);

		return new Response(response.body, { status: response.status, headers });
	});
}
