<!-- Coordinates: the 365 days of 2026 counted by wind direction, as bars (Cartesian) or wedges (polar),
     in alphabetical or compass order. The facts say what x and y become and how many of the eight
     pairs of compass neighbours sit side by side; the chips show the order with the pairs that are
     split. Below, the chart the engine draws and its Altair code. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { codegen } from '#lib/gg/codegen/index.ts';
	import { render } from '#lib/gg/render.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import {
		COMPASS,
		COORDS,
		ORDERS,
		START,
		neighbours,
		specOf,
		type Coord,
		type Order
	} from './coordinates.ts';

	const S = {
		en: {
			coord: 'Coordinates',
			coords: { cartesian: 'Cartesian', polar: 'polar' } satisfies Record<Coord, string>,
			order: 'Order',
			orders: { alphabetical: 'alphabetical', compass: 'compass' } satisfies Record<Order, string>,
			x: 'x (wind_dir) becomes',
			y: 'y (count) becomes',
			xIs: {
				cartesian: 'a place from left to right',
				polar: 'an angle, clockwise from the top'
			} satisfies Record<Coord, string>,
			yIs: {
				cartesian: 'the height of a bar',
				polar: 'the length of a wedge from the centre'
			} satisfies Record<Coord, string>,
			pairs: 'compass neighbours side by side',
			of: (n: number) => `${n} of 8`,
			sequence: 'The directions in drawing order',
			wrap: 'back to the first',
			split: 'neighbours in the sky, apart on the chart',
			none: 'none',
			say: {
				cartesianalphabetical:
					'Eight bars in the order every library gives text: alphabetical. E stands next to N, NW next to S. The heights are right, but only 3 of the 8 pairs of neighbouring directions stand side by side.',
				cartesiancompass:
					'The compass order, N to NW. Each bar now stands next to its neighbours in the sky, except one pair: NW and N, 45° apart, sit at the two ends of the axis. The hump in the middle is the south-west and west: 168 of the 365 days.',
				polaralphabetical:
					'The same bars bent round a circle, still in alphabetical order. A circle has no ends, so every wedge has two neighbours, but mostly the wrong ones: E points up, where north belongs, and W touches E. In a rose the angle looks like a direction, so a wrong order misleads more than on bars.',
				polarcompass:
					'Compass order round the circle: N at the top, E on the right. The angle is now the wind’s own direction, and all 8 pairs of neighbours touch, NW and N included. The rose points where the wind came from: south-west and west, 168 of the 365 days.'
			},
			code: 'This chart in Altair'
		},
		de: {
			coord: 'Koordinaten',
			coords: { cartesian: 'kartesisch', polar: 'polar' } satisfies Record<Coord, string>,
			order: 'Reihenfolge',
			orders: { alphabetical: 'alphabetisch', compass: 'Kompass' } satisfies Record<Order, string>,
			x: 'x (wind_dir) wird',
			y: 'y (count) wird',
			xIs: {
				cartesian: 'ein Platz von links nach rechts',
				polar: 'ein Winkel, im Uhrzeigersinn von oben'
			} satisfies Record<Coord, string>,
			yIs: {
				cartesian: 'die Höhe eines Balkens',
				polar: 'die Länge eines Keils vom Mittelpunkt aus'
			} satisfies Record<Coord, string>,
			pairs: 'Kompass-Nachbarn nebeneinander',
			of: (n: number) => `${n} von 8`,
			sequence: 'Die Richtungen in Zeichenreihenfolge',
			wrap: 'zurück zur ersten',
			split: 'am Himmel benachbart, im Diagramm getrennt',
			none: 'keine',
			say: {
				cartesianalphabetical:
					'Acht Balken in der Reihenfolge, die jede Bibliothek Text gibt: alphabetisch. E steht neben N, NW neben S. Die Höhen stimmen, aber nur 3 der 8 Paare benachbarter Richtungen stehen nebeneinander.',
				cartesiancompass:
					'Die Kompass-Reihenfolge, N bis NW. Jeder Balken steht jetzt neben seinen Nachbarn am Himmel, bis auf ein Paar: NW und N, 45° auseinander, stehen an den beiden Enden der Achse. Der Buckel in der Mitte ist Südwest und West: 168 der 365 Tage.',
				polaralphabetical:
					'Dieselben Balken um einen Kreis gebogen, noch alphabetisch. Ein Kreis hat keine Enden, also hat jeder Keil zwei Nachbarn, aber meist die falschen: E zeigt nach oben, wo Norden hingehört, und W berührt E. In einer Rose sieht der Winkel wie eine Richtung aus, also führt eine falsche Reihenfolge hier mehr in die Irre als bei Balken.',
				polarcompass:
					'Kompass-Reihenfolge rund um den Kreis: N oben, E rechts. Der Winkel ist jetzt die Richtung des Windes selbst, und alle 8 Nachbarpaare berühren sich, NW und N eingeschlossen. Die Rose zeigt, woher der Wind kam: aus Südwest und West, 168 der 365 Tage.'
			},
			code: 'Dieses Diagramm in Altair'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let coord = $state<Coord>(START.coord);
	let order = $state<Order>(START.order);
	const spec = $derived(specOf(coord, order));
	const rendered = $derived(render(spec));
	const code = $derived.by(() => {
		const g = codegen(spec, 'altair');
		return g.ok ? g.code : '';
	});

	/** The directions as the chart draws them (left to right, or clockwise from the top). */
	const drawn = $derived(rendered.x.domain as string[]);
	const together = $derived(neighbours(drawn, coord));
	/** The compass pairs (N–NE, …, NW–N) that the chart puts apart. */
	const apart = $derived(
		COMPASS.map((d, i) => [d, COMPASS[(i + 1) % COMPASS.length]] as const).filter(
			([a, b]) => !together.some(([p, q]) => (p === a && q === b) || (p === b && q === a))
		)
	);
	/** Does the chip after position i (or the wrap after the last) join two compass neighbours? */
	const joins = (i: number) => {
		const [a, b] = [drawn[i], drawn[(i + 1) % drawn.length]];
		return together.some(([p, q]) => p === a && q === b);
	};
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.coord}</span>
		<SegmentedControl
			label={s.coord}
			options={COORDS.map((v) => ({ value: v, label: s.coords[v] }))}
			bind:value={coord}
		/>
		<span class="ctl-label" aria-hidden="true">{s.order}</span>
		<SegmentedControl
			label={s.order}
			options={ORDERS.map((v) => ({ value: v, label: s.orders[v] }))}
			bind:value={order}
		/>
	</div>

	<dl class="facts">
		<dt>{s.x}</dt>
		<dd>{s.xIs[coord]}</dd>
		<dt>{s.y}</dt>
		<dd>{s.yIs[coord]}</dd>
		<dt>{s.pairs}</dt>
		<dd><strong>{s.of(together.length)}</strong></dd>
		<dt>{s.split}</dt>
		<dd>{apart.length ? apart.map(([a, b]) => `${a}–${b}`).join(', ') : s.none}</dd>
	</dl>

	<!-- The order as chips; a solid joint between two compass neighbours, a gap where the chart splits. -->
	<ol class="sequence" aria-label={s.sequence}>
		{#each drawn as d, i (d)}
			<li class="chip">{d}</li>
			{#if i < drawn.length - 1}
				<li class="joint" class:joined={joins(i)} aria-hidden="true"></li>
			{/if}
		{/each}
		{#if coord === 'polar'}
			<li class="joint" class:joined={joins(drawn.length - 1)} aria-hidden="true"></li>
			<li class="wrap">↺ {drawn[0]} ({s.wrap})</li>
		{/if}
	</ol>

	<p class="say" aria-live="polite">{s.say[`${coord}${order}` as const]}</p>
	<GGChart {rendered} {lang} height={coord === 'polar' ? 340 : 300} />
	<OpenInBuilder {spec} {lang} />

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
		max-width: 30rem;
		margin-bottom: 0.75rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.facts {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.2rem 0.8rem;
		margin: 0 0 0.6rem;
		font-size: 0.85rem;
	}
	.facts dt {
		color: var(--muted);
	}
	.facts dd {
		margin: 0;
	}
	.sequence {
		list-style: none;
		padding: 0;
		margin: 0 0 0.5rem;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		row-gap: 0.35rem;
		font-size: 0.85rem;
	}
	.chip {
		min-width: 2.2rem;
		padding: 0.15rem 0.4rem;
		text-align: center;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		font-variant-numeric: tabular-nums;
	}
	/* Between two chips: a solid bar where they are compass neighbours, a dotted gap where not. */
	.joint {
		width: 0.9rem;
		border-top: 2px dotted var(--muted);
	}
	.joint.joined {
		border-top: 3px solid var(--series-1);
	}
	.wrap {
		margin-left: 0.3rem;
		color: var(--muted);
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
</style>
