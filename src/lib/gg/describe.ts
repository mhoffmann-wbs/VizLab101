// A text alternative for a rendered spec (the chart's aria-label), in the page's language.
import { fmt, t, type Lang } from '#lib/i18n/index.ts';
import type { Rendered } from './render.ts';

export function describe(r: Rendered, lang: Lang): string {
	const { spec } = r;
	const mark = spec.mark === 'bar' && spec.x.bin ? 'histogram' : spec.mark;
	let text = t(lang, 'gg.alt', { mark: t(lang, `gg.mark.${mark}`), x: r.x.title, y: r.y.title });
	if (r.legend) text += t(lang, 'gg.alt.color', { color: r.legend.title });
	if (r.colorbar)
		text += `. ${t(lang, 'gg.colorbar', { title: r.colorbar.title, min: fmt(lang, r.colorbar.domain[0]), max: fmt(lang, r.colorbar.domain[1]) })}`;
	if (spec.column) text += t(lang, 'gg.alt.facet', { column: spec.column.field! });
	return r.title ? `${r.title}. ${text}` : text;
}
