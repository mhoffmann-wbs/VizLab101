// The shape of one library's docs table (`pandas.ts`, `matplotlib.ts`, …). Kept free of `#lib`
// imports so `scripts/check_doc_links.mjs` can import the tables with plain Node.

export interface Guide {
	/** The page title as the docs show it (the link checker compares it with the page). */
	title: string;
	/**
	 * Names a snippet calls that this page documents and that have no API page of their own (Altair's
	 * `mark_bar` and `encode` are only explained in the user guide). The registry test counts them as linked.
	 */
	covers?: readonly string[];
}

export interface LibDocs<Api extends string = string, G extends string = string> {
	/** Shown in the docs box and the link checker. */
	name: string;
	/** Reference page names, as listed in the library file. */
	apis: readonly Api[];
	guides: Readonly<Record<G, Guide>>;
	apiUrl(api: Api): string;
	guideUrl(guide: G): string;
	/** How the API is written in code: `plt.subplots`, `Axes.scatter`, `sns.histplot`, `px.histogram`. */
	label(api: Api): string;
	/** The names a snippet uses that the API page documents (the method or function name). */
	members(api: Api): string[];
}

/** The last name of a dotted or anchored API name: `axes.Axes.scatter` → `scatter`, `Figure#update_layout` → `update_layout`. */
export function lastName(api: string): string {
	return api.split(/[.#/]/).at(-1)!;
}
