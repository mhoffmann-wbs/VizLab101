<!-- Three lines (captures per day by migration strategy, 7-day means) in a library's default palette
     or seaborn's "colorblind" one, seen with normal colour vision, protanopia or deuteranopia
     (simulated). The three pairs of colours show how far apart they look (CIEDE2000); a table gives the
     closest pair for every palette and vision, and a switch replaces the legend by labels at the
     lines. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { DAYS, MONTH_STARTS, monthLabel } from '../../choosing/change-over-time/days.ts';
	import {
		HARD,
		LINES,
		PALETTE_LABELS,
		PALETTE_NAMES,
		PEAKS,
		STRATEGIES,
		VISIONS,
		closest,
		pairs,
		seen,
		type PaletteName,
		type Strategy,
		type Vision
	} from './seen.ts';

	const S = {
		en: {
			palette: 'Palette',
			vision: 'Vision',
			labels: 'Labels',
			legend: 'Legend',
			direct: 'At the lines',
			visions: { normal: 'Normal', protanopia: 'Protanopia', deuteranopia: 'Deuteranopia' },
			strategy: {
				'long-distance': 'long-distance',
				resident: 'resident',
				'short-distance': 'short-distance'
			},
			mean: 'captures per day (7-day mean)',
			pairsTitle: 'The three colours as seen, pair by pair (ΔE: CIEDE2000)',
			hard: 'hard to tell apart',
			tableTitle: 'The closest pair, every palette and vision',
			tableNote: `⚠ below ${HARD}: hard to tell apart on thin lines. Pick a cell to view it.`,
			show: (p: string, v: string) => `Show ${p}, ${v}`,
			say: (n: number, a: string, b: string, v: string, direct: boolean) =>
				n < HARD
					? `${v}: ${a} and ${b} differ by only ΔE ${n.toFixed(1)}. ` +
						(direct
							? 'The labels at the lines still say which is which.'
							: 'The legend can’t tell you which of the two lines is which. Switch the labels to “At the lines”.')
					: `${v}: the closest pair, ${a} and ${b}, still differs by ΔE ${n.toFixed(1)}.`,
			alt: (p: string, v: string) =>
				`Line chart of captures per day through the season by migration strategy (7-day means), in the ${p} palette as seen with ${v.toLowerCase()} colour vision. Short-distance migrants peak at 95 a day on 13 October, long-distance migrants at 28 on 27 August, residents stay below 5.`
		},
		de: {
			palette: 'Palette',
			vision: 'Farbsehen',
			labels: 'Beschriftung',
			legend: 'Legende',
			direct: 'An den Linien',
			visions: { normal: 'Normal', protanopia: 'Protanopie', deuteranopia: 'Deuteranopie' },
			strategy: {
				'long-distance': 'Langstrecke',
				resident: 'Standvogel',
				'short-distance': 'Kurzstrecke'
			},
			mean: 'Fänge pro Tag (7-Tage-Mittel)',
			pairsTitle: 'Die drei Farben, wie sie gesehen werden, Paar für Paar (ΔE: CIEDE2000)',
			hard: 'kaum zu unterscheiden',
			tableTitle: 'Das ähnlichste Paar, für jede Palette und jedes Farbsehen',
			tableNote: `⚠ unter ${HARD}: auf dünnen Linien kaum zu unterscheiden. Wähle eine Zelle, um sie anzuzeigen.`,
			show: (p: string, v: string) => `${p}, ${v} anzeigen`,
			say: (n: number, a: string, b: string, v: string, direct: boolean) =>
				n < HARD
					? `${v}: ${a} und ${b} unterscheiden sich nur um ΔE ${n.toFixed(1).replace('.', ',')}. ` +
						(direct
							? 'Die Beschriftung an den Linien sagt trotzdem, welche welche ist.'
							: 'Die Legende kann dir nicht sagen, welche der beiden Linien welche ist. Stell die Beschriftung auf „An den Linien“.')
					: `${v}: Das ähnlichste Paar, ${a} und ${b}, unterscheidet sich immer noch um ΔE ${n.toFixed(1).replace('.', ',')}.`,
			alt: (p: string, v: string) =>
				`Liniendiagramm der Fänge pro Tag über die Saison nach Zugstrategie (7-Tage-Mittel), in der Palette ${p}, wie sie bei Farbsehen „${v}“ erscheint. Kurzstreckenzieher erreichen am 13. Oktober 95 pro Tag, Langstreckenzieher am 27. August 28, Standvögel bleiben unter 5.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = (v: number) => (lang === 'de' ? v.toFixed(1).replace('.', ',') : v.toFixed(1));

	let palette = $state<PaletteName>('matplotlib');
	let vision = $state<Vision>('protanopia');
	let labels = $state<'legend' | 'direct'>('legend');

	const colours = $derived(seen(palette, vision));
	const pairList = $derived(pairs(palette, vision));
	const worst = $derived(closest(palette, vision));
	const TABLE = Object.fromEntries(
		PALETTE_NAMES.map((p) => [p, Object.fromEntries(VISIONS.map((v) => [v, closest(p, v).dE]))])
	) as Record<PaletteName, Record<Vision, number>>;

	const LAST = DAYS.length - 1;
	const MARGIN = { top: 16, right: 16, bottom: 32, left: 52 };
	const name = (st: Strategy) => s.strategy[st];
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.palette}
			options={PALETTE_NAMES.map((p) => ({ value: p, label: PALETTE_LABELS[p][lang] }))}
			bind:value={palette}
		/>
		<SegmentedControl
			label={s.vision}
			options={VISIONS.map((v) => ({ value: v, label: s.visions[v] }))}
			bind:value={vision}
		/>
		<SegmentedControl
			label={s.labels}
			options={[
				{ value: 'legend', label: s.legend },
				{ value: 'direct', label: s.direct }
			]}
			bind:value={labels}
		/>
	</div>

	<Chart
		height={280}
		margin={MARGIN}
		label={s.alt(PALETTE_LABELS[palette][lang], s.visions[vision])}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([0, LAST], [0, w])}
			{@const y = linear([0, 100], [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={[0, 20, 40, 60, 80, 100]} label={s.mean} grid />
			<AxisX
				scale={x}
				innerHeight={h}
				tickValues={MONTH_STARTS}
				format={(i) => monthLabel(i, lang)}
			/>
			{#each STRATEGIES as st (st)}
				<Line points={LINES[st]} xScale={x} yScale={y} color={colours[st]} />
			{/each}
			{#if labels === 'direct'}
				{#each STRATEGIES as st (st)}
					{@const px = x(PEAKS[st].x)}
					{@const py = y(PEAKS[st].y)}
					<!-- Above the peak, or beside it (left) when that would leave the plot. -->
					{#if py < 24}
						<text class="direct" x={px - 8} y={py + 10} text-anchor="end">{name(st)}</text>
					{:else}
						<text class="direct" x={px} y={py - 8} text-anchor="middle">{name(st)}</text>
					{/if}
				{/each}
			{/if}
		{/snippet}
	</Chart>
	{#if labels === 'legend'}
		<Legend items={STRATEGIES.map((st) => ({ label: name(st), color: colours[st] }))} />
	{/if}

	<p class="say" aria-live="polite">
		{s.say(worst.dE, name(worst.a), name(worst.b), s.visions[vision], labels === 'direct')}
	</p>

	<h3>{s.pairsTitle}</h3>
	<ul class="pairs">
		{#each pairList as p (p.a + p.b)}
			<li class:hard={p.dE < HARD}>
				<span class="chip" style:background={colours[p.a]}></span>
				<span class="chip" style:background={colours[p.b]}></span>
				<span>{name(p.a)} / {name(p.b)}: <strong>ΔE {fmt(p.dE)}</strong></span>
				{#if p.dE < HARD}<span class="flag">⚠ {s.hard}</span>{/if}
			</li>
		{/each}
	</ul>

	<h3 id="cvd-table">{s.tableTitle}</h3>
	<table aria-labelledby="cvd-table">
		<thead>
			<tr>
				<th scope="col">{s.palette}</th>
				{#each VISIONS as v (v)}<th scope="col">{s.visions[v]}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each PALETTE_NAMES as p (p)}
				<tr>
					<th scope="row">{PALETTE_LABELS[p][lang]}</th>
					{#each VISIONS as v (v)}
						{@const n = TABLE[p][v]}
						<td class:current={p === palette && v === vision}>
							<button
								type="button"
								aria-label={s.show(PALETTE_LABELS[p][lang], s.visions[v])}
								aria-pressed={p === palette && v === vision}
								onclick={() => {
									palette = p;
									vision = v;
								}}
							>
								{fmt(n)}{n < HARD ? ' ⚠' : ''}
							</button>
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
	<p class="note">{s.tableNote}</p>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.direct {
		font-size: 0.8rem;
		font-weight: 600;
		fill: var(--ink);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3;
	}
	.say {
		min-height: 3em;
		font-weight: 600;
		margin: 0.75rem 0;
	}
	h3 {
		font-size: 0.9rem;
		margin: 1rem 0 0.4rem;
	}
	.pairs {
		list-style: none;
		padding: 0;
		margin: 0;
		display: grid;
		gap: 0.3rem;
	}
	.pairs li {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.chip {
		display: inline-block;
		width: 1.6rem;
		height: 0.9rem;
		border-radius: 2px;
	}
	.chip + .chip {
		margin-left: -0.4rem;
	}
	.flag {
		font-weight: 600;
		color: var(--ink);
	}
	table {
		border-collapse: collapse;
		font-size: 0.85rem;
		font-variant-numeric: tabular-nums;
		width: 100%;
		max-width: 36rem;
	}
	th,
	td {
		padding: 0.15rem 0.4rem;
		border-bottom: 1px solid var(--border);
		text-align: right;
	}
	th[scope='row'],
	thead th:first-child {
		text-align: left;
		font-weight: 500;
	}
	td button {
		font: inherit;
		color: inherit;
		background: none;
		border: 1px solid transparent;
		border-radius: 4px;
		padding: 0.1rem 0.35rem;
		cursor: pointer;
	}
	td button:hover {
		border-color: var(--border);
	}
	td.current button {
		border-color: var(--ink);
		font-weight: 700;
	}
	.note {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.4rem 0 0;
	}
</style>
