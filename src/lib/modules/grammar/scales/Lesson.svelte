<!-- The scale as a function: the 60 recoveries on a line of equal km (top) and where the x scale puts
     each one on the chart's axis (bottom), joined by one line per bird. A table says how much of the
     axis each group of birds gets. Below, the chart the engine draws for the choice and its Altair
     code. Log with the 0 km bird kept: Altair can't place any bird, the lesson says why. -->
<script lang="ts">
	import { scaleLinear, scaleLog } from 'd3';
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { codegen } from '#lib/gg/codegen/index.ts';
	import { render, rowsOf } from '#lib/gg/render.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import {
		GROUPS,
		SCALES,
		START,
		ZEROS,
		groupOf,
		specOf,
		type GroupKey,
		type ScaleType,
		type Zero
	} from './scales.ts';

	const S = {
		en: {
			scale: 'x scale',
			zero: 'Bird at 0 km',
			scales: { linear: 'linear', log: 'log' },
			zeros: { keep: 'keep', drop: 'drop' },
			km: 'distance_km: every km the same width',
			axis: (t: string) => `position on the chart’s x axis (${t} scale)`,
			noPlace: '0 km → log 0 = −∞',
			groups: {
				island: 'on the island',
				hundreds: 'a few hundred km',
				thousands: '1,000 km and more'
			} satisfies Record<GroupKey, string>,
			group: 'Group',
			birds: 'Birds',
			range: 'km',
			share: 'Place on the axis',
			nowhere: (n: number) => (n === 1 ? '1 bird: nowhere' : `${n} birds: nowhere`),
			pct: (a: string, b: string) => `${a}–${b} % of the width`,
			under1: 'under 1 % of the width',
			caption: 'How much of the x axis each group of recoveries gets',
			say: {
				linear: (near: number, n: number, p: string, island: number) =>
					`Equal km, equal width: ${near} of the ${n} birds share the left ${p} % of the axis, and the ${island} found on the island sit on one spot.`,
				log: 'Equal ratios, equal width: each tenfold step takes a quarter of the axis, so 1 to 10 km gets as much room as 1,000 to 10,000 km. The birds found on the island get a place of their own.'
			},
			blank:
				'Altair can’t draw this. A log scale has no place for 0 (log 0 is −∞), and Vega-Lite keeps the 0 in the scale’s domain, [0, 10,000]: then no bird gets a position, not just the one at 0 km. Run the code: the x axis has no ticks, and all 60 points pile up on its left edge. matplotlib and plotly leave out that one bird without a word. Drop it (and say so in the caption), or stay with the linear scale.',
			code: 'This chart in Altair',
			alt: (t: string) =>
				`The 60 recoveries on a line of equal km and, below it, where the ${t} x scale puts each of them on the chart, joined by one line per bird.`
		},
		de: {
			scale: 'x-Skala',
			zero: 'Vogel bei 0 km',
			scales: { linear: 'linear', log: 'log' },
			zeros: { keep: 'behalten', drop: 'weglassen' },
			km: 'distance_km: jeder km gleich breit',
			axis: (t: string) => `Position auf der x-Achse des Diagramms (Skala ${t})`,
			noPlace: '0 km → log 0 = −∞',
			groups: {
				island: 'auf der Insel',
				hundreds: 'einige hundert km',
				thousands: '1.000 km und mehr'
			} satisfies Record<GroupKey, string>,
			group: 'Gruppe',
			birds: 'Vögel',
			range: 'km',
			share: 'Platz auf der Achse',
			nowhere: (n: number) => (n === 1 ? '1 Vogel: nirgends' : `${n} Vögel: nirgends`),
			pct: (a: string, b: string) => `${a}–${b} % der Breite`,
			under1: 'unter 1 % der Breite',
			caption: 'Wie viel der x-Achse jede Gruppe von Wiederfunden bekommt',
			say: {
				linear: (near: number, n: number, p: string, island: number) =>
					`Gleiche km, gleiche Breite: ${near} der ${n} Vögel teilen sich die linken ${p} % der Achse, und die ${island} auf der Insel gefundenen liegen auf einem Fleck.`,
				log: 'Gleiche Verhältnisse, gleiche Breite: Jedes Zehnfache bekommt ein Viertel der Achse, 1 bis 10 km also so viel Platz wie 1.000 bis 10.000 km. Die auf der Insel gefundenen Vögel bekommen einen eigenen Platz.'
			},
			blank:
				'Altair kann das nicht zeichnen. Eine Log-Skala hat keinen Platz für die 0 (log 0 ist −∞), und Vega-Lite behält die 0 in der Domäne der Skala, [0, 10.000]: Dann bekommt kein Vogel eine Position, nicht nur der bei 0 km. Führe den Code aus: Die x-Achse hat keine Ticks, und alle 60 Punkte stapeln sich an ihrem linken Rand. matplotlib und plotly lassen diesen einen Vogel kommentarlos weg. Lass ihn weg (und schreib es in die Bildunterschrift) oder bleib bei der linearen Skala.',
			code: 'Dieses Diagramm in Altair',
			alt: (t: string) =>
				`Die 60 Wiederfunde auf einer Linie gleicher km und darunter, wohin die x-Skala (${t}) jeden von ihnen im Diagramm setzt, verbunden durch eine Linie pro Vogel.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const fmt = $derived((n: number) => n.toLocaleString(locale));

	let scale = $state<ScaleType>(START.scale);
	let zero = $state<Zero>(START.zero);

	const spec = $derived(specOf({ scale, zero }));
	const rendered = $derived(render(spec));
	/** Altair places no bird: a log scale with the 0 km bird in the data. */
	const blank = $derived(scale === 'log' && zero === 'keep');
	const code = $derived.by(() => {
		const g = codegen(spec, 'altair');
		return g.ok ? g.code : '';
	});

	const ALL = rowsOf(specOf(START)).map((r) => r.distance_km as number);
	const birds = $derived(zero === 'keep' ? ALL : ALL.filter((km) => km > 0));

	// The picture: x from L to R in a 640-wide viewBox.
	const W = 640;
	const L = 20;
	const R = W - 20;
	const TOP = 38;
	const BOTTOM = 124;
	const km = scaleLinear().domain([0, 6000]).range([L, R]);
	const KM_TICKS = [0, 1000, 2000, 3000, 4000, 5000, 6000];
	/** The axis as Altair lays it out: [0, 6000] linear, [1, 10000] log (the domain without the 0). */
	const axis = $derived.by(() => {
		if (scale === 'linear') {
			const d = rendered.x.domain as [number, number];
			return { at: scaleLinear().domain(d).range([L, R]), ticks: rendered.x.ticks, domain: d };
		}
		const d = render(specOf({ scale: 'log', zero: 'drop' })).x.domain as [number, number];
		return { at: scaleLog().domain(d).range([L, R]), ticks: [1, 10, 100, 1000, 10000], domain: d };
	});
	const place = (v: number) => (scale === 'log' && v <= 0 ? null : axis.at(v));

	const rows = $derived(
		GROUPS.map((g) => {
			const kms = birds.filter((v) => groupOf(v) === g.key);
			const placed = kms.filter((v) => place(v) !== null);
			const pos = placed.map((v) => ((place(v)! - L) / (R - L)) * 100);
			return {
				key: g.key,
				n: kms.length,
				lo: Math.min(...kms),
				hi: Math.max(...kms),
				nowhere: kms.length - placed.length,
				from: Math.min(...pos),
				to: Math.max(...pos)
			};
		})
	);
	const pct = (v: number) => (v < 1 && v > 0 ? '<1' : String(Math.round(v)));

	const say = $derived.by(() => {
		if (scale === 'log') return s.say.log;
		const near = rows[0].n + rows[1].n;
		return s.say.linear(near, birds.length, pct(rows[1].to), rows[0].n);
	});

	const tick = (v: number) => (v >= 1000 ? `${v / 1000}k` : String(v));
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.scale}</span>
		<SegmentedControl
			label={s.scale}
			options={SCALES.map((v) => ({ value: v, label: s.scales[v] }))}
			bind:value={scale}
		/>
		<span class="ctl-label" aria-hidden="true">{s.zero}</span>
		<SegmentedControl
			label={s.zero}
			options={ZEROS.map((v) => ({ value: v, label: s.zeros[v] }))}
			bind:value={zero}
		/>
	</div>

	<svg viewBox="0 0 {W} 160" role="img" aria-label={s.alt(s.scales[scale])}>
		<text class="axis-title" x={L} y={14}>{s.km}</text>
		<line class="base" x1={L} x2={R} y1={TOP} y2={TOP} />
		{#each KM_TICKS as t (t)}
			<line class="tick" x1={km(t)} x2={km(t)} y1={TOP - 5} y2={TOP} />
			<text class="tick-label" x={km(t)} y={TOP - 9} text-anchor="middle">{tick(t)}</text>
		{/each}

		{#each birds as v, i (i)}
			{@const p = place(v)}
			<g class="bird {groupOf(v)}">
				{#if p === null}
					<line class="link" x1={km(v)} y1={TOP} x2={L - 14} y2={BOTTOM - 26} />
					<path class="arrow" d="M {L - 14} {BOTTOM - 26} l 7 -1 l -4 -5 z" />
				{:else}
					<line class="link" x1={km(v)} y1={TOP} x2={p} y2={BOTTOM} />
				{/if}
			</g>
		{/each}
		{#if blank}
			<text class="nowhere" x={L + 50} y={BOTTOM - 40}>{s.noPlace}</text>
		{/if}

		<line class="base" x1={L} x2={R} y1={BOTTOM} y2={BOTTOM} />
		{#each axis.ticks as t (t)}
			<line class="tick" x1={axis.at(t)} x2={axis.at(t)} y1={BOTTOM} y2={BOTTOM + 5} />
			<text class="tick-label" x={axis.at(t)} y={BOTTOM + 17} text-anchor="middle">{tick(t)}</text>
		{/each}
		<text class="axis-title" x={L} y={BOTTOM + 34}>{s.axis(s.scales[scale])}</text>
	</svg>

	<table>
		<caption>{s.caption}</caption>
		<thead>
			<tr>
				<th scope="col">{s.group}</th>
				<th scope="col" class="num">{s.birds}</th>
				<th scope="col">{s.range}</th>
				<th scope="col">{s.share}</th>
			</tr>
		</thead>
		<tbody>
			{#each rows as r (r.key)}
				<tr>
					<th scope="row">
						<svg class="key {r.key}" viewBox="0 0 24 10" aria-hidden="true">
							<line class="link" x1="1" x2="23" y1="5" y2="5" />
						</svg>
						{s.groups[r.key]}
					</th>
					<td class="num">{r.n}</td>
					<td>{fmt(r.lo)}–{fmt(r.hi)}</td>
					<td>
						{#if r.nowhere}{s.nowhere(r.nowhere)}{#if r.nowhere < r.n};
							{/if}{/if}
						{#if r.nowhere < r.n}{r.to < 1 ? s.under1 : s.pct(pct(r.from), pct(r.to))}{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>

	{#if blank}
		<div class="refused" role="status"><p>{s.blank}</p></div>
	{:else}
		<p class="say" aria-live="polite">{say}</p>
		<GGChart {rendered} {lang} height={300} />
		<OpenInBuilder {spec} {lang} />
	{/if}

	{#key code}
		<PythonPanel {code} label={s.code} />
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
		max-width: 26rem;
		margin-bottom: 0.75rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	svg[role='img'] {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.base,
	.tick {
		stroke: var(--ink);
		stroke-width: 1;
	}
	.tick-label {
		font-size: 11px;
		fill: var(--muted);
	}
	.axis-title {
		font-size: 12px;
		fill: var(--ink);
	}
	.nowhere {
		font-size: 11px;
		fill: var(--ink);
		font-weight: 700;
	}
	/* The picture scales down with the page: larger text in its own units keeps it readable. */
	@media (max-width: 600px) {
		.tick-label,
		.nowhere {
			font-size: 16px;
		}
		.axis-title {
			font-size: 17px;
		}
	}
	/* Three groups by colour and by dash, so colour is never the only signal. */
	.link {
		stroke-width: 1.2;
		fill: none;
		opacity: 0.75;
	}
	.island .link {
		stroke: var(--series-1);
	}
	.hundreds .link {
		stroke: var(--series-2);
		stroke-dasharray: 5 2;
	}
	.thousands .link {
		stroke: var(--series-3);
		stroke-dasharray: 1.5 2;
	}
	.arrow {
		fill: var(--series-1);
	}
	.key {
		width: 1.6rem;
		height: 0.7rem;
		vertical-align: middle;
		margin-right: 0.3rem;
	}
	.key .link {
		stroke-width: 2.5;
		opacity: 1;
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
		margin: 0.5rem 0 0.75rem;
	}
	caption {
		text-align: left;
		color: var(--muted);
		margin-bottom: 0.25rem;
	}
	th,
	td {
		padding: 0.2rem 0.6rem 0.2rem 0;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}
	th[scope='row'] {
		font-weight: 400;
		white-space: nowrap;
	}
	.num {
		text-align: right;
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
	.refused {
		margin: 0.75rem 0;
		padding: 0.5rem 0.75rem;
		border-left: 3px solid var(--ink);
	}
	.refused p {
		margin: 0.25rem 0;
	}
</style>
