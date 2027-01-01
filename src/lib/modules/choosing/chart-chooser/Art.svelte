<!--
	Tile illustration, 4 phases: three columns as chips (a number, a category, a date); the number alone
	gives a histogram; number plus category gives bars; date plus number gives a line.
-->
<script lang="ts">
	import { ART_H, ART_W, polyline } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const CY = [22, 58, 94];
	// which phases light each chip
	const LIT = [(q: number) => q >= 1, (q: number) => q === 2, (q: number) => q === 3];
	const HIST = [10, 24, 42, 58, 40, 22, 8];
	const BARS = [58, 40, 24, 12];
	const LINE = polyline([
		[96, 80],
		[116, 70],
		[136, 74],
		[156, 50],
		[176, 40],
		[196, 30],
		[216, 22]
	]);
	const show = (k: number) => (p === k + 1 ? 1 : 0);
	const grow = (k: number) => (p === k + 1 ? 'none' : 'scaleY(0.3)');
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each CY as y, i (i)}
		<g class="c{i + 1}">
			<circle class="fill" cx="32" cy={y} r="10" />
			<circle
				class="line t"
				cx="32"
				cy={y}
				r="15"
				style:--c="var(--ink-2)"
				style:opacity={LIT[i](p) ? 1 : 0}
			/>
		</g>
	{/each}
	<path class="axis" d="M84,12 V100 H230" />
	<g
		class="t c1"
		style:opacity={show(0)}
		style:transform={grow(0)}
		style:transform-origin="50% 100%"
	>
		{#each HIST as h, k (k)}
			<rect class="fill" x={94 + k * 19} y={100 - h} width="17" height={h} rx="1.5" />
		{/each}
	</g>
	<g
		class="t c2"
		style:opacity={show(1)}
		style:transform={grow(1)}
		style:transform-origin="50% 100%"
	>
		{#each BARS as h, k (k)}
			<rect class="fill" x={98 + k * 34} y={100 - h} width="24" height={h} rx="2" />
		{/each}
	</g>
	<g
		class="t c3"
		style:opacity={show(2)}
		style:transform={grow(2)}
		style:transform-origin="50% 100%"
	>
		<path class="line" d={LINE} />
	</g>
</svg>
