import { enableCompileCache } from "node:module";
import { join } from "node:path";
import { app } from "electron";
import { registerAppScheme } from "@main/scheme";

registerAppScheme();
enableCompileCache(join(app.getPath("userData"), "compile-cache"));

import("@main/app").catch((error: unknown) => {
	console.error("app:load-failed", error);
	app.exit(1);
});
