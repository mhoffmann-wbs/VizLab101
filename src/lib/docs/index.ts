// Links to the official docs of every library the app teaches. Every module links the docs for each
// API it uses (CLAUDE.md); build the URLs here, never by hand. Names are typed per library, so a link to
// an unknown page is a type error. `scripts/check_doc_links.mjs` checks every URL, anchor and guide title.

import { altairDocs } from './altair.ts';
import type { LibDocs } from './libs.ts';
import { matplotlibDocs } from './matplotlib.ts';
import { pandasDocs } from './pandas.ts';
import { plotlyDocs } from './plotly.ts';
import { seabornDocs } from './seaborn.ts';

export const libDocs = {
	pandas: pandasDocs,
	matplotlib: matplotlibDocs,
	seaborn: seabornDocs,
	plotly: plotlyDocs,
	altair: altairDocs
} as const;

export type Lib = keyof typeof libDocs;
export const libs = Object.keys(libDocs) as Lib[];

type ApiOf<L extends Lib> = (typeof libDocs)[L] extends LibDocs<infer A, string> ? A : never;
type GuideOf<L extends Lib> = (typeof libDocs)[L] extends LibDocs<string, infer G> ? G : never;

/** One docs link: a reference page or a guide of one library (`meta.ts` → `docs`, `<DocLink>`). */
export type DocRef = {
	[L in Lib]: { lib: L; api: ApiOf<L> } | { lib: L; guide: GuideOf<L> };
}[Lib];

// The tables are typed per library; looked up by a runtime `lib`, they are plain string tables.
const table = (lib: Lib) => libDocs[lib] as unknown as LibDocs;

export function docHref(ref: DocRef): string {
	const t = table(ref.lib);
	return 'api' in ref ? t.apiUrl(ref.api) : t.guideUrl(ref.guide);
}

/** The link text: the API as written in code (`sns.histplot`), or the guide's title. */
export function docLabel(ref: DocRef): string {
	const t = table(ref.lib);
	return 'api' in ref ? t.label(ref.api) : t.guides[ref.guide].title;
}

export function libName(lib: Lib): string {
	return libDocs[lib].name;
}

/** The names a snippet may call that this link documents. */
export function docMembers(ref: DocRef): string[] {
	const t = table(ref.lib);
	return 'api' in ref ? t.members(ref.api) : [...(t.guides[ref.guide].covers ?? [])];
}

/** Modules whose calls aren't taught APIs (`np.linspace`, `json.dumps`, `io.BytesIO`). */
const NOT_TAUGHT = new Set([
	'np',
	'numpy',
	'linalg', // np.linalg
	'rng', // a numpy Generator: rng = np.random.default_rng(…)
	'warnings',
	'time',
	'math',
	'json',
	'os',
	'path', // os.path
	'io',
	'random',
	'base64',
	'calendar' // calendar.month_abbr[m]
]);

/**
 * Methods of Python file objects (`open("out.csv").read()`) and strings that no library shares a name
 * with (`text.splitlines()`).
 */
const FILE_METHODS = new Set(['read', 'readlines', 'write', 'close', 'splitlines']);
/** String methods pandas also has under `.str` (`s.str.split(…)`): a string's own unless called on `.str`. */
const STRING_METHODS = new Set(['split']);

/**
 * Functions and methods a Python snippet calls: `sns.histplot(…)` → histplot, `ax.set_title(…)` →
 * set_title, `.mark_bar()` → mark_bar (also on a line of its own), `df.loc[…]` → loc. The registry test requires a doc link that
 * covers each of them.
 */
export function usedMembers(code: string): string[] {
	const found = new Set<string>();
	const code1 = code.replace(/#.*$/gm, '').replace(/(['"])(?:\\.|(?!\1).)*\1/g, '""');
	// A chained call may start its own line: `)\n    .add(…)`.
	for (const m of code1.matchAll(/(\w+|\]|\)\s*)\.([A-Za-z_]\w*)\s*[([]/g))
		if (
			!NOT_TAUGHT.has(m[1]) &&
			!FILE_METHODS.has(m[2]) &&
			!(STRING_METHODS.has(m[2]) && m[1] !== 'str')
		)
			found.add(m[2]);
	return [...found].sort();
}
