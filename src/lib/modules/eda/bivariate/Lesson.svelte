<!-- Two columns at a time: mass (raw, or relative to the species' median) against wing, fat or the
     hour, for every capture. You choose the pair, whether the five known errors stay in, and what
     goes over the cloud: nothing, the mean per x value (as seaborn's regplot groups them) or the
     least-squares line. A table gives n, r and the line for what is on the chart. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { XS, YS, means, points, summary, type X, type Y } from './pairs.ts';

	type Over = 'none' | 'means' | 'fit';
	type Errors = 'in' | 'out';

	const S = {
		en: {
			x: 'x',
			y: 'y',
			over: 'Over the cloud',
			overs: { none: 'nothing', means: 'mean per x', fit: 'straight line' },
			errors: 'The five errors',
			errorss: { in: 'kept', out: 'left out' },
			n: 'birds',
			r: 'r',
			line: 'line',
			perUnit: (x: X) =>
				x === 'fat' ? 'per fat class' : x === 'hour' ? 'per hour' : 'per mm of wing',
			pct: (v: string, x: X) => `${v} % of the species median ${S.en.perUnit(x)}`,
			grams: (v: string, x: X) => `${v} g ${S.en.perUnit(x)}`,
			key: { error: 'one of the five errors', mean: 'mean per x', fit: 'straight line' },
			alt: (x: X, y: Y, n: number, over: Over, errors: Errors) =>
				`Scatter plot of ${y} against ${x}, ${n.toLocaleString('en')} birds` +
				(errors === 'in' ? ', the five errors as diamonds' : ', without the five errors') +
				(over === 'means'
					? ', with the mean of each x value as squares.'
					: over === 'fit'
						? ', with the least-squares line.'
						: '.') +
				' The table below gives r and the line.'
		},
		de: {
			x: 'x',
			y: 'y',
			over: 'Über der Wolke',
			overs: { none: 'nichts', means: 'Mittel pro x', fit: 'Gerade' },
			errors: 'Die fünf Fehler',
			errorss: { in: 'drin', out: 'weggelassen' },
			n: 'Vögel',
			r: 'r',
			line: 'Gerade',
			perUnit: (x: X) =>
				x === 'fat' ? 'pro Fettklasse' : x === 'hour' ? 'pro Stunde' : 'pro mm Flügel',
			pct: (v: string, x: X) => `${v} % des Medians der Art ${S.de.perUnit(x)}`,
			grams: (v: string, x: X) => `${v} g ${S.de.perUnit(x)}`,
			key: { error: 'einer der fünf Fehler', mean: 'Mittel pro x', fit: 'Gerade' },
			alt: (x: X, y: Y, n: number, over: Over, errors: Errors) =>
				`Streudiagramm von ${y} gegen ${x}, ${n.toLocaleString('de')} Vögel` +
				(errors === 'in' ? ', die fünf Fehler als Rauten' : ', ohne die fünf Fehler') +
				(over === 'means'
					? ', mit dem Mittel jedes x-Werts als Quadrate.'
					: over === 'fit'
						? ', mit der Kleinste-Quadrate-Geraden.'
						: '.') +
				' Die Tabelle darunter nennt r und die Gerade.'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let x = $state<X>('wing_mm');
	let y = $state<Y>('mass_g');
	let over = $state<Over>('none');
	let errors = $state<Errors>('in');

	const withErrors = $derived(errors === 'in');
	const pts = $derived(points(x, y, withErrors));
	const sum = $derived(summary(x, y, withErrors));
	const avg = $derived(means(x, y, withErrors));

	// Fat is a whole number: a fixed sideways jitter per bird (display only; r uses the real values).
	const jitter = (id: number) => (((id * 2654435761) % 1000) / 1000 - 0.5) * 0.5;
	const dots = $derived(
		pts.filter((p) => !p.error).map((p) => ({ x: x === 'fat' ? p.x + jitter(p.id) : p.x, y: p.y }))
	);
	const diamonds = $derived(
		pts.filter((p) => p.error).map((p) => ({ x: p.x, y: p.y, shape: 'diamond' as const }))
	);
	const xDomain = $derived.by((): [number, number] => {
		const xs = pts.map((p) => p.x);
		const pad = x === 'fat' ? 0.5 : 0;
		return [Math.min(...xs) - pad, Math.max(...xs) + pad];
	});
	const yDomain = $derived.by((): [number, number] => {
		const ys = pts.map((p) => p.y);
		return [y === 'mass_g' ? 0 : Math.min(...ys), Math.max(...ys)];
	});
	const fitLine = $derived(
		sum.slope === null ? [] : xDomain.map((v) => ({ x: v, y: sum.intercept! + sum.slope! * v }))
	);
	const slopeText = $derived.by(() => {
		if (sum.slope === null) return '';
		const sign = sum.slope >= 0 ? '+' : '−';
		return y === 'relative_mass'
			? s.pct(sign + fmt(lang, Math.abs(sum.slope) * 100, Math.abs(sum.slope) < 0.01 ? 2 : 1), x)
			: s.grams(sign + fmt(lang, Math.abs(sum.slope), 2), x);
	});
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.x}
			options={XS.map((v) => ({ value: v, label: v }))}
			bind:value={x}
		/>
		<SegmentedControl
			label={s.y}
			options={YS.map((v) => ({ value: v, label: v }))}
			bind:value={y}
		/>
		<SegmentedControl
			label={s.over}
			options={(['none', 'means', 'fit'] as const).map((v) => ({ value: v, label: s.overs[v] }))}
			bind:value={over}
		/>
		<SegmentedControl
			label={s.errors}
			options={(['in', 'out'] as const).map((v) => ({ value: v, label: s.errorss[v] }))}
			bind:value={errors}
		/>
	</div>

	<div class="chart">
		<Chart
			height={340}
			margin={{ top: 12, right: 16, bottom: 44, left: 56 }}
			label={s.alt(x, y, pts.length, over, errors)}
		>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const xs = x === 'fat' ? linear(xDomain, [0, w]) : linear(xDomain, [0, w]).nice()}
				{@const ys = linear(yDomain, [h, 0]).nice()}
				<AxisY
					scale={ys}
					innerWidth={w}
					ticks={5}
					label={y}
					format={(v) => fmt(lang, v, y === 'mass_g' ? 0 : 1)}
				/>
				<AxisX
					scale={xs}
					innerHeight={h}
					ticks={7}
					tickValues={x === 'fat' ? [0, 1, 2, 3, 4, 5, 6, 7] : undefined}
					label={x}
					format={(v) => fmt(lang, v, 0)}
				/>
				<Points data={dots} xScale={xs} yScale={ys} r={1.8} opacity={0.3} />
				<Points data={diamonds} xScale={xs} yScale={ys} r={5.5} color="var(--series-2)" />
				{#if over === 'means'}
					<Line points={avg} xScale={xs} yScale={ys} color="var(--ink)" width={1.5} />
					<Points
						data={avg.map((m) => ({ x: m.x, y: m.y, shape: 'square' as const }))}
						xScale={xs}
						yScale={ys}
						r={4.5}
						color="var(--ink)"
					/>
				{:else if over === 'fit'}
					<Line points={fitLine} xScale={xs} yScale={ys} color="var(--ink)" width={2.5} />
				{/if}
			{/snippet}
		</Chart>
		<p class="legend muted">
			{#if errors === 'in'}
				<span class="key error-key" aria-hidden="true">◆</span>{s.key.error}
			{/if}
			{#if over === 'means'}
				<span class="key mean-key" aria-hidden="true">■</span>{s.key.mean}
			{:else if over === 'fit'}
				<span class="key fit-key" aria-hidden="true"></span>{s.key.fit}
			{/if}
		</p>
	</div>

	<div role="status">
		<table>
			<tbody>
				<tr><th scope="row">{s.n}</th><td>{pts.length.toLocaleString(lang)}</td></tr>
				<tr><th scope="row">{s.r}</th><td>{sum.r === null ? '–' : fmt(lang, sum.r, 2)}</td></tr>
				<tr><th scope="row">{s.line}</th><td>{slopeText}</td></tr>
			</tbody>
		</table>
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
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.5rem;
	}
	.chart {
		margin-top: 0.75rem;
	}
	.legend {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
		min-height: 1.2em;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.25rem 0.4rem;
	}
	.key {
		display: inline-block;
		width: 1rem;
		margin-left: 0.6rem;
		text-align: center;
	}
	.error-key {
		color: var(--series-2);
	}
	.mean-key {
		color: var(--ink);
	}
	.fit-key {
		border-top: 2.5px solid var(--ink);
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
		margin-top: 0.5rem;
	}
	th,
	td {
		padding: 0.15rem 0.6rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		font-weight: normal;
	}
	th {
		color: var(--muted);
	}
	.muted {
		color: var(--muted);
	}
</style>
