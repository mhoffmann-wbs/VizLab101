<!--
	Tile illustration, 3 phases: nine net lines in nine colours, no one stands out; all of them go grey;
	the one that matters turns orange, wider, on top, with a dot at its end.
-->
<script lang="ts">
	import { ART_H, ART_W, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	const N = 9;
	const HERO = 4;
	const X = (i: number) => 14 + i * 24;
	// line k: a rising season with its own slope and wobble (hand-written formula)
	const yAt = (k: number, i: number, lead = 0) =>
		96 - (10 + k * 3.2 + lead) * (i / 8) * 1.7 - 5 * Math.sin(i * 1.3 + k * 2.1) - k;
	const path = (k: number, lead = 0) => polyline(range(9).map((i) => [X(i), yAt(k, i, lead)]));
	const colours = range(N).map((k) => `var(--series-${(k % 8) + 1})`);
	const grey = 'color-mix(in srgb, var(--ink-2) 45%, transparent)';
	const others = range(N).filter((k) => k !== HERO);
	const heroPath = path(HERO, 24);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M8,100 H214 M8,100 V8" />
	{#each others as k (k)}
		<path
			class="line t"
			d={path(k)}
			style:--c={p >= 1 ? grey : colours[k]}
			style:stroke-width="2"
		/>
	{/each}
	<path
		class="line t"
		d={heroPath}
		style:--c={p >= 2 ? 'var(--series-2)' : colours[HERO]}
		style:stroke-width={p >= 2 ? 4 : 2}
	/>
	<circle
		class="dot t oc"
		cx={X(8)}
		cy={yAt(HERO, 8, 24)}
		r="5"
		style:--c="var(--series-2)"
		style:transform={p >= 2 ? 'none' : 'scale(0)'}
	/>
</svg>
