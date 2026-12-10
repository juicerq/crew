import { Effect, Layer, Schema } from "effect";
import { Component, UiSchema } from "effect/ui";
import { BrowserHost, Html } from "effect/ui/html";
import { buildRows } from "./data.ts";

const Row = Schema.Struct({ id: Schema.Number, label: Schema.String });

const Message = UiSchema.TaggedEnum({
	Create: { count: Schema.Number },
	Append: { count: Schema.Number },
	UpdateEvery10th: {},
	SelectIndex: { index: Schema.Number },
	Swap: {},
	RemoveIndex: { index: Schema.Number },
	Clear: {},
	Increment: {},
});

type Msg = typeof Message.Type;

const row = (h: Html.H<Msg>, item: typeof Row.Type, selected: boolean) =>
	h.tr.key(String(item.id)).class(selected && "danger").children(
		h.td.class("id").children(String(item.id)),
		h.td.class("lbl").children(item.label),
	);

const control = (h: Html.H<Msg>, id: string, text: string, message: Msg) =>
	h.button.attr("id", id).on("click", message).children(text);

export const App = Html.component({
	name: "App",
	model: Schema.Struct({
		rows: Schema.Array(Row),
		selected: Schema.Number,
		nextId: Schema.Number,
		counter: Schema.Number,
	}),
	message: Message,
}).make({
	init: () => ({ rows: [], selected: -1, nextId: 1, counter: 0 }),
	update: {
		Create: ($, { count }) =>
			$.evolve({ rows: () => buildRows(count, $.model.nextId), nextId: (n) => n + count, selected: () => -1 }),
		Append: ($, { count }) =>
			$.evolve({ rows: (rows) => [...rows, ...buildRows(count, $.model.nextId)], nextId: (n) => n + count }),
		UpdateEvery10th: ($) =>
			$.evolve({ rows: (rows) => rows.map((r, i) => (i % 10 === 0 ? { ...r, label: `${r.label} !!!` } : r)) }),
		SelectIndex: ($, { index }) => $.evolve({ selected: () => $.model.rows[index]?.id ?? -1 }),
		Swap: ($) =>
			$.evolve({
				rows: (rows) => {
					const next = rows.slice();
					const a = next[1];
					const b = next[998];
					if (a && b) {
						next[1] = b;
						next[998] = a;
					}
					return next;
				},
			}),
		RemoveIndex: ($, { index }) => $.evolve({ rows: (rows) => rows.filter((_, i) => i !== index) }),
		Clear: ($) => $.evolve({ rows: () => [], selected: () => -1 }),
		Increment: ($) => $.evolve({ counter: (n) => n + 1 }),
	},
	view: (h, model) =>
		h.div(
			control(h, "create1k", "Create 1,000", Message.Create({ count: 1000 })),
			control(h, "create10k", "Create 10,000", Message.Create({ count: 10000 })),
			control(h, "append1k", "Append 1,000", Message.Append({ count: 1000 })),
			control(h, "update10th", "Update every 10th", Message.UpdateEvery10th()),
			control(h, "select500", "Select 500", Message.SelectIndex({ index: 500 })),
			control(h, "select600", "Select 600", Message.SelectIndex({ index: 600 })),
			control(h, "swap", "Swap", Message.Swap()),
			control(h, "remove500", "Remove 500", Message.RemoveIndex({ index: 500 })),
			control(h, "clear", "Clear", Message.Clear()),
			control(h, "increment", "Increment", Message.Increment()),
			h.span.attr("id", "counter").children(String(model.counter)),
			h.table.children(h.tbody.attr("id", "tbody").children(model.rows.map((item) => h.lazy(row, item, item.id === model.selected)))),
		),
});

const root = document.getElementById("app");
if (!root) {
	throw new Error("no root");
}
Layer.launch(BrowserHost.mount(App, {}, root)).pipe(Effect.runFork);
