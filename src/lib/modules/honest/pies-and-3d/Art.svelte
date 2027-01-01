<!--
	Tile illustration, 3 phases: a tilted pie with a rim, three wedges (the front one looks biggest); the pie
	turns and another wedge comes to the front; it gives way to three sorted bars, longest first.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 3);
	const p = $derived(art.phase);
	const SHARE = [0.34, 0.36, 0.3];
	const R = 40;
	const wedge = (a0: number, a1: number) => {
		const pt = (a: number) => `${(R * Math.cos(a)).toFixed(1)},${(R * Math.sin(a)).toFixed(1)}`;
		return `M0,0 L${pt(a0)} A${R},${R} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1)} Z`;
	};
	const wedges = SHARE.map((s, i) => {
		const a0 = SHARE.slice(0, i).reduce((a, b) => a + b, 0) * 2 * Math.PI;
		return wedge(a0, a0 + s * 2 * Math.PI);
	});
	const ORDER = [1, 0, 2];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<g
		class="t"
		style:opacity={p >= 2 ? 0 : 1}
		style:transform="translate(70px, 56px) scale({p >= 2 ? 0.8 : 1})"
	>
		<ellipse
			class="fill"
			style="--c: var(--ink-2)"
			cx="0"
			cy="8"
			rx={R}
			ry={R * 0.55}
			opacity="0.5"
		/>
		<g transform="scale(1, 0.55)">
			<g class="t oc" style:transform="rotate({p >= 1 ? 150 : 0}deg)">
				{#each wedges as d, i (i)}
					<path class="fill c{i + 1}" {d} stroke="var(--surface)" stroke-width="1.5" />
				{/each}
			</g>
		</g>
	</g>
	{#each ORDER as k, r (k)}
		<rect
			class="t ox fill c{k + 1}"
			x="74"
			y={24 + r * 22}
			width="110"
			height="14"
			rx="4"
			style:transform="scaleX({p >= 2 ? SHARE[k] * 2.7 : 0})"
		/>
	{/each}
	<path class="axis" d="M72,18 V86" />
</svg>
