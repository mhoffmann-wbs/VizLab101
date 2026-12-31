<!-- Captures per month for the 12 nets three ways: one overlay of twelve lines in matplotlib's default
     colours, twelve panels on one shared y axis, or twelve panels with the other eleven nets as grey
     context in each. The panels wrap three or four to a row: three gives a row per habitat. A sentence
     says what each view lets you read. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		HABITAT_OF,
		LINES,
		MONTHS,
		MONTH_NAMES,
		NETS,
		TAB10_OF,
		VIEWS,
		Y_TOP,
		countIn,
		netsIn,
		peak,
		type View
	} from './panels.ts';

	const garden = netsIn('garden').map((n) => countIn(n, 10)!);
	const scrub = netsIn('scrub').map((n) => countIn(n, 10)!);
	const duneMax = Math.max(...netsIn('dune').map((n) => peak(n)[1]));
	const range = (v: number[]) => `${Math.min(...v)}–${Math.max(...v)}`;

	const S = {
		en: {
			view: 'Show',
			views: { overlay: 'One chart', panels: '12 panels', context: '12 panels + grey context' },
			wrap: 'Panels per row',
			habitat: { garden: 'garden', dune: 'dune', reed: 'reed', scrub: 'scrub' },
			say: {
				overlay: `Twelve lines in ten colours: N11 and N12 repeat the blue of N01 and the orange of N02. The October peaks at the top still sort themselves (${garden.join(', ')}), but below 100 the lines knot together. Which of them are the dune nets?`,
				panels: `A panel per net, all on one y axis (0 to ${Y_TOP}), so a height means the same number in every panel. Each line is easy to read on its own; to compare two nets, your eye jumps between panels.`,
				context: `Each panel shows its net in colour and the other eleven in grey behind it. You see the net’s shape and where it sits among the others without jumping: N08 is the top line from May to August, the dune nets run along the bottom of the bundle all season.`
			} as Record<View, string>,
			rows3: `Three to a row, the rows are the habitats. Read down: the garden nets peak in October (${range(garden)}), the scrub nets have the same shape at about half the height (${range(scrub)}), the dune nets stay at ${duneMax} or below, and the reed nets stop after September.`,
			rows4: `Four to a row, the rows mix habitats: the dune net N04 ends the first row next to three garden nets, the reed nets are split over two rows. Same panels, but what lines up beside what has changed.`,
			yLabel: 'captures',
			alt: (view: View, wrap: number) =>
				view === 'overlay'
					? 'Line chart of captures per month for the 12 mist nets, March to November, one colour per net; ten colours, so N11 and N12 repeat N01 and N02. The garden nets N01 to N03 peak in October at 310, 264 and 206; the reed nets N07 to N09 are open only from April to September.'
					: `Twelve small line charts, one per net, ${wrap} per row, all on one y axis from 0 to ${Y_TOP}${view === 'context' ? ', each with its net in colour and the other eleven in grey' : ''}. Garden nets peak in October at ${range(garden)}, scrub nets at ${range(scrub)}, dune nets stay at ${duneMax} or below, reed nets are open April to September.`
		},
		de: {
			view: 'Zeige',
			views: {
				overlay: 'Ein Diagramm',
				panels: '12 Panels',
				context: '12 Panels + grauer Kontext'
			},
			wrap: 'Panels pro Zeile',
			habitat: { garden: 'Garten', dune: 'Düne', reed: 'Schilf', scrub: 'Gebüsch' },
			say: {
				overlay: `Zwölf Linien in zehn Farben: N11 und N12 wiederholen das Blau von N01 und das Orange von N02. Die Oktobergipfel oben sortieren sich noch von selbst (${garden.join(', ')}), aber unter 100 verknoten sich die Linien. Welche davon sind die Dünennetze?`,
				panels: `Ein Panel pro Netz, alle auf einer y-Achse (0 bis ${Y_TOP}), also bedeutet eine Höhe in jedem Panel dieselbe Zahl. Jede Linie ist für sich leicht zu lesen; um zwei Netze zu vergleichen, springt dein Auge zwischen den Panels.`,
				context: `Jedes Panel zeigt sein Netz in Farbe und die anderen elf grau dahinter. Du siehst die Form des Netzes und wo es unter den anderen liegt, ohne zu springen: N08 ist von Mai bis August die oberste Linie, die Dünennetze laufen die ganze Saison am unteren Rand des Bündels.`
			} as Record<View, string>,
			rows3: `Drei pro Zeile, die Zeilen sind die Lebensräume. Lies von oben nach unten: Die Gartennetze haben ihren Gipfel im Oktober (${range(garden)}), die Gebüschnetze dieselbe Form in etwa halber Höhe (${range(scrub)}), die Dünennetze bleiben bei ${duneMax} oder darunter, und die Schilfnetze hören nach September auf.`,
			rows4: `Vier pro Zeile, die Zeilen mischen die Lebensräume: Das Dünennetz N04 beendet die erste Zeile neben drei Gartennetzen, die Schilfnetze sind auf zwei Zeilen verteilt. Dieselben Panels, aber was neben was steht, hat sich geändert.`,
			yLabel: 'Fänge',
			alt: (view: View, wrap: number) =>
				view === 'overlay'
					? 'Liniendiagramm der Fänge pro Monat für die 12 Japannetze, März bis November, eine Farbe pro Netz; zehn Farben, also wiederholen N11 und N12 N01 und N02. Die Gartennetze N01 bis N03 haben ihren Gipfel im Oktober mit 310, 264 und 206; die Schilfnetze N07 bis N09 sind nur von April bis September offen.'
					: `Zwölf kleine Liniendiagramme, eins pro Netz, ${wrap} pro Zeile, alle auf einer y-Achse von 0 bis ${Y_TOP}${view === 'context' ? ', jedes mit seinem Netz in Farbe und den anderen elf in Grau' : ''}. Gartennetze haben ihren Gipfel im Oktober mit ${range(garden)}, Gebüschnetze mit ${range(scrub)}, Dünennetze bleiben bei ${duneMax} oder darunter, Schilfnetze sind von April bis September offen.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const month = (m: number) => MONTH_NAMES[m][lang];

	let view = $state<View>('overlay');
	let wrap = $state<'3' | '4'>('3');
	const cols = $derived(Number(wrap));
	const rows = $derived(NETS.length / cols);

	const PANEL_H = 64;
	const TITLE_H = 18;
	const GAP_X = 10;
	const GAP_Y = 22;
	const GRID = { top: 4, right: 8, bottom: 28, left: 40 };
	const OVERLAY = { top: 12, right: 16, bottom: 32, left: 52 };
	const yTicks = [0, 100, 200, 300];
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.view}
			options={VIEWS.map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
		{#if view !== 'overlay'}
			<SegmentedControl
				label={s.wrap}
				options={(['3', '4'] as const).map((v) => ({ value: v, label: v }))}
				bind:value={wrap}
			/>
		{/if}
	</div>

	{#if view === 'overlay'}
		<Chart height={300} margin={OVERLAY} label={s.alt(view, cols)}>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const x = linear([MONTHS[0] - 0.3, MONTHS.at(-1)! + 0.3], [0, w])}
				{@const y = linear([0, Y_TOP], [h, 0])}
				<AxisY scale={y} innerWidth={w} tickValues={yTicks} label={s.yLabel} grid />
				<AxisX scale={x} innerHeight={h} tickValues={MONTHS} format={month} />
				{#each NETS as n (n)}
					<Line points={LINES[n]} xScale={x} yScale={y} color={TAB10_OF[n]} width={1.75} />
				{/each}
			{/snippet}
		</Chart>
		<Legend items={NETS.map((n) => ({ label: n, color: TAB10_OF[n] }))} />
	{:else}
		<Chart
			height={GRID.top + GRID.bottom + rows * (TITLE_H + PANEL_H) + (rows - 1) * GAP_Y}
			margin={GRID}
			label={s.alt(view, cols)}
		>
			{#snippet children({ innerWidth: w })}
				{@const pw = (w - (cols - 1) * GAP_X) / cols}
				{@const x = linear([MONTHS[0] - 0.3, MONTHS.at(-1)! + 0.3], [0, pw])}
				{@const y = linear([0, Y_TOP], [PANEL_H, 0])}
				{#each NETS as n, i (n)}
					{@const c = i % cols}
					{@const r = Math.floor(i / cols)}
					<g transform="translate({c * (pw + GAP_X)},{r * (TITLE_H + PANEL_H + GAP_Y)})">
						<text class="title" x={0} y={12}>
							{n}
							<tspan class="habitat">{s.habitat[HABITAT_OF[n]]}</tspan>
						</text>
						<g transform="translate(0,{TITLE_H})">
							<rect class="frame" width={pw} height={PANEL_H} />
							{#each yTicks as t (t)}
								<line class="grid" x1={0} x2={pw} y1={y(t)} y2={y(t)} />
								{#if c === 0}
									<text class="tick" x={-5} y={y(t)} dy="0.32em" text-anchor="end">{t}</text>
								{/if}
							{/each}
							{#if r === rows - 1}
								{#each [3, 6, 9] as m (m)}
									<text class="tick" x={x(m)} y={PANEL_H + 13} text-anchor="middle">
										{month(m)}
									</text>
								{/each}
							{/if}
							{#if view === 'context'}
								{#each NETS.filter((o) => o !== n) as o (o)}
									<Line points={LINES[o]} xScale={x} yScale={y} color="var(--axis)" width={1} />
								{/each}
							{/if}
							<Line points={LINES[n]} xScale={x} yScale={y} color="var(--series-1)" width={2} />
						</g>
					</g>
				{/each}
			{/snippet}
		</Chart>
	{/if}

	<p class="say" aria-live="polite">
		{s.say[view]}
		{#if view !== 'overlay'}{wrap === '3' ? s.rows3 : s.rows4}{/if}
	</p>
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
	.title {
		font-size: 0.8rem;
		font-weight: 700;
		fill: var(--ink);
	}
	.habitat {
		font-weight: 400;
		fill: var(--muted);
	}
	.frame {
		fill: none;
		stroke: var(--axis);
	}
	.grid {
		stroke: var(--grid);
	}
	.tick {
		font-size: 0.7rem;
		fill: var(--muted);
	}
	.say {
		min-height: 4.5em;
		font-weight: 600;
		margin: 0.75rem 0 0;
	}
</style>
