// ChartSpec → Altair: the closest of the four to the spec itself (Altair is a grammar of graphics). Data
// goes in as it is; aggregates and bins live in the encoding. Where Altair's default title differs
// ("Count of Records", "Mean of mass_g", "wing_mm (binned)") the code sets the spec's title.
import type { ChartSpec, Channel, FieldType, PositionChannel } from '../spec.ts';
import { binRange, dfName, preamble, py, titles, type Generated } from './common.ts';

const SHORT: Record<FieldType, string> = {
	quantitative: 'Q',
	nominal: 'N',
	ordinal: 'O',
	temporal: 'T'
};

/** `"field:Q"`, or `alt.X("mean(field):Q", title=…, …)` when anything beyond the shorthand is needed. */
function channel(
	cls: string,
	c: Channel & { aggregate?: PositionChannel['aggregate'] } & Pick<PositionChannel, 'scale'>,
	title: string,
	extra: string[] = []
): string {
	const short =
		c.aggregate === 'count'
			? 'count()'
			: `${c.aggregate ? `${c.aggregate}(${c.field})` : c.field}:${SHORT[c.type]}`;
	const opts = [...extra];
	// Altair's own title: the field for a plain field; anything else gets the spec's title spelled out.
	const plain = !c.aggregate && !extra.some((e) => e.startsWith('bin='));
	if (!plain || title !== c.field) opts.push(`title=${py(title)}`);
	const scale: string[] = [];
	if (c.scale?.type === 'log') scale.push('type="log"');
	if (c.scale?.zero !== undefined) scale.push(`zero=${py(c.scale.zero)}`);
	if (scale.length) opts.push(`scale=alt.Scale(${scale.join(', ')})`);
	return opts.length ? `alt.${cls}(${py(short)}, ${opts.join(', ')})` : py(short);
}

export function altair(spec: ChartSpec): Generated {
	const { mark, x, y, color, column } = spec;
	const t = titles(spec);
	const code = preamble(spec, ['import altair as alt']);
	const enc: string[] = [];
	const xExtra: string[] = [];
	if (x.bin) {
		const { start, end, step } = binRange(spec);
		xExtra.push(`bin=alt.Bin(step=${step}, extent=[${start}, ${end}])`);
	}
	// sort="-y": the categories in order of the value on y, largest first (and so on for x).
	const sortBy = (c: typeof x, other: 'x' | 'y') =>
		c.sort ? [`sort=${py(`${c.sort === 'descending' ? '-' : ''}${other}`)}`] : [];
	enc.push(`x=${channel('X', x, t.x, [...xExtra, ...sortBy(x, 'y')])}`);
	enc.push(`y=${channel('Y', y, t.y, sortBy(y, 'x'))}`);
	if (color) enc.push(`color=${channel('Color', color, t.color!)}`);
	if (column) enc.push(`column=${channel('Column', column, column.title ?? column.field!)}`);
	const props = spec.title ? `.properties(title=${py(spec.title)})` : '';
	code.push(
		'',
		`alt.Chart(${dfName(spec)}).mark_${mark}().encode(`,
		...enc.map((e) => `    ${e},`),
		`)${props}`
	);
	return { ok: true, code: code.join('\n') };
}
