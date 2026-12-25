#!/usr/bin/env bun
import { parseArgs } from "node:util";

const genres: Record<string, number> = {
	business: 6000, weather: 6001, utilities: 6002, travel: 6003, sports: 6004, social: 6005, reference: 6006,
	productivity: 6007, photo: 6008, news: 6009, navigation: 6010, music: 6011, lifestyle: 6012, health: 6013,
	games: 6014, finance: 6015, entertainment: 6016, education: 6017, books: 6018, medical: 6020, food: 6023,
	shopping: 6024,
};

const { values } = parseArgs({
	options: {
		country: { type: "string", default: "br" },
		months: { type: "string", default: "12" },
		genres: { type: "string", default: Object.keys(genres).filter((name) => name !== "games").join(",") },
		"max-ratings": { type: "string", default: "5000" },
		"missing-in": { type: "string" },
		help: { type: "boolean", default: false },
	},
});

if (values.help) {
	console.log(`Lists recent apps that already rank among the 100 top-grossing iPhone apps of each category.

  --country <code>       store to read (br)
  --months <n>           released in the last n months (12)
  --genres <a,b>         ${Object.keys(genres).join(", ")}
  --max-ratings <n>      hides apps with more ratings, which big companies tend to have (5000)
  --missing-in <code>    only apps that do not rank in the same category of this country

A rank shows that an app earns, not how much. Ratings count the chosen country only.`);
	process.exit(0);
}

type App = {
	trackId: number;
	trackName: string;
	sellerName: string;
	releaseDate: string;
	userRatingCount?: number;
	averageUserRating?: number;
	trackViewUrl: string;
};

async function json(url: string) {
	for (let attempt = 1; ; attempt++) {
		const response = await fetch(url);
		if (response.ok) {
			return response.json();
		}
		if (attempt === 4) {
			throw new Error(`${response.status} from ${url}`);
		}
		await Bun.sleep(attempt * 2000);
	}
}

async function ranking(country: string, genre: number): Promise<string[]> {
	const { feed } = await json(`https://itunes.apple.com/${country}/rss/topgrossingapplications/limit=100/genre=${genre}/json`);
	return [feed.entry ?? []].flat().map((entry) => entry.id.attributes["im:id"]);
}

const since = new Date();
since.setMonth(since.getMonth() - Number(values.months));

async function newcomers(name: string) {
	const genre = genres[name]!;
	const [ids, elsewhere] = await Promise.all([
		ranking(values.country, genre),
		values["missing-in"] ? ranking(values["missing-in"], genre) : [],
	]);
	if (ids.length === 0) {
		return `\n${name}: the store returned no ranking`;
	}
	const { results } = (await json(`https://itunes.apple.com/lookup?country=${values.country}&id=${ids.join(",")}`)) as { results: App[] };
	const found = results
		.filter((app) => new Date(app.releaseDate) >= since)
		.filter((app) => (app.userRatingCount ?? 0) <= Number(values["max-ratings"]))
		.filter((app) => !elsewhere.includes(String(app.trackId)))
		.map((app) => ({ ...app, rank: ids.indexOf(String(app.trackId)) + 1 }))
		.sort((a, b) => a.rank - b.rank);
	const lines = found.map((app) => {
		const rating = app.averageUserRating?.toFixed(1) ?? "-";
		return `#${app.rank} | ${app.trackName} | ${app.sellerName} | ${app.releaseDate.slice(0, 7)} | ${app.userRatingCount ?? 0} ratings, ${rating} | ${app.trackViewUrl.split("?")[0]}`;
	});
	return [`\n${name}: ${found.length} of ${ids.length}`, ...lines].join("\n");
}

const names = values.genres.split(",");
const unknown = names.find((name) => !genres[name]);
if (unknown) {
	console.error(`Unknown genre "${unknown}". Use: ${Object.keys(genres).join(", ")}`);
	process.exit(2);
}
for (const option of ["months", "max-ratings"] as const) {
	if (!/^\d+$/.test(values[option])) {
		console.error(`--${option} takes a whole number, not "${values[option]}".`);
		process.exit(2);
	}
}
const pending = names.map((name, index) => ({ name, index }));
const reports: string[] = [];
await Promise.all(
	Array.from({ length: 6 }, async () => {
		for (let next = pending.shift(); next; next = pending.shift()) {
			reports[next.index] = await newcomers(next.name);
		}
	}),
);
console.log(reports.join("\n"));
