<!--
	Tile illustration, 3 phases: eight species as vertical bars in alphabetical order (one to find);
	the bars sort by value; turned into horizontal bars with name stubs, the target reads at a glance.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const H = [30, 62, 18, 80, 44, 54, 26, 70];
	const NAME = [26, 18, 30, 22, 28, 16, 24, 20];
	const TARGET = 5;
	const ORDER = H.map((_, i) => i).sort((a, b) => H[b] - H[a]);
	const slot = (i: number) => ORDER.indexOf(i);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each H as h, i (i)}
		<g class="t c{i === TARGET ? 2 : 1}" style:opacity={p >= 2 ? 0 : 1}>
			<rect
				class="fill t"
				x={18 + i * 26}
				y={100 - h}
				width="18"
				height={h}
				rx="2"
				style:transform={p >= 1 ? `translate(${(slot(i) - i) * 26}px, 0)` : 'none'}
			/>
		</g>
		<g class="c{i === TARGET ? 2 : 1}">
			<rect class="cell" x="14" y={12 + slot(i) * 11} width={NAME[i]} height="6" rx="2" />
			<rect
				class="fill t ox"
				x="52"
				y={11 + slot(i) * 11}
				width={H[i] * 2.2}
				height="8"
				rx="2"
				style:transform={p >= 2 ? 'none' : 'scaleX(0)'}
			/>
		</g>
	{/each}
	<path class="axis t" d="M14,100 H232" style:opacity={p >= 2 ? 0 : 1} />
	<path class="axis t" d="M50,8 V100" style:opacity={p >= 2 ? 1 : 0} />
</svg>
