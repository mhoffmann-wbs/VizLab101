<!--
	Tile illustration, 3 phases: three months as stacked bars (different totals, so the shares are hard
	to read); every bar stretches to 100 %; the segments split into grouped bars side by side.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	// three months, three strategies (bottom to top when stacked)
	const V = [
		[14, 26, 10],
		[30, 22, 16],
		[12, 14, 44]
	];
	const STEP = 22;
	const colX = (k: number) => 18 + k * 74;
	const below = (k: number, s: number) => V[k].slice(0, s).reduce((a, b) => a + b, 0);
	const factor = (k: number) => 88 / V[k].reduce((a, b) => a + b, 0);
	function xf(k: number, s: number): string {
		if (p >= 2) return 'translate(0px, 0px) scaleY(1)';
		const f = p >= 1 ? factor(k) : 1;
		return `translate(${-s * STEP}px, ${-below(k, s) * f}px) scaleY(${f})`;
	}
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M10,100 H232" />
	{#each V as col, k (k)}
		{#each col as h, s (s)}
			<rect
				class="fill t c{s + 1}"
				x={colX(k) + s * STEP}
				y={100 - h}
				width="20"
				height={h}
				rx="2"
				style:transform-origin="50% 100%"
				style:transform={xf(k, s)}
			/>
		{/each}
	{/each}
</svg>
