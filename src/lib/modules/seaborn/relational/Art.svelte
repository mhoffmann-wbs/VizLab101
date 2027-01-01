<!--
	Tile illustration, 3 phases: grey dots of equal size; hue maps fat to light-to-dark, so the lean birds
	almost vanish; size maps sex to area, so one group looks far bigger.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	// [x, y, fat 0..1, male]
	const D: [number, number, number, boolean][] = [
		[28, 88, 0.05, false],
		[44, 80, 0.3, false],
		[58, 90, 0.1, false],
		[72, 70, 0.5, false],
		[88, 76, 0.15, false],
		[100, 58, 0.7, true],
		[116, 66, 0.4, false],
		[128, 48, 0.9, true],
		[144, 60, 0.2, true],
		[158, 40, 1, true],
		[172, 52, 0.6, false],
		[186, 32, 0.85, true],
		[200, 44, 0.08, false],
		[214, 26, 0.95, true]
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,104 H226 M14,104 V8" />
	{#each D as [x, y, fat, male], i (i)}
		<g class="t oc" style:transform={p >= 2 && male ? 'scale(1.9)' : 'none'}>
			<circle
				class="t dot c1"
				cx={x}
				cy={y}
				r="4"
				style:opacity={p >= 1 ? 0.12 + 0.88 * fat : 1}
				style:--c={p === 0 ? 'var(--ink-2)' : undefined}
			/>
		</g>
	{/each}
</svg>
