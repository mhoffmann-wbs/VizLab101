<!-- Facets: the captures per month of the three migration strategies, as three coloured lines on one
     pair of axes, as one panel per strategy on a shared y scale, or as panels with their own y
     scales. The table says how high each line's busiest month reaches on the axis it is drawn on;
     below it, the chart the engine draws and its Altair code. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { codegen } from '#lib/gg/codegen/index.ts';
	import { render } from '#lib/gg/render.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { LAYOUTS, START, linesOf, specOf, type Layout } from './facets.ts';

	const S = {
		en: {
			layout: 'Layout',
			layouts: {
				overlay: 'one panel, colour',
				shared: 'facets, shared y',
				free: 'facets, own y'
			} satisfies Record<Layout, string>,
			caption: 'How high each strategy’s busiest month reaches on the y axis it is drawn on',
			strategy: 'strategy',
			total: 'captures',
			peak: 'busiest month',
			top: 'y axis up to',
			height: 'peak at',
			ofHeight: 'of the height',
			say: {
				overlay:
					'Three lines on one pair of axes. The timing compares at a glance: long-distance migrants peak in May and August, short-distance migrants in April and October. But the lines cross, you match each one to the legend, and the residents lie flat along the bottom.',
				shared:
					'One panel per strategy, all on one y scale. Each line has a panel to itself and no colour to look up, and heights still compare: the residents’ best month, 82 captures, reaches 6 % of the height. They still look flat.',
				free: 'Each panel now fits y to its own line, and the residents get a shape: a summer hump in July and August, when the year’s young birds are about. But now every peak reaches the top, so 82 looks as big as 1,338. Read the axis labels before you compare heights.'
			} satisfies Record<Layout, string>,
			code: 'This chart in Altair'
		},
		de: {
			layout: 'Anordnung',
			layouts: {
				overlay: 'ein Feld, Farbe',
				shared: 'Facetten, gemeinsames y',
				free: 'Facetten, eigenes y'
			} satisfies Record<Layout, string>,
			caption:
				'Wie hoch der stärkste Monat jeder Strategie auf der y-Achse reicht, auf der er gezeichnet ist',
			strategy: 'strategy',
			total: 'Fänge',
			peak: 'stärkster Monat',
			top: 'y-Achse bis',
			height: 'Gipfel bei',
			ofHeight: 'der Höhe',
			say: {
				overlay:
					'Drei Linien auf einem Achsenpaar. Den Zeitpunkt vergleichst du auf einen Blick: Langstreckenzieher gipfeln im Mai und im August, Kurzstreckenzieher im April und im Oktober. Aber die Linien kreuzen sich, du ordnest jede der Legende zu, und die Standvögel liegen flach am Boden.',
				shared:
					'Ein Feld pro Strategie, alle auf einer y-Skala. Jede Linie hat ein Feld für sich und keine Farbe zum Nachschlagen, und die Höhen bleiben vergleichbar: Der stärkste Monat der Standvögel, 82 Fänge, erreicht 6 % der Höhe. Sie wirken noch immer flach.',
				free: 'Jedes Feld passt y jetzt an seine eigene Linie an, und die Standvögel bekommen eine Form: einen Sommerbuckel im Juli und August, wenn die Jungvögel des Jahres unterwegs sind. Aber jetzt reicht jeder Gipfel bis oben, und 82 wirkt so groß wie 1.338. Lies die Achsenbeschriftung, bevor du Höhen vergleichst.'
			} satisfies Record<Layout, string>,
			code: 'Dieses Diagramm in Altair'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const num = $derived((v: number) => v.toLocaleString(locale));
	const monthName = $derived((m: number) =>
		new Date(Date.UTC(2026, m - 1, 1)).toLocaleString(locale, { month: 'long', timeZone: 'UTC' })
	);

	let layout = $state<Layout>(START);
	const spec = $derived(specOf(layout));
	const rendered = $derived(render(spec));
	const lines = $derived(linesOf(layout));
	const code = $derived.by(() => {
		const g = codegen(spec, 'altair');
		return g.ok ? g.code : '';
	});
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.layout}</span>
		<SegmentedControl
			label={s.layout}
			options={LAYOUTS.map((v) => ({ value: v, label: s.layouts[v] }))}
			bind:value={layout}
		/>
	</div>

	<div class="out">
		<table>
			<caption>{s.caption}</caption>
			<thead>
				<tr>
					<th scope="col">{s.strategy}</th>
					<th scope="col" class="num">{s.total}</th>
					<th scope="col">{s.peak}</th>
					<th scope="col" class="num">{s.top}</th>
					<th scope="col" class="num">{s.height}</th>
				</tr>
			</thead>
			<tbody>
				{#each lines as l (l.strategy)}
					<tr>
						<th scope="row">{l.strategy}</th>
						<td class="num">{num(l.total)}</td>
						<td>{monthName(l.peak.month)} ({num(l.peak.count)})</td>
						<td class="num">{num(l.top)}</td>
						<td class="num">
							<span class="meter" aria-hidden="true">
								<span style:width="{(100 * l.peak.count) / l.top}%"></span>
							</span>
							{Math.round((100 * l.peak.count) / l.top)} % <span class="sr">{s.ofHeight}</span>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<p class="say" aria-live="polite">{s.say[layout]}</p>
	<GGChart {rendered} {lang} height={260} />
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
	.out {
		overflow-x: auto;
	}
	table {
		width: 100%;
		max-width: 40rem;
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
		white-space: nowrap;
	}
	/* The peak's height as a bar: the share of the panel the line reaches. */
	.meter {
		display: inline-block;
		width: 3rem;
		height: 0.55rem;
		margin-right: 0.3rem;
		border: 1px solid var(--border);
		vertical-align: middle;
	}
	.meter span {
		display: block;
		height: 100%;
		background: var(--series-1);
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
</style>
