<!-- The season as a calendar, one cell per day, coloured by one of three things (captures per day, the
     east–west wind, the leading group of migrants). You put each palette type on each and find the
     one that fits: sequential for the counts, diverging for the wind, categorical for the groups.
     The colours are matplotlib's (calendar.ts): viridis, RdBu and tab10. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { band } from '#lib/viz/scales.ts';
	import {
		CELLS,
		FIT,
		GROUPS,
		MONTHS,
		PALETTES,
		VIEWS,
		colour,
		extent,
		middle,
		position,
		type Palette,
		type View
	} from './calendar.ts';

	const S = {
		en: {
			view: 'What the colour shows',
			palette: 'Palette type',
			views: { captures: 'Captures per day', wind: 'East–west wind', lead: 'Leading group' },
			palettes: { categorical: 'Categorical', sequential: 'Sequential', diverging: 'Diverging' },
			months: ['Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'],
			day: 'day of the month',
			units: { captures: 'birds', wind: 'kn (+ from the east)', lead: '' },
			found: (n: number) => `Fitting palettes found: ${n} of 3`,
			fits: 'Fits.',
			half: 'Half right.',
			wrong: 'Doesn’t fit.',
			say: {
				captures: {
					categorical:
						'tab10 cuts the counts into ten bands of 28.5 birds, each with its own hue. 199 of the 238 days fall into the first band and look the same, and nothing tells you that green means more than orange.',
					sequential:
						'A count runs from few to many, and viridis runs from dark to light: more birds, lighter cell. The fall on 14 October (286 birds) stretches the scale, though, and 199 days sit in its darkest tenth.',
					diverging:
						'A diverging palette claims a middle that matters. Here its white lands at 143.5 birds, half-way between the quietest and the busiest day, a number that means nothing: 236 days look “below”, 2 “above”.'
				},
				wind: {
					categorical:
						'Ten bands of 3.7 kn, ten unrelated hues. You can’t tell west from east, or even that the bands have an order.',
					sequential:
						'The order is there, but calm sits at a mid green (0 kn is 51 % of the way from −19 to 18) and nothing marks it, so west and east wind don’t separate.',
					diverging:
						'Calm days are white, west wind red, east wind blue, darker the stronger. The scale is centred on 0 (±19 kn). 131 days have wind from the west, 70 from the east; the dark blue of 12–13 October comes just before the fall.'
				},
				lead: {
					categorical:
						'Three groups, three hues, none of them standing for “more”. The seasons appear: short-distance migrants in spring and October, long-distance in May and August, residents in midsummer.',
					sequential:
						'Viridis puts the groups in an order, long-distance dark, resident in the middle, short-distance light, as if residents sat between the two. That order is only the alphabet.',
					diverging:
						'The residents get the white middle and look like “nothing”, the two migrant groups like opposites. Neither is true.'
				}
			},
			alt: (v: string, p: string) =>
				`Calendar of the 2026 season, 15 March to 15 November: one row per month, one cell per day, coloured by ${v} with a ${p} palette. Busiest day 14 October (286 birds); strongest east wind 12 October (18 kn).`
		},
		de: {
			view: 'Was die Farbe zeigt',
			palette: 'Palettentyp',
			views: { captures: 'Fänge pro Tag', wind: 'Ost-West-Wind', lead: 'Führende Gruppe' },
			palettes: { categorical: 'Kategorial', sequential: 'Sequenziell', diverging: 'Divergierend' },
			months: ['Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov'],
			day: 'Tag im Monat',
			units: { captures: 'Vögel', wind: 'kn (+ aus Osten)', lead: '' },
			found: (n: number) => `Passende Paletten gefunden: ${n} von 3`,
			fits: 'Passt.',
			half: 'Halb richtig.',
			wrong: 'Passt nicht.',
			say: {
				captures: {
					categorical:
						'tab10 teilt die Zahlen in zehn Bänder zu je 28,5 Vögeln, jedes mit eigenem Farbton. 199 der 238 Tage fallen ins erste Band und sehen gleich aus, und nichts sagt dir, dass Grün mehr bedeutet als Orange.',
					sequential:
						'Eine Anzahl reicht von wenig bis viel, und viridis reicht von dunkel bis hell: mehr Vögel, hellere Zelle. Der Fall am 14. Oktober (286 Vögel) streckt allerdings die Skala, und 199 Tage liegen in ihrem dunkelsten Zehntel.',
					diverging:
						'Eine divergierende Palette behauptet eine Mitte, auf die es ankommt. Hier liegt ihr Weiß bei 143,5 Vögeln, auf halbem Weg zwischen dem ruhigsten und dem vollsten Tag, eine Zahl ohne Bedeutung: 236 Tage wirken „darunter“, 2 „darüber“.'
				},
				wind: {
					categorical:
						'Zehn Bänder zu 3,7 kn, zehn Farbtöne ohne Bezug zueinander. Du kannst West nicht von Ost unterscheiden, nicht einmal sehen, dass die Bänder eine Reihenfolge haben.',
					sequential:
						'Die Reihenfolge ist da, aber Windstille liegt bei einem mittleren Grün (0 kn liegt bei 51 % des Wegs von −19 bis 18), und nichts hebt sie hervor, also trennen sich West- und Ostwind nicht.',
					diverging:
						'Windstille Tage sind weiß, Westwind rot, Ostwind blau, dunkler, je stärker. Die Skala ist auf 0 zentriert (±19 kn). An 131 Tagen kommt der Wind aus Westen, an 70 aus Osten; das dunkle Blau vom 12. und 13. Oktober kommt kurz vor dem Fall.'
				},
				lead: {
					categorical:
						'Drei Gruppen, drei Farbtöne, keiner davon steht für „mehr“. Die Jahreszeiten werden sichtbar: Kurzstreckenzieher im Frühjahr und im Oktober, Langstreckenzieher im Mai und August, Standvögel im Hochsommer.',
					sequential:
						'Viridis bringt die Gruppen in eine Reihenfolge, long-distance dunkel, resident in der Mitte, short-distance hell, als lägen die Standvögel zwischen den beiden. Diese Reihenfolge ist nur das Alphabet.',
					diverging:
						'Die Standvögel bekommen die weiße Mitte und wirken wie „nichts“, die beiden Zugvogelgruppen wie Gegensätze. Beides stimmt nicht.'
				}
			},
			alt: (v: string, p: string) =>
				`Kalender der Saison 2026, 15. März bis 15. November: eine Zeile pro Monat, eine Zelle pro Tag, eingefärbt nach ${v} mit einer ${p} Palette. Vollster Tag 14. Oktober (286 Vögel); stärkster Ostwind 12. Oktober (18 kn).`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const fmt = $derived((v: number, digits = 0) =>
		v.toLocaleString(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits })
	);

	let view = $state<View>('captures');
	let palette = $state<Palette>('categorical');
	let found = $state<View[]>([]);
	$effect(() => {
		if (FIT[view] === palette && !found.includes(view)) found = [...found, view];
	});

	const cells = $derived(CELLS[view]);
	const [lo, hi] = $derived(extent(cells));
	const verdict = $derived(
		FIT[view] === palette ? s.fits : view === 'wind' && palette === 'sequential' ? s.half : s.wrong
	);
	// The legend of a number: the colour scale sampled finely, with its ends (and 0 when centred).
	const ramp = $derived(
		Array.from({ length: 65 }, (_, i) => {
			const v = lo + ((hi - lo) * i) / 64;
			return `${colour(view, palette, v)} ${((i / 64) * 100).toFixed(2)}%`;
		}).join(', ')
	);
	const zeroAt = $derived(view === 'wind' ? position(view, 'sequential', 0) : null);
	const showMiddle = $derived(palette === 'diverging' && view === 'captures');

	const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1));
	const MARGIN = { top: 8, right: 8, bottom: 40, left: 40 };
	const label = (c: { date: string; value: number }) => {
		const v =
			view === 'lead'
				? GROUPS[c.value]
				: `${fmt(c.value, view === 'wind' ? 1 : 0)} ${s.units[view]}`;
		return `${c.date}: ${v}`;
	};
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.view}
			options={VIEWS.map((v) => ({ value: v, label: s.views[v] }))}
			bind:value={view}
		/>
		<SegmentedControl
			label={s.palette}
			options={PALETTES.map((p) => ({ value: p, label: s.palettes[p] }))}
			bind:value={palette}
		/>
	</div>

	<Chart
		height={250}
		margin={MARGIN}
		label={s.alt(s.views[view], s.palettes[palette].toLowerCase())}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = band(DAYS, [0, w], { padding: 0.08 })}
			{@const y = band(s.months, [0, h], { padding: 0.08 })}
			<g class="cells">
				{#each cells as c (c.date)}
					<rect
						x={x(String(c.day))}
						y={y(s.months[MONTHS.indexOf(c.month)])}
						width={x.bandwidth()}
						height={y.bandwidth()}
						fill={colour(view, palette, c.value)}
						stroke="var(--border)"
						stroke-width="0.5"
					>
						<title>{label(c)}</title>
					</rect>
				{/each}
			</g>
			<AxisBand
				scale={x}
				innerHeight={h}
				label={s.day}
				format={(d) => (d === '1' || Number(d) % 5 === 0 ? d : '')}
			/>
			<AxisBand scale={y} orient="left" />
		{/snippet}
	</Chart>

	<div class="legend" aria-hidden="true">
		{#if view === 'lead'}
			{#each GROUPS as g, i (g)}
				<span class="item">
					<span class="swatch" style:background={colour(view, palette, i)}></span>{g}
				</span>
			{/each}
		{:else}
			<span>{fmt(lo)}</span>
			<span class="ramp" style:background="linear-gradient(to right, {ramp})">
				{#if zeroAt !== null}
					<span class="mark" style:left="{zeroAt * 100}%"><span>0</span></span>
				{:else if showMiddle}
					<span class="mark" style:left="50%"><span>{fmt(middle(view), 1)}</span></span>
				{/if}
			</span>
			<span>{fmt(hi)}</span>
			<span class="unit">{s.units[view]}</span>
		{/if}
	</div>

	<p class="readout" aria-live="polite">
		<strong class:ok={FIT[view] === palette}>{verdict}</strong>
		{s.say[view][palette]}
	</p>
	<p class="found">
		{s.found(found.length)}
		{#each VIEWS as v (v)}
			<span class="tick" class:on={found.includes(v)}>
				{found.includes(v) ? '✓' : '·'}
				{s.views[v]}
			</span>
		{/each}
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
	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.75rem;
		font-size: 0.85rem;
		color: var(--ink-2);
		margin: 0.25rem 0 0 40px;
		min-height: 2.2rem;
	}
	.item {
		display: inline-flex;
		align-items: center;
		gap: 0.35rem;
	}
	.swatch {
		width: 14px;
		height: 14px;
		border-radius: 2px;
	}
	.ramp {
		position: relative;
		width: 180px;
		height: 12px;
		border-radius: 2px;
	}
	.mark {
		position: absolute;
		top: -3px;
		height: 18px;
		border-left: 1px solid var(--ink);
	}
	.mark span {
		position: absolute;
		top: 18px;
		transform: translateX(-50%);
		font-size: 0.75rem;
	}
	.readout {
		min-height: 3em;
		margin: 0.75rem 0 0;
	}
	.readout strong {
		color: var(--ink);
	}
	.readout strong.ok {
		color: var(--good);
	}
	.found {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		margin: 0.5rem 0 0;
		font-size: 0.9rem;
		color: var(--ink-2);
	}
	.tick.on {
		color: var(--ink);
		font-weight: 600;
	}
</style>
