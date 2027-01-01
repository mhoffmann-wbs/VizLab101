<!--
	Tile illustration, 4 phases: a histogram in narrow bins (a dip between two humps); medium bins
	(the dip blurs); three wide bins (one hump); then a dashed outline of the narrow picture behind them.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const f = (x: number) =>
		Math.exp(-0.5 * ((x - 100) / 14) ** 2) + 0.85 * Math.exp(-0.5 * ((x - 140) / 14) ** 2);
	const bins = (n: number) => {
		const w = 200 / n;
		const v = range(n).map(
			(i) => range(8).reduce((s, k) => s + f(20 + (i + (k + 0.5) / 8) * w), 0) / 8
		);
		const top = Math.max(...v);
		return v.map((h, i) => ({ x: 20 + i * w + 0.6, w: w - 1.2, h: (h / top) * 72 }));
	};
	const SETS = [bins(25), bins(10), bins(3)];
	const shown = $derived(Math.min(p, 2));
	const outline = polyline(
		range(51).map((i): [number, number] => [20 + i * 4, BASE - (f(20 + i * 4) / 1.05) * 72])
	);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each SETS as set, s (s)}
		<g class="t" style:opacity={shown === s ? 1 : 0}>
			{#each set as b, i (i)}
				<rect class="fill" x={b.x} y={BASE - b.h} width={b.w} height={b.h} rx="1" />
			{/each}
		</g>
	{/each}
	<path class="t line c2 dashed" d={outline} stroke-width="2" style:opacity={p >= 3 ? 1 : 0} />
	<path class="axis" d="M14,{BASE} H226" />
</svg>
