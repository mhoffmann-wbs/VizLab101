<!--
	Tile illustration, 3 phases: each column alone, as ticks along the x and the y axis, looks fine;
	the birds appear as points of mass against wing, a narrow band; two of them sit far off the band
	and turn red, though each of their values lies inside its column's range.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const X0 = 40;
	// [wing, mass] in px from the axes; the band rises, the last two are the errors
	const BIRDS: [number, number][] = [
		[14, 12],
		[26, 18],
		[38, 24],
		[48, 34],
		[60, 38],
		[72, 46],
		[84, 52],
		[96, 60],
		[108, 64],
		[120, 72],
		[132, 76],
		[144, 82],
		[30, 66],
		[128, 20]
	];
	const BAD = (i: number) => i >= BIRDS.length - 2;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M{X0},6V{BASE}H{X0 + 170}" />
	{#each BIRDS as [x, y], i (i)}
		<!-- the two columns alone: a tick per bird on each axis -->
		<path class="line" class:bad={BAD(i) && p >= 2} d="M{X0 + x},{BASE + 4}v8" stroke-width="2" />
		<path class="line" class:bad={BAD(i) && p >= 2} d="M{X0 - 12},{BASE - y}h8" stroke-width="2" />
		<circle
			class="t dot oc"
			class:bad={BAD(i) && p >= 2}
			cx={X0 + x}
			cy={BASE - y}
			r={BAD(i) && p >= 2 ? 5 : 4}
			style:transform={p >= 1 ? 'none' : 'scale(0)'}
			style:transition-delay="{i * 30}ms"
		/>
	{/each}
	<path
		class="t guide"
		d="M{X0 + 6},{BASE - 2}L{X0 + 156},{BASE - 92}"
		style:opacity={p >= 2 ? 1 : 0}
	/>
</svg>
