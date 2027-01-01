<!--
	Tile illustration, 4 phases: two lines on twin y axes cross at a point; the right axis is stretched and the
	crossing moves; it is squeezed and the crossing moves again; two panels on one x axis cross nowhere.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, polyline, range } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const xs = range(13).map((i) => 20 + i * 16);
	const cap = xs.map((x, i): [number, number] => [
		x,
		86 - 64 * Math.exp(-(((i - 8) / 2.6) ** 2)) - 6 * Math.sin(i)
	]);
	const tmp = xs.map((x, i): [number, number] => [x, 88 - 50 * Math.exp(-(((i - 6) / 3.2) ** 2))]);
	// the right axis: temperature scaled about the baseline by k
	const K = [1, 1.5, 0.6, 1];
	function cross(k: number): [number, number] {
		for (let i = 0; i < 12; i++) {
			const d0 = cap[i][1] - (BASE - k * (BASE - tmp[i][1]));
			const d1 = cap[i + 1][1] - (BASE - k * (BASE - tmp[i + 1][1]));
			if (d0 * d1 <= 0) {
				const t = d0 / (d0 - d1 || 1);
				return [cap[i][0] + t * 16, cap[i][1] + t * (cap[i + 1][1] - cap[i][1])];
			}
		}
		return [cap[6][0], cap[6][1]];
	}
	const X = $derived(cross(K[Math.min(p, 2)]));
	const view = (ty: number, k: number) => `translate(0px, ${ty}px) scale(1, ${k})`;
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<path class="axis" d="M14,8 V{BASE} M226,8 V{BASE}" />
	<path class="axis" d="M8,{BASE} H232" />
	<path
		class="t line c1"
		style="vector-effect: non-scaling-stroke"
		d={polyline(cap)}
		style:transform-box="view-box"
		style:transform-origin="0 0"
		style:transform={p >= 3 ? view(6, 0.4) : 'none'}
	/>
	<path
		class="t line c2"
		d={polyline(tmp)}
		style="vector-effect: non-scaling-stroke"
		style:transform-box="view-box"
		style:transform-origin="0 0"
		style:transform={p >= 3 ? view(58, 0.4) : view(BASE * (1 - K[p]), K[p])}
	/>
	<circle
		class="t ink lit"
		r="5"
		style:transform="translate({X[0]}px, {X[1]}px)"
		style:opacity={p >= 3 ? 0 : 1}
	/>
	<path class="t guide" d="M14,54 H226" style:opacity={p >= 3 ? 1 : 0} />
</svg>
