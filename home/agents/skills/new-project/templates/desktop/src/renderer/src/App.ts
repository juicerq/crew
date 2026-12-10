import { Layer, Schema } from "effect";
import { AsyncResult } from "effect/reactivity";
import { Component } from "effect/ui";
import { Html } from "effect/ui/html";
import { GetAppInfo } from "@renderer/app-details/queries/get-app-info";
import { AppDetailsClient } from "@renderer/app-details/services/app-details-client";

export const App = Html.component({
	name: "App",
	model: Schema.Struct({}),
	message: Schema.Never,
	queries: { info: { query: GetAppInfo, args: () => ({}) } },
})
	.make({
		init: () => ({}),
		update: ($) => $.model,
		view: (h) =>
			h.main.class("p-6 text-neutral-100").children(
				AsyncResult.match(h.queries.info, {
					onInitial: () => h.p("Loading…"),
					onFailure: () => h.p("The app info could not be loaded."),
					onSuccess: ({ value }) => h.h1.class("text-xl").children(`${value.name} ${value.version}`),
				}),
			),
	})
	.pipe(Component.provide(GetAppInfo.layer.pipe(Layer.provide(AppDetailsClient.layer))));
