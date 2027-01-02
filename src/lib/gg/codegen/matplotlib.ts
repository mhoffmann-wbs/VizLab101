// ChartSpec → matplotlib (object-oriented API). matplotlib knows no columns or aggregates: pandas
// prepares the numbers, a loop over groups gives one artist per colour, labels are set by hand.
import {
	barChannels,
	HIGHLIGHT_GREY,
	isHorizontal,
	isPolar,
	layerSpec,
	layersOf,
	plotSizes,
	type ChartSpec
} from '../spec.ts';
import {
	aggregated,
	aspectNote,
	binRange,
	binStart,
	col,
	dfName,
	highlightSplit,
	MPL_MARKERS,
	numericField,
	paletteDict,
	preamble,
	py,
	shapeDict,
	sortValues,
	titles,
	valueColumn,
	type Generated
} from './common.ts';

/** The drawing calls for one Axes `ax` from the DataFrame `df`. */
function draw(spec: ChartSpec, df: string): string[] {
	const { mark, x, y, color } = spec;
	const t = titles(spec);
	const lines: string[] = [];
	const alpha = spec.opacity !== undefined ? `, alpha=${spec.opacity}` : '';
	// A stated palette: `colors` (written before the Axes) gives each group its colour.
	const c = color?.palette ? ', color=colors[name]' : '';
	if (mark === 'point') {
		if (spec.shape)
			lines.push(
				`markers = ${shapeDict(spec, MPL_MARKERS)}`,
				`for name, group in ${df}.groupby(${py(color!.field!)}):`,
				`    ax.scatter(${col('group', x.field!)}, ${col('group', y.field!)}, marker=markers[name]${c}, label=name${alpha})`
			);
		else if (color)
			lines.push(
				`for name, group in ${df}.groupby(${py(color.field!)}):`,
				`    ax.scatter(${col('group', x.field!)}, ${col('group', y.field!)}${c}, label=name${alpha})`
			);
		else lines.push(`ax.scatter(${col(df, x.field!)}, ${col(df, y.field!)}${alpha})`);
	} else if (mark === 'line' && spec.fit) {
		lines.push(
			'# the least-squares line y = intercept + slope · x, drawn from the first x to the last',
			`slope, intercept = np.polyfit(${col(df, x.field!)}, ${col(df, y.field!)}, 1)`,
			`ends = np.array([${col(df, x.field!)}.min(), ${col(df, x.field!)}.max()])`,
			'ax.plot(ends, intercept + slope * ends)'
		);
	} else if (mark === 'line') {
		const v = y.aggregate ? valueColumn(spec) : y.field!;
		const hl = color?.highlight;
		if (hl)
			lines.push(
				`# every ${color!.field} but ${hl.value} in grey first, then ${hl.value} in colour, on top`,
				`for name, group in others.groupby(${py(color!.field!)}):`,
				`    ax.plot(${col('group', x.field!)}, ${col('group', v)}, color=${py(HIGHLIGHT_GREY)})`,
				`ax.plot(${col('highlight', x.field!)}, ${col('highlight', v)}, color=${py(hl.color)})`
			);
		else if (color)
			lines.push(
				`for name, group in ${df}.groupby(${py(color.field!)}):`,
				`    ax.plot(${col('group', x.field!)}, ${col('group', v)}${c}, label=name)`
			);
		else lines.push(`ax.plot(${col(df, x.field!)}, ${col(df, v)})`);
	} else if (mark === 'bar' && x.bin && y.aggregate === 'mean') {
		// hist only counts: group the rows by their bin's left edge, then one bar per bin from there.
		const { step } = binRange(spec);
		lines.push(
			`means = ${df}.groupby(${binStart(spec, df)})[${py(y.field!)}].mean()`,
			`ax.bar(means.index, means.values, width=${step}, align="edge")`
		);
	} else if (mark === 'bar' && x.bin) {
		const { start, end, step } = binRange(spec);
		const ints = [start, end, step].every(Number.isInteger);
		const bins = ints
			? `range(${start}, ${end + step}, ${step})`
			: `np.arange(${start}, ${end + step / 2}, ${step})`;
		lines.push(`ax.hist(${col(df, x.field!)}, bins=${bins})`);
	}
	lines.push(`ax.set_xlabel(${py(t.x)})`);
	return lines;
}

/** `call(…)` → `call(…, extra)`: options added to a one-line drawing call. */
const withOptions = (line: string, extra: string[]) =>
	extra.length ? `${line.slice(0, -1)}, ${extra.join(', ')})` : line;

/**
 * A layered chart's calls, bottom layer first. matplotlib draws by zorder, not by the order of the
 * calls (a line's is 2, a scatter's 1): points above a line need a higher zorder.
 */
