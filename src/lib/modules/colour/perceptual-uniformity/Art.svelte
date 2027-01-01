<!--
	Tile illustration, 4 phases: a rainbow (jet) strip; the same strip in grey, lightness up and down (yellow
	brighter than the red end); a viridis strip; its grey version rising evenly.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);

	const N = 12;
	const W = 17;
	const X0 = 16;
	// jet: blue, aqua, green, yellow, orange, red; lightness peaks in the middle
	const JET = [1, 3, 6, 4, 8, 2];
	const jet = (i: number) => {
		const f = (i / (N - 1)) * (JET.length - 1);
		const k = Math.min(Math.floor(f), JET.length - 2);
		return `color-mix(in srgb, var(--series-${JET[k + 1]}) ${(f - k) * 100}%, var(--series-${JET[k]}))`;
	};
	const jetL = (i: number) => 0.25 + 0.6 * Math.sin((Math.PI * (i + 1)) / (N + 1)) ** 2;
	const vir = (i: number) => {
		const t = i / (N - 1);
		return t < 0.5
			? `color-mix(in srgb, var(--series-3) ${t * 200}%, var(--series-7))`
			: `color-mix(in srgb, var(--series-4) ${(t - 0.5) * 200}%, var(--series-3))`;
	};
	const virL = (i: number) => 0.2 + (0.7 * i) / (N - 1);
	const grey = (l: number) => `color-mix(in srgb, var(--surface) ${l * 100}%, var(--ink))`;
	const rows = [
		{ y: 10, fill: jet, on: 0 },
		{ y: 32, fill: (i: number) => grey(jetL(i)), on: 1 },
		{ y: 64, fill: vir, on: 2 },
		{ y: 86, fill: (i: number) => grey(virL(i)), on: 3 }
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each rows as row (row.y)}
		<g class="t" style:opacity={p >= row.on ? 1 : 0}>
			{#each range(N) as i (i)}
				<rect x={X0 + i * W} y={row.y} width={W + 0.5} height="20" style:fill={row.fill(i)} />
			{/each}
		</g>
	{/each}
</svg>
