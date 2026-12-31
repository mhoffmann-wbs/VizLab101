<!-- One chart, made over in six steps you walk through: the default pandas draws for captures per month
     by age (18 grouped bars, month numbers on their side), then the share the finding is about, month
     names and 0–100 %, decluttered, a reference at half, the autumn highlighted with its numbers, the
     finding as the title. Each step names what it changes, why, and the matplotlib call that does it.
     The axes are drawn by hand, as in story/declutter, because they are what changes. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		AGES,
		AGE_COLOR,
		AUTUMN,
		AUTUMN_RANGE,
		COUNT_Y,
		JULY,
		MONTHS,
		MONTH_NAMES,
		PERCENT_TICKS,
		SHARE_X,
		SHARE_Y,
		SPRING_RANGE,
		STEPS,
		SUBTITLE,
		TITLE,
		reached,
		type Step
	} from './makeover.ts';

	const [s0, s1] = SPRING_RANGE;
	const [a0, a1] = AUTUMN_RANGE;
	const S = {
		en: {
			steps: 'Steps of the makeover',
			back: 'Back',
			next: 'Next',
			name: {
				default: 'The default',
				share: 'Plot the share',
				scale: 'Names and percent',
				declutter: 'Declutter',
				reference: 'A reference',
				highlight: 'Highlight',
				title: 'State the finding'
			} as Record<Step, string>,
			why: {
				default:
					'What pandas draws for the crosstab: 18 bars, two per month, month numbers on their side, the column name caught_at as the axis title. Is there a finding? You have to compare each orange bar with the blue one next to it, in your head, nine times.',
				share:
					'The finding is about a share, so plot the share: the first-year column of the crosstab normalised per month. One line instead of 18 bars, and the jump between June and August is there at a glance. But the axis starts just above 0.40, and the months are numbers.',
				scale:
					'Month names instead of numbers, and the share as percent on an axis from 0 to 100 %: a share has natural ends, and with them your reader sees that the line climbs from under half to near the top.',
				declutter:
					'The top and right lines frame nothing, and “caught_at” names a column, not the axis: the month names say it already.',
				reference: `A dashed line at 50 % gives the share a meaning: in spring, fewer than half the birds are young; from July, more than half.`,
				highlight: `The autumn in colour and thicker, the rest in grey, and the two levels as numbers: ${s0}–${s1} % from March to June, ${a0}–${a1} % from August to November. July (${JULY} %) is the way between.`,
				title:
					'The finding as the title, the label as the subtitle (what, where, when). Now the chart says one thing, and everything on it supports it.'
			} as Record<Step, string>,
			call: 'In matplotlib:',
			half: 'half',
			spring: `Mar–Jun: ${s0}–${s1} %`,
			autumn: `Aug–Nov: ${a0}–${a1} %`,
			alt: (step: Step) =>
				step === 'default'
					? 'Grouped bar chart of captures per month (3 to 11) by age, adult and first-year. In spring the adult bars are taller, from August the first-year bars are far taller.'
					: `Line chart of the share of first-year birds per month, March to November: ${s0} to ${s1} % from March to June, ${JULY} % in July, ${a0} to ${a1} % from August to November.`
		},
		de: {
			steps: 'Schritte der Überarbeitung',
			back: 'Zurück',
			next: 'Weiter',
			name: {
				default: 'Der Standard',
				share: 'Zeig den Anteil',
				scale: 'Namen und Prozent',
				declutter: 'Entrümpeln',
				reference: 'Ein Bezug',
				highlight: 'Hervorheben',
				title: 'Sag die Aussage'
			} as Record<Step, string>,
			why: {
				default:
					'Was pandas für die Kreuztabelle zeichnet: 18 Balken, zwei pro Monat, Monatsnummern auf der Seite, der Spaltenname caught_at als Achsentitel. Gibt es eine Aussage? Du musst jeden orangen Balken mit dem blauen daneben vergleichen, im Kopf, neunmal.',
				share:
					'Die Aussage handelt von einem Anteil, also zeig den Anteil: die Spalte first-year der Kreuztabelle, pro Monat normiert. Eine Linie statt 18 Balken, und der Sprung zwischen Juni und August ist auf einen Blick da. Aber die Achse beginnt knapp über 0,40, und die Monate sind Nummern.',
				scale:
					'Monatsnamen statt Nummern und der Anteil in Prozent auf einer Achse von 0 bis 100 %: Ein Anteil hat natürliche Enden, und mit ihnen sieht dein Leser, dass die Linie von unter der Hälfte bis fast nach oben steigt.',
				declutter:
					'Die Linien oben und rechts rahmen nichts ein, und „caught_at“ nennt eine Spalte, nicht die Achse: Die Monatsnamen sagen es schon.',
				reference: `Eine gestrichelte Linie bei 50 % gibt dem Anteil eine Bedeutung: Im Frühjahr ist weniger als die Hälfte der Vögel jung, ab Juli mehr als die Hälfte.`,
				highlight: `Der Herbst farbig und dicker, der Rest grau, und die zwei Niveaus als Zahlen: ${s0}–${s1} % von März bis Juni, ${a0}–${a1} % von August bis November. Der Juli (${JULY} %) ist der Weg dazwischen.`,
				title:
					'Die Aussage als Titel, die Beschriftung als Untertitel (was, wo, wann). Jetzt sagt das Diagramm eine Sache, und alles darauf stützt sie.'
			} as Record<Step, string>,
			call: 'In matplotlib:',
			half: 'Hälfte',
			spring: `Mär–Jun: ${s0}–${s1} %`,
			autumn: `Aug–Nov: ${a0}–${a1} %`,
			alt: (step: Step) =>
				step === 'default'
					? 'Gruppiertes Balkendiagramm der Fänge pro Monat (3 bis 11) nach Alter, adult und first-year. Im Frühjahr sind die Balken der Altvögel höher, ab August die der diesjährigen Vögel weit höher.'
					: `Liniendiagramm des Anteils diesjähriger Vögel pro Monat, März bis November: ${s0} bis ${s1} % von März bis Juni, ${JULY} % im Juli, ${a0} bis ${a1} % von August bis November.`
		}
	};
	/** The matplotlib call behind each step (code stays English). */
	const CALL: Record<Step, string> = {
		default: 'pd.crosstab(captures["caught_at"].dt.month, captures["age"]).plot.bar()',
		share: 'pd.crosstab(…, normalize="index")["first-year"].plot(marker="o")',
		scale: 'ax.set_ylim(0, 1); ax.yaxis.set_major_formatter(PercentFormatter(1))',
		declutter: 'ax.spines[["top", "right"]].set_visible(False)',
		reference: 'ax.axhline(0.5, linestyle="--")',
		highlight: 'ax.plot(autumn.index, autumn, color="#1f77b4", linewidth=3)',
		title: 'fig.suptitle(…); ax.set_title(…, loc="left")'
	};

	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let at = $state<Step>('default');
	const i = $derived(STEPS.indexOf(at));
	const has = (step: Step) => reached(at, step);

	const MARGIN = { top: 12, right: 16, bottom: 48, left: 52 };
	const TICK = 4;
	const month = (m: number) => MONTH_NAMES[m][lang];
	const keys = MONTHS.map((m) => String(m.month));
	const num = (v: number, digits: number) =>
		v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		});
