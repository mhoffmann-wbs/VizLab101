<!--
	Tile illustration, 3 phases: six lines tangled in one frame; the same lines split into a panel each
	on a shared scale; the other five lines stay behind each panel in grey, for context.
-->
<script lang="ts">
	import { ART_H, ART_W, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const N = 6;
	// series k as a path in the full frame (x 12–228, y 10–100)
	const lines = range(N).map((k) =>
		polyline(
			range(9).map((i): [number, number] => {
				const t = i / 8;
				const f =
					0.5 + 0.3 * Math.sin(6.28 * t * (0.7 + 0.25 * k) + k * 1.3) + 0.1 * Math.cos(k + i);
				return [12 + t * 216, 96 - f * 80];
			})
		)
	);
	const PW = 68;
	const PH = 40;
	const sx = PW / 216;
	const sy = PH / 90;
	const px = (k: number) => 12 + (k % 3) * 74;
	const py = (k: number) => 10 + Math.floor(k / 3) * 52;
	const tx = (k: number) => px(k) - sx * 12;
	const ty = (k: number) => py(k) - sy * 10;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each range(N) as j (j)}
		{#each range(N) as k (k)}
			{#if k !== j}
				<path
					class="t line"
					style="--c: var(--axis); stroke-width: 1.2; vector-effect: non-scaling-stroke"
					d={lines[k]}
					transform="translate({tx(j)},{ty(j)}) scale({sx},{sy})"
					style:opacity={p >= 2 ? 0.7 : 0}
				/>
			{/if}
		{/each}
	{/each}
	{#each range(N) as k (k)}
		<rect
			class="t axis"
			x={px(k)}
			y={py(k)}
			width={PW}
			height={PH}
			rx="3"
			style:opacity={p >= 1 ? 1 : 0}
		/>
		<path
			class="t line c{k + 1}"
			style="vector-effect: non-scaling-stroke"
			d={lines[k]}
			style:transform-box="view-box"
			style:transform-origin="0 0"
			style:transform={p >= 1 ? `translate(${tx(k)}px, ${ty(k)}px) scale(${sx}, ${sy})` : 'none'}
		/>
	{/each}
</svg>
