<!--
	Tile illustration, 4 phases: one question; three sound charts appear; wires run from the question to
	each; two charts fade and the one that answers the question is picked.
-->
<script lang="ts">
	import { ART_H, ART_W } from '#lib/ui/art.ts';
	import { ArtPhases } from '#lib/ui/artPhases.svelte.ts';

	const art = new ArtPhases(() => 4);
	const p = $derived(art.phase);
	const TY = [12, 48, 84];
	const CHOSEN = 0;
	const BARS = [8, 14, 10, 16];
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<circle class="ink" cx="44" cy="60" r="17" />
	<circle class="dot c2" cx="44" cy="60" r="5.5" />
	{#each TY as y, i (i)}
		<path
			class="line wire t c{i === CHOSEN ? 3 : 1}"
			pathLength="1"
			d="M61,60 C104,60 104,{y + 12} 148,{y + 12}"
			style:stroke-dashoffset={p >= 2 ? 0 : 1}
			style:opacity={p >= 3 && i !== CHOSEN ? 0.2 : 1}
		/>
		<g
			class="t oc"
			style:transform={p >= 1 ? 'none' : 'scale(0)'}
			style:opacity={p >= 3 && i !== CHOSEN ? 0.3 : 1}
		>
			<rect
				class="ink"
				class:lit={p >= 3 && i === CHOSEN}
				x="148"
				{y}
				width="76"
				height="24"
				rx="4"
			/>
			<g class="c1">
				{#if i === 0}
					{#each BARS as b, k (k)}
						<rect class="fill" x={160 + k * 14} y={y + 20 - b} width="9" height={b} rx="1.5" />
					{/each}
				{:else if i === 1}
					<path class="line" d="M158,{y + 17}L174,{y + 9}L190,{y + 14}L204,{y + 6}L214,{y + 9}" />
				{:else}
					{#each BARS as b, k (k)}
						<circle class="dot" cx={162 + k * 14} cy={y + 20 - b} r="3.5" />
					{/each}
				{/if}
			</g>
		</g>
	{/each}
</svg>
