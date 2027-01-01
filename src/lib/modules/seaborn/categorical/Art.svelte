<!--
	Tile illustration, 3 phases: four boxes that look alike; they turn into violins, and the last group
	(only four birds) gets the widest one; the dots show how few it really has.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const XS = [38, 88, 138, 188];
	const WIDTH = [11, 13, 12, 22];
	const N = [9, 11, 9, 4];
	// violin outline: half-width follows a bump between y 24 and 90
	function violin(x: number, w: number): string {
		const ys = range(14).map((i) => 22 + i * 5.5);
		const hw = (y: number) => w * Math.exp(-0.5 * ((y - 58) / 16) ** 2) + 1;
		const right = ys.map((y) => `${(x + hw(y)).toFixed(1)},${y.toFixed(1)}`);
		const left = ys.map((y) => `${(x - hw(y)).toFixed(1)},${y.toFixed(1)}`).reverse();
		return 'M' + right.join('L') + 'L' + left.join('L') + 'Z';
	}
	const dot = (g: number, i: number) => {
		const y = 30 + ((i * 37 + g * 13) % 56);
		const dx = (((i * 7 + g * 3) % 9) - 4) * 2.4;
		return [XS[g] + dx, y] as const;
	};
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,100 H226" />
	{#each XS as x, g (g)}
		<g class="c{g === 3 ? 2 : 1}">
			<g class="t" style:opacity={p === 0 ? 1 : 0}>
				<rect class="ink" x={x - 13} y="44" width="26" height="28" rx="2" />
				<path
					class="line"
					d="M{x - 13},58 H{x + 13} M{x},44 V26 M{x},72 V90"
					style="stroke-width: 1.8"
				/>
			</g>
			<path class="t soft" d={violin(x, WIDTH[g])} style:opacity={p >= 1 ? 1 : 0} />
			<path
				class="t line"
				d={violin(x, WIDTH[g])}
				style:opacity={p >= 1 ? 1 : 0}
				style="stroke-width: 1.5"
			/>
			{#each range(N[g]) as i (i)}
				{@const [dx, dy] = dot(g, i)}
				<circle
					class="t dot"
					cx={dx}
					cy={dy}
					r="3"
					style:opacity={p >= 2 ? 1 : 0}
					style:transform={p >= 2 ? 'none' : 'scale(0)'}
				/>
			{/each}
		</g>
	{/each}
</svg>
