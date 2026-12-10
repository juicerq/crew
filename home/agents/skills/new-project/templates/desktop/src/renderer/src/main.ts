import { Effect, Layer } from "effect";
import { BrowserHost } from "effect/ui/html";
import "@renderer/styles.css";
import { App } from "@renderer/App";

const root = document.getElementById("app");

if (!root) {
	throw new Error("#app not found");
}

Layer.launch(BrowserHost.mount(App, {}, root)).pipe(Effect.runFork);
