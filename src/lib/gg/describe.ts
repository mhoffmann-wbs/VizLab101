// A text alternative for a rendered spec (the chart's aria-label), in the page's language.
import { fmt, t, type Lang } from '#lib/i18n/index.ts';
import type { Rendered } from './render.ts';
import { isListed } from './spec.ts';

/** The chart's title before the description, with a full stop unless it ends in one already (a question). */
const withTitle = (title: string | undefined, text: string) =>
	!title ? text : /[.?!…]$/.test(title) ? `${title} ${text}` : `${title}. ${text}`;

export function describe(r: Rendered, lang: Lang): string {
	const { spec } = r;
	const mark = spec.mark === 'bar' && spec.x.bin ? 'histogram' : spec.mark;
	if (spec.mark === 'density' || spec.mark === 'ecdf') {
		const one = t(lang, 'gg.alt.one', { mark: t(lang, `gg.mark.${mark}`), x: r.x.title });
		return withTitle(r.title, one);
	}
	if (spec.mark === 'boxplot') {
		const box = t(lang, 'gg.alt.box', { x: r.x.title, y: r.y.title });
		return withTitle(r.title, box);
	}
	if (spec.layer) {
		const key = spec.layer[0].mark === 'point' ? 'fitOver' : 'pointsOver';
		const text = t(lang, `gg.alt.layers.${key}`, { x: r.x.title, y: r.y.title });
		return withTitle(r.title, text);
	}
	// "of the values against the categories": a horizontal bar chart has them the other way round.
	const [x, y] = r.horizontal ? [r.y.title, r.x.title] : [r.x.title, r.y.title];
	let text = r.polar
		? t(lang, 'gg.alt.polar', { x, y })
		: t(lang, 'gg.alt', { mark: t(lang, `gg.mark.${mark}`), x, y });
	const sort = spec.x.sort ?? spec.y.sort;
	if (isListed(sort)) text += t(lang, 'gg.alt.sort.listed', { order: sort.join(', ') });
	else if (sort) text += t(lang, `gg.alt.sort.${sort}`);
	if (r.legend) text += t(lang, 'gg.alt.color', { color: r.legend.title });
	if (r.colorbar)
		text += `. ${t(lang, 'gg.colorbar', { title: r.colorbar.title, min: fmt(lang, r.colorbar.domain[0]), max: fmt(lang, r.colorbar.domain[1]) })}`;
	if (spec.column) text += t(lang, 'gg.alt.facet', { column: spec.column.field! });
	if (spec.resolve?.y === 'independent') text += t(lang, 'gg.alt.free');
	return withTitle(r.title, text);
}
