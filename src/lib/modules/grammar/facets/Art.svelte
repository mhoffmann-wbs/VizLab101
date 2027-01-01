<!--
	Tile illustration, 4 phases: three monthly curves overlaid in one frame (the small one is squashed);
	each gets its own panel side by side; the panels share one y scale, so the small curve stays small;
	each panel gets its own y scale and the shapes show.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);

	const PW = 64;
	const TOP = 22;
	const H = BASE - TOP;
	// three monthly curves, 0..1 of the panel height (free y scale), and their share on a common scale
	const SHAPES = [
		[0.1, 0.3, 0.7, 1, 0.6, 0.3, 0.15],
		[0.1, 0.2, 0.4, 0.6, 0.9, 1, 0.5],
		[0.6, 1, 0.8, 0.5, 0.3, 0.2, 0.1]
	];
	const SHARE = [0.35, 0.55, 1];
	const paths = SHAPES.map((s) =>
		polyline(s.map((v, i) => [(i / (s.length - 1)) * PW, BASE - v * H] as [number, number]))
	);
	const panelX = (k: number) => 12 + k * (PW + 10);
	const tf = (k: number) => {
		const split = p >= 1;
		const sy = p >= 3 ? 1 : SHARE[k];
		const sx = split ? 1 : 204 / PW;
		const dx = split ? panelX(k) : 12;
		return `translate(${dx}px, ${BASE * (1 - sy)}px) scale(${sx}, ${sy})`;
	};
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis t" d="M12,{BASE} H216 M12,{BASE} V{TOP - 6}" style:opacity={p === 0 ? 1 : 0} />
	{#each range(3) as k (k)}
		<path
			class="axis t"
			d="M{panelX(k)},{BASE} h{PW} M{panelX(k)},{BASE} v-{H + 6}"
			style:opacity={p >= 1 ? 1 : 0}
		/>
		<path
			class="line t c{k + 1}"
			d={paths[k]}
			vector-effect="non-scaling-stroke"
			style:transform-box="view-box"
			style:transform-origin="0 0"
			style:transform={tf(k)}
		/>
	{/each}
</svg>
