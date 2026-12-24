<!-- The year's temperature as a calendar, in jet or viridis, in colour or in grey (the colours'
     lightness, L*). A temperature slider marks the days at that temperature and the days that look
     just as light although they are at least 5 °C away, and moves a rule along the lightness of
     both maps (drawn in the map's own colours). -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Line from '#lib/viz/Line.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		DAYS,
		HI,
		LIGHTNESS,
		LO,
		MAPS,
		colour,
		dayLightness,
		entryTemp,
		grey,
		lookalikes,
		near,
		type MapName
	} from './temperature.ts';

	const S = {
		en: {
			map: 'Colormap',
			show: 'Show',
			colour: 'Colour',
			grey: 'Grey (lightness only)',
			temp: 'Temperature',
			months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
			day: 'day of the month',
			lightness: 'lightness L*',
			marked:
				'solid outline: days at this temperature; dashed: days 5 °C or more away that look as light',
			say: {
				jet: {
					colour:
						'Jet runs through the rainbow, and the eye sees a border wherever its hue changes fast. Around 7 °C (cyan) and 12 °C (yellow) the year seems to jump, once in spring and again in autumn, although the temperature rises and falls smoothly.',
					grey: 'In grey only lightness is left. Jet’s is highest at 11.7 °C (L* 96) and falls towards both ends, so the warmest days of August turn as dark as days in winter, and the mild days of June and October shine brightest.'
				},
				viridis: {
					colour:
						'Viridis changes in even steps: its lightness climbs steadily from L* 15 at 1 °C to 91 at 17.8 °C. A degree looks about the same anywhere on the scale, and no borders appear that the data doesn’t have.',
					grey: 'In grey the year still reads: the darker, the colder. Viridis was built for this, with lightness rising evenly along the whole map.'
				}
			},
			probe: (t: string, l: string, n: number, k: number) =>
				`${t} °C: L* ${l}, ${n} ${n === 1 ? 'day' : 'days'} at this temperature. ` +
				(k
					? `${k} ${k === 1 ? 'day' : 'days'} at least 5 °C away ${k === 1 ? 'has' : 'have'} nearly the same lightness (within 2): in grey you can’t tell them apart.`
					: 'No day 5 °C or more away comes within 2 of this lightness: in grey the order survives.'),
			alt: (m: string, v: string) =>
				`Calendar of the 2026 temperature, one row per month, one cell per day, in ${m} (${v}). It rises from 1 °C at the end of February to 17.8 °C on 3 August and falls again.`,
			altLine:
				'Lightness L* along both colormaps against temperature: viridis rises steadily from 15 to 91; jet rises from 13 to 90 at 7 °C, peaks at 96 at 11.7 °C and falls to 26 at 17.8 °C.'
		},
		de: {
			map: 'Colormap',
			show: 'Anzeige',
			colour: 'Farbe',
			grey: 'Grau (nur Helligkeit)',
			temp: 'Temperatur',
			months: ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'],
			day: 'Tag im Monat',
			lightness: 'Helligkeit L*',
			marked:
				'durchgezogener Rahmen: Tage mit dieser Temperatur; gestrichelt: Tage 5 °C oder mehr entfernt, die gleich hell wirken',
			say: {
				jet: {
					colour:
						'Jet läuft durch den Regenbogen, und das Auge sieht überall dort eine Grenze, wo sich sein Farbton schnell ändert. Um 7 °C (Cyan) und 12 °C (Gelb) scheint das Jahr zu springen, einmal im Frühjahr und wieder im Herbst, obwohl die Temperatur gleichmäßig steigt und fällt.',
					grey: 'In Grau bleibt nur die Helligkeit. Die von jet ist bei 11,7 °C am höchsten (L* 96) und fällt zu beiden Enden ab, also werden die wärmsten Tage im August so dunkel wie Tage im Winter, und die milden Tage im Juni und Oktober leuchten am hellsten.'
				},
				viridis: {
					colour:
						'Viridis ändert sich in gleichmäßigen Schritten: Seine Helligkeit steigt stetig von L* 15 bei 1 °C bis 91 bei 17,8 °C. Ein Grad sieht überall auf der Skala etwa gleich aus, und es erscheinen keine Grenzen, die die Daten nicht haben.',
					grey: 'In Grau bleibt das Jahr lesbar: je dunkler, desto kälter. Viridis wurde genau dafür gebaut, mit gleichmäßig steigender Helligkeit über die ganze Colormap.'
				}
			},
			probe: (t: string, l: string, n: number, k: number) =>
				`${t} °C: L* ${l}, ${n} ${n === 1 ? 'Tag' : 'Tage'} mit dieser Temperatur. ` +
				(k
					? `${k} ${k === 1 ? 'Tag' : 'Tage'} mindestens 5 °C entfernt ${k === 1 ? 'hat' : 'haben'} fast dieselbe Helligkeit (bis 2 Unterschied): In Grau kannst du sie nicht unterscheiden.`
					: 'Kein Tag 5 °C oder mehr entfernt kommt dieser Helligkeit näher als 2: In Grau bleibt die Reihenfolge erhalten.'),
			alt: (m: string, v: string) =>
				`Kalender der Temperatur 2026, eine Zeile pro Monat, eine Zelle pro Tag, in ${m} (${v}). Sie steigt von 1 °C Ende Februar auf 17,8 °C am 3. August und fällt wieder.`,
			altLine:
				'Helligkeit L* entlang beider Colormaps gegen die Temperatur: viridis steigt stetig von 15 auf 91; jet steigt von 13 auf 90 bei 7 °C, erreicht 96 bei 11,7 °C und fällt auf 26 bei 17,8 °C.'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const fmt = $derived((v: number, digits = 0) =>
		v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
	);

	let map = $state<MapName>('jet');
	let show = $state<'colour' | 'grey'>('colour');
	let temp = $state(HI);

	const fill = $derived((t: number) =>
		show === 'grey' ? grey(dayLightness(map, t)) : colour(map, t)
	);
	const here = $derived(near(temp));
	const alike = $derived(lookalikes(map, temp));
	const hereSet = $derived(new Set(here.map((d) => d.date)));
	const alikeSet = $derived(new Set(alike.map((d) => d.date)));

	const profile = (m: MapName) => LIGHTNESS[m].map((l, i) => ({ x: entryTemp(i), y: l, fill: '' }));
	// The current map's lightness as short segments, each in its own colour (or grey).
	const segments = $derived(
		LIGHTNESS[map].slice(1).map((l, i) => ({
			x0: entryTemp(i),
			y0: LIGHTNESS[map][i],
			x1: entryTemp(i + 1),
			y1: l,
			stroke: show === 'grey' ? grey(l) : MAPS[map][i + 1]
		}))
	);

	const DAY_KEYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
	const MARGIN = { top: 8, right: 8, bottom: 40, left: 40 };
	const LMARGIN = { top: 12, right: 16, bottom: 40, left: 52 };
	const other = $derived<MapName>(map === 'jet' ? 'viridis' : 'jet');
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.map}
			options={[
				{ value: 'jet', label: 'jet' },
				{ value: 'viridis', label: 'viridis' }
			]}
			bind:value={map}
		/>
		<SegmentedControl
			label={s.show}
			options={[
				{ value: 'colour', label: s.colour },
				{ value: 'grey', label: s.grey }
			]}
			bind:value={show}
		/>
	</div>

	<Chart height={270} margin={MARGIN} label={s.alt(map, show === 'grey' ? s.grey : s.colour)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = band(DAY_KEYS, [0, w], { padding: 0.08 })}
			{@const y = band(s.months, [0, h], { padding: 0.08 })}
			<g>
				{#each DAYS as d (d.date)}
					<rect
						x={x(String(d.day))}
						y={y(s.months[d.month - 1])}
						width={x.bandwidth()}
						height={y.bandwidth()}
						fill={fill(d.temp)}
						class:here={hereSet.has(d.date)}
						class:alike={alikeSet.has(d.date)}
					>
						<title>{d.date}: {fmt(d.temp, 1)} °C</title>
					</rect>
				{/each}
			</g>
			<AxisBand
				scale={x}
				innerHeight={h}
				label={s.day}
				format={(v) => (v === '1' || Number(v) % 5 === 0 ? v : '')}
			/>
			<AxisBand scale={y} orient="left" />
		{/snippet}
	</Chart>
	<p class="note">{s.marked}</p>

	<Slider
		label={s.temp}
		bind:value={temp}
		min={LO}
		max={HI}
		step={0.1}
		format={(v) => `${fmt(v, 1)} °C`}
	/>
	<p class="readout" aria-live="polite">
		{s.probe(fmt(temp, 1), fmt(dayLightness(map, temp)), here.length, alike.length)}
	</p>

	<Chart height={220} margin={LMARGIN} label={s.altLine}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([LO, HI], [0, w])}
			{@const y = linear([0, 100], [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={[0, 20, 40, 60, 80, 100]} label={s.lightness} />
			<AxisX scale={x} innerHeight={h} tickValues={[2, 4, 6, 8, 10, 12, 14, 16]} label="temp_c" />
			<Line points={profile(other)} xScale={x} yScale={y} color="var(--muted)" width={1.5} dashed />
			<g class="segments">
				{#each segments as g, i (i)}
					<line x1={x(g.x0)} y1={y(g.y0)} x2={x(g.x1)} y2={y(g.y1)} stroke={g.stroke} />
				{/each}
			</g>
			<RuleX value={temp} xScale={x} innerHeight={h} label="{fmt(temp, 1)} °C" />
		{/snippet}
	</Chart>
	<p class="legend-line">
		<span class="solid"></span>{map}
		<span class="dash"></span>{other}
	</p>

	<p class="say">{s.say[map][show]}</p>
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
	rect.here {
		stroke: var(--ink);
		stroke-width: 2;
	}
	rect.alike {
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-dasharray: 3 2;
	}
	.segments line {
		stroke-width: 4;
		stroke-linecap: round;
	}
	.note,
	.legend-line {
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.25rem 0 0.75rem;
	}
	.legend-line {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		margin-left: 52px;
	}
	.solid,
	.dash {
		display: inline-block;
		width: 20px;
		height: 0;
		border-top: 4px solid var(--ink-2);
	}
	.dash {
		margin-left: 0.75rem;
		border-top: 2px dashed var(--muted);
	}
	.readout {
		min-height: 3em;
		font-weight: 600;
		margin: 0.25rem 0 0.75rem;
	}
	.say {
		margin: 0.75rem 0 0;
	}
</style>
