<!--
	Tile illustration, 5 phases: one ratio of 1 : 2 drawn five ways, a row per phase (position, length,
	angle, area, colour); beside each row a bar for how accurately it is read, shrinking row by row.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 5);
	const p = $derived(art.phase);
	const CY = (i: number) => 14 + i * 20;
	const ACC = [100, 84, 62, 44, 30];
	function wedge(cx: number, cy: number, r: number, deg: number): string {
		const a = (deg * Math.PI) / 180;
		return `M${cx},${cy}L${cx + r},${cy}A${r},${r} 0 0 0 ${(cx + r * Math.cos(a)).toFixed(1)},${(cy - r * Math.sin(a)).toFixed(1)}Z`;
	}
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(5) as i (i)}
		<g
			class="t c1"
			style:opacity={p >= i ? 1 : 0}
			style:transform={p >= i ? 'none' : 'translate(-12px, 0)'}
		>
			{#if i === 0}
				<path class="axis" style:stroke-width="1" d="M20,{CY(i)} H104" />
				<circle class="dot" cx="50" cy={CY(i)} r="4.5" />
				<circle class="dot" cx="80" cy={CY(i)} r="4.5" />
			{:else if i === 1}
				<rect class="fill" x="20" y={CY(i) - 8} width="30" height="6" rx="1.5" />
				<rect class="fill" x="20" y={CY(i) + 2} width="60" height="6" rx="1.5" />
			{:else if i === 2}
				<path class="fill" d={wedge(34, CY(i), 9, 60)} />
				<path class="fill" d={wedge(74, CY(i), 9, 120)} />
			{:else if i === 3}
				<circle class="fill" cx="34" cy={CY(i)} r="5" />
				<circle class="fill" cx="74" cy={CY(i)} r="7.07" />
			{:else}
				<rect
					class="fill"
					style:fill-opacity="0.35"
					x="24"
					y={CY(i) - 7}
					width="22"
					height="14"
					rx="2"
				/>
				<rect
					class="fill"
					style:fill-opacity="0.75"
					x="64"
					y={CY(i) - 7}
					width="22"
					height="14"
					rx="2"
				/>
			{/if}
		</g>
		<rect
			class="fill t ox c2"
			x="126"
			y={CY(i) - 4}
			width={ACC[i] * 0.9}
			height="8"
			rx="2"
			style:transform={p >= i ? 'none' : 'scaleX(0)'}
		/>
	{/each}
</svg>
