<!--
	Tile illustration, 3 phases: twelve wind-direction bars on a flat axis; the same bars bent round a circle
	as wedges; the last wedge now touches the first, so the two ends are marked.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);

	const V = [34, 22, 16, 12, 10, 14, 22, 32, 40, 46, 42, 36];
	const N = V.length;
	const CX = 120;
	const CY = 58;
	const R0 = 8;
	const wedge = (i: number) => {
		const a0 = (i / N) * 2 * Math.PI - Math.PI / 2 + 0.03;
		const a1 = ((i + 1) / N) * 2 * Math.PI - Math.PI / 2 - 0.03;
		const r1 = R0 + V[i] * 1.0;
		const pt = (r: number, a: number) =>
			`${(CX + r * Math.cos(a)).toFixed(1)},${(CY + r * Math.sin(a)).toFixed(1)}`;
		return `M${pt(R0, a0)}L${pt(r1, a0)}A${r1},${r1} 0 0 1 ${pt(r1, a1)}L${pt(R0, a1)}A${R0},${R0} 0 0 0 ${pt(R0, a0)}Z`;
	};
	const end = (i: number) => i === 0 || i === N - 1;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<g class="t" style:opacity={p === 0 ? 1 : 0}>
		<path class="axis" d="M20,{BASE} H220 M20,{BASE} V10" />
		{#each range(N) as i (i)}
			<rect
				class="fill c1"
				x={26 + i * 16}
				y={BASE - V[i] * 1.6}
				width="13"
				height={V[i] * 1.6}
				rx="2"
			/>
		{/each}
	</g>
	<g class="t oc" style:opacity={p >= 1 ? 1 : 0} style:transform={p >= 1 ? 'none' : 'scale(0.3)'}>
		<circle class="axis" cx={CX} cy={CY} r={R0 + 50} stroke-dasharray="3 4" />
		{#each range(N) as i (i)}
			<path class="t fill {p >= 2 && end(i) ? 'c2' : 'c1'}" d={wedge(i)} />
		{/each}
	</g>
</svg>
