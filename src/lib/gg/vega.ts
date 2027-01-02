// The numbers of an Altair chart. Altair only writes a Vega-Lite spec; Vega bins, aggregates, stacks and
// picks ticks in JavaScript. So this renders the spec headless (no DOM) with the vega runtime the panels
// load and reads the marks and axes off the scene graph, in the shape of a figspec (python/figspec.ts).
import { rgb } from 'd3';
import * as vega from 'vega';
import { compile, type TopLevelSpec } from 'vega-lite';
import type { FigMark } from '#lib/python/figspec.ts';

export interface VegaAxis {
	/** Continuous: [lo, hi] (time in ms). Band: the categories in order. */
	domain: [number, number] | string[];
	/** The tick values Vega labels (continuous axes). */
	ticks: number[];
}

export interface VegaFigure {
	x: VegaAxis;
	y: VegaAxis;
	/** Facet panels; with independent y scales each has its own (`ownY`). */
	panels: { value?: string; marks: FigMark[]; ownY?: VegaAxis; order: FigMark['kind'][] }[];
	/** A continuous colour scale: its colours at 0, ¼, ½, ¾ and 1 of the domain (hex), as figspec's. */
	colorbar?: { colors: string[] };
	/** A discrete colour scale: its domain (the legend's entries) and their colours (hex). */
	legend?: { entries: string[]; colors: string[] };
	/**
	 * Arcs on a band theta (polar bars): the compass bearing of the first category's wedge centre
	 * (degrees) and whether the categories go round clockwise, as figspec's `coord`.
	 */
	coord?: { kind: 'polar'; start: number; clockwise: boolean };
}

type Node = {
	marktype?: string;
	role?: string;
	name?: string;
	items?: Item[];
};
type Item = Node & {
	datum?: Record<string, unknown>;
	x?: number;
	y?: number;
	width?: number;
	height?: number;
	defined?: boolean;
};

interface Enc {
	field?: string;
	type?: string;
	aggregate?: string;
	bin?: unknown;
}

const str = (v: unknown) => (v instanceof Date ? v.toISOString() : String(v));

