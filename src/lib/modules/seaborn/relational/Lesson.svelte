<!-- Wing against mass of the 323 blackcaps as sns.scatterplot draws it, with a column (or none) on
     hue, size and style (blackcaps.ts). The Axes are white as in matplotlib, the colours are seaborn's
     (content, from the model), markers are sized in points as matplotlib sizes them, scaled to the
     chart. A legend lists every level, a table names each channel's reading and every mapped value
     (colour with its contrast on white, area, marker), and sentences say what to read, so colour is
     never the only signal. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		AREA_RANGE,
		AXES_FACE,
		AXES_PT,
		CUBEHELIX,
		DEFAULT_AREA,
		HUES,
		SIZES,
		STYLES,
		X_DOMAIN,
		X_PATH,
		X_TICKS,
		Y_DOMAIN,
		Y_TICKS,
		areaOf,
		code,
		combinations,
		count,
		hueOf,
		isNumeric,
		legend,
		legendTexts,
		levels,
		markerOf,
		onWhite,
		pearson,
		points,
		used,
		type Column,
		type Marker,
		type Pick
	} from './blackcaps.ts';

	const R_WING_MASS = pearson(
		(b) => b.wing_mm,
		(b) => b.mass_g
	);
	const R_FAT_MASS = pearson(
		(b) => b.fat,
		(b) => b.mass_g
	);
	const R_WING_FAT = pearson(
		(b) => b.wing_mm,
		(b) => b.fat
	);
	const FAT0 = count('fat', 0);
	const [LO, HI] = AREA_RANGE;
	type Channel = 'hue' | 'size' | 'style';

	const S = {
		en: {
			none: 'none',
			channel: 'channel',
			column: 'column',
			reads: 'seaborn reads it as',
			values: 'what each level gets',
			range: 'a number: a range, sorted',
			list: 'a category: a list, in the order of the file',
			plural: { M: 'males', F: 'females', adult: 'adults', 'first-year': 'first-years' } as Record<
				string,
				string
			>,
			marker: { o: 'circle', X: 'cross' } satisfies Record<Marker, string>,
			read: {
				plain: (r: string) =>
					`Mass rises with wing length (r = ${r}): bigger blackcaps weigh more. But at every wing length the birds spread over several grams. Put a column on colour, size or marker to see what else goes with mass.`,
				hueFat: (rf: string, rw: string, c: string, k: string) =>
					`Colour by fat: at every wing length the dark, fat birds sit on top (fat and mass r = ${rf}, fat and wing ${rw}). The ${FAT0} lean birds at fat 0 get ${c}, ${k}:1 against the white Axes: they almost vanish.`,
				hueCat: (c: string, a: string, b: string) =>
					`Colour by ${c}: ${a} blue, ${b} orange, in the order the file lists them (the first blackcap in it is an adult male).`,
				sizeFat: () =>
					`Size by fat: ${LO} pt² at fat 0 to ${HI} at fat 5, a straight line from the smallest score to the largest, not from 0. A fat-5 bird gets four times the area of a fat-0 bird, and a fat-0 bird still gets ${LO}.`,
				sizeCat: (c: string, a: string, b: string) =>
					`Size by ${c}: seaborn gives the first level in the file the largest marker (${HI} pt²) and the other the smallest (${LO}). The ${a} look four times as big as the ${b}; nothing in the data says so.`,
				style: (c: string, a: string, b: string) => `Marker by ${c}: ${a} circles, ${b} crosses.`,
				twice: (c: string) =>
					`${c} on two channels: the same groups twice, so the chart reads without colour too.`,
				many: (n: number, e: number) =>
					`${n} combinations to tell apart, and ${e} legend entries to look them up.`
			},
			alt: (read: string) =>
				`Scatter plot of wing length (mm, 69 to 80) against mass (g, 15.8 to 23.8) of 323 blackcaps. ${read}`,
			legend: 'Legend',
			code: 'Python for this choice'
		},
		de: {
			none: 'keine',
			channel: 'Kanal',
			column: 'Spalte',
			reads: 'seaborn liest sie als',
			values: 'was jede Stufe bekommt',
			range: 'Zahl: eine Spanne, sortiert',
			list: 'Kategorie: eine Liste, in der Reihenfolge der Datei',
			plural: {
				M: 'Männchen',
				F: 'Weibchen',
				adult: 'Altvögel',
				'first-year': 'Diesjährigen'
			} as Record<string, string>,
			marker: { o: 'Kreis', X: 'Kreuz' } satisfies Record<Marker, string>,
			read: {
				plain: (r: string) =>
					`Die Masse steigt mit der Flügellänge (r = ${r}): Größere Mönchsgrasmücken wiegen mehr. Aber bei jeder Flügellänge streuen die Vögel über mehrere Gramm. Leg eine Spalte auf Farbe, Größe oder Marker, um zu sehen, was noch mit der Masse zusammenhängt.`,
				hueFat: (rf: string, rw: string, c: string, k: string) =>
					`Farbe nach Fett: Bei jeder Flügellänge sitzen die dunklen, fetten Vögel oben (Fett und Masse r = ${rf}, Fett und Flügel ${rw}). Die ${FAT0} mageren Vögel bei fat 0 bekommen ${c}, ${k}:1 gegen die weißen Axes: Sie verschwinden fast.`,
				hueCat: (c: string, a: string, b: string) =>
					`Farbe nach ${c}: ${a} blau, ${b} orange, in der Reihenfolge, in der die Datei sie nennt (die erste Mönchsgrasmücke darin ist ein altes Männchen).`,
				sizeFat: () =>
					`Größe nach Fett: ${LO} pt² bei fat 0 bis ${HI} bei fat 5, eine Gerade vom kleinsten Wert zum größten, nicht von 0 aus. Ein Vogel mit fat 5 bekommt die vierfache Fläche eines Vogels mit fat 0, und der mit fat 0 bekommt immer noch ${LO}.`,
				sizeCat: (c: string, a: string, b: string) =>
					`Größe nach ${c}: seaborn gibt der ersten Stufe in der Datei den größten Marker (${HI} pt²) und der anderen den kleinsten (${LO}). Die ${a} wirken viermal so groß wie die ${b}; nichts in den Daten sagt das.`,
				style: (c: string, a: string, b: string) => `Marker nach ${c}: ${a} Kreise, ${b} Kreuze.`,
				twice: (c: string) =>
					`${c} auf zwei Kanälen: dieselben Gruppen doppelt, so liest sich das Diagramm auch ohne Farbe.`,
				many: (n: number, e: number) =>
					`${n} Kombinationen zu unterscheiden und ${e} Legendeneinträge, um sie nachzuschlagen.`
			},
			alt: (read: string) =>
				`Streudiagramm von Flügellänge (mm, 69 bis 80) gegen Masse (g, 15,8 bis 23,8) von 323 Mönchsgrasmücken. ${read}`,
			legend: 'Legende',
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 2) => fmt(lang, v, d);

	let hue = $state<Pick>('none');
	let size = $state<Pick>('none');
	let style = $state<Pick>('none');
	const st = $derived({ hue, size, style });
	const pts = $derived(points(st));
	const leg = $derived(legend(st));
	const channels = $derived(
		(['hue', 'size', 'style'] as Channel[]).filter((c) => st[c] !== 'none')
	);

	const read = $derived.by(() => {
		const out: string[] = [];
		const two = (c: Column) => levels(c).map((l) => String(l));
		if (hue === 'none' && size === 'none' && style === 'none')
			return [s.read.plain(n(R_WING_MASS))];
		if (hue === 'fat')
			out.push(s.read.hueFat(n(R_FAT_MASS), n(R_WING_FAT), CUBEHELIX[0], n(onWhite(CUBEHELIX[0]))));
		else if (hue !== 'none') out.push(s.read.hueCat(hue, ...(two(hue) as [string, string])));
		if (size === 'fat') out.push(s.read.sizeFat());
		else if (size !== 'none') {
			const [a, b] = two(size);
			out.push(s.read.sizeCat(size, s.plural[a], s.plural[b]));
		}
		if (style !== 'none') out.push(s.read.style(style, ...(two(style) as [string, string])));
		const cols = used(st);
		const shared = cols.find((c) => [hue, size, style].filter((p) => p === c).length > 1);
		if (shared) out.push(s.read.twice(shared));
		if (cols.length > 1) out.push(s.read.many(combinations(st), legendTexts(st).length));
		return out;
	});

	/** The value one level gets on one channel, in words. */
	const value = (ch: Channel, c: Column, level: number | string) =>
		ch === 'hue'
			? `${hueOf(c, level)} (${n(onWhite(hueOf(c, level)))}:1)`
			: ch === 'size'
				? `${n(areaOf(c, level), 1)} pt²`
				: s.marker[markerOf(c, level)];

	/** seaborn's edge: 0.08 × √(10th percentile of the areas) pt, white. */
	const edge = $derived(0.08 * Math.sqrt(size === 'none' ? DEFAULT_AREA : LO));
	const xPath = (w: number) =>
		'M' + X_PATH.map(([px, py]) => `${px * w},${-py * w}`).join('L') + 'Z';
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

{#snippet mark(marker: Marker, colour: string, cx: number, cy: number, width: number, lw: number)}
	{#if marker === 'o'}
		<circle {cx} {cy} r={width / 2} fill={colour} stroke={AXES_FACE} stroke-width={lw} />
	{:else}
		<path
			d={xPath(width)}
			transform="translate({cx},{cy})"
			fill={colour}
			stroke={AXES_FACE}
			stroke-width={lw}
		/>
	{/if}
{/snippet}

<div class="lesson">
	<div class="controls">
		{#each [['hue', HUES], ['size', SIZES], ['style', STYLES]] as const as [ch, opts] (ch)}
			<span class="ctl-label" aria-hidden="true">{ch}</span>
			{#if ch === 'hue'}
				<SegmentedControl
					label={ch}
					options={opts.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
					bind:value={hue}
				/>
			{:else if ch === 'size'}
				<SegmentedControl
					label={ch}
					options={opts.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
					bind:value={size}
				/>
			{:else}
				<SegmentedControl
					label={ch}
					options={opts.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
					bind:value={style}
				/>
			{/if}
		{/each}
	</div>

	<Chart height={360} margin={MARGIN} label={s.alt(read.join(' '))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(X_DOMAIN, [0, w])}
			{@const y = linear(Y_DOMAIN, [h, 0])}
			{@const k = Math.min(w / AXES_PT.width, h / AXES_PT.height)}
			<rect class="axes" width={w} height={h} fill={AXES_FACE} />
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={Y_TICKS}
				format={(v) => n(v, 0)}
				label="mass_g"
				grid={false}
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={X_TICKS}
				format={(v) => n(v, 0)}
				label="wing_mm"
			/>
			<g class="points">
				{#each pts as p, i (i)}
					{@render mark(p.marker, p.colour, x(p.x), y(p.y), Math.sqrt(p.area) * k, edge * k)}
				{/each}
			</g>
		{/snippet}
	</Chart>

	{#if leg.groups.length}
		<div class="legend" role="group" aria-label={s.legend}>
			{#if leg.title}<span class="legend-title">{leg.title}</span>{/if}
			{#each leg.groups as g (g.column)}
				{#if leg.groups.length > 1}<span class="legend-title">{g.column}</span>{/if}
				{#each g.entries as e (e.level)}
					{@const wd = Math.sqrt(e.area) * 1.4}
					<span class="entry">
						<svg width="22" height="22" viewBox="-11 -11 22 22" aria-hidden="true">
							<rect x="-11" y="-11" width="22" height="22" fill={AXES_FACE} />
							{@render mark(e.marker, e.colour, 0, 0, wd, 0.6)}
						</svg>
						{e.level}
					</span>
				{/each}
			{/each}
		</div>
	{/if}

	<div class="read" aria-live="polite">
		{#each read as r, i (i)}<p><strong>{r}</strong></p>{/each}
	</div>

	{#if channels.length}
		<div class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">{s.channel}</th>
						<th scope="col">{s.column}</th>
						<th scope="col">{s.reads}</th>
						<th scope="col">{s.values}</th>
					</tr>
				</thead>
				<tbody>
					{#each channels as ch (ch)}
						{@const c = st[ch] as Column}
						<tr>
							<th scope="row"><code>{ch}</code></th>
							<td><code>"{c}"</code> ({isNumeric(c) ? 'int64' : 'str'})</td>
							<td>{isNumeric(c) ? s.range : s.list}</td>
							<td>
								<div class="levels">
									{#each levels(c) as l (l)}
										<span class="level">
											{#if ch === 'hue'}<span
													class="swatch"
													style:background={hueOf(c, l)}
													aria-hidden="true"
												></span>{/if}
											{l}: {value(ch, c, l)}
										</span>
									{/each}
								</div>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}

	{#key code(st)}
		<PythonPanel code={code(st)} label={s.code} />
	{/key}
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.controls {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
		margin-bottom: 0.6rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
		font-family: var(--mono);
	}
	.axes {
		stroke: var(--axis);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.2rem 0.8rem;
		margin: 0.4rem 0 0 52px;
		font-size: 0.85rem;
	}
	.legend-title {
		font-weight: 600;
		font-family: var(--mono);
	}
	.entry {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
		font-family: var(--mono);
	}
	.read p {
		margin: 0.5rem 0;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: 0.25rem 0.6rem;
		text-align: left;
		vertical-align: top;
		border-bottom: 1px solid var(--border);
	}
	.levels {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 0.9rem;
	}
	.level {
		display: inline-flex;
		align-items: center;
		gap: 0.3rem;
		white-space: nowrap;
	}
	.swatch {
		display: inline-block;
		width: 0.9rem;
		height: 0.9rem;
		border: 1px solid var(--border);
		border-radius: 2px;
	}
</style>
