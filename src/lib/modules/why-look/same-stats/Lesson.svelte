<!-- Four nets with the same summary numbers. First you see only what the numbers say (the fitted line);
     then the mornings themselves. Click a morning to leave it out: the table recomputes. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { MORNINGS, NETS, summarise, type Morning, type Net } from './summary.ts';

	const S = {
		en: {
			show: 'Show',
			numbers: 'The numbers only',
			points: 'The mornings',
			net: 'Net',
			mornings: 'Mornings',
			meanX: 'Mean wind',
			sdX: 'SD wind',
			meanY: 'Mean birds',
			sdY: 'SD birds',
			line: 'Line',
			alt: (net: string, pts: boolean) =>
				pts
					? `Net ${net}: birds per 10 net-hours against wind speed at dawn, one point per morning, with the fitted line.`
					: `Net ${net}: the fitted line of birds per 10 net-hours against wind speed; the mornings are hidden.`,
			point: (x: number, y: number, out: boolean) =>
				`Wind ${x} kn, ${y} birds${out ? ', left out' : ''}`,
			wind: 'wind_kn',
			birds: 'birds',
			hint: 'Click a morning (or focus it and press Enter) to leave it out; the table recomputes.',
			reset: 'Keep all mornings',
			caption: 'Each net’s summary, from the mornings you keep'
		},
		de: {
			show: 'Zeige',
			numbers: 'Nur die Kennzahlen',
			points: 'Die Morgen',
			net: 'Netz',
			mornings: 'Morgen',
			meanX: 'Mittel Wind',
			sdX: 'SD Wind',
			meanY: 'Mittel Vögel',
			sdY: 'SD Vögel',
			line: 'Gerade',
			alt: (net: string, pts: boolean) =>
				pts
					? `Netz ${net}: Vögel pro 10 Netzstunden gegen die Windstärke bei Sonnenaufgang, ein Punkt pro Morgen, mit der angepassten Geraden.`
					: `Netz ${net}: die angepasste Gerade der Vögel pro 10 Netzstunden gegen die Windstärke; die Morgen sind ausgeblendet.`,
			point: (x: number, y: number, out: boolean) =>
				`Wind ${x} kn, ${String(y).replace('.', ',')} Vögel${out ? ', weggelassen' : ''}`,
			wind: 'wind_kn',
			birds: 'birds',
			hint: 'Klicke einen Morgen an (oder fokussiere ihn und drücke Enter), um ihn wegzulassen; die Tabelle rechnet neu.',
			reset: 'Alle Morgen behalten',
			caption: 'Die Kennzahlen jedes Netzes, aus den Morgen, die du behältst'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = $derived((v: number | null, digits = 2) =>
		v === null
			? '–'
			: v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
					minimumFractionDigits: digits,
					maximumFractionDigits: digits
				})
	);

	let show = $state<'numbers' | 'points'>('numbers');
	let out = $state<Record<string, boolean>>({});
	const key = (m: Morning) => `${m.net}${m.i}`;
	const kept = (net: Net) => MORNINGS.filter((m) => m.net === net && !out[key(m)]);
	const rows = $derived(NETS.map((net) => ({ net, ...summarise(kept(net)) })));
	const anyOut = $derived(Object.values(out).some(Boolean));

	function toggle(m: Morning) {
		const k = key(m);
		// Keep at least two mornings per net, or there is no line to fit.
		if (!out[k] && kept(m.net).length <= 2) return;
		out[k] = !out[k];
	}
	function onkey(e: KeyboardEvent, m: Morning) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			toggle(m);
		}
	}

	const X_DOMAIN: [number, number] = [3, 20];
	const Y_DOMAIN: [number, number] = [2, 14];
</script>

