<!-- The mass of 421 goldcrests per fat score as seaborn draws a categorical x: box, violin (with its
     density_norm and cut), strip or swarm (goldcrests.ts). Classes sit at 0–5 with a band of 0.8 each,
     as in seaborn. The swarm's birds that don't fit are drawn hollow on the band's dashed edge, so
     colour is never the only signal; a table below says per class what the chart shows, and a
     sentence says what to read from it. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		BOXES,
		CLAMPED,
		CLASSES,
		KINDS,
		MASS,
		MEDIAN,
		N,
		NORMS,
		PILE,
		SWARMS,
		WIDTH,
		X_DOMAIN,
		code,
		violins,
		yDomain,
		yTicks,
		type Cut,
		type DensityNorm,
		type Kind
	} from './goldcrests.ts';

	const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
	const MIN = Math.min(...MASS.flat());
	const MAX = Math.max(...MASS.flat());

	const S = {
		en: {
			kind: 'Function',
			norm: 'density_norm',
			cut: 'cut',
			onlyViolin: 'only violinplot has it',
			fat: 'fat',
			birds: 'birds',
			median: 'median (g)',
			row: {
				boxplot: 'fliers',
				violinplot: 'widest (of 0.4)',
				stripplot: 'most at one mass',
				swarmplot: 'on the edge'
			} satisfies Record<Kind, string>,
			read: {
				boxplot: () =>
					`Six boxes that look equally sure. The one for fat 5 stands on ${N[5]} birds, the one for fat 2 on ${N[2]}: the box doesn’t say.`,
				area: (lo: string, hi: string, cut: Cut) =>
					`The ${N[5]} birds at fat 5 get the widest violin: "area" scales every violin by the highest density of all, and four birds within 0.3 g make a narrow, high one.` +
					(cut === 2
						? ` The violins reach from ${lo} to ${hi} g, though no goldcrest weighed less than ${MIN} or more than ${MAX} g.`
						: ` cut=0 stops every violin at its lightest and heaviest bird.`),
				count: () =>
					`Width follows the number of birds: fat 2 (${N[2]}) fills the band, fat 5 (${N[5]}) is a sliver.`,
				width: () =>
					'Every violin is as wide as the band: the shapes stay, the size says nothing about the number of birds.',
				stripplot: () =>
					`Every bird, so ${N[5]} birds look like ${N[5]}. Masses are weighed to 0.1 g, so up to ${Math.max(...PILE)} birds of one class share one mass and lie on one line, spread by a jitter of at most 0.1.`,
				swarmplot: () =>
					`Every bird without overlap, until the band is full: ${total(CLAMPED)} birds (${CLAMPED.filter((c) => c).join(', ')}) don’t fit, pile up on the band’s edge (hollow), and seaborn warns.`
			},
			alt: (kind: string, read: string) =>
				`${kind} of the mass of 421 goldcrests (g) per fat score 0 to 5. ${read}`,
			code: 'Python for this choice'
		},
		de: {
			kind: 'Funktion',
			norm: 'density_norm',
			cut: 'cut',
			onlyViolin: 'nur violinplot hat das',
			fat: 'fat',
			birds: 'Vögel',
			median: 'Median (g)',
			row: {
				boxplot: 'Ausreißer',
				violinplot: 'breiteste (von 0,4)',
				stripplot: 'meiste mit einer Masse',
				swarmplot: 'am Rand'
			} satisfies Record<Kind, string>,
			read: {
				boxplot: () =>
					`Sechs Boxen, die gleich sicher aussehen. Die für fat 5 steht auf ${N[5]} Vögeln, die für fat 2 auf ${N[2]}: Die Box sagt es nicht.`,
				area: (lo: string, hi: string, cut: Cut) =>
					`Die ${N[5]} Vögel bei fat 5 bekommen die breiteste Violine: "area" skaliert jede Violine mit der höchsten Dichte von allen, und vier Vögel innerhalb von 0,3 g ergeben eine schmale, hohe.` +
					(cut === 2
						? ` Die Violinen reichen von ${lo} bis ${hi} g, obwohl kein Wintergoldhähnchen weniger als ${fmt('de', MIN, 1)} oder mehr als ${fmt('de', MAX, 1)} g wog.`
						: ` cut=0 beendet jede Violine bei ihrem leichtesten und schwersten Vogel.`),
				count: () =>
					`Die Breite folgt der Zahl der Vögel: fat 2 (${N[2]}) füllt das Band, fat 5 (${N[5]}) ist ein Strich.`,
				width: () =>
					'Jede Violine ist so breit wie das Band: Die Formen bleiben, die Größe sagt nichts über die Zahl der Vögel.',
				stripplot: () =>
					`Jeder Vogel, also sehen ${N[5]} Vögel aus wie ${N[5]}. Gewogen wird auf 0,1 g, also teilen sich bis zu ${Math.max(...PILE)} Vögel einer Stufe eine Masse und liegen auf einer Linie, gestreut um höchstens 0,1.`,
				swarmplot: () =>
					`Jeder Vogel ohne Überlappung, bis das Band voll ist: ${total(CLAMPED)} Vögel (${CLAMPED.filter((c) => c).join(', ')}) passen nicht, stapeln sich am Rand des Bands (hohl), und seaborn warnt.`
			},
			alt: (kind: string, read: string) =>
				`${kind} der Masse von 421 Wintergoldhähnchen (g) pro Fettstufe 0 bis 5. ${read}`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 2) => fmt(lang, v, d);

	let kind = $state<Kind>('boxplot');
	let norm = $state<DensityNorm>('area');
	let cut = $state<Cut>(2);
	const st = $derived({ kind, norm, cut });
	const isViolin = $derived(kind === 'violinplot');
	const vs = $derived(violins(norm, cut));
	const dom = $derived(yDomain(st));
	const ticks = $derived(yTicks(st));

	const read = $derived.by(() => {
		if (kind !== 'violinplot') return s.read[kind]();
		if (norm === 'area') {
			const ys = vs.flatMap((v) => v.points.map((p) => p.y));
			return s.read.area(n(Math.min(...ys)), n(Math.max(...ys)), cut);
		}
		return s.read[norm]();
	});
	const cell = (i: number) =>
		kind === 'boxplot'
			? String(BOXES[i].outliers.length)
			: kind === 'violinplot'
				? n(vs[i].half, 3)
				: kind === 'stripplot'
					? String(PILE[i])
					: String(CLAMPED[i]);

	// seaborn's jitter is random (uniform within ±0.1); here a fixed pseudo-random one per bird.
	const JITTER = MASS.map((m, c) =>
		m.map((_, i) => ((((i + 1) * 2654435761 + c * 97) % 1000) / 1000 - 0.5) * 0.2)
	);
	const MARGIN = { top: 12, right: 16, bottom: 40, left: 52 };
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.kind}</span>
		<SegmentedControl
			label={s.kind}
			options={KINDS.map((v) => ({ value: v, label: v }))}
			bind:value={kind}
		/>
		<span class="ctl-label" aria-hidden="true">{s.norm}</span>
		<div class="row">
			<SegmentedControl
				label={s.norm}
				options={NORMS.map((v) => ({ value: v, label: `"${v}"` }))}
				bind:value={norm}
				disabled={!isViolin}
			/>
			{#if !isViolin}<span class="muted">{s.onlyViolin}</span>{/if}
		</div>
		<span class="ctl-label" aria-hidden="true">{s.cut}</span>
		<SegmentedControl
			label={s.cut}
			options={[
				{ value: 2, label: '2' },
				{ value: 0, label: '0' }
			]}
			bind:value={cut}
			disabled={!isViolin}
		/>
	</div>

	<Chart height={340} margin={MARGIN} label={s.alt(kind, read)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(X_DOMAIN, [0, w])}
			{@const y = linear(dom, [h, 0])}
			{@const bw = x(WIDTH) - x(0)}
			<AxisY scale={y} innerWidth={w} tickValues={ticks} format={(v) => n(v, 1)} label="mass_g" />
			<g class="c1">
				{#each CLASSES as c, i (c)}
					{#if kind === 'boxplot'}
						{@const b = BOXES[i]}
						<line class="whisker" x1={x(i)} x2={x(i)} y1={y(b.whiskerLow)} y2={y(b.q1)} />
						<line class="whisker" x1={x(i)} x2={x(i)} y1={y(b.q3)} y2={y(b.whiskerHigh)} />
						<line
							class="whisker"
							x1={x(i) - bw / 4}
							x2={x(i) + bw / 4}
							y1={y(b.whiskerLow)}
							y2={y(b.whiskerLow)}
						/>
						<line
							class="whisker"
							x1={x(i) - bw / 4}
							x2={x(i) + bw / 4}
							y1={y(b.whiskerHigh)}
							y2={y(b.whiskerHigh)}
						/>
						<rect
							class="box"
							x={x(i) - bw / 2}
							y={y(b.q3)}
							width={bw}
							height={Math.max(1, y(b.q1) - y(b.q3))}
						/>
						<line
							class="median"
							x1={x(i) - bw / 2}
							x2={x(i) + bw / 2}
							y1={y(b.median)}
							y2={y(b.median)}
						/>
						{#each b.outliers as o, k (k)}
							<circle class="flier" cx={x(i)} cy={y(o)} r="3" />
						{/each}
					{:else if kind === 'violinplot'}
						{@const v = vs[i]}
						{@const b = BOXES[i]}
						<path
							class="violin"
							d={'M' +
								v.points.map((p) => `${x(i + p.half)},${y(p.y)}`).join('L') +
								'L' +
								[...v.points]
									.reverse()
									.map((p) => `${x(i - p.half)},${y(p.y)}`)
									.join('L') +
								'Z'}
						/>
						<line
							class="inner-whisker"
							x1={x(i)}
							x2={x(i)}
							y1={y(b.whiskerLow)}
							y2={y(b.whiskerHigh)}
						/>
						<line class="inner-box" x1={x(i)} x2={x(i)} y1={y(b.q1)} y2={y(b.q3)} />
						<circle class="inner-median" cx={x(i)} cy={y(b.median)} r="2.5" />
					{:else if kind === 'stripplot'}
						{#each MASS[i] as m, k (k)}
							<circle class="dot" cx={x(i + JITTER[i][k])} cy={y(m)} r="2.5" />
						{/each}
					{:else}
						<line class="edge" x1={x(i - WIDTH / 2)} x2={x(i - WIDTH / 2)} y1="0" y2={h} />
						<line class="edge" x1={x(i + WIDTH / 2)} x2={x(i + WIDTH / 2)} y1="0" y2={h} />
						{#each SWARMS[i] as p, k (k)}
							<circle class="dot" class:clamped={p.clamped} cx={x(p.x)} cy={y(p.y)} r="2.5" />
						{/each}
					{/if}
				{/each}
			</g>
			<g class="axis-x">
				<line x1="0" x2={w} y1={h} y2={h} />
				{#each CLASSES as c, i (c)}
					<line x1={x(i)} x2={x(i)} y1={h} y2={h + 4} />
					<text x={x(i)} y={h + 16}>{c}</text>
				{/each}
				<text class="label" x={w / 2} y={h + 34}>fat</text>
			</g>
		{/snippet}
	</Chart>

	<p class="read" aria-live="polite"><strong>{read}</strong></p>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="row">{s.fat}</th>
					{#each CLASSES as c (c)}<th scope="col">{c}</th>{/each}
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row">{s.birds}</th>
					{#each N as v, i (i)}<td>{v}</td>{/each}
				</tr>
				<tr>
					<th scope="row">{s.median}</th>
					{#each MEDIAN as v, i (i)}<td>{n(v)}</td>{/each}
				</tr>
				<tr>
					<th scope="row">{s.row[kind]}</th>
					{#each CLASSES as c, i (c)}<td>{cell(i)}</td>{/each}
				</tr>
			</tbody>
		</table>
	</div>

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
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.6rem;
	}
	.ctl-label,
	.muted {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.c1 {
		--c: var(--series-1);
	}
	.box {
		fill: var(--c);
		fill-opacity: 0.55;
		stroke: var(--ink);
		stroke-width: 1;
	}
	.whisker,
	.median {
		stroke: var(--ink);
		stroke-width: 1.25;
	}
	.median {
		stroke-width: 2;
	}
	.flier {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1;
	}
	.violin {
		fill: var(--c);
		fill-opacity: 0.55;
		stroke: var(--ink);
		stroke-width: 1;
	}
	.inner-whisker {
		stroke: var(--ink);
		stroke-width: 1.5;
	}
	.inner-box {
		stroke: var(--ink);
		stroke-width: 5;
	}
	.inner-median {
		fill: var(--surface);
	}
	.dot {
		fill: var(--c);
		fill-opacity: 0.75;
	}
	.dot.clamped {
		fill: var(--surface);
		fill-opacity: 1;
		stroke: var(--critical);
		stroke-width: 1.25;
	}
	.edge {
		stroke: var(--muted);
		stroke-width: 1;
		stroke-dasharray: 3 3;
	}
	.axis-x line {
		stroke: var(--axis);
	}
	.axis-x text {
		font-size: 11px;
		fill: var(--ink-2);
		text-anchor: middle;
	}
	.axis-x .label {
		font-size: 12px;
	}
	.read {
		margin: 0.6rem 0;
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
		padding: 0.2rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--border);
	}
	th[scope='row'] {
		text-align: left;
		font-weight: 600;
	}
</style>
