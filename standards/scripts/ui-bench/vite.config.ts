import { resolve } from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
	base: "./",
	build: {
		minify: true,
		rollupOptions: { input: { react: resolve(import.meta.dirname, "react.html"), effect: resolve(import.meta.dirname, "effect.html") } },
	},
});
