import { createElement as h, memo, useReducer } from "react";
import { createRoot } from "react-dom/client";
import { buildRows, type Row } from "./data.ts";

interface State {
	readonly rows: readonly Row[];
	readonly selected: number;
	readonly nextId: number;
	readonly counter: number;
}

type Action =
	| { readonly type: "create"; readonly count: number }
	| { readonly type: "append"; readonly count: number }
	| { readonly type: "update10th" }
	| { readonly type: "select"; readonly index: number }
	| { readonly type: "swap" }
	| { readonly type: "remove"; readonly index: number }
	| { readonly type: "clear" }
	| { readonly type: "increment" };

function reducer(state: State, action: Action): State {
	switch (action.type) {
		case "create":
			return { ...state, rows: buildRows(action.count, state.nextId), nextId: state.nextId + action.count, selected: -1 };
		case "append":
			return { ...state, rows: [...state.rows, ...buildRows(action.count, state.nextId)], nextId: state.nextId + action.count };
		case "update10th":
			return { ...state, rows: state.rows.map((r, i) => (i % 10 === 0 ? { ...r, label: `${r.label} !!!` } : r)) };
		case "select":
			return { ...state, selected: state.rows[action.index]?.id ?? -1 };
		case "swap": {
			const next = state.rows.slice();
			const a = next[1];
			const b = next[998];
			if (a && b) {
				next[1] = b;
				next[998] = a;
			}
			return { ...state, rows: next };
		}
		case "remove":
			return { ...state, rows: state.rows.filter((_, i) => i !== action.index) };
		case "clear":
			return { ...state, rows: [], selected: -1 };
		case "increment":
			return { ...state, counter: state.counter + 1 };
	}
}

const RowView = memo(function RowView(props: { readonly item: Row; readonly selected: boolean }) {
	return h(
		"tr",
		{ className: props.selected ? "danger" : "" },
		h("td", { className: "id" }, String(props.item.id)),
		h("td", { className: "lbl" }, props.item.label),
	);
});

function App() {
	const [state, dispatch] = useReducer(reducer, { rows: [], selected: -1, nextId: 1, counter: 0 });
	const control = (id: string, text: string, action: Action) => h("button", { id, onClick: () => dispatch(action) }, text);

	return h(
		"div",
		null,
		control("create1k", "Create 1,000", { type: "create", count: 1000 }),
		control("create10k", "Create 10,000", { type: "create", count: 10000 }),
		control("append1k", "Append 1,000", { type: "append", count: 1000 }),
		control("update10th", "Update every 10th", { type: "update10th" }),
		control("select500", "Select 500", { type: "select", index: 500 }),
		control("select600", "Select 600", { type: "select", index: 600 }),
		control("swap", "Swap", { type: "swap" }),
		control("remove500", "Remove 500", { type: "remove", index: 500 }),
		control("clear", "Clear", { type: "clear" }),
		control("increment", "Increment", { type: "increment" }),
		h("span", { id: "counter" }, String(state.counter)),
		h(
			"table",
			null,
			h("tbody", { id: "tbody" }, state.rows.map((item) => h(RowView, { key: item.id, item, selected: item.id === state.selected }))),
		),
	);
}

const root = document.getElementById("app");
if (!root) {
	throw new Error("no root");
}
createRoot(root).render(h(App));