function drawLayers(spec: ChartSpec, df: string): string[] {
	const ls = layersOf(spec);
	const lines: string[] = [];
	ls.forEach((l, i) => {
		// (the x label once, after the last layer)
		const own = draw(layerSpec(spec, l), df).filter((c) => !c.startsWith('ax.set_xlabel('));
		const extra: string[] = [];
		if (l.color) extra.push(`color=${py(l.color)}`);
		const lifted = l.mark === 'point' && ls.slice(0, i).some((b) => b.mark === 'line');
		if (lifted) {
			extra.push('zorder=3');
			own.unshift(
				'# matplotlib draws by zorder, not by the order of the calls: a line (2) above a scatter (1).',
				'# zorder=3 puts the points on top'
			);
		}
		own[own.length - 1] = withOptions(own.at(-1)!, extra);
		lines.push(...own);
	});
	lines.push(`ax.set_xlabel(${py(titles(spec).x)})`);
	return lines;
}

export function matplotlib(spec: ChartSpec): Generated {
	const { mark, x, y, color, column } = spec;
	const t = titles(spec);
	const df = dfName(spec);
	const imports = ['import matplotlib.pyplot as plt'];
	if (
		spec.annotate ||
		isPolar(spec) ||
		layersOf(spec).some((l) => l.fit) ||
		spec.y.stack === 'group' ||
		(x.bin && ![binRange(spec).start, binRange(spec).step].every(Number.isInteger))
	)
		imports.push('import numpy as np');
	const code = preamble(spec, imports);
	if (mark === 'density')
		return {
			ok: false,
			reason:
				'matplotlib has no density estimate of its own (pandas’ plot.kde needs SciPy, which the browser does not load): use seaborn or Altair.'
		};
	if (mark === 'boxplot' || mark === 'ecdf') {
		code.push('');
		if (mark === 'boxplot')
			code.push(
				`groups = [(name, group.dropna()) for name, group in ${df}.groupby(${py(y.field!)})[${py(x.field!)}]]`,
				'',
				'fig, ax = plt.subplots()',
				'ax.boxplot([g for _, g in groups], orientation="horizontal", tick_labels=[name for name, _ in groups])',
				'ax.invert_yaxis()  # boxplot puts the first box at the bottom: put it on top'
			);
		else code.push('fig, ax = plt.subplots()', `ax.ecdf(${col(df, x.field!)}.dropna())`);
		code.push(`ax.set_xlabel(${py(t.x)})`, `ax.set_ylabel(${py(t.y)})`);
		if (spec.title) code.push(`ax.set_title(${py(spec.title)})`);
		code.push('plt.show()');
		return { ok: true, code: code.join('\n') };
	}
	const needsData = mark === 'line' && !spec.fit && !spec.layer;
	if (needsData) code.push(aggregated(spec));
	if (color?.highlight) code.push(...highlightSplit(spec, 'data'));
	const source = needsData ? 'data' : df;
	code.push('');
	if (color?.palette) code.push(`colors = ${paletteDict(spec)}`);

	if (mark === 'bar' && !x.bin) {
		const { cat, val } = barChannels(spec);
		const agg = val.aggregate!;
		// Numbers as categories: as strings, or matplotlib draws a numeric axis.
		const asText = numericField(spec, cat.field!) ? '.astype(str)' : '';
		const value = agg === 'count' ? '.size()' : `[${py(val.field!)}].${agg}()`;
		if (color && y.stack === 'group') {
			code.push(
				`table = ${df}.groupby([${py(x.field!)}, ${py(color.field!)}])${value}.unstack()  # a missing pair: NaN, no bar`,
				'',
				'fig, ax = plt.subplots()',
				`# side by side: one slot per ${color.field} in each ${x.field}, together 0.8 wide`,
				'positions = np.arange(len(table.index))',
				'width = 0.8 / len(table.columns)',
				'for i, name in enumerate(table.columns):',
				'    offset = (i - (len(table.columns) - 1) / 2) * width',
				`    ax.bar(positions + offset, table[name], width=width${color.palette ? ', color=colors[name]' : ''}, label=name)`,
				`ax.set_xticks(positions, labels=table.index${asText})`,
				`ax.legend(title=${py(t.color!)})`
			);
		} else if (color) {
			code.push(
				`table = ${df}.groupby([${py(x.field!)}, ${py(color.field!)}])${value}.unstack(fill_value=0)`,
				...(y.stack === 'normalize'
					? ['table = table.div(table.sum(axis=1), axis=0)  # each bar as shares that sum to 1']
					: []),
				'',
				'fig, ax = plt.subplots()',
				'bottom = 0',
				'for name in table.columns:',
				`    ax.bar(table.index${asText}, table[name], bottom=bottom${color.palette ? ', color=colors[name]' : ''}, label=name)`,
				'    bottom = bottom + table[name]',
				`ax.legend(title=${py(t.color!)})`
			);
		} else if (isPolar(spec)) {
			code.push(
				`values = ${df}.groupby(${py(cat.field!)})${value}${sortValues(spec)}`,
				'',
				`# one equal sector per ${cat.field}: the first centred on north, the others clockwise`,
				'angles = np.arange(len(values)) * 2 * np.pi / len(values)',
				'fig, ax = plt.subplots(subplot_kw=dict(projection="polar"))',
				'ax.bar(angles, values.values, width=2 * np.pi / len(values))',
				'ax.set_theta_zero_location("N")  # angle 0 at the top (matplotlib’s is on the right)',
				'ax.set_theta_direction(-1)  # clockwise (matplotlib’s goes counterclockwise)',
				`ax.set_xticks(angles, labels=values.index${asText})`
			);
		} else {
			code.push(
				`values = ${df}.groupby(${py(cat.field!)})${value}${sortValues(spec)}`,
				'',
				'fig, ax = plt.subplots()'
			);
			if (isHorizontal(spec))
				code.push(
					`ax.barh(values.index${asText}, values.values)`,
					'ax.invert_yaxis()  # barh draws the first bar at the bottom: put it on top'
				);
			else code.push(`ax.bar(values.index${asText}, values.values)`);
		}
		// (a polar Axes has no place for axis titles: the labels around the circle name the categories)
		if (!isPolar(spec)) code.push(`ax.set_xlabel(${py(t.x)})`, `ax.set_ylabel(${py(t.y)})`);
		if (y.stack === 'normalize') code.push('ax.set_ylim(0, 1)');
	} else if (mark === 'rect') {
		const c = spec.color!;
		const table =
			c.aggregate === 'count'
				? `pd.crosstab(${col(df, y.field!)}, ${col(df, x.field!)})`
				: `${df}.pivot_table(index=${py(y.field!)}, columns=${py(x.field!)}, values=${py(c.field!)}, aggfunc="mean")`;
		code.push(
			`table = ${table}`,
			'',
			'fig, ax = plt.subplots()',
			'image = ax.imshow(table, aspect="auto", cmap="viridis")',
			'ax.set_xticks(range(len(table.columns)), labels=table.columns)',
			'ax.set_yticks(range(len(table.index)), labels=table.index)',
			`ax.set_xlabel(${py(t.x)})`,
			`ax.set_ylabel(${py(t.y)})`,
			`fig.colorbar(image, ax=ax, label=${py(t.color!)})`
		);
		if (spec.annotate) {
			const mean = c.aggregate !== 'count';
			code.push(
				'',
				'# each cell’s value in black or white, whichever contrasts more with the cell: black above',
				'# a relative luminance (WCAG) of 0.179, white below',
				'rgb = image.cmap(image.norm(table.to_numpy()))[..., :3]',
				'linear = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)',
				'luminance = linear @ [0.2126, 0.7152, 0.0722]',
				'for (i, j), value in np.ndenumerate(table.to_numpy()):',
				...(mean ? ['    if np.isnan(value):', '        continue  # no birds, no mean'] : []),
				'    color = "black" if luminance[i, j] > 0.179 else "white"',
				`    ax.text(j, i, ${mean ? 'f"{value:.1f}"' : 'value'}, ha="center", va="center", color=color)`
			);
		}
	} else if (column) {
		// One Axes per facet value, sharing the y axis (unless independent); groupby gives the values
		// in sorted order.
		const free = spec.resolve?.y === 'independent';
		code.push(
			`panels = ${source}.groupby(${py(column.field!)})`,
			...(free ? ['# no sharey: each Axes scales its y axis to its own data'] : []),
			`fig, axes = plt.subplots(1, panels.ngroups, sharex=True${free ? '' : ', sharey=True'}, figsize=(4 * panels.ngroups, 4))`,
			'for ax, (value, panel) in zip(axes, panels):',
			...draw(spec, 'panel').map((l) => `    ${l}`),
			`    ax.set_title(f"${column.field} = {value}")`
		);
		if (x.scale?.type === 'log') code.push('    ax.set_xscale("log")');
		code.push(`axes[0].set_ylabel(${py(t.y)})`);
		if (color) code.push(`axes[-1].legend(title=${py(t.color!)})`);
	} else if (spec.layer) {
		code.push('fig, ax = plt.subplots()', ...drawLayers(spec, source), `ax.set_ylabel(${py(t.y)})`);
	} else {
		code.push('fig, ax = plt.subplots()', ...draw(spec, source), `ax.set_ylabel(${py(t.y)})`);
		if (color && !color.highlight) code.push(`ax.legend(title=${py(t.color!)})`);
	}

	if (spec.aspect) {
		const [w, h] = plotSizes(spec.aspect).matplotlib.figsize;
		const i = code.indexOf('fig, ax = plt.subplots()');
		code[i] = `fig, ax = plt.subplots(figsize=(${w}, ${h}))`;
		code.push(`ax.set_box_aspect(1 / ${spec.aspect})  # ${aspectNote(spec.aspect)}`);
	}
	if (!column) {
		if (x.scale?.type === 'log') code.push('ax.set_xscale("log")');
		if (y.scale?.type === 'log') code.push('ax.set_yscale("log")');
		if (y.scale?.zero) code.push('ax.set_ylim(bottom=0)');
	}
	if (spec.title)
		code.push(column ? `fig.suptitle(${py(spec.title)})` : `ax.set_title(${py(spec.title)})`);
	code.push('plt.show()');
	return { ok: true, code: code.join('\n') };
}
