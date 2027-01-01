<!--
	Tile illustration, 3 phases: one panel with the season's points; it splits into nine panels
	(facet_col, every month at once); the same nine months as a stack of frames with a play button
	(animation_frame, one at a time).
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	// one point per panel, moving up and right through the season
	const PT = range(9).map((i) => [4 + ((i * 5) % 9), 20 - ((i * 7) % 17) * 0.5 - i]);
	const CELL = 24;
	const gx = (i: number) => 12 + (i % 3) * (CELL + 4);
	const gy = (i: number) => 14 + Math.floor(i / 3) * (CELL + 4);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<!-- one big panel, at rest folded into the nine -->
	<rect
		class="t oc ink"
		x="12"
		y="14"
		width="80"
		height="80"
		rx="4"
		style:opacity={p === 0 ? 1 : 0}
		style:transform={p === 0 ? 'none' : 'scale(0.9)'}
	/>
	{#each range(9) as i (i)}
		<g
			class="t oc"
			style:opacity={p === 0 ? 0.0 : 1}
			style:transform={p === 0 ? 'scale(1.6)' : 'none'}
		>
			<rect class="ink" x={gx(i)} y={gy(i)} width={CELL} height={CELL} rx="3" />
			<circle class="dot c3" cx={gx(i) + PT[i][0]} cy={gy(i) + PT[i][1]} r="3" />
		</g>
	{/each}
	{#each range(9) as i (i)}
		<circle
			class="dot c3 t"
			cx={12 + 6 + ((i * 9) % 70)}
			cy={24 + ((i * 37) % 60)}
			r="3.5"
			style:opacity={p === 0 ? 1 : 0}
		/>
	{/each}
	<!-- frames -->
	<g
		class="t"
		style:opacity={p >= 2 ? 1 : 0}
		style:transform={p >= 2 ? 'none' : 'translateX(-14px)'}
	>
		{#each range(4) as k (k)}
			<rect
				class="ink"
				x={142 + (3 - k) * 7}
				y={16 + k * 6}
				width="64"
				height="64"
				rx="4"
				style:opacity={1 - k * 0.0}
			/>
		{/each}
		<circle class="dot c3" cx="182" cy="44" r="4" />
		<path class="fill c2" d="M164,90 L164,106 L178,98 Z" />
		<path class="line c2" d="M186,98 H224" stroke-width="2" />
		<circle class="fill c2" cx="200" cy="98" r="3.5" />
	</g>
</svg>
