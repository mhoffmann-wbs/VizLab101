// "Open in the builder": a lesson's chart as a builder state. The link is offered only when the state
// turns back into the very same spec (fromSpec), so it never opens a different picture. This pins
// which lesson charts get one, and that what the builder carries without a menu (extras) survives
// the URL and has words in both languages.
import { describe, expect, it } from 'vitest';
import type { ChartSpec } from '#lib/gg/spec.ts';
import { ALL } from '#lib/modules/choosing/chart-chooser/chooser.ts';
import * as coordinates from '#lib/modules/grammar/coordinates/coordinates.ts';
import * as marks from '#lib/modules/grammar/data-aesthetics-marks/grammar.ts';
import * as facets from '#lib/modules/grammar/facets/facets.ts';
import * as layers from '#lib/modules/grammar/layers/layers.ts';
import * as scales from '#lib/modules/grammar/scales/scales.ts';
import * as stats from '#lib/modules/grammar/stat-transforms/stats.ts';
import { QUESTIONS } from '#lib/modules/why-look/questions-to-charts/questions.ts';
import { extraText } from './messages.ts';
import { fromSpec, startState, toSpec, type Extra } from './state.ts';
import { decodeState, encodeState, specParam } from './url.ts';

const lessonCharts = (): [string, ChartSpec][] => [
	...Object.values(ALL).map((c): [string, ChartSpec] => [`chooser ${c.id}`, c.spec]),
	...QUESTIONS.flatMap((q) =>
		q.candidates.map((c, i): [string, ChartSpec] => [`questions ${q.kind} ${i}`, c.spec])
	),
	...coordinates.COORDS.flatMap((c) =>
		coordinates.ORDERS.map((o): [string, ChartSpec] => [
			`coordinates ${c} ${o}`,
			coordinates.specOf(c, o)
		])
	),
	...marks.CHOICES.filter((c) => !marks.problems(c).length).map((c): [string, ChartSpec] => [
		`marks ${marks.nameOf(c)}`,
		marks.specOf(c)
	]),
	...facets.LAYOUTS.map((l): [string, ChartSpec] => [`facets ${l}`, facets.specOf(l)]),
	...layers.SHOWS.map((s): [string, ChartSpec] => [`layers ${s}`, layers.specOf(s)]),
	...scales.CHOICES.map((c): [string, ChartSpec] => [
		`scales ${scales.nameOf(c)}`,
		scales.specOf(c)
	]),
	...stats.STATS.map((s): [string, ChartSpec] => [`stats ${s}`, stats.specOf(s)])
];

describe('open in the builder', () => {
	it('every lesson chart the builder can carry opens as the same spec; the rest get no link', () => {
		const without = lessonCharts()
			.filter(([, spec]) => !fromSpec(spec))
			.map(([name]) => name);
		// Polar coordinates, independent facet axes, layers and fitted lines have no menu in the
		// builder; a log axis over distances of 0 is refused there (the point of that lesson).
		expect(without).toEqual([
			'coordinates polar alphabetical',
			'coordinates polar compass',
			'facets free',
			'layers fit',
			'layers both',
			'scales log keep',
			'stats fit'
		]);
		for (const [name, spec] of lessonCharts()) {
			const state = fromSpec(spec);
			if (!state) continue;
			const back = decodeState(specParam(spec)!);
			expect(back, name).toEqual(state);
			expect(toSpec(back!).problems, name).toEqual([]);
		}
	});

	it('carries what has no menu as extras: filter, zero, stack, order, axis title', () => {
		const kinds = new Set(
			lessonCharts().flatMap(([, spec]) => (fromSpec(spec)?.extras ?? []).map((e) => e.kind))
		);
		expect([...kinds].sort()).toEqual(['filter', 'order', 'stack', 'title', 'zero']);
	});

	it('every extra has words in en and de', () => {
		const extras: Extra[] = [
			{ kind: 'filter', filter: { field: 'species', oneOf: ['GOLDC', 'BLACA', 'REDWI'] } },
			{ kind: 'filter', filter: { field: 'distance_km', gt: 0 } },
			{ kind: 'filter', filter: { field: 'wing_mm', lt: 60 } },
			{ kind: 'title', channel: 'y', title: 'captures' },
			{ kind: 'zero', channel: 'x' },
			{ kind: 'stack', channel: 'y' },
			{ kind: 'group', channel: 'y' },
			{ kind: 'order', channel: 'x', order: ['N', 'NE', 'E'] }
		];
		for (const e of extras)
			for (const lang of ['en', 'de'] as const) expect(extraText(e, lang)).not.toBe('');
		expect(extraText(extras[0], 'en')).toBe('only rows where species is GOLDC, BLACA or REDWI');
		expect(extraText(extras[0], 'de')).toBe(
			'nur Zeilen, in denen species GOLDC, BLACA oder REDWI ist'
		);
	});

	it('a link drops extras that don’t fit the table', () => {
		const state = {
			...startState(),
			extras: [
				{ kind: 'filter', filter: { field: 'no_such_column', oneOf: ['x'] } },
				{ kind: 'filter', filter: { field: 'species', oneOf: [{}] } },
				{ kind: 'zero', channel: 'z' },
				{ kind: 'zero', channel: 'x' }
			]
		} as unknown as Parameters<typeof encodeState>[0];
		expect(decodeState(encodeState(state))?.extras).toEqual([{ kind: 'zero', channel: 'x' }]);
	});
});
