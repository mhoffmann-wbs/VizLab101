<!--
	Tile illustration, 3 phases: six nets ranked by raw captures, the busiest (orange) on top; divided by
	days the bars shrink and the ranking reshuffles; divided by metre-hours it falls further, another net wins.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	// value of net k under each measure (net 0 is the busiest); relative bar length
	const V = [
		[1, 0.9, 0.8, 0.7, 0.6, 0.5],
		[0.55, 0.85, 0.5, 0.95, 0.65, 0.7],
		[0.35, 0.6, 0.75, 0.55, 0.95, 0.8]
	];
	const rank = (m: number, k: number) => V[m].filter((v) => v > V[m][k]).length;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M22,8 V112" />
	{#each range(6) as k (k)}
		<rect
			class="t ox fill"
			x="22"
			y="10"
			width="200"
			height="12"
			rx="3"
			style:--c={k === 0 ? 'var(--series-2)' : 'var(--series-1)'}
			style:opacity={k === 0 ? 1 : 0.6}
			style:transform="translate(0px, {rank(p, k) * 17}px) scaleX({V[p][k]})"
		/>
	{/each}
</svg>
