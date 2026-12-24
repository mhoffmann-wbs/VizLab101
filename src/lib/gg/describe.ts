// A text alternative for a rendered spec (the chart's aria-label), in the page's language.
import { fmt, t, type Lang } from '#lib/i18n/index.ts';
import type { Rendered } from './render.ts';

export function describe(r: Rendered, lang: Lang): string {
	const { spec } = r;
	const mark = spec.mark === 'bar' && spec.x.bin ? 'histogram' : spec.mark;
	// "of the values against the categories": a horizontal bar chart has them the other way round.
	const [x, y] = r.horizontal ? [r.y.title, r.x.title] : [r.x.title, r.y.title];
	let text = t(lang, 'gg.alt', { mark: t(lang, `gg.mark.${mark}`), x, y });
	const sort = spec.x.sort ?? spec.y.sort;
	if (sort) text += t(lang, `gg.alt.sort.${sort}`);
	if (r.legend) text += t(lang, 'gg.alt.color', { color: r.legend.title });
	if (r.colorbar)
		text += `. ${t(lang, 'gg.colorbar', { title: r.colorbar.title, min: fmt(lang, r.colorbar.domain[0]), max: fmt(lang, r.colorbar.domain[1]) })}`;
	if (spec.column) text += t(lang, 'gg.alt.facet', { column: spec.column.field! });
	return r.title ? `${r.title}. ${text}` : text;
}
