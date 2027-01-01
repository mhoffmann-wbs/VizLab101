<!--
	Tile illustration, 2 phases: eight small panels in one row, as wide as the dimension line says (red);
	col_wrap folds them into two rows of four, and each panel can be bigger.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 2);
	const p = $derived(art.phase);
	const wide = (i: number) => ({ x: 10 + i * 28, y: 42 });
	const folded = (i: number) => ({ x: 14 + (i % 4) * 56, y: 8 + Math.floor(i / 4) * 52 });
	const Y = [18, 12, 15, 5, 10, 3];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(8) as i (i)}
		{@const a = wide(i)}
		{@const b = folded(i)}
		{@const q = p >= 1 ? b : a}
		<g class="t c{(i % 3) + 1}" style:transform="translate({q.x}px, {q.y}px)">
			<g
				class="t"
				style:transform={p >= 1 ? 'scale(2.0, 1.8)' : 'none'}
				style:transform-origin="0 0"
				style="transform-box: view-box"
			>
				<rect class="ink" x="0" y="0" width="24" height="24" rx="2" style="stroke-width: 1" />
				<path
					class="line"
					d="M3,{4 + Y[i % 6]} L9,{4 + Y[(i + 2) % 6]} L15,{4 + Y[(i + 4) % 6]} L21,{4 +
						Y[(i + 1) % 6]}"
					style="stroke-width: 1.5"
				/>
			</g>
		</g>
	{/each}
	<g class="t bad" style:opacity={p === 0 ? 1 : 0}>
		<path
			class="line"
			d="M10,82 H230 M14,78 L10,82 L14,86 M226,78 L230,82 L226,86"
			style="stroke-width: 1.5"
		/>
	</g>
</svg>