<div class="lesson">
	<SegmentedControl
		label={s.show}
		options={[
			{ value: 'numbers', label: s.numbers },
			{ value: 'points', label: s.points }
		]}
		bind:value={show}
	/>

	<div class="grid">
		{#each rows as row (row.net)}
			<figure>
				<figcaption>{s.net} {row.net}</figcaption>
				<Chart
					height={210}
					margin={{ top: 8, right: 10, bottom: 40, left: 40 }}
					label={s.alt(row.net, show === 'points')}
				>
					{#snippet children({ innerWidth: w, innerHeight: h })}
						{@const x = linear(X_DOMAIN, [0, w])}
						{@const y = linear(Y_DOMAIN, [h, 0])}
						<AxisY scale={y} innerWidth={w} tickValues={[4, 8, 12]} label={s.birds} />
						<AxisX scale={x} innerHeight={h} tickValues={[4, 8, 12, 16, 20]} label={s.wind} />
						{#if row.slope !== null && row.intercept !== null}
							{@const pts = kept(row.net).map((m) => m.x)}
							{@const x0 = Math.min(...pts)}
							{@const x1 = Math.max(...pts)}
							<line
								x1={x(x0)}
								x2={x(x1)}
								y1={y(row.intercept + row.slope * x0)}
								y2={y(row.intercept + row.slope * x1)}
								class="fit"
							/>
						{/if}
						{#if show === 'points'}
							{#each MORNINGS.filter((m) => m.net === row.net) as m (key(m))}
								<circle
									cx={x(m.x)}
									cy={y(m.y)}
									r="5"
									class="morning"
									class:out={out[key(m)]}
									role="button"
									tabindex="0"
									aria-pressed={!!out[key(m)]}
									aria-label={s.point(m.x, m.y, !!out[key(m)])}
									onclick={() => toggle(m)}
									onkeydown={(e) => onkey(e, m)}
								/>
							{/each}
						{/if}
					{/snippet}
				</Chart>
			</figure>
		{/each}
	</div>

	{#if show === 'points'}
		<div class="controls">
			<p class="muted">{s.hint}</p>
			<Button onclick={() => (out = {})} disabled={!anyOut}>{s.reset}</Button>
		</div>
	{/if}

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (scrollable region must be focusable) -->
	<div class="table" role="region" aria-label={s.caption} tabindex="0">
		<table>
			<caption>{s.caption}</caption>
			<thead>
				<tr>
					<th scope="col">{s.net}</th>
					<th scope="col">{s.mornings}</th>
					<th scope="col">{s.meanX}</th>
					<th scope="col">{s.sdX}</th>
					<th scope="col">{s.meanY}</th>
					<th scope="col">{s.sdY}</th>
					<th scope="col">r</th>
					<th scope="col">{s.line}</th>
				</tr>
			</thead>
			<tbody>
				{#each rows as row (row.net)}
					<tr>
						<th scope="row">{row.net}</th>
						<td class="tabular">{row.n}</td>
						<td class="tabular">{fmt(row.meanX)}</td>
						<td class="tabular">{fmt(row.sdX)}</td>
						<td class="tabular">{fmt(row.meanY)}</td>
						<td class="tabular">{fmt(row.sdY)}</td>
						<td class="tabular">{fmt(row.r)}</td>
						<td class="tabular nowrap">
							{#if row.slope === null || row.intercept === null}–{:else}
								y = {fmt(row.intercept)} + {fmt(row.slope, 3)}·x
							{/if}
						</td>
					</tr>
				{/each}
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
	.grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 0.5rem 1rem;
		margin-top: 0.75rem;
	}
	@media (max-width: 40rem) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	figure {
		margin: 0;
	}
	figcaption {
		font-weight: 600;
		font-size: 0.9rem;
	}
	.fit {
		stroke: var(--series-2);
		stroke-width: 2.5;
	}
	.morning {
		fill: var(--series-1);
		fill-opacity: 0.85;
		stroke: var(--surface);
		stroke-width: 1;
		cursor: pointer;
	}
	/* Left out: hollow and dashed, so the state never rests on colour alone. */
	.morning.out {
		fill: none;
		stroke: var(--muted);
		stroke-width: 1.5;
		stroke-dasharray: 2 2;
	}
	.morning:focus-visible {
		outline: none;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem 1rem;
		margin: 0.5rem 0;
	}
	.controls p {
		margin: 0;
	}
	.table {
		overflow-x: auto;
		margin-top: 0.75rem;
	}
	table {
		border-collapse: collapse;
	}
	caption {
		text-align: left;
		font-size: 0.9rem;
		color: var(--muted);
		padding-bottom: 0.25rem;
	}
	th,
	td {
		text-align: right;
		padding: 0.15rem 0.6rem;
		font-weight: normal;
		border-bottom: 1px solid var(--border);
	}
	th[scope='row'],
	thead th:first-child {
		text-align: left;
		font-weight: 600;
	}
	.nowrap {
		white-space: nowrap;
	}
	.muted {
		color: var(--muted);
	}
</style>
