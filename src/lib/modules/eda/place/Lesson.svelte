<!-- Place: two maps. The island: the 12 nets at their km positions, sized by captures or by captures per
     100 net-hours, coloured and shaped by habitat. The flyway: the 60 recoveries over the coastline,
     with a line from the station to each and rings every 1,000 km around it, in one of three
     projections: lon and lat as x and y, x squeezed by cos 45°, or true distances from Skerryholm. -->
<script lang="ts">
	import { geoPath } from 'd3';
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Points, { type Shape } from '#lib/viz/Points.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		EXTENT,
		HABITATS,
		NETS,
		PROJECTIONS,
		RECOVERIES,
		RINGS_KM,
		STATION,
		STRATEGIES,
		land,
		median,
		projection,
		ring,
		type Habitat,
		type Projection,
		type Strategy
	} from './place.ts';

	type View = 'island' | 'flyway';
	type Size = 'captures' | 'per100';

	const S = {
		en: {
			view: 'Map',
			views: { island: 'the island', flyway: 'the recoveries' },
			size: 'Size',
			sizes: { captures: 'captures', per100: 'per 100 net-hours' },
			proj: 'Projection',
			projs: {
				lonlat: 'lon and lat as x and y',
				squeezed: 'x squeezed by cos 45°',
				distance: 'true distance from Skerryholm'
			},
			habitats: { dune: 'dune', reed: 'reed', garden: 'garden', scrub: 'scrub' },
			strategies: {
				resident: 'resident',
				'short-distance': 'short-distance',
				'long-distance': 'long-distance'
			},
			station: 'Skerryholm',
			km: (v: number) => `${v.toLocaleString('en')} km`,
			net: 'net',
			habitat: 'habitat',
			captures: 'captures',
			per100: 'per 100 net-hours',
			strategy: 'strategy',
			n: 'found',
			median: 'median distance',
			max: 'farthest',
			islandAlt: (size: string) =>
				`Map of the 12 nets on the island, km east and north of its south-west corner, each sized by ${size} and coloured and shaped by habitat. The table below lists every net.`,
			flywayAlt: (proj: string) =>
				`Map of the 60 recoveries from Norway and Finland to the Gulf of Guinea, ${proj}, coloured and shaped by strategy, each joined to Skerryholm by a line, with rings every 1,000 km around the station. The table below summarises the distances.`
		},
		de: {
			view: 'Karte',
			views: { island: 'die Insel', flyway: 'die Wiederfunde' },
			size: 'Größe',
			sizes: { captures: 'Fänge', per100: 'pro 100 Netzstunden' },
			proj: 'Projektion',
			projs: {
				lonlat: 'Länge und Breite als x und y',
				squeezed: 'x gestaucht um cos 45°',
				distance: 'wahre Entfernung von Skerryholm'
			},
			habitats: { dune: 'Düne', reed: 'Schilf', garden: 'Garten', scrub: 'Gebüsch' },
			strategies: {
				resident: 'Standvogel',
				'short-distance': 'Kurzstrecke',
				'long-distance': 'Langstrecke'
			},
			station: 'Skerryholm',
			km: (v: number) => `${v.toLocaleString('de')} km`,
			net: 'Netz',
			habitat: 'Lebensraum',
			captures: 'Fänge',
			per100: 'pro 100 Netzstunden',
			strategy: 'Zugstrategie',
			n: 'gefunden',
			median: 'Median der Entfernung',
			max: 'am weitesten',
			islandAlt: (size: string) =>
				`Karte der 12 Netze auf der Insel, km östlich und nördlich ihrer Südwestecke, jedes nach ${size} skaliert und nach Lebensraum gefärbt und geformt. Die Tabelle darunter nennt jedes Netz.`,
			flywayAlt: (proj: string) =>
				`Karte der 60 Wiederfunde von Norwegen und Finnland bis zum Golf von Guinea, ${proj}, nach Zugstrategie gefärbt und geformt, jeder mit einer Linie zu Skerryholm, mit Ringen alle 1.000 km um die Station. Die Tabelle darunter fasst die Entfernungen zusammen.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let view = $state<View>('flyway');
	let size = $state<Size>('captures');
	let proj = $state<Projection>('lonlat');

	const HABITAT_COLOR: Record<Habitat, string> = {
		dune: 'var(--series-4)',
		reed: 'var(--series-3)',
		garden: 'var(--series-1)',
		scrub: 'var(--series-2)'
	};
	const HABITAT_SHAPE: Record<Habitat, Shape> = {
		dune: 'triangle',
		reed: 'diamond',
		garden: 'circle',
		scrub: 'square'
	};
	const STRATEGY_COLOR: Record<Strategy, string> = {
		resident: 'var(--series-4)',
		'short-distance': 'var(--series-1)',
		'long-distance': 'var(--series-2)'
	};
	const STRATEGY_SHAPE: Record<Strategy, Shape> = {
		resident: 'triangle',
		'short-distance': 'circle',
		'long-distance': 'square'
	};
	const GLYPH: Record<Shape, string> = {
		circle: '●',
		square: '■',
		triangle: '▲',
		diamond: '◆',
		cross: '✚'
	};

	// ---- the island: km east and north, one km the same length both ways ----
	const ISLAND = { x: [0, 3.3], y: [0, 1.45] };
	const value = (n: (typeof NETS)[number]) => (size === 'captures' ? n.captures : n.per100);
	const maxValue = $derived(Math.max(...NETS.map(value)));
	const ranked = $derived([...NETS].sort((a, b) => value(b) - value(a)));

	// ---- the flyway ----
	const byStrategy = STRATEGIES.map((st) => {
		const km = RECOVERIES.filter((r) => r.strategy === st).map((r) => r.km);
		return { st, n: km.length, median: median(km), max: Math.max(...km) };
	});
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.view}
			options={(['island', 'flyway'] as const).map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
		{#if view === 'island'}
			<SegmentedControl
				label={s.size}
				options={(['captures', 'per100'] as const).map((v) => ({ value: v, label: s.sizes[v] }))}
				bind:value={size}
			/>
		{:else}
			<SegmentedControl
				label={s.proj}
				options={PROJECTIONS.map((v) => ({ value: v, label: s.projs[v] }))}
				bind:value={proj}
			/>
		{/if}
	</div>

	{#if view === 'island'}
		<div class="chart">
			<Chart
				height={300}
				margin={{ top: 16, right: 16, bottom: 16, left: 16 }}
				label={s.islandAlt(s.sizes[size])}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const k = Math.min(w / (ISLAND.x[1] - ISLAND.x[0]), h / (ISLAND.y[1] - ISLAND.y[0]))}
					{@const ox = (w - k * ISLAND.x[1]) / 2}
					{@const X = (v: number) => ox + k * v}
					{@const Y = (v: number) => h - k * v}
					<!-- a 1 km scale bar -->
					<g class="scale">
						<line x1={X(0.1)} x2={X(1.1)} y1={Y(0.06)} y2={Y(0.06)} />
						<text x={X(0.6)} y={Y(0.06) - 5} text-anchor="middle">1 km</text>
					</g>
					<Points
						data={NETS.map((n) => ({
							x: X(n.x),
							y: Y(n.y),
							color: HABITAT_COLOR[n.habitat],
							shape: HABITAT_SHAPE[n.habitat],
							r: 3 + 12 * Math.sqrt(value(n) / maxValue)
						}))}
						xScale={linear([0, w], [0, w])}
						yScale={linear([0, h], [0, h])}
						opacity={0.85}
					/>
					{#each NETS as n (n.id)}
						<text
							class="net-label"
							x={X(n.x) + 5 + 12 * Math.sqrt(value(n) / maxValue)}
							y={Y(n.y) - 4}
						>
							{n.id}
						</text>
					{/each}
				{/snippet}
			</Chart>
			<p class="legend muted">
				{#each HABITATS as hb (hb)}
					<span class="key" style:color={HABITAT_COLOR[hb]} aria-hidden="true">
						{GLYPH[HABITAT_SHAPE[hb]]}
					</span>{s.habitats[hb]}
				{/each}
			</p>
		</div>
		<div role="status" class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">{s.net}</th><th scope="col">{s.habitat}</th><th scope="col">
							{s.captures}
						</th><th scope="col">{s.per100}</th>
					</tr>
				</thead>
				<tbody>
					{#each ranked as n (n.id)}
						<tr>
							<th scope="row">{n.id}</th>
							<td>{s.habitats[n.habitat]}</td>
							<td class="num">{n.captures.toLocaleString(lang)}</td>
							<td class="num">{fmt(lang, n.per100, 1)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{:else}
		<div class="chart">
			<Chart
				height={520}
				margin={{ top: 8, right: 8, bottom: 8, left: 8 }}
				label={s.flywayAlt(s.projs[proj])}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const p = projection(proj).fitExtent(
						[
							[30, 20],
							[w - 30, h - 20]
						],
						EXTENT
					)}
					{@const path = geoPath(p)}
					{@const home = p([STATION.lon, STATION.lat])!}
					<defs>
						<clipPath id="flyway-clip"><rect width={w} height={h} /></clipPath>
					</defs>
					<g clip-path="url(#flyway-clip)">
						<path class="land" d={path(land as never) ?? ''} />
						{#each RINGS_KM as km (km)}
							{@const south = p([STATION.lon, STATION.lat - ((km / 6371) * 180) / Math.PI])!}
							<path class="ring" d={path(ring(km)) ?? ''} />
							<text class="ring-label" x={south[0]} y={south[1] - 3} text-anchor="middle">
								{s.km(km)}
							</text>
						{/each}
						{#each RECOVERIES as r (r.ring)}
							<path
								class="flight"
								d={path({
									type: 'LineString',
									coordinates: [
										[STATION.lon, STATION.lat],
										[r.lon, r.lat]
									]
								}) ?? ''}
							/>
						{/each}
						<Points
							data={RECOVERIES.map((r) => {
								const [x, y] = p([r.lon, r.lat])!;
								return {
									x,
									y,
									color: STRATEGY_COLOR[r.strategy],
									shape: STRATEGY_SHAPE[r.strategy]
								};
							})}
							xScale={linear([0, w], [0, w])}
							yScale={linear([0, h], [0, h])}
							r={4}
							opacity={0.9}
						/>
						<text class="star" x={home[0]} y={home[1]} dy="0.35em" text-anchor="middle">★</text>
						<text class="station" x={home[0] + 10} y={home[1] - 8}>{s.station}</text>
					</g>
				{/snippet}
			</Chart>
			<p class="legend muted">
				{#each STRATEGIES as st (st)}
					<span class="key" style:color={STRATEGY_COLOR[st]} aria-hidden="true">
						{GLYPH[STRATEGY_SHAPE[st]]}
					</span>{s.strategies[st]}
				{/each}
			</p>
		</div>
		<div role="status" class="table-wrap">
			<table>
				<thead>
					<tr>
						<th scope="col">{s.strategy}</th><th scope="col">{s.n}</th><th scope="col">
							{s.median}
						</th><th scope="col">{s.max}</th>
					</tr>
				</thead>
				<tbody>
					{#each byStrategy as b (b.st)}
						<tr>
							<th scope="row">{s.strategies[b.st]}</th>
							<td class="num">{b.n}</td>
							<td class="num">{s.km(b.median)}</td>
							<td class="num">{s.km(b.max)}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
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
	.land {
		fill: var(--surface-2);
		stroke: var(--axis);
		stroke-width: 0.6;
	}
	.ring {
		fill: none;
		stroke: var(--grid);
		stroke-width: 1;
		stroke-dasharray: 4 3;
	}
	.ring-label,
	.scale text,
	.net-label {
		font-size: 11px;
		fill: var(--muted);
	}
	.net-label {
		fill: var(--ink-2);
	}
	.scale line {
		stroke: var(--ink-2);
		stroke-width: 2;
	}
	.flight {
		fill: none;
		stroke: var(--muted);
		stroke-width: 0.6;
		opacity: 0.5;
	}
	.star {
		font-size: 18px;
		fill: var(--ink);
	}
	.station {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}
	.legend {
		font-size: 0.8rem;
		margin: 0.25rem 0 0;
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
	.table-wrap {
		overflow-x: auto;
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
	th[scope='col'] {
		color: var(--muted);
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.muted {
		color: var(--muted);
	}
</style>
