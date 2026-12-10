import { resolve } from "node:path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "electron-vite";

const aliasNode = {
	"@main": resolve(import.meta.dirname, "./src/main"),
	"@shared": resolve(import.meta.dirname, "./src/shared"),
};

const aliasPreload = {
	"@shared": resolve(import.meta.dirname, "./src/shared"),
};

const aliasWeb = {
	"@renderer": resolve(import.meta.dirname, "./src/renderer/src"),
	"@shared": resolve(import.meta.dirname, "./src/shared"),
};

export default defineConfig({
	main: {
		build: { minify: true },
		resolve: { alias: aliasNode },
	},
	preload: {
		resolve: { alias: aliasPreload },
		build: {
			rollupOptions: {
				output: {
					format: "cjs",
					entryFileNames: "[name].cjs",
				},
			},
		},
	},
	renderer: {
		plugins: [tailwindcss()],
		build: { minify: true },
		resolve: { alias: aliasWeb },
	},
});
