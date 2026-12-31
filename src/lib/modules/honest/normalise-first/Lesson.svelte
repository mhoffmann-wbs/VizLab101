<!-- The 12 nets as sorted bars, by captures or by one of three rates (per day open, per 100
     net-hours, per 1,000 metre-hours). First you pick the best net from the counts; then you switch
     the measure and the bars slide to their new places, each with its move against the count. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import { linear, mplAxis } from '#lib/viz/scales.ts';
	import {
		HABITATS,
		HABITAT_LABEL,
		NETS,
		byId,
		hoursPerDay,
		rank,
		ranking,
		type Habitat,
		type Measure
	} from './rates.ts';

	type Answer = 'N01' | 'N02' | 'N08';

	const S = {
		en: {
			question:
				'The warden wants to put up a second net like the best one on the island. The chart shows each net’s captures in 2026. Which net is the best?',
			answer: 'Your answer',
			check: 'Check',
			truth:
				'That depends on what you divide by. N01 caught the most birds, and it was also open the longest. Per hour the net was open, N08 catches the most. Switch the measure and watch the order change.',
			measure: 'Measure',
			measures: {
				captures: 'Captures',
				per_day: 'per day open',
				per_100h: 'per 100 net-hours',
				per_1000mh: 'per 1,000 metre-hours'
			},
			axis: {
				captures: 'captures',
				per_day: 'captures per day open',
				per_100h: 'captures per 100 net-hours',
				per_1000mh: 'captures per 1,000 metre-hours (hours × metres of net)'
			},
			captures: (n: string, h: string, hd: string, d: string) =>
				`N01, a garden net, caught the most birds: ${n}. It was also open the longest: ${h} net-hours, ${hd} a day on ${d} days. A count answers “where did we ring the most birds?”, not “where is the best place for a net?”.`,
			per_day: (v: string, hd: string) =>
				`Divided by the days each net was open, the reed nets climb, because they are up 165 days and the others 240: N08 from 4th to 2nd, N07 from 8th to 5th. N01 still leads with ${v} a day: it is open ${hd} hours a day, the dune, reed and scrub nets under 5.`,
			per_100h: (v: string, a: string, b: string, lo: string, hi: string) =>
				`Per 100 net-hours, the measure ringers use, N08 leads with ${v}, far ahead of N02 (${a}) and N01 (${b}). Behind it the places are close: second to eighth lie between ${lo} and ${hi}, so a rank there says little. N03 drops from 3rd to 8th.`,
			per_1000mh: (v: string) =>
				`Net-hours don’t know that a net is 12 or 18 m long. Per 1,000 metre-hours N08 still leads (${v}), N02 is second, and N01, an 18 m net, drops to 7th.`,
			dune: 'Whatever you divide by, the three dune nets are the last three.',
			moved: (k: number) => (k > 0 ? `up ${k}` : `down ${-k}`),
			alt: (m: string, items: string) =>
				`Horizontal bars, the 12 nets sorted by ${m}, highest first: ${items}.`
		},
		de: {
			question:
				'Die Leiterin will ein zweites Netz wie das beste der Insel aufstellen. Das Diagramm zeigt die Fänge jedes Netzes 2026. Welches Netz ist das beste?',
			answer: 'Deine Antwort',
			check: 'Prüfen',
			truth:
				'Das hängt davon ab, wodurch du teilst. N01 hat die meisten Vögel gefangen, und es war auch am längsten offen. Pro Stunde, die das Netz offen war, fängt N08 am meisten. Wechsle das Maß und achte darauf, wie sich die Reihenfolge ändert.',
			measure: 'Maß',
			measures: {
				captures: 'Fänge',
				per_day: 'pro offenem Tag',
				per_100h: 'pro 100 Netzstunden',
				per_1000mh: 'pro 1.000 Meterstunden'
			},
			axis: {
				captures: 'Fänge',
				per_day: 'Fänge pro offenem Tag',
				per_100h: 'Fänge pro 100 Netzstunden',
				per_1000mh: 'Fänge pro 1.000 Meterstunden (Stunden × Meter Netz)'
			},
			captures: (n: string, h: string, hd: string, d: string) =>
				`N01, ein Gartennetz, hat die meisten Vögel gefangen: ${n}. Es war auch am längsten offen: ${h} Netzstunden, ${hd} pro Tag an ${d} Tagen. Eine Anzahl beantwortet „Wo haben wir die meisten Vögel beringt?“, nicht „Wo steht ein Netz am besten?“.`,
			per_day: (v: string, hd: string) =>
				`Geteilt durch die Tage, die jedes Netz offen war, steigen die Schilfnetze auf, denn sie stehen 165 Tage, die anderen 240: N08 vom 4. auf den 2. Platz, N07 vom 8. auf den 5. N01 führt weiter mit ${v} pro Tag: Es ist ${hd} Stunden am Tag offen, die Dünen-, Schilf- und Gebüschnetze unter 5.`,
			per_100h: (v: string, a: string, b: string, lo: string, hi: string) =>
				`Pro 100 Netzstunden, dem Maß, mit dem Beringer rechnen, führt N08 mit ${v}, weit vor N02 (${a}) und N01 (${b}). Dahinter liegen die Plätze eng beieinander: Der zweite bis achte liegen zwischen ${lo} und ${hi}, ein Rang sagt dort also wenig. N03 fällt vom 3. auf den 8. Platz.`,
			per_1000mh: (v: string) =>
				`Netzstunden wissen nicht, dass ein Netz 12 oder 18 m lang ist. Pro 1.000 Meterstunden führt N08 weiter (${v}), N02 ist Zweiter, und N01, ein 18-m-Netz, fällt auf den 7. Platz.`,
			dune: 'Egal, wodurch du teilst: Die drei Dünennetze sind die letzten drei.',
			moved: (k: number) => (k > 0 ? `${k} hoch` : `${-k} runter`),
			alt: (m: string, items: string) =>
				`Waagerechte Balken, die 12 Netze sortiert nach ${m}, höchster Wert zuerst: ${items}.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = (v: number, digits = 1) =>
		v.toLocaleString(currentLang() === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		});

	let measure = $state<Measure>('captures');
	let answer = $state<Answer>('N01');
	let checked = $state(false);

	const digits = $derived(measure === 'captures' ? 0 : 1);
	const order = $derived(ranking(measure));
	const axis = $derived(mplAxis([0, ...NETS.map((n) => n[measure])], { sticky: [0] }));
	const COLOR: Record<Habitat, string> = {
		dune: 'var(--series-1)',
		reed: 'var(--series-2)',
		garden: 'var(--series-3)',
		scrub: 'var(--series-4)'
	};

	const readout = $derived.by(() => {
		const n01 = byId('N01');
		let text: string;
		if (measure === 'captures')
			text = s.captures(
				fmt(n01.captures, 0),
				fmt(n01.hours, 0),
				fmt(hoursPerDay(n01)),
				fmt(n01.days, 0)
			);
		else if (measure === 'per_day') text = s.per_day(fmt(n01.per_day), fmt(hoursPerDay(n01)));
		else if (measure === 'per_100h') {
			const r = ranking('per_100h');
			text = s.per_100h(
				fmt(r[0].per_100h),
				fmt(byId('N02').per_100h),
				fmt(n01.per_100h),
				fmt(r[7].per_100h),
				fmt(r[1].per_100h)
			);
		} else text = s.per_1000mh(fmt(byId('N08').per_1000mh));
		return `${text} ${s.dune}`;
	});

	const ROW = 26;
	const MARGIN = { top: 8, right: 76, bottom: 44, left: 92 };
	const height = MARGIN.top + MARGIN.bottom + ROW * NETS.length;
</script>

<div class="lesson">
	<div class="guess">
		<p>{s.question}</p>
		<div class="row">
			<SegmentedControl
				label={s.answer}
				options={[
					{ value: 'N01', label: 'N01' },
					{ value: 'N02', label: 'N02' },
					{ value: 'N08', label: 'N08' }
				]}
				bind:value={answer}
				disabled={checked}
			/>
			<Button variant="primary" onclick={() => (checked = true)} disabled={checked}>
				{s.check}
			</Button>
		</div>
		<p aria-live="polite" class="feedback">{checked ? s.truth : ''}</p>
	</div>

	<div class="controls">
		<SegmentedControl
			label={s.measure}
			options={(['captures', 'per_day', 'per_100h', 'per_1000mh'] as const).map((m) => ({
				value: m,
				label: s.measures[m]
			}))}
			bind:value={measure}
		/>
	</div>

	<Legend
		items={HABITATS.map((h) => ({
			label: HABITAT_LABEL[h][lang],
			color: COLOR[h],
			kind: 'swatch' as const
		}))}
	/>

	<Chart
		{height}
		margin={MARGIN}
		label={s.alt(
			s.axis[measure],
			order
				.map((n, i) => {
					const move = rank('captures', n.id) - (i + 1);
					const moved = measure !== 'captures' && move !== 0 ? ` (${s.moved(move)})` : '';
					return `${n.id} ${HABITAT_LABEL[n.habitat][lang]} ${fmt(n[measure], digits)}${moved}`;
				})
				.join(', ')
		)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(axis.domain, [0, w])}
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={axis.ticks}
				label={s.axis[measure]}
				format={(v) => fmt(v, 0)}
				grid
			/>
			{#each NETS as n (n.id)}
				{@const place = order.indexOf(n)}
				{@const move = rank('captures', n.id) - (place + 1)}
				<g class="net" style:transform="translate(0px, {place * ROW}px)">
					<text class="name" x={-8} y={ROW / 2} dy="0.32em" text-anchor="end">
						{n.id} · {HABITAT_LABEL[n.habitat][lang]}
					</text>
					<rect x={0} y={4} width={x(n[measure])} height={ROW - 8} fill={COLOR[n.habitat]} rx="2" />
					<text class="value" x={x(n[measure]) + 6} y={ROW / 2} dy="0.32em">
						{fmt(n[measure], digits)}{#if measure !== 'captures' && move !== 0}
							<tspan class="move" dx="6">{move > 0 ? '▲' : '▼'}{Math.abs(move)}</tspan>{/if}
					</text>
				</g>
			{/each}
		{/snippet}
	</Chart>

	<p class="readout" aria-live="polite">{readout}</p>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.controls,
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.guess {
		margin-bottom: 0.75rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--border);
	}
	.guess p {
		margin: 0.25rem 0 0.5rem;
	}
	.feedback,
	.readout {
		min-height: 1.5em;
		margin: 0.5rem 0 0;
	}
	.readout {
		font-weight: 600;
	}
	@media (prefers-reduced-motion: no-preference) {
		g.net {
			transition: transform 0.5s ease;
		}
		rect {
			transition: width 0.5s ease;
		}
	}
	text {
		font-size: 12px;
		fill: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.name {
		fill: var(--ink-2);
	}
	.move {
		fill: var(--ink-2);
		font-weight: 600;
	}
</style>
