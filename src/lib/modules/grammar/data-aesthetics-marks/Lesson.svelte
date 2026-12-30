<!-- The grammar in four choices: a mark, and a column (or a count) on x, y and colour, for 1,100
     birds of three species. The engine draws the chart, a sentence says how many marks the rows
     became, and the Altair code below is the same chart, ready to run. A choice the engine doesn't draw
     says why and what to change. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { codegen } from '#lib/gg/codegen/index.ts';
	import { render, rowsOf } from '#lib/gg/render.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import {
		COLOR_FIELDS,
		MARKS,
		START,
		TYPES,
		X_FIELDS,
		Y_FIELDS,
		problems,
		specOf,
		type Choice,
		type ColorField,
		type Mark,
		type Problem,
		type XField,
		type YField
	} from './grammar.ts';

	const S = {
		en: {
			data: 'Data: the first five of 1,100 rows',
			mark: 'Mark',
			x: 'x',
			y: 'y',
			color: 'Colour',
			colorRole: 'colour',
			none: 'none',
			count: 'count',
			marks: { point: 'point', line: 'line', bar: 'bar' },
			types: { quantitative: 'Q: number', nominal: 'N: category' },
			code: 'This chart in Altair',
			points: (n: string) => `1,100 rows became ${n} points: one per bird.`,
			lines: (k: number) =>
				k === 1
					? 'All 1,100 rows became one line, joined from left to right.'
					: `1,100 rows became ${k} lines, one per colour, each joined from left to right through its birds.`,
			counted: (n: number, k: number) =>
				k === 1
					? `1,100 rows were counted into ${n} points on one line: one per value of x.`
					: `1,100 rows were counted into ${n} points on ${k} lines: one per value of x and colour.`,
			bars: (n: number) => `1,100 rows were counted into ${n} bars: one per category.`,
			segments: (n: number) =>
				`1,100 rows were counted into ${n} bar segments: one per category and colour, stacked.`,
			problem: {
				'point-x':
					'Points on a category all pile up in one column per category. Put a number on x (wing_mm or month), or count the birds with bars.',
				'point-y':
					'count turns all the birds at one x into a single number, and points here show single birds: pick mass_g for y, or draw the counts as a line.',
				'line-x':
					'A line joins its points from left to right, as if there were values in between. Between two categories there are none: put a number on x, or switch to bars.',
				'bar-x':
					'Bars stand on categories: put species or age on x. (Bars over a number line need bins first: that is a histogram.)',
				'bar-y':
					'A bar’s height is one number per category, but mass_g has hundreds of values in each: pick count for y.',
				'bar-same':
					'Colour on the same column as x gives each bar its own colour, which only repeats what the axis says: colour the bars by another column, or none.'
			} satisfies Record<Problem, string>,
			alt: 'The chart for your choice of mark and channels, drawn from 1,100 captures of goldcrest, blackcap and redwing.'
		},
		de: {
			data: 'Daten: die ersten fünf von 1.100 Zeilen',
			mark: 'Mark',
			x: 'x',
			y: 'y',
			color: 'Farbe',
			colorRole: 'Farbe',
			none: 'keine',
			count: 'count',
			marks: { point: 'Punkt', line: 'Linie', bar: 'Balken' },
			types: { quantitative: 'Q: Zahl', nominal: 'N: Kategorie' },
			code: 'Dieses Diagramm in Altair',
			points: (n: string) => `Aus 1.100 Zeilen wurden ${n} Punkte: einer pro Vogel.`,
			lines: (k: number) =>
				k === 1
					? 'Aus allen 1.100 Zeilen wurde eine Linie, von links nach rechts verbunden.'
					: `Aus 1.100 Zeilen wurden ${k} Linien, eine pro Farbe, jede von links nach rechts durch ihre Vögel gezogen.`,
			counted: (n: number, k: number) =>
				k === 1
					? `Die 1.100 Zeilen wurden zu ${n} Punkten auf einer Linie gezählt: einer pro Wert von x.`
					: `Die 1.100 Zeilen wurden zu ${n} Punkten auf ${k} Linien gezählt: einer pro Wert von x und Farbe.`,
			bars: (n: number) => `Die 1.100 Zeilen wurden zu ${n} Balken gezählt: einer pro Kategorie.`,
			segments: (n: number) =>
				`Die 1.100 Zeilen wurden zu ${n} Balkenstücken gezählt: eines pro Kategorie und Farbe, gestapelt.`,
			problem: {
				'point-x':
					'Punkte auf einer Kategorie stapeln sich in einer Spalte pro Kategorie. Lege eine Zahl auf x (wing_mm oder month) oder zähle die Vögel mit Balken.',
				'point-y':
					'count macht aus allen Vögeln an einem x eine einzige Zahl, und Punkte zeigen hier einzelne Vögel: Wähle mass_g für y oder zeichne die Zählung als Linie.',
				'line-x':
					'Eine Linie verbindet ihre Punkte von links nach rechts, als gäbe es Werte dazwischen. Zwischen zwei Kategorien gibt es keine: Lege eine Zahl auf x oder wechsle zu Balken.',
				'bar-x':
					'Balken stehen auf Kategorien: Lege species oder age auf x. (Balken über einer Zahlenachse brauchen erst Klassen: Das ist ein Histogramm.)',
				'bar-y':
					'Die Höhe eines Balkens ist eine Zahl pro Kategorie, aber mass_g hat in jeder Hunderte Werte: Wähle count für y.',
				'bar-same':
					'Farbe auf derselben Spalte wie x gibt jedem Balken seine eigene Farbe und wiederholt nur, was die Achse sagt: Färbe die Balken nach einer anderen Spalte oder gar nicht.'
			} satisfies Record<Problem, string>,
			alt: 'Das Diagramm für deine Wahl von Mark und Kanälen, gezeichnet aus 1.100 Fängen von Wintergoldhähnchen, Mönchsgrasmücke und Rotdrossel.'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const fmt = (n: number) => n.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB');

	let mark = $state<Mark>(START.mark);
	let x = $state<XField>(START.x);
	let y = $state<YField>(START.y);
	let color = $state<ColorField>(START.color);

	const choice = $derived<Choice>({ mark, x, y, color });
	const issues = $derived(problems(choice));
	const spec = $derived(specOf(choice));
	const rendered = $derived(issues.length ? undefined : render(spec));
	const code = $derived.by(() => {
		const g = codegen(spec, 'altair');
		return g.ok && !issues.length ? g.code : undefined;
	});

	const say = $derived.by(() => {
		if (!rendered) return '';
		const p = rendered.panels[0];
		if (mark === 'point') return s.points(fmt(p.points.length));
		if (mark === 'line') {
			const n = p.series.reduce((a, l) => a + l.points.length, 0);
			return y === 'count' ? s.counted(n, p.series.length) : s.lines(p.series.length);
		}
		return color === 'none' ? s.bars(p.bars.length) : s.segments(p.bars.length);
	});

	/** The five columns the choices draw on, and the first five birds (month from caught_at). */
	const COLUMNS = ['species', 'age', 'wing_mm', 'mass_g', 'month'] as const;
	const PREVIEW = rowsOf(specOf({ ...START, x: 'month' })).slice(0, 5);
	const roles = $derived(
		(col: string) =>
			[x === col ? s.x : '', y === col ? s.y : '', color === col ? s.colorRole : ''].filter(
				Boolean
			) as string[]
	);
</script>

<div class="lesson">
	<div class="grid">
		<div class="controls">
			<span class="ctl-label" aria-hidden="true">{s.mark}</span>
			<SegmentedControl
				label={s.mark}
				options={MARKS.map((m) => ({ value: m, label: s.marks[m] }))}
				bind:value={mark}
			/>
			<span class="ctl-label" aria-hidden="true">{s.x}</span>
			<SegmentedControl
				label={s.x}
				options={X_FIELDS.map((f) => ({ value: f, label: f }))}
				bind:value={x}
			/>
			<span class="ctl-label" aria-hidden="true">{s.y}</span>
			<SegmentedControl
				label={s.y}
				options={Y_FIELDS.map((f) => ({ value: f, label: f === 'count' ? `${s.count}()` : f }))}
				bind:value={y}
			/>
			<span class="ctl-label" aria-hidden="true">{s.color}</span>
			<SegmentedControl
				label={s.color}
				options={COLOR_FIELDS.map((f) => ({ value: f, label: f === 'none' ? s.none : f }))}
				bind:value={color}
			/>
		</div>

		<div class="data">
			<table>
				<caption>{s.data}</caption>
				<thead>
					<tr>
						{#each COLUMNS as c (c)}
							<th scope="col" class:used={roles(c).length > 0}>
								{c}
								<span class="type">{s.types[TYPES[c] as 'quantitative' | 'nominal']}</span>
								{#if roles(c).length}<span class="role">→ {roles(c).join(', ')}</span>{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each PREVIEW as row, i (i)}
						<tr>
							{#each COLUMNS as c (c)}
								<td class:used={roles(c).length > 0}>{String(row[c])}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>

	{#if rendered}
		<GGChart {rendered} {lang} height={300} />
		<OpenInBuilder {spec} {lang} />
		<p class="say" aria-live="polite">{say}</p>
	{:else}
		<div class="refused" role="status">
			{#each issues as p (p)}<p>{s.problem[p]}</p>{/each}
		</div>
	{/if}

	{#if code}
		{#key code}
			<PythonPanel {code} label={s.code} />
		{/key}
	{/if}
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.3fr);
		gap: 0.75rem 1.25rem;
		align-items: start;
		margin-bottom: 0.75rem;
	}
	@media (max-width: 760px) {
		.grid {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.controls {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.data {
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
		font-size: 0.82rem;
		width: 100%;
	}
	caption {
		text-align: left;
		color: var(--muted);
		font-size: 0.85rem;
		margin-bottom: 0.25rem;
	}
	th,
	td {
		padding: 0.2rem 0.45rem;
		border-bottom: 1px solid var(--border);
		text-align: left;
		white-space: nowrap;
	}
	th {
		font-family: var(--mono);
		vertical-align: bottom;
	}
	th .type,
	th .role {
		display: block;
		font-family: var(--font);
		font-weight: 400;
		font-size: 0.75rem;
		color: var(--muted);
	}
	th .role {
		font-weight: 700;
		color: var(--ink);
	}
	/* A column on a channel: framed and bold, never colour alone. */
	th.used {
		border-bottom: 2px solid var(--ink);
	}
	td.used {
		font-weight: 700;
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
	.refused {
		margin: 0.75rem 0;
		padding: 0.5rem 0.75rem;
		border-left: 3px solid var(--ink);
		min-height: 6rem;
	}
	.refused p {
		margin: 0.25rem 0;
	}
</style>
