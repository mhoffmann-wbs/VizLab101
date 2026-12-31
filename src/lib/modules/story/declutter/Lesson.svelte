<!-- Captures per net, cluttered the way matplotlib draws it with one `label` per bar, and six switches
     that each remove one kind of clutter. The axes are drawn here by hand (not with AxisBand/AxisY),
     because they are what the lesson takes apart. A table counts what is left besides the bars. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		CYCLE_COLOR,
		NETS,
		NONE_DONE,
		ONE_COLOR,
		PER_NET,
		STEPS,
		Y,
		elements,
		inventory,
		type Done,
		type Step
	} from './clutter.ts';

	const S = {
		en: {
			remove: 'Remove',
			step: {
				frame: 'the frame',
				grid: 'the grid',
				legend: 'the legend',
				colour: 'a colour per bar',
				ticks: 'the tick marks',
				yaxis: 'the y axis'
			} as Record<Step, string>,
			why: {
				frame: 'The top and right lines frame nothing: no data sits against them.',
				grid: 'Twelve vertical grid lines run between categories, where there is nothing to read off. The horizontal ones help only if your reader needs exact values.',
				legend:
					'The legend repeats the names on the x axis, twelve times, and sends the eye back and forth.',
				colour:
					'Ten colours for twelve nets mean nothing, and N11 has N01’s blue: colour suggests groups that aren’t there. One colour, and colour is free again for what matters.',
				ticks: 'A tick mark points at a category the label already names.',
				yaxis:
					'With twelve bars, the numbers fit on the bars: your reader reads each count instead of estimating it against an axis.'
			} as Record<Step, string>,
			undo: (step: string) => `Back: ${step}.`,
			all: 'Remove all',
			none: 'Start over',
			kinds: [
				'frame lines',
				'grid lines',
				'legend parts',
				'tick marks',
				'y axis or numbers on bars',
				'x axis'
			],
			colours: 'Bar colours',
			total: 'Things on the chart besides the bars',
			yLabel: 'captures',
			xLabel: 'net_id',
			legendTitle: 'net',
			alt: (n: number) =>
				`Bar chart of captures per net, N01 to N12; N01 has the most (851), N06 the fewest (121). ${n} elements besides the bars are drawn.`
		},
		de: {
			remove: 'Entferne',
			step: {
				frame: 'den Rahmen',
				grid: 'das Gitter',
				legend: 'die Legende',
				colour: 'eine Farbe pro Balken',
				ticks: 'die Tick-Striche',
				yaxis: 'die y-Achse'
			} as Record<Step, string>,
			why: {
				frame: 'Die Linien oben und rechts rahmen nichts ein: Keine Daten liegen an ihnen.',
				grid: 'Zwölf senkrechte Gitterlinien laufen zwischen den Kategorien, wo es nichts abzulesen gibt. Die waagerechten helfen nur, wenn dein Leser genaue Werte braucht.',
				legend:
					'Die Legende wiederholt die Namen auf der x-Achse, zwölfmal, und schickt das Auge hin und her.',
				colour:
					'Zehn Farben für zwölf Netze bedeuten nichts, und N11 hat das Blau von N01: Farbe deutet Gruppen an, die es nicht gibt. Eine Farbe, und Farbe ist wieder frei für das, was zählt.',
				ticks: 'Ein Tick-Strich zeigt auf eine Kategorie, die die Beschriftung schon nennt.',
				yaxis:
					'Bei zwölf Balken passen die Zahlen auf die Balken: Dein Leser liest jede Anzahl ab, statt sie an einer Achse zu schätzen.'
			} as Record<Step, string>,
			undo: (step: string) => `Zurück: ${step}.`,
			all: 'Alles entfernen',
			none: 'Von vorn',
			kinds: [
				'Rahmenlinien',
				'Gitterlinien',
				'Teile der Legende',
				'Tick-Striche',
				'y-Achse oder Zahlen auf Balken',
				'x-Achse'
			],
			colours: 'Farben der Balken',
			total: 'Dinge im Diagramm außer den Balken',
			yLabel: 'captures',
			xLabel: 'net_id',
			legendTitle: 'net',
			alt: (n: number) =>
				`Balkendiagramm der Fänge pro Netz, N01 bis N12; N01 hat die meisten (851), N06 die wenigsten (121). Außer den Balken sind ${n} Elemente gezeichnet.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let done = $state<Done>({ ...NONE_DONE });
	let last = $state<{ step: Step; removed: boolean } | null>(null);
	const inv = $derived(inventory(done));
	const total = $derived(elements(inv));
	const rows = $derived([inv.frame, inv.grid, inv.legend, inv.ticks, inv.values, inv.xaxis]);

	function toggle(step: Step) {
		done[step] = !done[step];
		last = { step, removed: done[step] };
	}
	function setAll(on: boolean) {
		for (const st of STEPS) done[st] = on;
		last = null;
	}

	const MARGIN = { top: 12, right: 12, bottom: 44, left: 56 };
	const TICK = 5;
</script>

<div class="lesson">
	<div class="steps">
		{#each STEPS as st (st)}
			<button type="button" class="step" aria-pressed={done[st]} onclick={() => toggle(st)}>
				<span aria-hidden="true">{done[st] ? '✓' : '+'}</span>
				{s.remove}
				{s.step[st]}
			</button>
		{/each}
		<button type="button" class="ghost" onclick={() => setAll(true)}>{s.all}</button>
		<button type="button" class="ghost" onclick={() => setAll(false)}>{s.none}</button>
	</div>

	<Chart
		height={320}
		margin={{ ...MARGIN, top: done.yaxis ? 24 : MARGIN.top }}
		label={s.alt(total)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = band(NETS, [0, w], { padding: 0.2 })}
			{@const y = linear(Y.domain, [h, 0])}
			{@const fmt = (v: number) => v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')}
			<g aria-hidden="true">
				{#if !done.grid}
					{#each Y.ticks as t (t)}
						<line class="grid" x1={0} x2={w} y1={y(t)} y2={y(t)} />
					{/each}
					{#each NETS as n (n)}
						{@const cx = x(n)! + x.bandwidth() / 2}
						<line class="grid" x1={cx} x2={cx} y1={0} y2={h} />
					{/each}
				{/if}

				{#each PER_NET as c (c.net)}
					<rect
						x={x(c.net)}
						y={y(c.n)}
						width={x.bandwidth()}
						height={h - y(c.n)}
						fill={done.colour ? ONE_COLOR : CYCLE_COLOR[c.net]}
					/>
					{#if done.yaxis}
						<text class="value" x={x(c.net)! + x.bandwidth() / 2} y={y(c.n) - 4}>{fmt(c.n)}</text>
					{/if}
				{/each}

				{#if !done.frame}
					<line class="axis" x1={0} x2={w} y1={0} y2={0} />
					<line class="axis" x1={w} x2={w} y1={0} y2={h} />
				{/if}
				<!-- x axis: line, names, title -->
				<line class="axis" x1={0} x2={w} y1={h} y2={h} />
				{#each NETS as n (n)}
					{@const cx = x(n)! + x.bandwidth() / 2}
					{#if !done.ticks}
						<line class="axis" x1={cx} x2={cx} y1={h} y2={h + TICK} />
					{/if}
					<text class="tick-label" x={cx} y={h + TICK + 12}>{n}</text>
				{/each}
				<text class="title" x={w / 2} y={h + 38}>{s.xLabel}</text>
				<!-- y axis: line, ticks, labels, title -->
				{#if !done.yaxis}
					<line class="axis" x1={0} x2={0} y1={0} y2={h} />
					{#each Y.ticks as t (t)}
						{#if !done.ticks}
							<line class="axis" x1={-TICK} x2={0} y1={y(t)} y2={y(t)} />
						{/if}
						<text class="tick-label y" x={-TICK - 3} y={y(t)}>{t}</text>
					{/each}
					<text class="title" transform="translate({-44},{h / 2}) rotate(-90)">{s.yLabel}</text>
				{/if}

				{#if !done.legend}
					{@const rowsN = Math.ceil(NETS.length / 2)}
					{@const lw = 128}
					{@const lh = 26 + rowsN * 15}
					<g transform="translate({w - lw - 8},8)">
						<rect class="legend-box" width={lw} height={lh} rx="3" />
						<text class="legend-title" x={lw / 2} y={15}>{s.legendTitle}</text>
						{#each NETS as n, i (n)}
							{@const col = Math.floor(i / rowsN)}
							{@const row = i % rowsN}
							<rect
								x={8 + col * 60}
								y={22 + row * 15}
								width={16}
								height={9}
								fill={done.colour ? ONE_COLOR : CYCLE_COLOR[n]}
							/>
							<text class="legend-label" x={28 + col * 60} y={30 + row * 15}>{n}</text>
						{/each}
					</g>
				{/if}
			</g>
		{/snippet}
	</Chart>

	<p class="why" aria-live="polite">
		{#if last}
			{last.removed ? s.why[last.step] : s.undo(s.step[last.step])}
		{/if}
	</p>

	<table>
		<tbody>
			{#each s.kinds as k, i (k)}
				<tr class:gone={rows[i] === 0}>
					<th scope="row">{k}</th>
					<td>{rows[i]}</td>
				</tr>
			{/each}
		</tbody>
		<tfoot>
			<tr>
				<th scope="row">{s.total}</th>
				<td>{total}</td>
			</tr>
			<tr class="colours">
				<th scope="row">{s.colours}</th>
				<td>{inv.colours}</td>
			</tr>
		</tfoot>
	</table>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.steps {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		margin-bottom: 0.75rem;
	}
	button {
		font: inherit;
		font-size: 0.9rem;
		padding: 0.3rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		color: var(--ink);
		cursor: pointer;
	}
	.step[aria-pressed='true'] {
		border-color: var(--accent);
		background: var(--surface-2);
		text-decoration: line-through;
	}
	.ghost {
		color: var(--muted);
	}
	.grid {
		stroke: var(--grid);
	}
	.axis {
		stroke: var(--axis);
	}
	text {
		font-size: 0.75rem;
		fill: var(--ink-2);
		text-anchor: middle;
	}
	.tick-label.y {
		text-anchor: end;
		dominant-baseline: middle;
	}
	.title {
		font-size: 0.8rem;
	}
	.value {
		font-weight: 600;
		fill: var(--ink);
	}
	.legend-box {
		fill: var(--surface);
		stroke: var(--border);
		fill-opacity: 0.9;
	}
	.legend-label {
		text-anchor: start;
	}
	.why {
		min-height: 3em;
		font-weight: 600;
		margin: 0.75rem 0;
	}
	table {
		border-collapse: collapse;
		font-size: 0.9rem;
	}
	th,
	td {
		padding: 0.15rem 0.75rem 0.15rem 0;
		text-align: left;
		font-weight: normal;
	}
	td {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	tfoot tr.colours th,
	tfoot tr.colours td {
		font-weight: normal;
		border-top: 0;
		padding-top: 0.6rem;
	}
	tr.gone {
		color: var(--muted);
	}
	tfoot th,
	tfoot td {
		font-weight: 700;
		border-top: 1px solid var(--border);
	}
</style>
