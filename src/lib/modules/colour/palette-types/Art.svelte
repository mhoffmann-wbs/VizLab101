<!--
	Tile illustration, 4 phases: three small calendars of grey cells; the first gets a sequential ramp
	(captures per day), the second a diverging palette around a neutral middle (wind east or west), the third
	categorical colours (the leading group).
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);

	const COLS = 5;
	const ROWS = 5;
	const S = 11;
	const GAP = 2;
	const GW = COLS * (S + GAP) - GAP;
	const GX = [17, 89, 161];
	const Y0 = 22;
	// a value for every day, 0..1 (hand-written pattern)
	const val = (r: number, c: number) => (((r * 5 + c) * 7 + r * c) % 11) / 10;
	const seq = (t: number) => `color-mix(in srgb, var(--series-1) ${15 + t * 85}%, var(--surface))`;
	const div = (t: number) =>
		t < 0.5
			? `color-mix(in srgb, var(--series-2) ${(0.5 - t) * 200}%, var(--surface))`
			: `color-mix(in srgb, var(--series-1) ${(t - 0.5) * 200}%, var(--surface))`;
	const cat = (t: number) => `var(--series-${[3, 7, 2][Math.floor(t * 2.99)]})`;
	const grey = 'color-mix(in srgb, var(--ink-2) 22%, transparent)';
	const fns = [seq, div, cat];
	const cells = range(ROWS).flatMap((r) => range(COLS).map((c) => ({ r, c, t: val(r, c) })));
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each fns as fn, g (g)}
		{#each cells as { r, c, t } (r * COLS + c)}
			<rect
				class="t"
				x={GX[g] + c * (S + GAP)}
				y={Y0 + r * (S + GAP)}
				width={S}
				height={S}
				rx="2.5"
				style:fill={p > g ? fn(t) : grey}
			/>
		{/each}
		<rect
			class="axis t"
			x={GX[g] - 5}
			y={Y0 - 6}
			width={GW + 10}
			height={GW + 12}
			rx="6"
			style:opacity={p > g ? 1 : 0.5}
		/>
	{/each}
</svg>
