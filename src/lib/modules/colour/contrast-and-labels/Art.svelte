<!--
	Tile illustration, 3 phases: a viridis-like heatmap; a number (a small bar) written in black on every cell
	vanishes on the dark ones; the better of black and white for each cell stays readable everywhere.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	const COLS = 6;
	const ROWS = 4;
	const W = 30;
	const H = 20;
	const X0 = 24;
	const Y0 = 12;
	const val = (r: number, c: number) => ((r * 2 + c * 3) % 24) / 23;
	// viridis-like: violet, aqua, yellow
	const ramp = (t: number) =>
		t < 0.5
			? `color-mix(in srgb, var(--series-3) ${t * 200}%, var(--series-7))`
			: `color-mix(in srgb, var(--series-4) ${(t - 0.5) * 200}%, var(--series-3))`;
	const light = (t: number) => t > 0.45;
	const black = 'color-mix(in srgb, black 90%, transparent)';
	const white = 'color-mix(in srgb, white 95%, transparent)';
	const cells = range(ROWS).flatMap((r) => range(COLS).map((c) => ({ r, c, t: val(r, c) })));
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each cells as { r, c, t } (r * COLS + c)}
		<rect
			class="t"
			x={X0 + c * (W + 2)}
			y={Y0 + r * (H + 2)}
			width={W}
			height={H}
			rx="3"
			style:fill={ramp(t)}
		/>
		<rect
			class="t"
			x={X0 + c * (W + 2) + 8}
			y={Y0 + r * (H + 2) + 7}
			width="14"
			height="6"
			rx="3"
			style:fill={p >= 2 ? (light(t) ? black : white) : black}
			style:opacity={p >= 1 ? 1 : 0}
		/>
	{/each}
</svg>
