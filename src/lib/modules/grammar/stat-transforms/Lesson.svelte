<!-- The stat between the data and the mark: the 421 goldcrests (mass against the time of day) go
     through one stat (none, bin + count, bin + mean, a linear fit), and the lesson shows the pipeline,
     the table the stat hands to the mark, the chart the engine draws from it and its Altair code. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { codegen } from '#lib/gg/codegen/index.ts';
	import { linearFit, render, rowsOf } from '#lib/gg/render.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { START, STATS, specOf, type Stat } from './stats.ts';

	const S = {
		en: {
			stat: 'Stat',
			stats: {
				none: 'none',
				count: 'bin + count',
				mean: 'bin + mean',
				fit: 'linear fit'
			} satisfies Record<Stat, string>,
			data: 'your table',
			rows: (n: number) => (n === 1 ? '1 row' : `${n} rows`),
			numbers: (n: number) => `${n} numbers`,
			goldcrests: '421 goldcrests',
			step: {
				none: 'nothing: every row as it is',
				count: 'cut hour into 1-hour bins, count the rows in each',
				mean: 'cut hour into 1-hour bins, average mass_g in each',
				fit: 'fit mass_g = a + b · hour (least squares)'
			} satisfies Record<Stat, string>,
			gets: 'the table the mark gets',
			mark: { none: 'point', count: 'bar', mean: 'bar', fit: 'line' } satisfies Record<
				Stat,
				string
			>,
			pipeline: 'From the data to the mark',
			caption: {
				none: 'The first rows the points get (all 421, one point each)',
				count: 'The table the bars get: one row per bin',
				mean: 'The table the bars get: one row per bin (birds: how many the mean is over)',
				fit: 'What the line gets: two numbers, and the two ends it draws between'
			} satisfies Record<Stat, string>,
			more: (n: number) => `… and ${n} more`,
			bin: 'hour (bin)',
			birds: 'birds',
			meanMass: 'mean mass_g',
			intercept: 'a (intercept)',
			slope: 'b (slope, g per hour)',
			from: 'line from',
			to: 'to',
			say: {
				none: 'Every bird is a point. The masses climb a little over the day, but the cloud hides it: two goldcrests at the same hour differ by more than the whole day adds.',
				count:
					'A new question: not how heavy, but how many. The y axis now shows a column your table doesn’t have, count. Most goldcrests are caught between 6 and 9 o’clock (UTC).',
				mean: 'Fourteen means, one per hour: from 5.67 g at 4 o’clock to 6.31 g at 14 o’clock. The two outer bars are a single bird each, and bars start at 0, so the rise of 0.6 g looks small.',
				fit: 'Two numbers for 421 birds: 0.045 g more per hour, 0.58 g over the day. Look at the y axis: it spans only 5.65 to 6.3 g, so the line looks steep. Without the points you can’t see how far the birds scatter around it.'
			} satisfies Record<Stat, string>,
			code: 'This chart in Altair'
		},
		de: {
			stat: 'Statistik',
			stats: {
				none: 'keine',
				count: 'Klassen + Anzahl',
				mean: 'Klassen + Mittelwert',
				fit: 'lineare Anpassung'
			} satisfies Record<Stat, string>,
			data: 'deine Tabelle',
			rows: (n: number) => (n === 1 ? '1 Zeile' : `${n} Zeilen`),
			numbers: (n: number) => `${n} Zahlen`,
			goldcrests: '421 Wintergoldhähnchen',
			step: {
				none: 'nichts: jede Zeile, wie sie ist',
				count: 'hour in Klassen von 1 Stunde teilen, Zeilen pro Klasse zählen',
				mean: 'hour in Klassen von 1 Stunde teilen, mass_g pro Klasse mitteln',
				fit: 'mass_g = a + b · hour anpassen (kleinste Quadrate)'
			} satisfies Record<Stat, string>,
			gets: 'die Tabelle, die das Mark bekommt',
			mark: { none: 'point', count: 'bar', mean: 'bar', fit: 'line' } satisfies Record<
				Stat,
				string
			>,
			pipeline: 'Von den Daten zum Mark',
			caption: {
				none: 'Die ersten Zeilen, die die Punkte bekommen (alle 421, je ein Punkt)',
				count: 'Die Tabelle, die die Balken bekommen: eine Zeile pro Klasse',
				mean: 'Die Tabelle, die die Balken bekommen: eine Zeile pro Klasse (Vögel: über wie viele gemittelt wird)',
				fit: 'Was die Linie bekommt: zwei Zahlen und die beiden Enden, zwischen denen sie zeichnet'
			} satisfies Record<Stat, string>,
			more: (n: number) => `… und ${n} weitere`,
			bin: 'hour (Klasse)',
			birds: 'Vögel',
			meanMass: 'Mittel mass_g',
			intercept: 'a (Achsenabschnitt)',
			slope: 'b (Steigung, g pro Stunde)',
			from: 'Linie von',
			to: 'bis',
			say: {
				none: 'Jeder Vogel ist ein Punkt. Die Massen steigen über den Tag ein wenig, aber die Wolke verdeckt es: Zwei Wintergoldhähnchen zur selben Stunde unterscheiden sich um mehr, als der ganze Tag hinzufügt.',
				count:
					'Eine neue Frage: nicht wie schwer, sondern wie viele. Die y-Achse zeigt jetzt eine Spalte, die deine Tabelle nicht hat, count. Die meisten Wintergoldhähnchen gehen zwischen 6 und 9 Uhr (UTC) ins Netz.',
				mean: 'Vierzehn Mittelwerte, einer pro Stunde: von 5,67 g um 4 Uhr bis 6,31 g um 14 Uhr. Die beiden äußeren Balken sind je ein einzelner Vogel, und Balken beginnen bei 0, daher wirkt der Anstieg um 0,6 g klein.',
				fit: 'Zwei Zahlen für 421 Vögel: 0,045 g mehr pro Stunde, 0,58 g über den Tag. Sieh auf die y-Achse: Sie reicht nur von 5,65 bis 6,3 g, darum wirkt die Linie steil. Ohne die Punkte siehst du nicht, wie weit die Vögel um sie streuen.'
			} satisfies Record<Stat, string>,
			code: 'Dieses Diagramm in Altair'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const fmt = $derived((v: number, digits: number) =>
		v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
	);

	let stat = $state<Stat>(START);
	const spec = $derived(specOf(stat));
	const rendered = $derived(render(spec));
	const code = $derived.by(() => {
		const g = codegen(spec, 'altair');
		return g.ok ? g.code : '';
	});

	/** The birds, sorted by time of day (as the first rows of the table show them). */
	const BIRDS = rowsOf(specOf('none'))
		.map((r) => ({ hour: r.hour as number, mass: r.mass_g as number }))
		.sort((a, b) => a.hour - b.hour);
	const FIT = linearFit(BIRDS.map((b) => ({ x: b.hour, y: b.mass })));
	/** Bins of the count and mean charts, from the engine (the same edges for both). */
	const COUNTS = render(specOf('count')).panels[0].bars;
	const MEANS = render(specOf('mean')).panels[0].bars;

	const out = $derived(
		stat === 'none'
			? s.rows(BIRDS.length)
			: stat === 'fit'
				? s.numbers(2)
				: s.rows((stat === 'count' ? COUNTS : MEANS).length)
	);
	const PREVIEW = 5;
	const clock = (b: (typeof COUNTS)[number]) => {
		const [lo, hi] = b.x as [number, number];
		return `${lo}–${hi}`;
	};
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.stat}</span>
		<SegmentedControl
			label={s.stat}
			options={STATS.map((v) => ({ value: v, label: s.stats[v] }))}
			bind:value={stat}
		/>
	</div>

	<ol class="pipeline" aria-label={s.pipeline}>
		<li class="box data">
			<span class="kind">{s.data}</span>
			<strong>{s.goldcrests}</strong>
			<span>{s.rows(BIRDS.length)}: hour, mass_g</span>
		</li>
		<li class="box stat" class:idle={stat === 'none'}>
			<span class="kind">stat</span>
			<strong>{s.stats[stat]}</strong>
			<span>{s.step[stat]}</span>
		</li>
		<li class="box table">
			<span class="kind">{s.gets}</span>
			<strong>{out}</strong>
		</li>
		<li class="box mark">
			<span class="kind">mark</span>
			<strong>mark_{s.mark[stat]}</strong>
		</li>
	</ol>

	<div class="out">
		<table>
			<caption>{s.caption[stat]}</caption>
			{#if stat === 'none'}
				<thead>
					<tr><th scope="col">hour</th><th scope="col">mass_g</th></tr>
				</thead>
				<tbody>
					{#each BIRDS.slice(0, PREVIEW) as b, i (i)}
						<tr><td class="num">{fmt(b.hour, 2)}</td><td class="num">{fmt(b.mass, 1)}</td></tr>
					{/each}
					<tr><td colspan="2" class="more">{s.more(BIRDS.length - PREVIEW)}</td></tr>
				</tbody>
			{:else if stat === 'fit'}
				<tbody>
					<tr><th scope="row">{s.intercept}</th><td class="num">{fmt(FIT.intercept, 3)}</td></tr>
					<tr><th scope="row">{s.slope}</th><td class="num">{fmt(FIT.slope, 4)}</td></tr>
					<tr>
						<th scope="row">{s.from}</th>
						<td class="num">
							hour {fmt(BIRDS[0].hour, 2)}: {fmt(FIT.intercept + FIT.slope * BIRDS[0].hour, 2)} g
						</td>
					</tr>
					<tr>
						<th scope="row">{s.to}</th>
						<td class="num">
							hour {fmt(BIRDS.at(-1)!.hour, 2)}: {fmt(
								FIT.intercept + FIT.slope * BIRDS.at(-1)!.hour,
								2
							)} g
						</td>
					</tr>
				</tbody>
			{:else}
				<thead>
					<tr>
						<th scope="col">{s.bin}</th>
						{#if stat === 'mean'}<th scope="col" class="num">{s.meanMass}</th>{/if}
						<th scope="col" class="num">{stat === 'count' ? 'count' : s.birds}</th>
					</tr>
				</thead>
				<tbody>
					{#each COUNTS as b, i (i)}
						<tr>
							<td>{clock(b)}</td>
							{#if stat === 'mean'}<td class="num">{fmt(MEANS[i].y1, 2)}</td>{/if}
							<td class="num">{b.y1}</td>
						</tr>
					{/each}
				</tbody>
			{/if}
		</table>
	</div>

	<p class="say" aria-live="polite">{s.say[stat]}</p>
	<GGChart {rendered} {lang} height={300} />
	<OpenInBuilder {spec} {lang} />

	{#key code}
		<PythonPanel {code} label={s.code} />
	{/key}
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
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.5rem 0.6rem;
		max-width: 34rem;
		margin-bottom: 0.75rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	/* Four boxes joined by arrows; they wrap onto two lines on a narrow page. */
	.pipeline {
		list-style: none;
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 1.6rem;
		padding: 0;
		margin: 0 0 0.75rem;
	}
	.box {
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		flex: 1 1 8rem;
		padding: 0.4rem 0.6rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		font-size: 0.85rem;
	}
	.box + .box::before {
		content: '→';
		position: absolute;
		left: -1.3rem;
		top: 50%;
		transform: translateY(-50%);
		color: var(--muted);
	}
	.kind {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.stat {
		border-color: var(--series-1);
		border-width: 2px;
	}
	.stat.idle {
		border-style: dashed;
		border-width: 1px;
	}
	.out {
		overflow-x: auto;
	}
	/* As wide as the caption needs, so it doesn't wrap into the width of two narrow columns. */
	table {
		width: 100%;
		max-width: 34rem;
		border-collapse: collapse;
		font-size: 0.85rem;
		margin: 0.25rem 0 0.75rem;
	}
	caption {
		text-align: left;
		color: var(--muted);
		margin-bottom: 0.25rem;
	}
	th,
	td {
		padding: 0.15rem 0.8rem 0.15rem 0;
		border-bottom: 1px solid var(--border);
		text-align: left;
	}
	th[scope='row'] {
		font-weight: 400;
	}
	.num {
		text-align: right;
		font-variant-numeric: tabular-nums;
	}
	.more {
		color: var(--muted);
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
</style>
