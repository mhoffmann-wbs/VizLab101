<!-- Wing against mass for robins and redstarts. You choose the birds, whether colour (and shape) shows
     the species, and the trend lines: one through all birds, or one per species. The table under the
     chart gives each line's r and slope. One line through both species falls; each species' line rises. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points, { type Shape } from '#lib/viz/Points.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { BIRDS, fit, ofSpecies, type Bird, type Species } from './birds.ts';

	type Who = 'ROBIN' | 'REDST' | 'both';
	type Lines = 'none' | 'one' | 'each';

	const S = {
		en: {
			birds: 'Birds',
			robins: 'Robins',
			redstarts: 'Redstarts',
			both: 'Both',
			colour: 'Colour',
			off: 'Off',
			bySpecies: 'By species',
			lines: 'Trend line',
			none: 'None',
			one: 'One for all',
			each: 'One per species',
			name: { ROBIN: 'Robin', REDST: 'Redstart' } as Record<Species, string>,
			all: 'All shown birds',
			line: 'Line',
			n: 'Birds',
			slope: 'Slope',
			perMm: 'g per mm',
			caption: 'The lines you draw: r and the slope of the least-squares line',
			noLines: 'Pick a trend line to see its r and slope.',
			alt: (n: number) =>
				`Scatter plot of ${n} birds: wing length (wing_mm, x) against mass (mass_g, y).`
		},
		de: {
			birds: 'Vögel',
			robins: 'Rotkehlchen',
			redstarts: 'Gartenrotschwänze',
			both: 'Beide',
			colour: 'Farbe',
			off: 'Aus',
			bySpecies: 'Nach Art',
			lines: 'Trendlinie',
			none: 'Keine',
			one: 'Eine für alle',
			each: 'Eine pro Art',
			name: { ROBIN: 'Rotkehlchen', REDST: 'Gartenrotschwanz' } as Record<Species, string>,
			all: 'Alle gezeigten Vögel',
			line: 'Linie',
			n: 'Vögel',
			slope: 'Steigung',
			perMm: 'g pro mm',
			caption: 'Die Linien, die du zeichnest: r und die Steigung der Kleinste-Quadrate-Geraden',
			noLines: 'Wähle eine Trendlinie, um ihr r und ihre Steigung zu sehen.',
			alt: (n: number) =>
				`Streudiagramm von ${n} Vögeln: Flügellänge (wing_mm, x) gegen Masse (mass_g, y).`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = $derived((v: number | null, digits = 2, sign = false) =>
		v === null
			? '–'
			: v
					.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
						minimumFractionDigits: digits,
						maximumFractionDigits: digits,
						signDisplay: sign ? 'exceptZero' : 'auto'
					})
					.replace('-', '−')
	);

	let who = $state<Who>('ROBIN');
	let colour = $state<'off' | 'on'>('off');
	let lines = $state<Lines>('one');

	const shown = $derived(who === 'both' ? BIRDS : ofSpecies(who));
	const STYLE: Record<Species, { color: string; shape: Shape }> = {
		ROBIN: { color: 'var(--series-1)', shape: 'circle' },
		REDST: { color: 'var(--series-2)', shape: 'triangle' }
	};
	const groups = $derived(
		(who === 'both' ? (['ROBIN', 'REDST'] as Species[]) : [who as Species]).map((sp) => ({
			sp,
			birds: ofSpecies(sp, shown)
		}))
	);

	interface Fitted {
		key: string;
		label: string;
		birds: Bird[];
		color: string;
		dashed: boolean;
	}
	const fitted = $derived.by((): Fitted[] => {
		if (lines === 'none') return [];
		if (lines === 'one' || who !== 'both')
			return [
				{
					key: 'all',
					label: who === 'both' ? s.all : s.name[who],
					birds: shown,
					color: 'var(--ink)',
					dashed: who === 'both'
				}
			];
		return groups.map((g) => ({
			key: g.sp,
			label: s.name[g.sp],
			birds: g.birds,
			color: colour === 'on' ? STYLE[g.sp].color : 'var(--ink)',
			dashed: false
		}));
	});
	const rows = $derived(fitted.map((f) => ({ ...f, fit: fit(f.birds) })));

	// Fixed domains over all 618 birds, so the axes stay put when you switch the birds.
	const X: [number, number] = [67, 86];
	const Y: [number, number] = [12, 24];
	const MARGIN = { top: 12, right: 16, bottom: 44, left: 52 };
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.birds}
			options={[
				{ value: 'ROBIN', label: s.robins },
				{ value: 'REDST', label: s.redstarts },
				{ value: 'both', label: s.both }
			]}
			bind:value={who}
		/>
		<SegmentedControl
			label={s.colour}
			options={[
				{ value: 'off', label: s.off },
				{ value: 'on', label: s.bySpecies }
			]}
			bind:value={colour}
		/>
		<SegmentedControl
			label={s.lines}
			options={[
				{ value: 'none', label: s.none },
				{ value: 'one', label: s.one },
				{ value: 'each', label: s.each }
			]}
			bind:value={lines}
		/>
	</div>

	<Chart height={340} margin={MARGIN} label={s.alt(shown.length)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(X, [0, w])}
			{@const y = linear(Y, [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={[12, 14, 16, 18, 20, 22, 24]}
				label="mass_g"
				grid
			/>
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={[68, 70, 72, 74, 76, 78, 80, 82, 84, 86]}
				label="wing_mm"
			/>
			{#each groups as g (g.sp)}
				<Points
					data={g.birds.map((b) => ({
						x: b.wing,
						y: b.mass,
						...(colour === 'on' ? STYLE[g.sp] : {})
					}))}
					xScale={x}
					yScale={y}
					color="var(--muted)"
					r={2.6}
					opacity={0.5}
				/>
			{/each}
			{#each rows as row (row.key)}
				{@const xs = row.birds.map((b) => b.wing)}
				{@const x0 = Math.min(...xs)}
				{@const x1 = Math.max(...xs)}
				{#if row.fit.slope !== null && row.fit.intercept !== null}
					<Line
						points={[x0, x1].map((v) => ({ x: v, y: row.fit.intercept! + row.fit.slope! * v }))}
						xScale={x}
						yScale={y}
						color={row.color}
						dashed={row.dashed}
						width={2.5}
					/>
				{/if}
			{/each}
		{/snippet}
	</Chart>
	{#if colour === 'on'}
		<Legend
			items={groups.map((g) => ({
				label: `${s.name[g.sp]} (${g.sp}, ${STYLE[g.sp].shape === 'circle' ? '●' : '▲'})`,
				color: STYLE[g.sp].color,
				kind: 'dot' as const
			}))}
		/>
	{/if}

	<!-- svelte-ignore a11y_no_noninteractive_tabindex (scrollable region must be focusable) -->
	<div class="table" role="region" aria-label={s.caption} tabindex="0" aria-live="polite">
		{#if rows.length}
			<table>
				<caption>{s.caption}</caption>
				<thead>
					<tr>
						<th scope="col">{s.line}</th>
						<th scope="col">{s.n}</th>
						<th scope="col">r</th>
						<th scope="col">{s.slope}</th>
					</tr>
				</thead>
				<tbody>
					{#each rows as row (row.key)}
						<tr>
							<th scope="row">{row.label}</th>
							<td class="tabular">{row.fit.n}</td>
							<td class="tabular">{fmt(row.fit.r, 2, true)}</td>
							<td class="tabular nowrap">{fmt(row.fit.slope, 2, true)} {s.perMm}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{:else}
			<p class="muted">{s.noLines}</p>
		{/if}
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
		gap: 0.5rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.table {
		overflow-x: auto;
		margin-top: 0.75rem;
		min-height: 6.5rem;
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
		white-space: nowrap;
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
		margin: 0;
	}
</style>
