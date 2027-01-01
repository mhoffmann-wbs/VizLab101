<!-- Captures per week, and a window you pick on it: a first and a last week. The headline compares the
     two weeks, as a news story would. "Only the window" draws what the headline's chart shows
     (matplotlib fits the axes to the window); "the whole season" draws all 36 weeks with the window
     shaded. Five headlines pick their window for you; the two sliders pick any. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { linear, mplAxis } from '#lib/viz/scales.ts';
	import { MONTH_STARTS } from '../../choosing/change-over-time/days.ts';
	import {
		CLAIMS,
		LOW,
		PEAK,
		WEEKS,
		change,
		monthLabel,
		windowOf,
		type Claim,
		type Week
	} from './weeks.ts';

	const S = {
		en: {
			claim: 'Headline',
			claims: {
				boom: 'Boom',
				collapse: 'Collapse',
				flat: 'No change',
				season: 'Whole season',
				partial: 'Last week'
			} as Record<Claim, string>,
			custom: 'your own window',
			view: 'Chart',
			views: { window: 'only the window', season: 'the whole season' },
			from: 'First week',
			to: 'Last week',
			weekOf: (d: string) => `week of ${d}`,
			up: (p: string) => `Captures up ${p} %`,
			down: (p: string) => `Captures down ${p} %`,
			same: (p: string) => `Captures unchanged (${p} %)`,
			sub: (a: string, b: string) => `the week of ${b} against the week of ${a}`,
			count: 'captures per week',
			readout: (a: string, na: number, b: string, nb: number, p: string, n: number) =>
				`The week of ${a} caught ${na} birds, the week of ${b} ${nb}: ${p} %. The window shows ${n} of the season's 36 weeks.`,
			outside: (what: string) => `Outside it: ${what}.`,
			peak: (d: string, n: number) => `the highest week, ${n} birds from ${d}`,
			low: (d: string, n: number) => `the lowest week, ${n} birds from ${d}`,
			oneDay:
				'The last "week" is a single day, 15 November: seven days against one, so the drop is mostly the calendar.',
			same1: 'Pick two different weeks.',
			oneDayMark: '1 day',
			alt: (items: string) => `Line chart of captures per week: ${items}.`
		},
		de: {
			claim: 'Schlagzeile',
			claims: {
				boom: 'Boom',
				collapse: 'Einbruch',
				flat: 'Keine Änderung',
				season: 'Ganze Saison',
				partial: 'Letzte Woche'
			} as Record<Claim, string>,
			custom: 'dein eigenes Fenster',
			view: 'Diagramm',
			views: { window: 'nur das Fenster', season: 'die ganze Saison' },
			from: 'Erste Woche',
			to: 'Letzte Woche',
			weekOf: (d: string) => `Woche ab ${d}`,
			up: (p: string) => `Fänge um ${p} % gestiegen`,
			down: (p: string) => `Fänge um ${p} % gesunken`,
			same: (p: string) => `Fänge unverändert (${p} %)`,
			sub: (a: string, b: string) => `die Woche ab ${b} gegen die Woche ab ${a}`,
			count: 'Fänge pro Woche',
			readout: (a: string, na: number, b: string, nb: number, p: string, n: number) =>
				`Die Woche ab ${a} brachte ${na} Vögel, die Woche ab ${b} ${nb}: ${p} %. Das Fenster zeigt ${n} der 36 Wochen der Saison.`,
			outside: (what: string) => `Außerhalb davon: ${what}.`,
			peak: (d: string, n: number) => `die stärkste Woche, ${n} Vögel ab ${d}`,
			low: (d: string, n: number) => `die schwächste Woche, ${n} Vögel ab ${d}`,
			oneDay:
				'Die letzte „Woche“ ist ein einziger Tag, der 15. November: sieben Tage gegen einen, der Rückgang kommt also vor allem vom Kalender.',
			same1: 'Wähl zwei verschiedene Wochen.',
			oneDayMark: '1 Tag',
			alt: (items: string) => `Liniendiagramm der Fänge pro Woche: ${items}.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const int = (v: number) => v.toLocaleString(locale);
	const signed = (v: number) =>
		(v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * 100)).toLocaleString(locale);

	/** "11 Oct" / "11. Okt", the day a week starts. */
	const short = (w: Week) => {
		const day = Number(w.date.slice(8));
		const m = monthLabel(w.i * 7, lang);
		return lang === 'de' ? `${day}. ${m}` : `${day} ${m}`;
	};

	let claim = $state<Claim | 'custom'>('collapse');
	let from = $state(windowOf('collapse')[0]);
	let to = $state(windowOf('collapse')[1]);
	let view = $state<'window' | 'season'>('window');

	function pick(c: Claim | 'custom') {
		claim = c;
		if (c !== 'custom') [from, to] = windowOf(c);
	}
	function slide(which: 'from' | 'to', v: number) {
		claim = 'custom';
		if (which === 'from') from = v;
		else to = v;
	}

	const lo = $derived(Math.min(from, to));
	const hi = $derived(Math.max(from, to));
	const c = $derived(change(lo, hi));
	const inside = $derived(WEEKS.slice(lo, hi + 1));

	const headline = $derived.by(() => {
		const p = Math.abs(Math.round(c * 100)).toLocaleString(locale);
		if (Math.abs(c) < 0.05) return s.same(signed(c));
		return c > 0 ? s.up(p) : s.down(p);
	});

	const readout = $derived.by(() => {
		if (lo === hi) return s.same1;
		const a = WEEKS[lo];
		const b = WEEKS[hi];
		const parts = [s.readout(short(a), a.birds, short(b), b.birds, signed(c), inside.length)];
		const out: string[] = [];
		if (PEAK.i < lo || PEAK.i > hi) out.push(s.peak(short(PEAK), PEAK.birds));
		if (LOW.i < lo || LOW.i > hi) out.push(s.low(short(LOW), LOW.birds));
		if (out.length) parts.push(s.outside(out.join(lang === 'de' ? '; ' : '; ')));
		if (b.days < 7) parts.push(s.oneDay);
		return parts.join(' ');
	});

	const shown = $derived(view === 'window' ? inside : WEEKS);
	const pts = (ws: Week[]) => ws.map((w) => ({ x: w.i * 7, y: w.birds }));
	/** matplotlib's limits: 5 % margins around what is drawn, no sticky zero for a line. */
	const xAxis = $derived(mplAxis(shown.map((w) => w.i * 7)));
	const yAxis = $derived(mplAxis(shown.map((w) => w.birds)));
	/** Week ticks when the window is short, month starts otherwise. */
	const xTicks = $derived(
		shown.length <= 8
			? shown.map((w) => w.i * 7)
			: MONTH_STARTS.filter((d) => d >= xAxis.domain[0] && d <= xAxis.domain[1])
	);
	const xFormat = $derived((d: number) =>
		shown.length <= 8 ? short(WEEKS[Math.round(d / 7)]) : monthLabel(d, lang)
	);
	const full = $derived(shown.filter((w) => w.days === 7));
	const partial = $derived(shown.filter((w) => w.days < 7));
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.claim}
			options={[
				...CLAIMS.map((v) => ({ value: v, label: s.claims[v] })),
				{ value: 'custom', label: s.custom }
			]}
			bind:value={() => claim, (v) => pick(v as Claim | 'custom')}
		/>
		<SegmentedControl
			label={s.view}
			options={(['window', 'season'] as const).map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
	</div>
	<div class="sliders">
		<label>
			<span>{s.from}: {s.weekOf(short(WEEKS[from]))}</span>
			<input
				type="range"
				min="0"
				max={WEEKS.length - 1}
				value={from}
				aria-valuetext={s.weekOf(short(WEEKS[from]))}
				oninput={(e) => slide('from', Number(e.currentTarget.value))}
			/>
		</label>
		<label>
			<span>{s.to}: {s.weekOf(short(WEEKS[to]))}</span>
			<input
				type="range"
				min="0"
				max={WEEKS.length - 1}
				value={to}
				aria-valuetext={s.weekOf(short(WEEKS[to]))}
				oninput={(e) => slide('to', Number(e.currentTarget.value))}
			/>
		</label>
	</div>

	<p class="headline">{headline}</p>
	<p class="sub">{s.sub(short(WEEKS[lo]), short(WEEKS[hi]))}</p>

	<Chart
		height={280}
		margin={{ top: 12, right: 16, bottom: 44, left: 52 }}
		label={s.alt(shown.map((w) => `${short(w)} ${w.birds}`).join(', '))}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(xAxis.domain, [0, w])}
			{@const y = linear(yAxis.domain, [h, 0])}
			{#if view === 'season' && lo !== hi}
				<Rects
					data={[
						{
							x0: lo * 7,
							x1: hi * 7,
							y0: yAxis.domain[0],
							y1: yAxis.domain[1],
							fill: 'var(--surface-2)'
						}
					]}
					xScale={x}
					yScale={y}
				/>
			{/if}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={yAxis.ticks.filter((t) => t >= yAxis.domain[0] && t <= yAxis.domain[1])}
				format={int}
				label={s.count}
				grid
			/>
			<Line points={pts(full)} xScale={x} yScale={y} />
			{#if partial.length && full.length}
				<Line points={pts([full.at(-1)!, ...partial])} xScale={x} yScale={y} dashed />
			{/if}
			<Points data={pts(full)} xScale={x} yScale={y} r={3} />
			<Points data={pts(partial)} xScale={x} yScale={y} r={4} hollow />
			{#each partial as p (p.i)}
				<text class="mark" x={x(p.i * 7) - 6} y={y(p.birds) - 8} text-anchor="end">
					{s.oneDayMark}
				</text>
			{/each}
			{#if view === 'season'}
				{#each [WEEKS[lo], WEEKS[hi]] as e (e.i)}
					<circle class="end" cx={x(e.i * 7)} cy={y(e.birds)} r="6" />
				{/each}
			{/if}
			<AxisX scale={x} innerHeight={h} tickValues={xTicks} format={xFormat} />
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
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.sliders {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.5rem;
		margin-bottom: 0.75rem;
	}
	.sliders label {
		display: flex;
		flex-direction: column;
		flex: 1 1 14rem;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.headline {
		margin: 0.25rem 0 0;
		font-size: 1.2rem;
		font-weight: 700;
	}
	.sub {
		margin: 0 0 0.25rem;
		color: var(--muted);
	}
	.readout {
		min-height: 3em;
		margin: 0.5rem 0 0;
		font-weight: 600;
	}
	.mark {
		font-size: 12px;
		fill: var(--ink-2);
	}
	.end {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.5;
	}
</style>
