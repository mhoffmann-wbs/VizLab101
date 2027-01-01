// The sentence a mission (or a Chart Doctor case) shows for a run that misses its goal: the closest
// goal's first mismatch (check.ts feedback), in the page's language.
import { t, type Lang } from '#lib/i18n/index.ts';
import type { Library } from '#lib/gg/codegen/common.ts';
import { LIBRARY_NAMES, type Feedback } from './check.ts';

const code = (s: string) => '`' + s + '`';
export const list = (xs: string[], max = 8) =>
	xs.length > max ? `${xs.slice(0, max).join(', ')}, …` : xs.join(', ');
export const libraries = (libs: Library[]) => list([...new Set(libs.map((l) => LIBRARY_NAMES[l]))]);

export function feedbackText(lang: Lang, f: Feedback): string {
	if (f.kind === 'noFigure') return t(lang, 'missions.feedbackNoFigure');
	if (f.kind === 'none') return t(lang, 'missions.feedbackNone');
	const goal = f.goal.label[lang];
	const mark = (k: string) => t(lang, `missions.mark.${k}` as 'missions.mark.bar');
	switch (f.kind) {
		case 'library':
			return t(lang, 'missions.feedbackLibrary', { goal, libraries: libraries(f.accepted) });
		case 'panels':
			return f.expected.length === 1
				? t(lang, 'missions.feedbackOnePanel', { goal, actual: f.actual })
				: t(lang, 'missions.feedbackPanels', {
						goal,
						values: list(f.expected.map(code)),
						actual: f.actual
					});
		case 'coord':
			return t(lang, f.polar ? 'missions.feedbackPolar' : 'missions.feedbackNotPolar', { goal });
		case 'scale':
			return t(lang, 'missions.feedbackScale', {
				goal,
				axis: f.axis,
				expected: t(lang, `missions.scale.${f.expected}`),
				actual: t(lang, `missions.scale.${f.actual}`)
			});
		case 'categories':
			return t(lang, 'missions.feedbackCategories', {
				goal,
				axis: f.axis,
				categories: list(f.expected.map(code))
			});
		case 'marks':
			return t(lang, 'missions.feedbackMarks', { goal, marks: f.missing.map(mark).join(', ') });
		case 'extra':
			return t(lang, 'missions.feedbackExtra', { goal, marks: f.extra.map(mark).join(', ') });
		case 'count':
			return t(lang, 'missions.feedbackCount', {
				goal,
				expected: f.expected,
				actual: f.actual,
				mark: mark(f.mark)
			});
		case 'values':
			return t(lang, 'missions.feedbackValues', { goal, mark: mark(f.mark) });
		case 'legend':
			return t(lang, 'missions.feedbackLegend', { goal, entries: list(f.entries.map(code)) });
		case 'colorbar':
			return t(lang, 'missions.feedbackColorbar', { goal });
		case 'order':
			return t(lang, 'missions.feedbackOrder', { goal, axis: f.axis });
		case 'colors':
			return t(lang, 'missions.feedbackColors', { goal });
		case 'text': {
			const which = t(lang, `missions.text.${f.which}`);
			return f.expected === null
				? t(lang, 'missions.feedbackTextSet', { goal, which })
				: t(lang, 'missions.feedbackTextSame', { goal, which, text: f.expected });
		}
	}
}
