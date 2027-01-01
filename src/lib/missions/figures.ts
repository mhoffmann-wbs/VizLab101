// The figspec a mission compares, for each figure of a run. matplotlib's and plotly's come with the
// figure; an Altair chart's figspec from Python has its structure only, so its marks (and categories,
// legend colours, colour bar) are read off the chart rendered headless by Vega (gg/vega.ts, loaded
// only when a run draws an Altair chart), as the browser draws it.
import type { FigSpec } from '#lib/python/figspec.ts';
import type { Figure } from '#lib/python/figures.ts';
import type { VegaFigure } from '#lib/gg/vega.ts';
import { facetValue } from './compare.ts';

/** An Altair figspec with Vega's numbers. */
export function withVega(fs: FigSpec, vf: VegaFigure): FigSpec {
	// A band axis takes Vega's categories, a continuous one its domain (the view limits).
	const band = (axis: FigSpec['x'], domain: VegaFigure['x']['domain']) =>
		axis.scale === 'band' && typeof domain[0] === 'string'
			? { ...axis, categories: domain as string[] }
			: axis.scale !== 'band' && typeof domain[0] === 'number'
				? { ...axis, domain: domain as [number, number] }
				: axis;
	const panels = fs.panels.map((p, i) => {
		const v =
			vf.panels.find((q) => (q.value ?? '') === facetValue(p.title)) ??
			(vf.panels.length === fs.panels.length ? vf.panels[i] : undefined);
		return v ? { ...p, marks: v.marks, order: v.order } : p;
	});
	const legend =
		fs.legend && vf.legend
			? {
					...fs.legend,
					colors: fs.legend.entries.map((e) => vf.legend!.colors[vf.legend!.entries.indexOf(e)])
				}
			: fs.legend;
	const colorbar =
		fs.colorbar && vf.colorbar ? { ...fs.colorbar, colors: vf.colorbar.colors } : fs.colorbar;
	return {
		...fs,
		x: band(fs.x, vf.x.domain),
		y: band(fs.y, vf.y.domain),
		panels,
		...(legend && { legend }),
		...(colorbar && { colorbar }),
		...((vf.coord ?? fs.coord) && { coord: vf.coord ?? fs.coord })
	};
}

/** Each figure's figspec (null where it couldn't be read), Altair's completed by Vega. */
export async function figspecsOf(figures: Figure[]): Promise<(FigSpec | null)[]> {
	const vega = figures.some((f) => f.kind === 'vegalite' && f.figspec)
		? await import('#lib/gg/vega.ts')
		: null;
	return Promise.all(
		figures.map(async (f) => {
			if (!f.figspec) return null;
			if (f.kind !== 'vegalite' || !vega) return f.figspec;
			try {
				return withVega(f.figspec, await vega.vegaFigure(JSON.parse(f.spec)));
			} catch {
				return null; // a spec Vega can't render has no numbers to compare
			}
		})
	);
}
