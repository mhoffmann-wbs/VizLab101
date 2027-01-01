<!--
	Tile illustration, 3 phases: a pile of opaque dots (a big cloud of small birds, a small one of thrushes,
	about as heavy); transparency shows the dense core and the thin thrush cloud; hexagons count them.
-->
<script lang="ts">
	import { ART_H, ART_W, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	function cloud(n: number, cx: number, cy: number, s: number, sy: number, shift: number) {
		return range(n).map((i) => {
			const u = (i + 0.5) / n;
			const r = s * Math.sqrt(-2 * Math.log(1 - u * 0.97));
			const a = i * 2.39996 + shift;
			return [cx + r * Math.cos(a) * 1.3, cy + r * Math.sin(a) * sy] as [number, number];
		});
	}
	const SMALL = cloud(64, 84, 62, 12, 1, 0);
	const THRUSH = cloud(10, 190, 58, 9, 1, 1);
	const DOTS = [
		...SMALL.map(([x, y]) => ({ x, y, c: 1 })),
		...THRUSH.map(([x, y]) => ({ x, y, c: 2 }))
	];

	// hexagonal bins: count each dot into its nearest centre
	const R = 7;
	const DX = R * Math.sqrt(3);
	const DY = R * 1.5;
	const centres = range(9).flatMap((j) =>
		range(19).map((i) => ({ x: 20 + i * DX + (j % 2) * (DX / 2), y: 20 + j * DY, n: [0, 0] }))
	);
	for (const d of DOTS) {
		let best = centres[0];
		let bd = Infinity;
		for (const c of centres) {
			const dd = (c.x - d.x) ** 2 + (c.y - d.y) ** 2;
			if (dd < bd) {
				bd = dd;
				best = c;
			}
		}
		best.n[d.c - 1]++;
	}
	const MAX = Math.max(...centres.map((c) => c.n[0] + c.n[1]));
	const HEXES = centres
		.filter((c) => c.n[0] + c.n[1] > 0)
		.map((c) => ({
			c: c.n[1] > c.n[0] ? 2 : 1,
			o: 0.18 + (0.82 * (c.n[0] + c.n[1])) / MAX,
			d:
				'M' +
				range(6)
					.map((k) => {
						const a = (Math.PI / 180) * (30 + 60 * k);
						return `${(c.x + (R - 0.6) * Math.cos(a)).toFixed(1)},${(c.y + (R - 0.6) * Math.sin(a)).toFixed(1)}`;
					})
					.join('L') +
				'Z'
		}));
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	{#each HEXES as h, i (i)}
		<path class="fill t c{h.c}" d={h.d} style:fill-opacity={h.o} style:opacity={p >= 2 ? 1 : 0} />
	{/each}
	{#each DOTS as d, i (i)}
		<circle
			class="dot t c{d.c}"
			cx={d.x}
			cy={d.y}
			r="5"
			style:opacity={p >= 2 ? 0 : p === 1 ? 0.3 : 1}
		/>
	{/each}
</svg>
