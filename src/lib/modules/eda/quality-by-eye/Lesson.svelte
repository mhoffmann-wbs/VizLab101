<!-- Data quality by eye, in two parts. `heaping`: the wing histogram (every species or one) in seaborn's
     default bins or one bin per mm, ringer RS's birds in the bars, stacked at the bottom (hatched) or
     left out; below, the share of each last digit per ringer and the wings' numbers, RS against the rest.
     `pairs`: mass against wing for every capture, linear or log on both axes with one scale, the five
     impossible masses as diamonds and, on request, an arrow from each to the fix it asks for (÷ 10 for
     a decimal slip, wing and mass swapped back for the swap), with the line mass = wing. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Bars from '#lib/viz/Bars.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Points from '#lib/viz/Points.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { band, linear, log } from '#lib/viz/scales.ts';
	import {
		BIRDS,
		NAMES,
		NOT_WHOLE,
		RINGERS,
		RS,
		SELECTIONS,
		SUSPECTS,
		digits,
		summary,
		wingBins,
		type Binning,
		type RsMode,
		type Selection,
		type StackedBin
	} from './quality.ts';

	let { part }: { part: 'heaping' | 'pairs' } = $props();

	type Axes = 'linear' | 'log';
	type Fix = 'typed' | 'fixed';

	const S = {
		en: {
			birds: 'Birds',
			all: 'all species',
			bins: 'Bins',
			binnings: { auto: 'seaborn default', discrete: '1 mm (discrete=True)' },
			rs: `Ringer ${RS}`,
			rsModes: { in: 'in the bars', marked: 'marked', out: 'left out' },
			count: 'birds',
			others: 'other ringers',
			histAlt: (what: string, n: number, width: string, rs: RsMode) =>
				`Histogram of wing_mm for ${what}: ${n} bins, each ${width} mm wide.` +
				(rs === 'marked'
					? ` The birds ringer ${RS} measured form the bottom of each bar, hatched.`
					: rs === 'out'
						? ` Ringer ${RS}'s birds are left out.`
						: ''),
			digitsTitle: 'Last digit of wing_mm, share of each ringer’s birds',
			digitsAlt: (r: string, n: number, top: string) =>
				`Bar chart of the last digit of the ${n} wings ringer ${r} measured; most common digit ${top}.`,
			notWhole: (id: number, w: string) =>
				`Not counted in the bars: capture ${id}, a wing of ${w} mm, the one that isn’t a whole number.`,
			statsCols: ['measured by', 'birds', 'mean', 'median', 'std'],
			statsCaption: 'wing_mm in mm',
			axes: 'Axes',
			fix: 'Errors',
			fixes: { typed: 'as typed', fixed: 'with the fix' },
			mass: 'mass_g',
			wing: 'wing_mm',
			diagonal: 'mass = wing',
			pairsAlt: (axes: Axes, fix: Fix) =>
				`Scatter plot of mass_g against wing_mm for all 4,499 birds on ${axes} axes with one scale for both, and the line mass = wing. Five impossible masses are diamonds` +
				(fix === 'fixed'
					? '; an arrow runs from each to its fix: four straight down by a factor of 10, one mirrored across the line.'
					: '.') +
				' The table below lists them.',
			pairsCols: [
				'capture',
				'species',
				'wing_mm',
				'mass_g',
				'× median',
				'error',
				'fixed wing',
				'fixed mass'
			],
			pairsTable: 'The impossible captures',
			kinds: { slip: 'decimal slip', swap: 'swapped' },
			legendDots: 'birds',
			legendSuspect: 'impossible mass',
			legendFixed: 'after the fix'
		},
		de: {
			birds: 'Vögel',
			all: 'alle Arten',
			bins: 'Klassen',
			binnings: { auto: 'seaborn-Standard', discrete: '1 mm (discrete=True)' },
			rs: `Beringer ${RS}`,
			rsModes: { in: 'in den Balken', marked: 'markiert', out: 'weggelassen' },
			count: 'Vögel',
			others: 'andere Beringer',
			histAlt: (what: string, n: number, width: string, rs: RsMode) =>
				`Histogramm von wing_mm für ${what}: ${n} Klassen, jede ${width} mm breit.` +
				(rs === 'marked'
					? ` Die Vögel, die Beringer ${RS} gemessen hat, bilden schraffiert den unteren Teil jedes Balkens.`
					: rs === 'out'
						? ` Die Vögel von Beringer ${RS} sind weggelassen.`
						: ''),
			digitsTitle: 'Letzte Ziffer von wing_mm, Anteil an den Vögeln jedes Beringers',
			digitsAlt: (r: string, n: number, top: string) =>
				`Balkendiagramm der letzten Ziffer der ${n} Flügel, die Beringer ${r} gemessen hat; häufigste Ziffer ${top}.`,
			notWhole: (id: number, w: string) =>
				`Nicht in den Balken: Fang ${id}, ein Flügel von ${w} mm, der einzige, der keine ganze Zahl ist.`,
			statsCols: ['gemessen von', 'Vögel', 'Mittelwert', 'Median', 'Std.-Abw.'],
			statsCaption: 'wing_mm in mm',
			axes: 'Achsen',
			fix: 'Fehler',
			fixes: { typed: 'wie eingetippt', fixed: 'mit Korrektur' },
			mass: 'mass_g',
			wing: 'wing_mm',
			diagonal: 'Masse = Flügel',
			pairsAlt: (axes: Axes, fix: Fix) =>
				`Streudiagramm von mass_g gegen wing_mm für alle 4.499 Vögel auf ${axes === 'log' ? 'logarithmischen' : 'linearen'} Achsen mit einer Skala für beide, dazu die Linie Masse = Flügel. Fünf unmögliche Massen sind Rauten` +
				(fix === 'fixed'
					? '; von jeder führt ein Pfeil zu ihrer Korrektur: vier gerade nach unten um den Faktor 10, einer gespiegelt an der Linie.'
					: '.') +
				' Die Tabelle darunter listet sie.',
			pairsCols: [
				'Fang',
				'Art',
				'wing_mm',
				'mass_g',
				'× Median',
				'Fehler',
				'Flügel korr.',
				'Masse korr.'
			],
			pairsTable: 'Die unmöglichen Fänge',
			kinds: { slip: 'Kommafehler', swap: 'vertauscht' },
			legendDots: 'Vögel',
			legendSuspect: 'unmögliche Masse',
			legendFixed: 'nach der Korrektur'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const num = (v: number, d = 1) => fmt(lang, v, d);

	// ------------------------------------------------------------ heaping

	let sel = $state<Selection>('all');
	let binning = $state<Binning>('auto');
	let rsMode = $state<RsMode>('in');

	const label = (x: Selection) => (x === 'all' ? s.all : NAMES[x]);
	const bins = $derived(wingBins(sel, binning, rsMode));
	const tallest = $derived(Math.max(...bins.map((b) => b.others + b.rs)));
	const xDomain = $derived([bins[0].x0, bins.at(-1)!.x1] as [number, number]);
	// Marked, RS's birds sit at the bottom of each bar, as seaborn stacks them (the legend's first
	// level, "others", on top).
	const base = (b: StackedBin) => (rsMode === 'marked' ? b.rs : 0);
	const others = $derived(
		bins.map((b) => ({
			x0: b.x0,
			x1: b.x1,
			y0: base(b),
			y1: base(b) + b.others + (rsMode === 'in' ? b.rs : 0)
		}))
	);
	const mine = $derived(
		rsMode === 'marked'
			? bins.filter((b) => b.rs > 0).map((b) => ({ x0: b.x0, x1: b.x1, y0: 0, y1: b.rs }))
			: []
	);
	const widthText = $derived(num(bins[0].x1 - bins[0].x0, binning === 'auto' ? 2 : 0));

	const DIGITS = Array.from({ length: 10 }, (_, i) => String(i));
	const shares = $derived(RINGERS.map((r) => ({ ringer: r, ...digits(sel, r) })));
	const topShare = $derived(Math.max(...shares.flatMap((d) => d.share)));
	const stats = $derived(summary(sel));
	const notWhole = $derived(NOT_WHOLE.filter((b) => sel === 'all' || b.species === sel));

	// ------------------------------------------------------------ pairs

	let axes = $state<Axes>('log');
	let fix = $state<Fix>('typed');

	const suspectIds = new Set(SUSPECTS.map((b) => b.id));
	const dots = BIRDS.filter((b) => !suspectIds.has(b.id)).map((b) => ({
		x: b.wing_mm,
		y: b.mass_g
	}));
	const diamonds = SUSPECTS.map((b) => ({ x: b.wing_mm, y: b.mass_g, shape: 'diamond' as const }));
	const fixedPoints = SUSPECTS.map((b) => ({ x: b.wingFixed, y: b.massFixed }));
	const PAIRS_DOMAIN: Record<Axes, [number, number]> = { linear: [0, 200], log: [5, 250] };
	const LOG_TICKS = [5, 10, 20, 50, 100, 200];
</script>

{#if part === 'heaping'}
	<div class="lesson">
		<div class="controls">
			<SegmentedControl
				label={s.birds}
				options={SELECTIONS.map((x) => ({ value: x, label: label(x) }))}
				bind:value={sel}
			/>
			<SegmentedControl
				label={s.bins}
				options={(['auto', 'discrete'] as const).map((v) => ({ value: v, label: s.binnings[v] }))}
				bind:value={binning}
			/>
			<SegmentedControl
				label={s.rs}
				options={(['in', 'marked', 'out'] as const).map((v) => ({ value: v, label: s.rsModes[v] }))}
				bind:value={rsMode}
			/>
		</div>

		<div class="chart">
			<Chart
				height={300}
				margin={{ top: 12, right: 16, bottom: 44, left: 52 }}
				label={s.histAlt(label(sel), bins.length, widthText, rsMode)}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const x = linear(xDomain, [0, w])}
					{@const y = linear([0, tallest], [h, 0]).nice()}
					<defs>
						<pattern
							id="qbe-hatch"
							width="5"
							height="5"
							patternUnits="userSpaceOnUse"
							patternTransform="rotate(45)"
						>
							<line class="hatch" x1="0" y1="0" x2="0" y2="5" />
						</pattern>
					</defs>
					<AxisY scale={y} innerWidth={w} ticks={4} label={s.count} />
					<Rects
						data={others.map((d) => ({ ...d, fill: 'var(--series-1)' }))}
						xScale={x}
						yScale={y}
						gap={bins.length > 80 ? 0 : 1}
					/>
					<Rects
						data={mine.map((d) => ({ ...d, fill: 'var(--series-2)' }))}
						xScale={x}
						yScale={y}
						gap={bins.length > 80 ? 0 : 1}
					/>
					<Rects
						data={mine.map((d) => ({ ...d, fill: 'url(#qbe-hatch)' }))}
						xScale={x}
						yScale={y}
						gap={bins.length > 80 ? 0 : 1}
					/>
					<AxisX
						scale={x}
						innerHeight={h}
						ticks={8}
						format={(v) => fmt(lang, v, 0)}
						label="wing_mm"
					/>
				{/snippet}
			</Chart>
			{#if rsMode === 'marked'}
				<p class="legend muted">
					<span class="swatch others" aria-hidden="true"></span>{s.others}
					<span class="swatch rs" aria-hidden="true"></span>{RS}
				</p>
			{/if}
		</div>

		<h3>{s.digitsTitle}</h3>
		<div class="digits">
			{#each shares as d (d.ringer)}
				{@const top = d.share.indexOf(Math.max(...d.share))}
				<figure>
					<figcaption>{d.ringer} <span class="muted">({fmt(lang, d.n, 0)})</span></figcaption>
					<Chart
						height={110}
						margin={{ top: 6, right: 4, bottom: 22, left: 30 }}
						label={s.digitsAlt(d.ringer, d.n, String(top))}
					>
						{#snippet children({ innerWidth: w, innerHeight: h })}
							{@const xb = band(DIGITS, [0, w], { padding: 0.15 })}
							{@const y = linear([0, topShare], [h, 0]).nice()}
							<AxisY
								scale={y}
								innerWidth={w}
								ticks={2}
								format={(v) => `${fmt(lang, v * 100, 0)} %`}
							/>
							<Bars
								data={d.share.map((v, i) => ({ key: DIGITS[i], value: v }))}
								band={xb}
								scale={y}
							/>
							<AxisBand scale={xb} orient="bottom" innerHeight={h} />
						{/snippet}
					</Chart>
				</figure>
			{/each}
		</div>
		{#each notWhole as b (b.id)}
			<p class="note muted">{s.notWhole(b.id, num(b.wing_mm))}</p>
		{/each}

		<table>
			<caption class="muted">{s.statsCaption}</caption>
			<thead>
				<tr>
					{#each s.statsCols as c (c)}<th scope="col">{c}</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each [[RS, stats.rs], [s.others, stats.others]] as const as [who, st] (who)}
					<tr>
						<th scope="row">{who}</th>
						<td>{fmt(lang, st.count, 0)}</td>
						<td>{num(st.mean, 2)}</td>
						<td>{num(st.median, 1)}</td>
						<td>{num(st.std, 2)}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{:else}
	<div class="lesson">
		<div class="controls">
			<SegmentedControl
				label={s.axes}
				options={(['linear', 'log'] as const).map((v) => ({ value: v, label: v }))}
				bind:value={axes}
			/>
			<SegmentedControl
				label={s.fix}
				options={(['typed', 'fixed'] as const).map((v) => ({ value: v, label: s.fixes[v] }))}
				bind:value={fix}
			/>
		</div>

		<div class="chart">
			<Chart
				height={440}
				margin={{ top: 12, right: 16, bottom: 44, left: 56 }}
				label={s.pairsAlt(axes, fix)}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const side = Math.min(w, h)}
					{@const dom = PAIRS_DOMAIN[axes]}
					{@const x = axes === 'log' ? log(dom, [0, side]) : linear(dom, [0, side])}
					{@const y = axes === 'log' ? log(dom, [side, 0]) : linear(dom, [side, 0])}
					{@const ticks = axes === 'log' ? LOG_TICKS : undefined}
					<defs>
						<marker
							id="qbe-arrow"
							viewBox="0 0 10 10"
							refX="9"
							refY="5"
							markerWidth="7"
							markerHeight="7"
							orient="auto-start-reverse"
						>
							<path d="M0,0L10,5L0,10z" class="arrow-head" />
						</marker>
					</defs>
					<g transform="translate({(w - side) / 2},{h - side})">
						<AxisY
							scale={y}
							innerWidth={side}
							ticks={5}
							tickValues={ticks}
							format={(v) => fmt(lang, v, 0)}
							label={s.mass}
						/>
						<line x1={x(dom[0])} y1={y(dom[0])} x2={x(dom[1])} y2={y(dom[1])} class="diagonal" />
						<text
							x={x(dom[1] * (axes === 'log' ? 0.7 : 0.97))}
							y={y(dom[1] * (axes === 'log' ? 0.82 : 0.93))}
							class="diag-label"
							text-anchor="end"
						>
							{s.diagonal}
						</text>
						<Points data={dots} xScale={x} yScale={y} r={1.6} opacity={0.35} />
						{#if fix === 'fixed'}
							<g class="arrows" aria-hidden="true">
								{#each SUSPECTS as b (b.id)}
									<line
										x1={x(b.wing_mm)}
										y1={y(b.mass_g)}
										x2={x(b.wingFixed)}
										y2={y(b.massFixed)}
										class="arrow"
										marker-end="url(#qbe-arrow)"
									/>
								{/each}
							</g>
							<Points
								data={fixedPoints}
								xScale={x}
								yScale={y}
								r={4.5}
								color="var(--series-2)"
								hollow
							/>
						{/if}
						<Points data={diamonds} xScale={x} yScale={y} r={5.5} color="var(--series-2)" />
						<AxisX
							scale={x}
							innerHeight={side}
							ticks={5}
							tickValues={ticks}
							format={(v) => fmt(lang, v, 0)}
							label={s.wing}
						/>
					</g>
				{/snippet}
			</Chart>
			<p class="legend muted">
				<span class="key dot" aria-hidden="true">●</span>{s.legendDots}
				<span class="key flag" aria-hidden="true">◆</span>{s.legendSuspect}
				{#if fix === 'fixed'}
					<span class="key flag" aria-hidden="true">○</span>{s.legendFixed}
				{/if}
			</p>
		</div>

		<!-- scrolls sideways on a narrow screen; focusable so the keyboard can scroll it -->
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="table-wrap" role="region" aria-label={s.pairsTable} tabindex="0">
			<table>
				<thead>
					<tr>
						{#each s.pairsCols as c (c)}<th scope="col">{c}</th>{/each}
					</tr>
				</thead>
				<tbody>
					{#each SUSPECTS as b (b.id)}
						<tr>
							<td>{b.id}</td>
							<th scope="row">{NAMES[b.species]}</th>
							<td>{num(b.wing_mm)}</td>
							<td>{num(b.mass_g)}</td>
							<td>{num(b.ratio, 2)}</td>
							<td>{s.kinds[b.kind]}</td>
							<td>{num(b.wingFixed)}</td>
							<td>{num(b.massFixed)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
{/if}

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.5rem;
	}
	.chart {
		margin-top: 0.75rem;
	}
	.lesson h3 {
		margin: 1rem 0 0.25rem;
		font-size: 0.9rem;
		font-weight: 600;
	}
	.digits {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
		gap: 0.25rem 0.75rem;
	}
	figure {
		margin: 0;
	}
	figcaption {
		font-size: 0.8rem;
		text-align: center;
	}
	.hatch {
		stroke: var(--ink);
		stroke-width: 1.2;
		opacity: 0.55;
	}
	.diagonal {
		stroke: var(--muted);
		stroke-width: 1;
		stroke-dasharray: 4 4;
	}
	.diag-label {
		fill: var(--muted);
		font-size: 0.75rem;
	}
	.arrow {
		stroke: var(--series-2);
		stroke-width: 1.5;
	}
	.arrow-head {
		fill: var(--series-2);
	}
	.lesson .legend {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.4rem;
	}
	.swatch {
		display: inline-block;
		width: 0.9rem;
		height: 0.9rem;
		margin-left: 0.6rem;
		border-radius: 2px;
	}
	.swatch.others {
		background: var(--series-1);
	}
	.swatch.rs {
		background: repeating-linear-gradient(
			45deg,
			var(--series-2) 0 3px,
			color-mix(in srgb, var(--series-2), var(--ink) 45%) 3px 4.5px
		);
	}
	.key {
		display: inline-block;
		width: 1rem;
		margin-left: 0.6rem;
		text-align: center;
	}
	.key.dot {
		color: var(--series-1);
	}
	.key.flag {
		color: var(--series-2);
	}
	.lesson .note {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
	}
	.table-wrap {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
		margin-top: 0.75rem;
	}
	caption {
		text-align: left;
		font-size: 0.8rem;
	}
	th,
	td {
		padding: 0.1rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: right;
		font-weight: normal;
	}
	tbody th {
		text-align: left;
	}
	thead th {
		color: var(--muted);
	}
	.muted {
		color: var(--muted);
	}
</style>
