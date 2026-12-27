<!-- Wing against mass of one of three species as sns.regplot draws it: the birds, the fitted line
     (order 1 or 2) and, with ci=95, the band (fits.ts; the t-band, which seaborn's bootstrap bands
     scatter around). Two overlays seaborn doesn't draw: 20 refits on resampled birds (what the band is
     made of) and the 95 % prediction band, dashed (where the birds are). A table compares the three
     species, and sentences say what to read, so colour is never the only signal. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		BIRDS,
		FITS,
		NAMES,
		SPECIES,
		bands,
		ciAtMean,
		code,
		domains,
		grid,
		inside,
		refits,
		shortest,
		ticks,
		type Ci,
		type Order,
		type Species
	} from './fits.ts';

	type Overlay = 'none' | 'refits' | 'birds';
	const S = {
		en: {
			species: 'Species',
			overlay: 'Also show',
			overlays: { none: 'nothing', refits: '20 refits', birds: 'where the birds are' },
			read: {
				base: (n: number, name: string, slope: string, sd: string) =>
					`${n} ${name}: the line rises ${slope} g per mm of wing, and the birds spread ${sd} g around it.`,
				band: (mid: string, end: string, k: number, n: number) =>
					`The band is ±${mid} g at the mean wing and ±${end} g at the shortest. It holds ${k} of the ${n} birds: it says how sure the line is, not where the birds are.`,
				none: 'No band: the line looks just as sure with 27 birds as with 323.',
				order2: (end: string, end1: string) =>
					`order=2 fits a curve. It has one more number to estimate, so the band at the shortest wing grows to ±${end} g (±${end1} g for the straight line).`,
				lonely: (wing: number, pct: string) =>
					`seaborn’s own band swings wider still at that end, two and more times as wide: only one wheatear has a ${wing} mm wing, a resample leaves it out ${pct} % of the time, and then the curve has to reach ${wing} mm from the birds at 95.`,
				refits:
					'20 refits, each on as many birds drawn with replacement: seaborn draws 1,000 and keeps the middle 95 % at every point. That is the band, and why it moves a little from run to run.',
				birds: (pi: string, k: number, n: number) =>
					`Dashed: where 95 % of the birds would fall, ±${pi} g at the mean wing. It holds ${k} of the ${n}. seaborn doesn’t draw this one.`
			},
			th: {
				species: 'species',
				n: 'birds',
				slope: 'g per mm',
				sd: 'spread (g)',
				band: 'band at the mean (±g)',
				inBand: 'in the band',
				inBirds: 'in the dashed band'
			},
			alt: (read: string) =>
				`Scatter plot of wing length (mm) against mass (g) with a regression line. ${read}`,
			code: 'Python for this choice'
		},
		de: {
			species: 'Art',
			overlay: 'Zeig auch',
			overlays: { none: 'nichts', refits: '20 Neuanpassungen', birds: 'wo die Vögel liegen' },
			read: {
				base: (n: number, name: string, slope: string, sd: string) =>
					`${n} ${name}: Die Linie steigt um ${slope} g pro mm Flügel, und die Vögel streuen um ${sd} g um sie.`,
				band: (mid: string, end: string, k: number, n: number) =>
					`Das Band ist ±${mid} g bei der mittleren Flügellänge und ±${end} g bei der kürzesten. Es enthält ${k} der ${n} Vögel: Es sagt, wie sicher die Linie ist, nicht, wo die Vögel liegen.`,
				none: 'Kein Band: Die Linie sieht mit 27 Vögeln genauso sicher aus wie mit 323.',
				order2: (end: string, end1: string) =>
					`order=2 passt eine Kurve an. Sie hat eine Zahl mehr zu schätzen, also wächst das Band bei der kürzesten Flügellänge auf ±${end} g (±${end1} g bei der Geraden).`,
				lonely: (wing: number, pct: string) =>
					`seaborns eigenes Band schwingt an diesem Ende noch weiter aus, zwei- und mehrmals so breit: Nur ein Steinschmätzer hat einen Flügel von ${wing} mm, eine Neuziehung lässt ihn in ${pct} % der Fälle aus, und dann muss die Kurve von den Vögeln bei 95 aus bis ${wing} mm reichen.`,
				refits:
					'20 Neuanpassungen, jede auf ebenso vielen Vögeln, mit Zurücklegen gezogen: seaborn zieht 1.000 und behält an jeder Stelle die mittleren 95 %. Das ist das Band, und deshalb bewegt es sich von Lauf zu Lauf ein wenig.',
				birds: (pi: string, k: number, n: number) =>
					`Gestrichelt: wo 95 % der Vögel liegen würden, ±${pi} g bei der mittleren Flügellänge. Es enthält ${k} der ${n}. Dieses zeichnet seaborn nicht.`
			},
			th: {
				species: 'Art',
				n: 'Vögel',
				slope: 'g pro mm',
				sd: 'Streuung (g)',
				band: 'Band in der Mitte (±g)',
				inBand: 'im Band',
				inBirds: 'im gestrichelten Band'
			},
			alt: (read: string) =>
				`Streudiagramm von Flügellänge (mm) gegen Masse (g) mit Regressionslinie. ${read}`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 2) => fmt(lang, v, d);

	let species = $state<Species>('BLACA');
	let order = $state<Order>(1);
	let ci = $state<Ci>(95);
	let overlay = $state<Overlay>('none');
	const st = $derived({ species, order, ci });
	const birds = $derived(BIRDS[species]);
	const f = $derived(FITS[species][order]);
	const bs = $derived(bands(species, order));
	const d = $derived(domains(st));
	const tk = $derived(ticks(st));
	const rs = $derived(refits(species, order));
	const xs = $derived(grid(birds));
	const cnt = $derived(inside(species, order));

	const read = $derived.by(() => {
		const N = birds.length;
		const out = [s.read.base(N, NAMES[species][lang], n(f.beta[1]), n(Math.sqrt(f.s2)))];
		if (ci === 95) out.push(s.read.band(n(ciAtMean(species, order)), n(bs[0].ci), cnt.ci, N));
		else out.push(s.read.none);
		if (order === 2) out.push(s.read.order2(n(bs[0].ci), n(bands(species, 1)[0].ci)));
		if (order === 2 && ci === 95 && species === 'WHEAT') {
			const sh = shortest(species);
			out.push(s.read.lonely(sh.wing, n(sh.missed * 100, 0)));
		}
		if (overlay === 'refits') out.push(s.read.refits);
		if (overlay === 'birds') out.push(s.read.birds(n(bs[50].pi), cnt.pi, N));
		return out;
	});

	const uid = $props.id();
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.species}</span>
		<SegmentedControl
			label={s.species}
			options={SPECIES.map((v) => ({ value: v, label: `"${v}" (${BIRDS[v].length})` }))}
			bind:value={species}
		/>
		<span class="ctl-label mono" aria-hidden="true">order</span>
		<SegmentedControl
			label="order"
			options={[
				{ value: 1, label: '1' },
				{ value: 2, label: '2' }
			]}
			bind:value={order}
		/>
		<span class="ctl-label mono" aria-hidden="true">ci</span>
		<SegmentedControl
			label="ci"
			options={[
				{ value: 95, label: '95' },
				{ value: 'None', label: 'None' }
			]}
			bind:value={ci}
		/>
		<span class="ctl-label" aria-hidden="true">{s.overlay}</span>
		<SegmentedControl
			label={s.overlay}
			options={(['none', 'refits', 'birds'] as Overlay[]).map((v) => ({
				value: v,
				label: s.overlays[v]
			}))}
			bind:value={overlay}
		/>
	</div>

	<Chart height={360} margin={MARGIN} label={s.alt(read.join(' '))}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(d.x, [0, w])}
			{@const y = linear(d.y, [h, 0])}
			{@const path = (ys: number[]) => 'M' + xs.map((v, i) => `${x(v)},${y(ys[i])}`).join('L')}
			<defs>
				<clipPath id="plot-{uid}"><rect width={w} height={h} /></clipPath>
			</defs>
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={tk.y}
				format={(v) => n(v, 0)}
				label="mass_g"
				grid={false}
			/>
			<AxisX scale={x} innerHeight={h} tickValues={tk.x} format={(v) => n(v, 0)} label="wing_mm" />
			<g class="c1" clip-path="url(#plot-{uid})">
				{#each birds as b, i (i)}
					<circle class="dot" cx={x(b.wing_mm)} cy={y(b.mass_g)} r="3" />
				{/each}
				{#if ci === 95}
					<path
						class="band"
						d={path(bs.map((p) => p.y + p.ci)) +
							'L' +
							[...bs]
								.reverse()
								.map((p) => `${x(p.x)},${y(p.y - p.ci)}`)
								.join('L') +
							'Z'}
					/>
				{/if}
				{#if overlay === 'refits'}
					{#each rs as r, i (i)}<path class="refit" d={path(r)} />{/each}
				{/if}
				{#if overlay === 'birds'}
					<path class="pi" d={path(bs.map((p) => p.y + p.pi))} />
					<path class="pi" d={path(bs.map((p) => p.y - p.pi))} />
				{/if}
				<path class="fit" d={path(bs.map((p) => p.y))} />
			</g>
		{/snippet}
	</Chart>

	<div class="read" aria-live="polite">
		{#each read as r, i (i)}<p><strong>{r}</strong></p>{/each}
	</div>

	<div class="table-wrap">
		<table>
			<thead>
				<tr>
					<th scope="col">{s.th.species}</th>
					<th scope="col">{s.th.n}</th>
					<th scope="col">{s.th.slope}</th>
					<th scope="col">{s.th.sd}</th>
					<th scope="col">{s.th.band}</th>
					<th scope="col">{s.th.inBand}</th>
					<th scope="col">{s.th.inBirds}</th>
				</tr>
			</thead>
			<tbody>
				{#each SPECIES as sp (sp)}
					{@const ff = FITS[sp][order]}
					{@const c = inside(sp, order)}
					<tr class:current={sp === species}>
						<th scope="row">{NAMES[sp][lang]}</th>
						<td>{BIRDS[sp].length}</td>
						<td>{n(ff.beta[1])}</td>
						<td>{n(Math.sqrt(ff.s2))}</td>
						<td>{n(ciAtMean(sp, order))}</td>
						<td>{c.ci}</td>
						<td>{c.pi}</td>
					</tr>
				{/each}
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
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.mono {
		font-family: var(--mono);
	}
	.c1 {
		--c: var(--series-1);
	}
	.dot {
		fill: var(--c);
		fill-opacity: 0.55;
	}
	.band {
		fill: var(--c);
		fill-opacity: 0.25;
	}
	.fit {
		fill: none;
		stroke: var(--c);
		stroke-width: 2.5;
	}
	.refit {
		fill: none;
		stroke: var(--ink);
		stroke-opacity: 0.45;
		stroke-width: 1;
	}
	.pi {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-dasharray: 5 4;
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
		padding: 0.2rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--border);
	}
	th[scope='row'] {
		text-align: left;
		font-weight: 600;
	}
	tr.current {
		background: var(--surface-2);
	}
</style>