export async function vegaFigure(vl: TopLevelSpec): Promise<VegaFigure> {
	const view = new vega.View(vega.parse(compile(vl).spec), { renderer: 'none' });
	await view.runAsync();
	type Unit = { mark: string | { type: string }; encoding: Record<string, Enc | undefined> };
	// A facet operator (`chart.facet(column=…)`, the only way to facet a layered chart): its inner
	// spec, the column as if encoded.
	type Layered = Unit & { layer?: Unit[] };
	const op = vl as unknown as { facet?: Enc & { column?: Enc; row?: Enc }; spec?: Layered };
	const facet = op.facet && op.spec ? (op.facet.column ?? op.facet.row ?? op.facet) : undefined;
	// A layered chart (grey lines + the highlighted one): its first layer's mark and encoding, passing
	// over a shaded span (a rect on x and x2 with no y: axvspan's counterpart).
	const top = facet ? op.spec! : (vl as unknown as Layered);
	const span = (u: Unit) =>
		(typeof u.mark === 'string' ? u.mark : u.mark.type) === 'rect' && !u.encoding.y;
	const spec = top.layer?.find((u) => !span(u)) ?? top.layer?.[0] ?? top;
	const mark = typeof spec.mark === 'string' ? spec.mark : spec.mark.type;
	const enc = spec.encoding;
	const xEnc = enc.x ?? {};
	const colorEnc = enc.color;
	// Facets in a row or a column of panels: either way one "cell" group per panel.
	const column = (enc.column ?? enc.row ?? facet)?.field;

	const ticks: Record<'x' | 'y', number[] | undefined> = { x: undefined, y: undefined };
	type Scale = { invert?: (p: number) => number; domain(): unknown[] };
	// Independent y scales (resolve): each facet cell has its own, "child_y", in its context.
	const scaleOf = (name: string) => {
		try {
			return view.scale(name) as Scale;
		} catch {
			return undefined; // (independent: no top-level scale of that name)
		}
	};
	// Layers with independent y scales (`resolve_scale(y="independent")`, twin axes) have no "y": each
	// layer's marks ("layer_0_marks") sit on their own scale ("layer_0_y"), the first stands for the axis.
	let yScale = (scaleOf('y') ?? scaleOf('layer_0_y')) as Scale;
	const yOf = (node: Node) =>
		(node.name?.endsWith('_marks') && scaleOf(node.name.replace(/_marks$/, '_y'))) || yScale;
	let cellTicks: number[] | undefined;
	// The kinds of points and lines in the order Vega draws them (a layered chart: layer by layer).
	let order: FigMark['kind'][] = [];
	const drawn = (k: FigMark['kind']) => {
		if (order.at(-1) !== k) order.push(k);
	};
	type Box = NonNullable<FigMark['boxes']>[number];
	const boxes = new Map<string, Box>();
	// Polar bars: arcs on a band theta, the value on radius; there is no x or y scale.
	const thetaEnc = enc.theta;
	const polar =
		mark === 'arc' && !!thetaEnc && (thetaEnc.type === 'nominal' || thetaEnc.type === 'ordinal');
	const radius = polar ? (scaleOf('radius') as Scale) : undefined;
	/** Each category's wedge: the centre of its angle (radians, clockwise from north). */
	const centres = new Map<string, number>();
	const xScale = (scaleOf('x') ?? {}) as {
		invert?: (p: number) => number;
		(v: unknown): number;
		bandwidth?: () => number;
		step?: () => number;
	};
	// Horizontal bars: the categories on y, the aggregate (or a value counted beforehand) on x.
	const band = (e?: Enc) => e?.type === 'nominal' || e?.type === 'ordinal';
	const horizontal =
		mark === 'bar' && (!!xEnc.aggregate || (band(enc.y) && xEnc.type === 'quantitative'));
	const panels: VegaFigure['panels'] = [];

	/** The datum key holding a bin's start, e.g. `bin_step_2_wing_mm`. */
	const binKey = (d: Record<string, unknown>) =>
		Object.keys(d).find((k) => k.startsWith('bin_') && k.endsWith(`_${xEnc.field}`));
	// The cell's value: Vega-Lite's name for an aggregate in the encoding, or the field itself (a value
	// aggregated in a transform, as an annotated heatmap's layers share it).
	const colorKey = !colorEnc?.aggregate
		? colorEnc?.field
		: colorEnc.aggregate === 'count'
			? '__count'
			: `${colorEnc.aggregate}_${colorEnc.field}`;

	function collect(node: Node, marks: Map<string, FigMark>) {
		if (node.role === 'axis') {
			const item = node.items?.[0] as Item & { datum?: { scale?: string; labels?: boolean } };
			const which = item?.datum?.scale as 'x' | 'y' | 'child_y' | undefined;
			const labels = item?.items?.find((n) => n.role === 'axis-label');
			const values = () => (labels!.items ?? []).map((i) => Number(i.datum?.value));
			if (which === 'child_y' && item.datum?.labels && labels) cellTicks = values();
			else if (which && which !== 'child_y' && item.datum?.labels && !ticks[which] && labels)
				ticks[which] = values();
			return;
		}
		if (node.role === 'mark' && node.marktype && node.marktype !== 'group') {
			// Items Vega can't place (log of 0) get a non-finite position and are not drawn.
			const items = (node.items ?? []).filter(
				(i) => i.defined !== false && Number.isFinite(i.x ?? 0) && Number.isFinite(i.y ?? 0)
			);
			if (mark === 'boxplot') {
				// A composite mark: the box is a rect whose datum holds the quartiles, the whiskers are
				// rules (their datum holds the ends), the outliers are symbols. The values run along the
				// quantitative channel (x for horizontal boxes, y for vertical ones), grouped by the other.
				const vertical = enc.y?.type === 'quantitative' && xEnc.type !== 'quantitative';
				const f = (vertical ? enc.y!.field : xEnc.field)!;
				const g = vertical ? xEnc.field : enc.y?.field;
				const group = (d: Record<string, unknown>) => (g ? str(d[g]) : '');
				for (const i of items) {
					const d = i.datum!;
					const b = (boxes.get(group(d)) ?? [group(d), NaN, NaN, NaN, NaN, NaN, 0]) as Box;
					if (node.marktype === 'rect' && `mid_box_${f}` in d)
						[b[1], b[2], b[3]] = [
							Number(d[`lower_box_${f}`]),
							Number(d[`mid_box_${f}`]),
							Number(d[`upper_box_${f}`])
						];
					else if (node.marktype === 'rule' && `lower_whisker_${f}` in d)
						[b[4], b[5]] = [Number(d[`lower_whisker_${f}`]), Number(d[`upper_whisker_${f}`])];
					else if (node.marktype === 'symbol') b[6] += 1;
					boxes.set(group(d), b);
				}
				return;
			}
			if (polar && node.marktype === 'arc') {
				const m = marks.get('bar') ?? { kind: 'bar', n: 0, bars: [] };
				for (const i of items as (Item & {
					startAngle: number;
					endAngle: number;
					outerRadius: number;
				})[]) {
					const k = str(i.datum![thetaEnc!.field!]);
					m.bars!.push([k, 0, Number(radius!.invert!(i.outerRadius))]);
					centres.set(k, (i.startAngle + i.endAngle) / 2);
				}
				m.n = m.bars!.length;
				marks.set('bar', m);
				return;
			}
			if (polar && node.marktype === 'text') {
				// The labels a text layer puts at each wedge (Vega-Lite draws no polar axes).
				const m = marks.get('text') ?? { kind: 'text', n: 0, texts: [] };
				for (const i of items as (Item & { text?: unknown })[])
					m.texts!.push([str(i.datum![thetaEnc!.field!]), '', str(i.text), null]);
				m.n = m.texts!.length;
				marks.set('text', m);
				return;
			}
			if (node.marktype === 'symbol' && items.length) drawn('point');
			if (node.marktype === 'line' && items.length) drawn('line');
			if (node.marktype === 'symbol') {
				const m = marks.get('point') ?? { kind: 'point', n: 0, shapes: {} };
				m.n! += items.length;
				if (m.opacity === undefined && items.length)
					m.opacity = Number((items[0] as { opacity?: number }).opacity ?? 1);
				for (const i of items) {
					const raw = String((i as { shape?: string }).shape ?? 'circle');
					const k = raw === 'triangle-up' ? 'triangle' : raw;
					m.shapes![k] = (m.shapes![k] ?? 0) + 1;
				}
				marks.set('point', m);
			} else if (node.marktype === 'line' && items.length) {
				const m = marks.get('line') ?? { kind: 'line', n: 0, lengths: [], points: [], colors: [] };
				m.n! += 1;
				m.lengths!.push(items.length);
				const stroke = (items[0] as { stroke?: string }).stroke;
				m.colors!.push(stroke ? rgb(stroke).formatHex() : null);
				m.points!.push(
					items.map((i) => [Number(xScale.invert!(i.x!)), Number(yOf(node).invert!(i.y!))])
				);
				marks.set('line', m);
			} else if (node.marktype === 'rect' && mark === 'rect') {
				const m = marks.get('rect') ?? { kind: 'rect', n: 0, cells: [], fills: [] };
				for (const i of items) {
					m.cells!.push([
						str(i.datum![enc.x!.field!]),
						str(i.datum![enc.y!.field!]),
						Number(i.datum![colorKey!])
					]);
					m.fills!.push(rgb((i as { fill?: string }).fill ?? '').formatHex());
				}
				m.n = m.cells!.length;
				marks.set('rect', m);
			} else if (node.marktype === 'text' && mark === 'rect') {
				// An annotated heatmap's labels: the text layer's items carry the cell's datum.
				const m = marks.get('text') ?? { kind: 'text', n: 0, texts: [] };
				for (const i of items as (Item & { text?: unknown; fill?: string })[])
					m.texts!.push([
						str(i.datum![enc.x!.field!]),
						str(i.datum![enc.y!.field!]),
						str(i.text),
						rgb(i.fill ?? '').formatHex()
					]);
				m.n = m.texts!.length;
				marks.set('text', m);
			} else if (node.marktype === 'rect') {
				const m = marks.get('bar') ?? { kind: 'bar', n: 0, bars: [], colors: [] };
				// Bars on a band x: the centre's offset from the category's, in steps (xOffset slots).
				const banded = !horizontal && !xEnc.bin && !!xScale.bandwidth;
				if (banded) m.offsets ??= [];
				for (const i of items as (Item & { fill?: string })[]) {
					m.colors!.push(i.fill ? rgb(i.fill).formatHex() : null);
					if (horizontal) {
						const a = xScale.invert!(i.x!);
						const b = xScale.invert!(i.x! + i.width!);
						m.bars!.push([str(i.datum![enc.y!.field!]), Math.min(a, b), Math.max(a, b)]);
						continue;
					}
					const top = yScale.invert!(i.y!);
					const bottom = yScale.invert!(i.y! + i.height!);
					const bk = xEnc.bin ? binKey(i.datum!) : undefined;
					const x: string | [number, number] = bk
						? [Number(i.datum![bk]), Number(i.datum![`${bk}_end`])]
						: str(i.datum![xEnc.field!]);
					m.bars!.push([x, Math.min(top, bottom), Math.max(top, bottom)]);
					if (banded) {
						const centre = xScale(i.datum![xEnc.field!]) + xScale.bandwidth!() / 2;
						const off = (i.x! + i.width! / 2 - centre) / xScale.step!();
						m.offsets!.push(Math.round(off * 1e6) / 1e6);
					}
				}
				m.n = m.bars!.length;
				marks.set('bar', m);
			}
			return;
		}
		for (const item of node.items ?? []) {
			// Facet cells: every item of the "cell" group is one panel.
			if (node.name === 'cell' && column) {
				const own = new Map<string, FigMark>();
				const local = (item as { context?: { scales?: Record<string, { value: Scale }> } }).context
					?.scales?.child_y?.value;
				const shared = yScale;
				if (local) [yScale, cellTicks] = [local, undefined];
				order = [];
				for (const child of item.items ?? []) collect(child, own);
				const panel: VegaFigure['panels'][number] = {
					value: str(item.datum?.[column]),
					marks: [...own.values()],
					order
				};
				if (local)
					panel.ownY = {
						domain: local.domain().map(Number) as [number, number],
						ticks: cellTicks ?? []
					};
				panels.push(panel);
				yScale = shared;
			} else for (const child of item.items ?? []) collect(child, marks);
		}
	}

	const root = (view.scenegraph() as unknown as { root: Node }).root;
	const single = new Map<string, FigMark>();
	collect(root, single);
	if (boxes.size) single.set('box', { kind: 'box', n: boxes.size, boxes: [...boxes.values()] });
	if (!column) panels.push({ marks: [...single.values()], order });

	const axis = (which: 'x' | 'y'): VegaAxis => {
		const name = polar ? { x: 'theta', y: 'radius' }[which] : which;
		const s = (scaleOf(name) ?? scaleOf(`layer_0_${name}`)) as {
			domain(): unknown[];
			bandwidth?: () => number;
		};
		const d = s.domain();
		if (s.bandwidth) return { domain: d.map(str), ticks: [] };
		return {
			domain: d.map((v) => (v instanceof Date ? v.getTime() : Number(v))) as [number, number],
			ticks: ticks[which] ?? []
		};
	};
	// Independent y scales: there is no shared one; the first panel's stands for it.
	const out: VegaFigure = { x: axis('x'), y: panels[0]?.ownY ?? axis('y'), panels };
	if (polar) {
		const [a, b] = (out.x.domain as string[]).map((k) => centres.get(k)!);
		const deg = (r: number) =>
			Math.round((((((r * 180) / Math.PI) % 360) + 360) % 360) * 1e9) / 1e9;
		out.coord = { kind: 'polar', start: deg(a), clockwise: b > a };
	}
	if (colorEnc && (colorEnc.type === 'nominal' || colorEnc.type === 'ordinal')) {
		const s = view.scale('color') as ((v: string) => string) & { domain(): unknown[] };
		const entries = s.domain().map(str);
		out.legend = { entries, colors: entries.map((e) => rgb(s(e)).formatHex()) };
	} else if (colorEnc && (colorEnc.type === 'quantitative' || colorEnc.aggregate === 'count')) {
		const s = view.scale('color') as ((v: number) => string) & { domain(): number[] };
		const [lo, hi] = s.domain();
		out.colorbar = {
			colors: [0, 0.25, 0.5, 0.75, 1].map((t) => rgb(s(lo + t * (hi - lo))).formatHex())
		};
	}
	return out;
}
