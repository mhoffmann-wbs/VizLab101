<!-- The 99 net-months as a funnel plot: each net's captures in a month relative to what its habitat
     caught that month per net-hour (1 = as expected), against the captures expected (log scale) or
     against the hours. Against the expected captures the points fan out to the left, inside the
     funnel 1 ± k / sqrt(expected) except the reed net N08; against the hours they don't. You can
     ring a group (reed in April, dune in June and July, N08). The sentence under the chart gives the numbers. -->
<script lang="ts">
	import { symbol, symbolCircle, symbolDiamond, symbolSquare, symbolTriangle } from 'd3';
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points, { type PointDatum, type Shape } from '#lib/viz/Points.svelte';
	import { linear, log } from '#lib/viz/scales.ts';
	import { HABITATS, HABITAT_LABEL, type Habitat } from './rates.ts';
	import {
		CELLS,
		CELL_GROUPS,
		limits,
		outside,
		range,
		type Cell,
		type CellGroup
	} from './funnel.ts';

	type Mode = 'expected' | 'hours';

	const COLOR: Record<Habitat, string> = {
		dune: 'var(--series-1)',
		reed: 'var(--series-2)',
		garden: 'var(--series-3)',
		scrub: 'var(--series-4)'
	};
	const SHAPE: Record<Habitat, Shape> = {
		dune: 'circle',
		reed: 'square',
		garden: 'triangle',
		scrub: 'diamond'
	};
	const SYMBOL = {
		circle: symbolCircle,
		square: symbolSquare,
		triangle: symbolTriangle,
		diamond: symbolDiamond
	} as const;
	const swatch = (h: Habitat) => symbol(SYMBOL[SHAPE[h] as keyof typeof SYMBOL], 64)() ?? '';

	const num = (v: number, digits: number, lang: 'en' | 'de') =>
		v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		});
	const span = (a: number, b: number, digits: number, lang: 'en' | 'de') =>
		a === b ? num(a, digits, lang) : `${num(a, digits, lang)}–${num(b, digits, lang)}`;

	const OUT2 = outside(2);
	const OUT3 = outside(3);
	const NON_REED = CELLS.filter((c) => c.habitat !== 'reed');
	const OUT2_NON_REED = outside(2, NON_REED);
	// The hours do not say how many captures to expect: the cells with about 140 net-hours.
	const AT_140 = CELLS.filter((c) => c.hours >= 135 && c.hours <= 145);
	const AT_140_E = range(AT_140.map((c) => c.expected));

	const S = {
		en: {
			x: 'Against',
			modes: { expected: 'expected captures', hours: 'net-hours' },
			mark: 'Ring',
			groups: {
				none: 'none',
				reedApril: 'reed nets, April',
				duneSummer: 'dune nets, June and July',
				n08: 'N08'
			},
			xLabel: { expected: 'captures expected (log scale)', hours: 'net-hours in the month' },
			yLabel: 'captures ÷ expected (1 = as its habitat)',
			l2: '± 2 standard errors',
			l3: '± 3 standard errors',
			base: (n: number, o2: number, o3: number, nr: number, nro2: number) =>
				`${n} net-months. ${o2} lie beyond 2 standard errors, ${o3} beyond 3: N08 in May, August and September caught far more than the other reed nets, N09 in September far less. Leave the reed nets out and ${nro2} of ${nr} cells are beyond 2, about the 5 % chance alone brings.`,
			hours: (a: string, b: string) =>
				`Against the hours the cloud is no funnel. Cells with 135 to 145 net-hours expect anything from ${a} to ${b} captures, so how far a ratio scatters depends on the captures, not the hours.`,
			reedApril: (h: string, c: string, r: string, e: string, q: string) =>
				`Reed nets in April (N07, N08, N09): ${h} net-hours each, ${c} captures, ${r} per 100 net-hours. About ${e} expected each, ratios ${q}: all inside the funnel, no wide swing.`,
			duneSummer: (n: number, h: string, c: string, r: string, e: string, q: string) =>
				`Dune nets in June and July (${n} net-months): ${h} net-hours each, but only ${c} captures (${r} per 100 net-hours). About ${e} expected, ratios ${q}: the widest relative swing, and every cell is inside the funnel. That is chance.`,
			n08: (n: number, q: string, k: number) =>
				`N08 (${n} months): ratios ${q}. ${k} of its months lie beyond 3 standard errors. It really catches more than the other reed nets.`,
			alt: (mode: string) =>
				`Scatter plot of the 99 net-months at Skerryholm, each net's captures divided by what its habitat caught that month, against ${mode}. With expected captures on the axis the points spread wide where few captures are expected and narrow where many are, inside a funnel of two and three standard errors; N08 lies above it. The numbers are in the text below.`
		},
		de: {
			x: 'Gegen',
			modes: { expected: 'erwartete Fänge', hours: 'Netzstunden' },
			mark: 'Ring',
			groups: {
				none: 'keiner',
				reedApril: 'Schilfnetze, April',
				duneSummer: 'Dünennetze, Juni und Juli',
				n08: 'N08'
			},
			xLabel: { expected: 'erwartete Fänge (logarithmisch)', hours: 'Netzstunden im Monat' },
			yLabel: 'Fänge ÷ erwartet (1 = wie der Lebensraum)',
			l2: '± 2 Standardfehler',
			l3: '± 3 Standardfehler',
			base: (n: number, o2: number, o3: number, nr: number, nro2: number) =>
				`${n} Netzmonate. ${o2} liegen jenseits von 2 Standardfehlern, ${o3} jenseits von 3: N08 fing im Mai, August und September weit mehr als die anderen Schilfnetze, N09 im September weit weniger. Lässt du die Schilfnetze weg, liegen ${nro2} von ${nr} Zellen jenseits von 2, etwa die 5 %, die der Zufall allein bringt.`,
			hours: (a: string, b: string) =>
				`Gegen die Stunden ergibt die Punktwolke keinen Trichter. Zellen mit 135 bis 145 Netzstunden erwarten zwischen ${a} und ${b} Fänge, wie weit ein Verhältnis streut, hängt also von den Fängen ab, nicht von den Stunden.`,
			reedApril: (h: string, c: string, r: string, e: string, q: string) =>
				`Schilfnetze im April (N07, N08, N09): je ${h} Netzstunden, ${c} Fänge, ${r} pro 100 Netzstunden. Erwartet je etwa ${e}, Verhältnisse ${q}: alle im Trichter, kein großer Ausschlag.`,
			duneSummer: (n: number, h: string, c: string, r: string, e: string, q: string) =>
				`Dünennetze im Juni und Juli (${n} Netzmonate): je ${h} Netzstunden, aber nur ${c} Fänge (${r} pro 100 Netzstunden). Erwartet etwa ${e}, Verhältnisse ${q}: der größte relative Ausschlag, und jede Zelle liegt im Trichter. Das ist Zufall.`,
			n08: (n: number, q: string, k: number) =>
				`N08 (${n} Monate): Verhältnisse ${q}. ${k} seiner Monate liegen jenseits von 3 Standardfehlern. Es fängt wirklich mehr als die anderen Schilfnetze.`,
			alt: (mode: string) =>
				`Streudiagramm der 99 Netzmonate auf Skerryholm, der Fang jedes Netzes geteilt durch den Fang seines Lebensraums in diesem Monat, gegen ${mode}. Mit den erwarteten Fängen auf der Achse streuen die Punkte weit, wo wenige Fänge erwartet werden, und eng, wo viele erwartet werden, innerhalb eines Trichters aus zwei und drei Standardfehlern; N08 liegt darüber. Die Zahlen stehen im Text darunter.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let mode = $state<Mode>('expected');
	let group = $state<CellGroup>('none');
	const ringed = $derived(CELL_GROUPS[group]());

	const datum = (c: Cell): PointDatum => ({
		x: mode === 'expected' ? c.expected : c.hours,
		y: c.ratio,
		color: COLOR[c.habitat],
		shape: SHAPE[c.habitat]
	});
	const points = $derived(CELLS.map(datum));
	const rings = $derived(ringed.map((c) => ({ ...datum(c), color: 'var(--ink)', r: 9 })));

	const X_TICKS = { expected: [3, 10, 30, 100, 300], hours: [0, 100, 200, 300] };
	const SAMPLES = Array.from({ length: 61 }, (_, i) => 2 * (350 / 2) ** (i / 60));
	const edge = (k: number, side: 0 | 1) => SAMPLES.map((e) => ({ x: e, y: limits(e, k)[side] }));

	const readout = $derived.by(() => {
		if (mode === 'hours') return s.hours(num(AT_140_E[0], 1, lang), num(AT_140_E[1], 0, lang));
		const q = (cs: Cell[]) => {
			const [a, b] = range(cs.map((c) => c.ratio));
			return span(a, b, 2, lang);
		};
		if (group === 'reedApril')
			return s.reedApril(
				span(...range(ringed.map((c) => c.hours)), 0, lang),
				ringed.map((c) => c.captures).join(', '),
				span(...range(ringed.map((c) => c.rate)), 1, lang),
				span(...range(ringed.map((c) => c.expected)), 1, lang),
				q(ringed)
			);
		if (group === 'duneSummer')
			return s.duneSummer(
				ringed.length,
				span(...range(ringed.map((c) => c.hours)), 0, lang),
				span(...range(ringed.map((c) => c.captures)), 0, lang),
				span(...range(ringed.map((c) => c.rate)), 1, lang),
				span(...range(ringed.map((c) => c.expected)), 1, lang),
				q(ringed)
			);
		if (group === 'n08') return s.n08(ringed.length, q(ringed), outside(3, ringed).length);
		return s.base(CELLS.length, OUT2.length, OUT3.length, NON_REED.length, OUT2_NON_REED.length);
	});

	const MARGIN = { top: 14, right: 16, bottom: 46, left: 56 };
</script>

<div class="lesson">
	<div class="row">
		<span class="ctl" aria-hidden="true">{s.x}</span>
		<SegmentedControl
			label={s.x}
			options={(['expected', 'hours'] as const).map((m) => ({ value: m, label: s.modes[m] }))}
			bind:value={mode}
		/>
	</div>
	<div class="row">
		<span class="ctl" aria-hidden="true">{s.mark}</span>
		<SegmentedControl
			label={s.mark}
			options={(Object.keys(CELL_GROUPS) as CellGroup[]).map((g) => ({
				value: g,
				label: s.groups[g]
			}))}
			bind:value={group}
		/>
	</div>

	<Chart height={340} margin={MARGIN} label={s.alt(s.modes[mode])}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = mode === 'expected' ? log([2, 350], [0, w]) : linear([0, 350], [0, w])}
			{@const y = linear([0, 3], [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={[0, 0.5, 1, 1.5, 2, 2.5, 3]}
				label={s.yLabel}
				grid
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={X_TICKS[mode]}
				format={(v) => num(v, 0, lang)}
				label={s.xLabel[mode]}
			/>
			{#if mode === 'expected'}
				{#each [0, 1] as side (side)}
					<Line points={edge(2, side as 0 | 1)} xScale={x} yScale={y} color="var(--muted)" dashed />
					<Line points={edge(3, side as 0 | 1)} xScale={x} yScale={y} color="var(--muted)" />
				{/each}
			{/if}
			<Line
				points={[
					{ x: 2, y: 1 },
					{ x: 350, y: 1 }
				]}
				xScale={x}
				yScale={y}
				color="var(--ink)"
				width={1}
			/>
			<Points data={points} xScale={x} yScale={y} r={4} opacity={0.75} />
			{#if rings.length}
				<Points data={rings} xScale={x} yScale={y} color="var(--ink)" hollow />
			{/if}
		{/snippet}
	</Chart>

	<ul class="habitats">
		{#each HABITATS as hab (hab)}
			<li>
				<svg width="14" height="14" viewBox="-7 -7 14 14" aria-hidden="true">
					<path d={swatch(hab)} fill={COLOR[hab]} fill-opacity="0.75" />
				</svg>
				{HABITAT_LABEL[hab][lang]}
			</li>
		{/each}
	</ul>
	{#if mode === 'expected'}
		<Legend
			items={[
				{ label: s.l2, color: 'var(--muted)', dashed: true },
				{ label: s.l3, color: 'var(--muted)' }
			]}
		/>
	{/if}

	<p class="readout" aria-live="polite">{readout}</p>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		display: grid;
		gap: 0.6rem;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.ctl {
		font-size: 0.9rem;
		color: var(--muted);
	}
	.habitats {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.85rem;
		color: var(--ink-2);
	}
	.habitats li {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
	.readout {
		margin: 0.3rem 0 0;
		font-variant-numeric: tabular-nums;
	}
</style>
