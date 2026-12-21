const ADJECTIVES = ["pretty", "large", "big", "small", "tall", "short", "long", "handsome", "plain", "quaint", "clean", "elegant", "easy", "angry", "crazy", "helpful", "mushy", "odd", "unsightly", "adorable", "important", "inexpensive", "cheap", "expensive", "fancy"];
const COLOURS = ["red", "yellow", "blue", "green", "pink", "brown", "purple", "brown", "white", "black", "orange"];
const NOUNS = ["table", "chair", "house", "bbq", "desk", "car", "pony", "cookie", "sandwich", "burger", "pizza", "mouse", "keyboard"];

export interface Row {
	readonly id: number;
	readonly label: string;
}

export function buildRows(count: number, startId: number): Row[] {
	const rows: Row[] = [];
	for (let i = 0; i < count; i++) {
		const id = startId + i;
		rows.push({
			id,
			label: `${ADJECTIVES[id % ADJECTIVES.length]} ${COLOURS[(id * 7) % COLOURS.length]} ${NOUNS[(id * 13) % NOUNS.length]}`,
		});
	}
	return rows;
}