</script>

<div class="lesson">
	<ol class="steps" aria-label={s.steps}>
		{#each STEPS as st, k (st)}
			<li>
				<button
					type="button"
					aria-current={at === st ? 'step' : undefined}
					class:done={k < i}
					onclick={() => (at = st)}
				>
					<span class="n">{k}</span>
					{s.name[st]}
				</button>
			</li>
		{/each}
	</ol>

	<!-- The title sits above the chart in HTML, so a long one wraps on a narrow screen; its space is
	     kept from the first step, so the chart doesn't jump when it appears. -->
	<div class="chart-head" class:hidden={!has('title')} aria-hidden={!has('title')}>
		<p class="chart-title">{TITLE[lang]}</p>
		<p class="chart-subtitle">{SUBTITLE[lang]}</p>
	</div>

	<Chart height={300} margin={MARGIN} label={s.alt(at)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const bands = band(keys, [0, w], { padding: 0.5, outer: 0.25 })}
			{@const xc = (m: number) => bands(String(m))! + bands.bandwidth() / 2}
			{@const xn = linear(SHARE_X.domain, [0, w])}
			{@const cats = band(keys, [0, w], { padding: 1, outer: 0.5 })}
			{@const xp = (m: number) => (has('scale') ? cats(String(m))! : xn(m))}
			{@const y = has('share')
				? linear(has('scale') ? [0, 1] : SHARE_Y.domain, [h, 0])
				: linear(COUNT_Y.domain, [h, 0])}
			{@const yTicks = has('share')
				? has('scale')
					? PERCENT_TICKS
					: SHARE_Y.ticks
				: COUNT_Y.ticks}
			{@const yLabel = (t: number) =>
				has('scale') ? `${Math.round(t * 100)} %` : has('share') ? num(t, 2) : String(t)}
			{@const path = (ms: typeof MONTHS) =>
				ms.map((m, k) => `${k ? 'L' : 'M'}${xp(m.month)},${y(m.share)}`).join('')}
			<g aria-hidden="true">
				{#if !has('share')}
					{@const bw = bands.bandwidth() / 2}
					{#each MONTHS as m (m.month)}
						{#each AGES as a, k (a)}
							<rect
								x={bands(String(m.month))! + k * bw}
								y={y(m.n[a])}
								width={bw}
								height={h - y(m.n[a])}
								fill={AGE_COLOR[a]}
							/>
						{/each}
					{/each}
					<g transform="translate(8,8)">
						<rect class="legend-box" width={108} height={54} rx="3" />
						<text class="legend-title" x={54} y={15}>age</text>
						{#each AGES as a, k (a)}
							<rect x={8} y={22 + k * 15} width={18} height={9} fill={AGE_COLOR[a]} />
							<text class="start" x={32} y={30 + k * 15}>{a}</text>
						{/each}
					</g>
				{:else}
					{#if has('reference')}
						<line class="half" x1={0} x2={w} y1={y(0.5)} y2={y(0.5)} />
						<text class="note start" x={xp(3) - 4} y={y(0.5) - 5}>{s.half}</text>
					{/if}
					<path
						class="line"
						class:grey={has('highlight')}
						d={path(MONTHS)}
						stroke={has('highlight') ? undefined : AGE_COLOR.adult}
					/>
					{#each MONTHS as m (m.month)}
						<circle
							class:grey={has('highlight')}
							cx={xp(m.month)}
							cy={y(m.share)}
							r={3.5}
							fill={has('highlight') ? undefined : AGE_COLOR.adult}
						/>
					{/each}
					{#if has('highlight')}
						<path class="line hl" d={path(AUTUMN)} />
						{#each AUTUMN as m (m.month)}
							<circle class="hl" cx={xp(m.month)} cy={y(m.share)} r={4.5} />
						{/each}
						<text class="note start" x={xp(3) - 4} y={y(SPRING_RANGE[0] / 100) + 24}>
							{s.spring}
						</text>
						<text class="note start hl-text" x={xp(8) - 4} y={y(AUTUMN_RANGE[1] / 100) - 14}>
							{s.autumn}
						</text>
					{/if}
				{/if}

				<!-- frame -->
				{#if !has('declutter')}
					<line class="axis" x1={0} x2={w} y1={0} y2={0} />
					<line class="axis" x1={w} x2={w} y1={0} y2={h} />
				{/if}
				<!-- x axis -->
				<line class="axis" x1={0} x2={w} y1={h} y2={h} />
				{#if !has('share')}
					{#each MONTHS as m (m.month)}
						<line class="axis" x1={xc(m.month)} x2={xc(m.month)} y1={h} y2={h + TICK} />
						<text class="end mid" transform="translate({xc(m.month)},{h + TICK + 3}) rotate(-90)">
							{m.month}
						</text>
					{/each}
				{:else}
					{#each MONTHS as m (m.month)}
						<line class="axis" x1={xp(m.month)} x2={xp(m.month)} y1={h} y2={h + TICK} />
						<text x={xp(m.month)} y={h + TICK + 12}>{has('scale') ? month(m.month) : m.month}</text>
					{/each}
				{/if}
				{#if !has('declutter')}
					<text class="axis-title" x={w / 2} y={h + 42}>caught_at</text>
				{/if}
				<!-- y axis -->
				<line class="axis" x1={0} x2={0} y1={0} y2={h} />
				{#each yTicks as t (t)}
					<line class="axis" x1={-TICK} x2={0} y1={y(t)} y2={y(t)} />
					<text class="end mid" x={-TICK - 3} y={y(t)}>{yLabel(t)}</text>
				{/each}
			</g>
		{/snippet}
	</Chart>

	<div class="nav">
		<button type="button" disabled={i === 0} onclick={() => (at = STEPS[i - 1])}>← {s.back}</button>
		<button type="button" disabled={i === STEPS.length - 1} onclick={() => (at = STEPS[i + 1])}>
			{s.next} →
		</button>
	</div>

	<div aria-live="polite">
		<p class="why"><strong>{i}. {s.name[at]}.</strong> {s.why[at]}</p>
		<p class="call">{s.call} <code>{CALL[at]}</code></p>
	</div>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		list-style: none;
		padding: 0;
		margin: 0 0 0.75rem;
	}
	button {
		font: inherit;
		font-size: 0.9rem;
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
	}
	button:disabled {
		color: var(--muted);
		cursor: default;
	}
	button[aria-current='step'] {
		border-color: var(--accent);
		background: var(--surface-2);
		font-weight: 600;
	}
	button.done {
		color: var(--ink-2);
	}
	.n {
		display: inline-block;
		min-width: 1.2em;
		font-variant-numeric: tabular-nums;
		color: var(--muted);
	}
	.nav {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.5rem;
	}
	.axis {
		stroke: var(--axis);
	}
	text {
		font-size: 0.75rem;
		fill: var(--ink-2);
		text-anchor: middle;
	}
	text.start {
		text-anchor: start;
	}
	text.end {
		text-anchor: end;
	}
	text.mid {
		dominant-baseline: middle;
	}
	.axis-title {
		font-size: 0.8rem;
	}
	.chart-head {
		min-height: 2.9rem;
	}
	.chart-head.hidden {
		visibility: hidden;
	}
	.chart-head p {
		margin: 0;
		line-height: 1.3;
	}
	.chart-title {
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--ink);
	}
	.chart-subtitle {
		font-size: 0.8rem;
		color: var(--muted);
	}
	.legend-box {
		fill: var(--surface);
		stroke: var(--border);
	}
	.line {
		fill: none;
		stroke-width: 1.5;
	}
	.line.grey {
		stroke: var(--muted);
	}
	circle.grey {
		fill: var(--muted);
	}
	.line.hl {
		stroke: var(--series-1);
		stroke-width: 3.5;
	}
	circle.hl {
		fill: var(--series-1);
	}
	.half {
		stroke: var(--muted);
		stroke-dasharray: 4 4;
	}
	.note {
		fill: var(--muted);
	}
	.hl-text {
		fill: var(--series-1-ink);
		font-weight: 600;
	}
	.why {
		min-height: 4.5em;
		margin: 0.75rem 0 0.25rem;
	}
	.call {
		font-size: 0.85rem;
		color: var(--muted);
		margin: 0;
	}
	.call code {
		color: var(--ink-2);
		word-break: break-word;
	}
</style>
