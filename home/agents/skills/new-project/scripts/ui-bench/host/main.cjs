const { app, BrowserWindow } = require("electron");

app.on("ready", () => {
	const win = new BrowserWindow({ width: 1280, height: 900, show: false });
	win.loadFile(process.env.BENCH_PAGE);
});
