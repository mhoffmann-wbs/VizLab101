<!--
	Tile illustration, 4 phases: the same chart on a screen and on a sheet of paper; on the screen a
	hover label names a bird; on paper the label is missing (crossed out); a title, a highlight and
	a note carry the finding on paper.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const PTS: [number, number][] = [
		[16, 66],
		[26, 58],
		[34, 64],
		[44, 50],
		[52, 56],
		[60, 40]
	];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<!-- screen -->
	<rect class="ink" x="10" y="14" width="100" height="74" rx="5" />
	<rect class="ink" x="44" y="92" width="32" height="6" rx="3" />
	<g transform="translate(22 14)">
		{#each PTS as [x, y] (x)}
			<circle class="dot c1" cx={x} cy={y} r="4" style:opacity="0.6" />
		{/each}
		<circle class="dot bad" cx="72" cy="20" r="5" />
	</g>
	<g class="t" style:opacity={p >= 1 ? 1 : 0} style:transform={p >= 1 ? 'none' : 'translateY(5px)'}>
		<rect class="ink lit" x="60" y="44" width="42" height="18" rx="4" />
		<rect class="fill c2" x="66" y="50" width="26" height="4" rx="2" />
		<rect class="fill c2" x="66" y="56" width="16" height="3" rx="1.5" style:opacity="0.6" />
	</g>
	<!-- paper -->
	<g transform="translate(128 0)">
		<rect class="ink" x="0" y="8" width="100" height="100" rx="3" />
		<g transform="translate(6 22)">
			{#each PTS as [x, y] (x)}
				<circle class="dot c1" cx={x} cy={y} r="4" style:opacity="0.6" />
			{/each}
			<circle class="dot bad" cx="72" cy="20" r="5" />
		</g>
		<path class="axis" d="M8,94 H92" />
		<!-- the missing label -->
		<g class="t" style:opacity={p === 2 ? 1 : 0}>
			<rect class="ghost" x="50" y="44" width="42" height="18" rx="4" />
			<path class="line bad" d="M56,46 L86,60 M86,46 L56,60" stroke-width="2" />
		</g>
		<!-- title and note -->
		<rect
			class="t ox fill c2"
			x="10"
			y="14"
			width="60"
			height="6"
			rx="3"
			style:transform={p >= 3 ? 'none' : 'scaleX(0)'}
		/>
		<circle
			class="ghost c2 t oc"
			cx="78"
			cy="42"
			r="10"
			style:opacity={p >= 3 ? 1 : 0}
			style:transform={p >= 3 ? 'none' : 'scale(1.8)'}
		/>
		<path
			class="line wire c2"
			d="M74,52 L66,70 H92"
			pathLength="1"
			style:stroke-dashoffset={p >= 3 ? 0 : 1}
			stroke-width="1.5"
		/>
		<rect
			class="t fill c2"
			x="72"
			y="74"
			width="20"
			height="4"
			rx="2"
			style:opacity={p >= 3 ? 1 : 0}
		/>
	</g>
</svg>
