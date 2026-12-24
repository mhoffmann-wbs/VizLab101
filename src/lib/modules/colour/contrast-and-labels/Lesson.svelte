<!-- Captures per net and month (April–September) as a viridis heatmap with every value written in its
     cell. You pick the rule for the text colour (all black, all white, seaborn's, plotly.js's, or the
     better of black and white) and see each label's contrast: cells below 4.5:1 get a dashed frame, and
     a second chart puts every cell at its luminance against its label's contrast. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Points from '#lib/viz/Points.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import RuleY from '#lib/viz/RuleY.svelte';
	import { band, linear, log } from '#lib/viz/scales.ts';
	import {
		AA_TEXT,
		PLOTLY_DARK,
		SEABORN_DARK,
		luminance,
		switchLuminance,
		toHex,
		type TextRule
	} from '#lib/viz/contrast.ts';
	import {
		CELLS,
		MONTHS,
		NETS,
		background,
		cellLuminance,
		labelColor,
		ratio,
		summary,
		type Cell
	} from './cells.ts';

	const S = {
		en: {
			rule: 'Text colour',
			rules: {
				black: 'Black',
				white: 'White',
				seaborn: 'seaborn',
				plotly: 'plotly',
				best: 'Black or white'
			} as Record<TextRule, string>,
			month: 'month',
			months: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
			monthNames: ['April', 'May', 'June', 'July', 'August', 'September'],
			white: 'white',
			black: 'black',
			grey: (hex: string) => `dark grey ${hex}`,
			says: {
				black: 'Every label in black: readable on the light cells, lost on the dark ones.',
				white: 'Every label in white: readable on the dark cells, lost on the light ones.',
				seaborn: `seaborn’s rule: dark grey (${SEABORN_DARK}) where the cell’s luminance is above 0.408, white below.`,
				plotly: `plotly.js’s rule: white or dark grey (${PLOTLY_DARK}), whichever contrasts more with the cell.`,
				best: 'The better of black and white for each cell: black above a luminance of 0.179, white below.'
			} as Record<TextRule, string>,
			count: (below: number, large: number) =>
				below === 0
					? 'Every label reaches 4.5:1.'
					: `${below} of 72 labels are below 4.5:1${large ? `, ${large} of them below 3:1` : ', none below 3:1'}.`,
			cell: (
				c: string,
				value: number,
				hex: string,
				lum: string,
				text: string,
				r: string,
				ok: boolean
			) =>
				`${c}: ${value} ${value === 1 ? 'bird' : 'birds'}. Cell ${hex} (luminance ${lum}), text ${text}: ${r}:1${ok ? '' : ', below 4.5:1'}.`,
			heatAlt: (rule: string, below: number) =>
				`Heatmap of captures per net (N01 to N12) and month (April to September) in viridis, every count written in its cell, text colour: ${rule}. ${below} of 72 labels are below a contrast of 4.5:1 and have a dashed frame. Use the arrow keys to move between cells.`,
			curveAlt: (rule: string) =>
				`Line chart: the contrast of a label against its cell’s luminance (0 to 1), for white and for dark text, with the 72 cells as points on the curve the rule “${rule}” picks; a line marks 4.5:1, hollow points are below it.`,
			lumAxis: 'luminance of the cell',
			ratioAxis: 'contrast of the label',
			whiteText: 'white text',
			darkText: 'dark text',
			switchAt: 'switch',
			gridRole: 'heatmap, arrow keys move between cells'
		},
		de: {
			rule: 'Textfarbe',
			rules: {
				black: 'Schwarz',
				white: 'Weiß',
				seaborn: 'seaborn',
				plotly: 'plotly',
				best: 'Schwarz oder Weiß'
			} as Record<TextRule, string>,
			month: 'Monat',
			months: ['Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep'],
			monthNames: ['April', 'Mai', 'Juni', 'Juli', 'August', 'September'],
			white: 'weiß',
			black: 'schwarz',
			grey: (hex: string) => `dunkelgrau ${hex}`,
			says: {
				black:
					'Alle Beschriftungen schwarz: lesbar auf den hellen Zellen, verloren auf den dunklen.',
				white: 'Alle Beschriftungen weiß: lesbar auf den dunklen Zellen, verloren auf den hellen.',
				seaborn: `Die Regel von seaborn: dunkelgrau (${SEABORN_DARK}), wo die Leuchtdichte der Zelle über 0,408 liegt, sonst weiß.`,
				plotly: `Die Regel von plotly.js: weiß oder dunkelgrau (${PLOTLY_DARK}), je nachdem, was stärker mit der Zelle kontrastiert.`,
				best: 'Für jede Zelle das Bessere von Schwarz und Weiß: schwarz über einer Leuchtdichte von 0,179, sonst weiß.'
			} as Record<TextRule, string>,
			count: (below: number, large: number) =>
				below === 0
					? 'Jede Beschriftung erreicht 4,5:1.'
					: `${below} von 72 Beschriftungen liegen unter 4,5:1${large ? `, ${large} davon unter 3:1` : ', keine unter 3:1'}.`,
			cell: (
				c: string,
				value: number,
				hex: string,
				lum: string,
				text: string,
				r: string,
				ok: boolean
			) =>
				`${c}: ${value} ${value === 1 ? 'Vogel' : 'Vögel'}. Zelle ${hex} (Leuchtdichte ${lum}), Text ${text}: ${r}:1${ok ? '' : ', unter 4,5:1'}.`,
			heatAlt: (rule: string, below: number) =>
				`Heatmap der Fänge pro Netz (N01 bis N12) und Monat (April bis September) in viridis, jede Zahl steht in ihrer Zelle, Textfarbe: ${rule}. ${below} von 72 Beschriftungen liegen unter einem Kontrast von 4,5:1 und haben einen gestrichelten Rahmen. Mit den Pfeiltasten wechselst du die Zelle.`,
			curveAlt: (rule: string) =>
				`Liniendiagramm: der Kontrast einer Beschriftung gegen die Leuchtdichte ihrer Zelle (0 bis 1), für weißen und für dunklen Text, mit den 72 Zellen als Punkten auf der Kurve, die die Regel „${rule}“ wählt; eine Linie markiert 4,5:1, hohle Punkte liegen darunter.`,
			lumAxis: 'Leuchtdichte der Zelle',
			ratioAxis: 'Kontrast der Beschriftung',
			whiteText: 'weißer Text',
			darkText: 'dunkler Text',
			switchAt: 'Wechsel',
			gridRole: 'Heatmap, Pfeiltasten wechseln die Zelle'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const num = (v: number, digits: number) =>
		v.toLocaleString(lang, { minimumFractionDigits: digits, maximumFractionDigits: digits });

	let rule = $state<TextRule>('black');
	const sum = $derived(summary(rule));

	/** The cell the sentence below is about: the one you picked under this rule, or the rule's worst. */
	let picked = $state<{ rule: TextRule; cell: Cell } | undefined>(undefined);
	const cell = $derived(picked?.rule === rule ? picked.cell : sum.worst);
	const pick = (c: Cell | undefined) => {
		if (c) picked = { rule, cell: c };
	};

	const colourName = (hex: string) =>
		hex === '#ffffff' ? s.white : hex === '#000000' ? s.black : s.grey(hex);
	const where = (c: Cell) => `${c.net}, ${s.monthNames[MONTHS.indexOf(c.month)]}`;
	const cellSay = $derived.by(() => {
		const bg = background(cell, rule);
		const hex = typeof bg === 'string' ? bg : toHex(bg);
		const r = ratio(cell, rule);
		return s.cell(
			where(cell),
			cell.value,
			hex,
			num(luminance(bg), 2),
			colourName(labelColor(cell, rule)),
			num(r, 2),
			r >= AA_TEXT
		);
	});

	/** Arrow keys move the picked cell; the grid is one tab stop. */
	function onkey(e: KeyboardEvent) {
		const dx = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		const dy = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
		if (!dx && !dy) return;
		e.preventDefault();
		const i = Math.min(MONTHS.length - 1, Math.max(0, MONTHS.indexOf(cell.month) + dx));
		const j = Math.min(NETS.length - 1, Math.max(0, NETS.indexOf(cell.net) + dy));
		pick(CELLS.find((c) => c.month === MONTHS[i] && c.net === NETS[j]));
	}

	// ---- the curves: contrast of white and of the rule's dark text against the cell's luminance ----
	const GRID = Array.from({ length: 201 }, (_, i) => i / 200);
	const DARK: Record<TextRule, string | undefined> = {
		black: '#000000',
		white: undefined,
		seaborn: SEABORN_DARK,
		plotly: PLOTLY_DARK,
		best: '#000000'
	};
	const whiteCurve = GRID.map((l) => ({ x: l, y: 1.05 / (l + 0.05) }));
	const darkCurve = $derived.by(() => {
		const d = DARK[rule];
		if (!d) return [];
		const ld = luminance(d);
		return GRID.map((l) => ({ x: l, y: (Math.max(l, ld) + 0.05) / (Math.min(l, ld) + 0.05) }));
	});
	const cut = $derived(switchLuminance(rule));
	/** The part of each curve the rule uses. */
	const whiteUsed = $derived(
		rule === 'black' ? [] : rule === 'white' ? whiteCurve : whiteCurve.filter((p) => p.x <= cut!)
	);
	const darkUsed = $derived(
		rule === 'white' ? [] : rule === 'black' ? darkCurve : darkCurve.filter((p) => p.x >= cut!)
	);
	const dots = $derived(
		CELLS.map((c) => ({
			x: cellLuminance(c, rule),
			y: ratio(c, rule),
			ok: ratio(c, rule) >= AA_TEXT
		}))
	);
	const Y_TICKS = [1, 1.5, 2, 3, 4.5, 7, 10, 15, 21];
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.rule}
			options={(['black', 'white', 'seaborn', 'plotly', 'best'] as TextRule[]).map((r) => ({
				value: r,
				label: s.rules[r]
			}))}
			bind:value={rule}
		/>
	</div>
	<p class="rule-say">{s.says[rule]}</p>

	<div class="charts">
		<div class="heat">
			<Chart
				height={420}
				margin={{ top: 8, right: 8, bottom: 40, left: 44 }}
				label={s.heatAlt(s.rules[rule], sum.belowText)}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const x = band(MONTHS, [0, w], { padding: 0 })}
					{@const y = band(NETS, [0, h], { padding: 0 })}
					<!-- one tab stop for the 72 cells; the arrow keys move between them -->
					<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_no_noninteractive_tabindex (an application: its own keys) -->
					<g
						class="grid"
						role="application"
						aria-roledescription={s.gridRole}
						tabindex="0"
						aria-label={cellSay}
						onkeydown={onkey}
					>
						{#each CELLS as c (c.net + c.month)}
							{@const cx = x(c.month)!}
							{@const cy = y(c.net)!}
							{@const bg = background(c, rule)}
							{@const ok = ratio(c, rule) >= AA_TEXT}
							<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
							<g class="cell" onclick={() => pick(c)} onmouseenter={() => pick(c)}>
								<rect
									x={cx + 1}
									y={cy + 1}
									width={x.bandwidth() - 2}
									height={y.bandwidth() - 2}
									fill={typeof bg === 'string' ? bg : toHex(bg)}
								/>
								<text
									x={cx + x.bandwidth() / 2}
									y={cy + y.bandwidth() / 2}
									dy="0.35em"
									text-anchor="middle"
									fill={labelColor(c, rule)}
								>
									{c.value}
								</text>
								{#if !ok}
									<!-- a frame that shows on any cell: white under black dashes -->
									<rect
										class="frame-under"
										x={cx + 3}
										y={cy + 3}
										width={x.bandwidth() - 6}
										height={y.bandwidth() - 6}
									/>
									<rect
										class="frame"
										x={cx + 3}
										y={cy + 3}
										width={x.bandwidth() - 6}
										height={y.bandwidth() - 6}
									/>
								{/if}
								{#if c === cell}
									<rect
										class="picked"
										x={cx + 1}
										y={cy + 1}
										width={x.bandwidth() - 2}
										height={y.bandwidth() - 2}
									/>
								{/if}
							</g>
						{/each}
					</g>
					<AxisBand
						scale={x}
						innerHeight={h}
						label={s.month}
						format={(m) => s.months[MONTHS.indexOf(m)]}
					/>
					<AxisBand scale={y} orient="left" />
				{/snippet}
			</Chart>
		</div>

		<div class="curve">
			<Chart
				height={420}
				margin={{ top: 16, right: 16, bottom: 44, left: 52 }}
				label={s.curveAlt(s.rules[rule])}
			>
				{#snippet children({ innerWidth: w, innerHeight: h })}
					{@const x = linear([0, 1], [0, w])}
					{@const y = log([1, 21], [h, 0])}
					<AxisY
						scale={y}
						innerWidth={w}
						tickValues={Y_TICKS}
						format={(v) => num(v, v === 4.5 || v === 1.5 ? 1 : 0)}
						label={s.ratioAxis}
					/>
					<AxisX
						scale={x}
						innerHeight={h}
						tickValues={[0, 0.2, 0.4, 0.6, 0.8, 1]}
						format={(v) => num(v, 1)}
						label={s.lumAxis}
					/>
					<Line points={whiteCurve} xScale={x} yScale={y} color="var(--axis)" width={1} dashed />
					{#if darkCurve.length}
						<Line points={darkCurve} xScale={x} yScale={y} color="var(--axis)" width={1} dashed />
					{/if}
					{#if whiteUsed.length}
						<Line points={whiteUsed} xScale={x} yScale={y} color="var(--series-1)" width={3} />
					{/if}
					{#if darkUsed.length}
						<Line points={darkUsed} xScale={x} yScale={y} color="var(--series-2)" width={3} />
					{/if}
					<text class="curve-label c1" x={x(0.02)} y={y(17)} dy="0.35em">{s.whiteText}</text>
					{#if darkCurve.length}
						<text
							class="curve-label c2"
							x={x(0.98)}
							y={y(darkCurve.at(-1)!.y) - 10}
							text-anchor="end"
						>
							{s.darkText}
						</text>
					{/if}
					<RuleY value={AA_TEXT} yScale={y} innerWidth={w} label="4.5:1" labelAnchor="end" />
					{#if cut !== undefined}
						<RuleX value={cut} xScale={x} innerHeight={h} label={`${s.switchAt} ${num(cut, 3)}`} />
					{/if}
					<Points
						data={dots.filter((d) => d.ok)}
						xScale={x}
						yScale={y}
						color="var(--ink)"
						r={3.5}
					/>
					<Points
						data={dots.filter((d) => !d.ok)}
						xScale={x}
						yScale={y}
						color="var(--ink)"
						r={4.5}
						hollow
					/>
					<circle
						class="picked-dot"
						cx={x(cellLuminance(cell, rule))}
						cy={y(ratio(cell, rule))}
						r="8"
					/>
				{/snippet}
			</Chart>
		</div>
	</div>

	<p class="say" aria-live="polite">{s.count(sum.belowText, sum.belowLarge)} {cellSay}</p>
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
	}
	.rule-say {
		margin: 0.5rem 0 0.75rem;
		min-height: 3em;
	}
	.charts {
		display: grid;
		grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr);
		gap: 1rem;
	}
	@media (max-width: 760px) {
		.charts {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.cell {
		cursor: pointer;
	}
	.cell text {
		font-size: 12px;
		font-variant-numeric: tabular-nums;
		pointer-events: none;
	}
	.frame-under,
	.frame,
	.picked {
		fill: none;
		pointer-events: none;
	}
	.frame-under {
		stroke: white;
		stroke-width: 2.5;
	}
	.frame {
		stroke: black;
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.picked {
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.picked-dot {
		fill: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.curve-label {
		font-size: 0.8rem;
		font-weight: 600;
	}
	.curve-label.c1 {
		fill: var(--series-1-ink);
	}
	.curve-label.c2 {
		fill: var(--series-2-ink);
	}
	.say {
		min-height: 3em;
		font-weight: 600;
		margin: 0.75rem 0 0;
	}
</style>
