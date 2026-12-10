import { ipcRenderer } from "electron";
import { RPC_CHANNEL } from "@shared/rpc-channel";

window.addEventListener("message", (event) => {
	if (event.source !== window || event.data !== RPC_CHANNEL) {
		return;
	}

	const [port] = event.ports;

	if (!port) {
		return;
	}

	ipcRenderer.postMessage(RPC_CHANNEL, null, [port]);
});
