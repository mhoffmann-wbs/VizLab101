<!--
	Tile illustration, 3 phases: one impossible bird stands off a cloud; its hover label holds two
	short rows (wing, mass); the label grows to five rows that name the bird (ring, time, ringer).
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const CLOUD: [number, number][] = [
		[20, 92],
		[30, 84],
		[38, 90],
		[46, 78],
		[54, 86],
		[62, 72],
		[70, 80],
		[78, 66],
		[30, 70],
		[48, 96]
	];
	const ROWS = [0, 1, 2, 3, 4];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M12,104 H100 M12,104 V12" />
	{#each CLOUD as [x, y] (x + ':' + y)}
		<circle class="dot c1" cx={x} cy={y} r="4" style:opacity="0.55" />
	{/each}
	<circle class="dot bad" cx="86" cy="22" r="5.5" />
	<g class="t" style:opacity={p >= 1 ? 1 : 0}>
		<path class="line" d="M92,26 L112,40" style="--c: var(--ink-2)" stroke-width="1.5" />
		<rect class="t otop ink" x="112" y="24" width="112" height="24" rx="5" />
		<rect
			class="t otop ink"
			x="112"
			y="24"
			width="112"
			height="74"
			rx="5"
			style:opacity={p >= 2 ? 1 : 0}
			style:transform={p >= 2 ? 'none' : 'scaleY(0.33)'}
		/>
		{#each ROWS as r (r)}
			<rect
				class="t fill"
				class:c1={r < 2}
				class:c2={r >= 2}
				x="122"
				y={34 + r * 14}
				width={[48, 34, 60, 42, 52][r]}
				height="5"
				rx="2.5"
				style:opacity={r < 2 || p >= 2 ? 1 : 0}
			/>
		{/each}
	</g>
</svg>
