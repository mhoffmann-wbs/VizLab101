<!--
	Tile illustration, 4 phases: an empty 5 × 5 grid (ten pairs); the upper triangle fills with
	correlations (strong in one cell); the lower triangle draws each pair's cloud; one cell turns
	orange, the pair that hides a curve.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const S = 17;
	const X0 = 120 - (5 * S) / 2;
	const Y0 = 17;
	// r of the upper-triangle cells (row, col), as opacity; negative ones use the second colour
	const R: Record<string, number> = {
		'0,1': 0.9,
		'0,2': 0.25,
		'0,3': -0.15,
		'0,4': 0.1,
		'1,2': 0.35,
		'1,3': -0.3,
		'1,4': 0.15,
		'2,3': -0.55,
		'2,4': 0.2,
		'3,4': 0.1
	};
	const cells = range(25).map((i) => ({ r: Math.floor(i / 5), c: i % 5 }));
	const HOT = '3,1';
	// three dots in a lower-triangle cell, a line whose slope follows the pair's r
	const dots = (r: number, c: number) => {
		const v = R[`${c},${r}`] ?? 0;
		return [0, 1, 2].map(
			(k) => [3 + k * 4.5, 8 - v * (k * 3 - 3) - (k - 1) * 0.0] as [number, number]
		);
	};
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each cells as { r, c } (r * 5 + c)}
		{@const v = R[`${r},${c}`]}
		<g transform="translate({X0 + c * S} {Y0 + r * S})">
			<rect class="ghost" x="0" y="0" width={S - 2} height={S - 2} rx="2.5" />
			{#if r < c}
				<rect
					class="t fill"
					class:c1={v >= 0}
					class:c2={v < 0}
					x="0"
					y="0"
					width={S - 2}
					height={S - 2}
					rx="2.5"
					style:opacity={p >= 1 ? 0.15 + Math.abs(v) * 0.85 : 0}
				/>
			{:else if r > c}
				<g class="t" class:c2={`${r},${c}` === HOT && p >= 3} style:opacity={p >= 2 ? 1 : 0}>
					{#each dots(r, c) as [dx, dy] (dx)}
						<circle class="fill" cx={dx + 0.5} cy={dy + 1} r="1.8" />
					{/each}
				</g>
				{#if `${r},${c}` === HOT}
					<rect
						class="t hot"
						x="0"
						y="0"
						width={S - 2}
						height={S - 2}
						rx="2.5"
						style:opacity={p >= 3 ? 1 : 0}
					/>
				{/if}
			{/if}
		</g>
	{/each}
</svg>
