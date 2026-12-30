<!-- Layers: the 421 goldcrests (mass against the time of day) as points, as their fitted line, or as
     both on one chart, with either one on top. The stack lists the layers top first (as a drawing
     program does) with the rows and the range of each; the shared y axis and how much of its height
     the line climbs follow. Below, the chart the engine draws and its Altair code. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import OpenInBuilder from '#lib/builder/OpenInBuilder.svelte';
	import { codegen } from '#lib/gg/codegen/index.ts';
	import { render } from '#lib/gg/render.ts';
	import { layersOf } from '#lib/gg/spec.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { SHOWS, START, TOPS, specOf, type Show, type Top } from './layers.ts';

	const S = {
		en: {
			show: 'Layers',
			shows: { points: 'points', fit: 'line', both: 'both' } satisfies Record<Show, string>,
			top: 'On top',
			tops: { line: 'the line', points: 'the points' } satisfies Record<Top, string>,
			stack: 'The layers, top first',
			layer: { point: 'the 421 goldcrests', line: 'the fitted line' },
			rows: { point: '421 rows', line: '2 numbers' },
			range: (lo: string, hi: string) => `mass_g ${lo} to ${hi} g`,
			axis: 'shared y axis',
			axisOne: 'y axis',
			rise: 'the line climbs',
			ofHeight: (p: number) => `${p} % of the height`,
			noLine: 'no line',
			say: {
				points:
					'Every bird is a point, from 4.8 to 7.1 g. The rise over the day is in there, but it is small next to the spread.',
				fit: 'The line alone. Its y axis spans only 5.65 to 6.3 g, so the 0.58 g the line climbs over the day fill 89 % of the height. It looks steep, and nothing shows how far the birds scatter around it.',
				line: 'Both layers share one y axis, and it has to hold the points: 4.8 to 7.2 g. The same 0.58 g now fill 24 % of the height. The line shows the trend, the points how little of each bird it explains.',
				points2:
					'The same two layers with the points drawn last. Where the cloud is dense, in the morning hours, it covers the line. A summary usually goes on top of the data it sums up.'
			},
			code: 'This chart in Altair'
		},
		de: {
			show: 'Ebenen',
			shows: { points: 'Punkte', fit: 'Linie', both: 'beide' } satisfies Record<Show, string>,
			top: 'Oben',
			tops: { line: 'die Linie', points: 'die Punkte' } satisfies Record<Top, string>,
			stack: 'Die Ebenen, die oberste zuerst',
			layer: { point: 'die 421 Wintergoldhähnchen', line: 'die angepasste Gerade' },
			rows: { point: '421 Zeilen', line: '2 Zahlen' },
			range: (lo: string, hi: string) => `mass_g ${lo} bis ${hi} g`,
			axis: 'gemeinsame y-Achse',
			axisOne: 'y-Achse',
			rise: 'die Linie steigt um',
			ofHeight: (p: number) => `${p} % der Höhe`,
			noLine: 'keine Linie',
			say: {
				points:
					'Jeder Vogel ist ein Punkt, von 4,8 bis 7,1 g. Der Anstieg über den Tag steckt darin, aber er ist klein neben der Streuung.',
				fit: 'Die Linie allein. Ihre y-Achse reicht nur von 5,65 bis 6,3 g, also füllen die 0,58 g, um die die Linie über den Tag steigt, 89 % der Höhe. Sie wirkt steil, und nichts zeigt, wie weit die Vögel um sie streuen.',
				line: 'Beide Ebenen teilen sich eine y-Achse, und die muss die Punkte fassen: 4,8 bis 7,2 g. Dieselben 0,58 g füllen jetzt 24 % der Höhe. Die Linie zeigt den Trend, die Punkte, wie wenig sie von jedem einzelnen Vogel erklärt.',
				points2:
					'Dieselben zwei Ebenen, die Punkte zuletzt gezeichnet. Wo die Wolke dicht ist, in den Morgenstunden, verdeckt sie die Linie. Eine Zusammenfassung gehört meist über die Daten, die sie zusammenfasst.'
			},
			code: 'Dieses Diagramm in Altair'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const fmt = $derived((v: number, d: number) =>
		v.toLocaleString(locale, { minimumFractionDigits: d, maximumFractionDigits: d })
	);

	let show = $state<Show>(START.show);
	let top = $state<Top>(START.top);
	const spec = $derived(specOf(show, top));
	const rendered = $derived(render(spec));
	const code = $derived.by(() => {
		const g = codegen(spec, 'altair');
		return g.ok ? g.code : '';
	});

	const panel = $derived(rendered.panels[0]);
	const domain = $derived(rendered.y.domain as [number, number]);
	/** Each layer with its own range of mass_g, top first. */
	const stack = $derived(
		layersOf(spec)
			.map((l) => {
				const ys =
					l.mark === 'point'
						? panel.points.map((p) => p.y)
						: panel.series[0].points.map((p) => p.y);
				return { mark: l.mark, lo: Math.min(...ys), hi: Math.max(...ys) };
			})
			.reverse()
	);
	const line = $derived(stack.find((l) => l.mark === 'line'));
	const rise = $derived(
		line ? Math.round((100 * (line.hi - line.lo)) / (domain[1] - domain[0])) : undefined
	);
	const say = $derived(show !== 'both' ? s.say[show] : top === 'line' ? s.say.line : s.say.points2);
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.show}</span>
		<SegmentedControl
			label={s.show}
			options={SHOWS.map((v) => ({ value: v, label: s.shows[v] }))}
			bind:value={show}
		/>
		<span class="ctl-label" aria-hidden="true">{s.top}</span>
		<SegmentedControl
			label={s.top}
			options={TOPS.map((v) => ({ value: v, label: s.tops[v] }))}
			bind:value={top}
			disabled={show !== 'both'}
		/>
	</div>

	<div class="stack-row">
		<ol class="stack" aria-label={s.stack}>
			{#each stack as l (l.mark)}
				<li class="layer" class:fit={l.mark === 'line'}>
					<strong>mark_{l.mark}{l.mark === 'line' ? ' + transform_regression' : ''}</strong>
					<span>{s.layer[l.mark]}: {s.rows[l.mark]}</span>
					<span class="muted">{s.range(fmt(l.lo, 2), fmt(l.hi, 2))}</span>
				</li>
			{/each}
		</ol>
		<dl class="facts">
			<dt>{stack.length > 1 ? s.axis : s.axisOne}</dt>
			<dd>{fmt(domain[0], 2)} – {fmt(domain[1], 2)} g</dd>
			<dt>{s.rise}</dt>
			<dd>{rise === undefined ? s.noLine : s.ofHeight(rise)}</dd>
		</dl>
	</div>

	<p class="say" aria-live="polite">{say}</p>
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
		max-width: 30rem;
		margin-bottom: 0.75rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.stack-row {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.5rem;
		align-items: flex-start;
		margin-bottom: 0.5rem;
	}
	/* The layers as sheets, the top one first, slightly offset like a pile. */
	.stack {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		flex: 1 1 18rem;
		max-width: 26rem;
	}
	.layer {
		display: flex;
		flex-direction: column;
		gap: 0.05rem;
		padding: 0.35rem 0.6rem;
		border: 1px solid var(--border);
		border-left: 4px solid var(--series-1);
		border-radius: var(--radius);
		font-size: 0.85rem;
	}
	/* The line's own colour is content (the spec states it); its border just marks a different layer. */
	.layer.fit {
		border-left-style: double;
		border-left-color: var(--ink);
	}
	.muted {
		color: var(--muted);
	}
	.facts {
		display: grid;
		grid-template-columns: auto auto;
		gap: 0.2rem 0.8rem;
		margin: 0;
		font-size: 0.85rem;
	}
	.facts dt {
		color: var(--muted);
	}
	.facts dd {
		margin: 0;
		font-variant-numeric: tabular-nums;
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
</style>
