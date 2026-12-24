<!-- Captures per month for the 12 mist nets, drawn in one colour per net (matplotlib's default cycle,
     tab10) or as grey plus one: every net in grey, the chosen one in colour, wider, on top and named
     at its end. A sentence says what the chart lets you read about the chosen net. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { TAB10 } from '#lib/viz/palettes.ts';
	import { LINES, MONTHS, NETS, TAB10_OF, best, leads, twinOf } from './nets.ts';

	const MONTH_NAMES = {
		en: [
			'',
			'',
			'',
			'March',
			'April',
			'May',
			'June',
			'July',
			'August',
			'September',
			'October',
			'November'
		],
		de: [
			'',
			'',
			'',
			'März',
			'April',
			'Mai',
			'Juni',
			'Juli',
			'August',
			'September',
			'Oktober',
			'November'
		]
	};
	/** tab10's grey: the colour matplotlib's default cycle gives the eighth line. */
	const TAB10_GREY = TAB10[7];

	const S = {
		en: {
			colours: 'Colours',
			perNet: 'One per net (tab10)',
			grey: 'Grey plus one',
			net: 'Net',
			yLabel: 'captures per month',
			and: 'and',
			ordinal: (n: number) =>
				`${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`,
			findTwin: (n: string, twin: string) =>
				`${n} has the same colour as ${twin}: tab10 has ten colours, so the eleventh and twelfth nets start over. The legend can’t tell you which of the two lines is ${n}.`,
			findGrey: (n: string) =>
				`${n} gets tab10’s grey, the colour that stands out least. To find it, you match one of twelve colours in the legend, then look for the line.`,
			find: (n: string) =>
				`To find ${n}, you match its colour with one of twelve in the legend, then look for the line.`,
			leads: (n: string, months: string) => `${n} is the top line in ${months}.`,
			never: (n: string, place: string, month: string) =>
				`${n} is never the top line; at best it is ${place} (in ${month}).`,
			alt: (grey: boolean, n: string) =>
				grey
					? `Line chart of captures per month for the 12 mist nets, March to November: every net in grey, ${n} in colour, wider and labelled. Most nets peak in October (N01 at 310); the reed nets N07 to N09 are open only from April to September.`
					: `Line chart of captures per month for the 12 mist nets, March to November, one colour per net from matplotlib’s tab10 palette: N11 has N01’s colour and N12 N02’s. Most nets peak in October (N01 at 310); the reed nets N07 to N09 are open only from April to September.`
		},
		de: {
			colours: 'Farben',
			perNet: 'Eine pro Netz (tab10)',
			grey: 'Grau plus eins',
			net: 'Netz',
			yLabel: 'Fänge pro Monat',
			and: 'und',
			ordinal: (n: number) => String(n),
			findTwin: (n: string, twin: string) =>
				`${n} hat dieselbe Farbe wie ${twin}: tab10 hat zehn Farben, also fangen das elfte und zwölfte Netz von vorn an. Die Legende kann dir nicht sagen, welche der beiden Linien ${n} ist.`,
			findGrey: (n: string) =>
				`${n} bekommt das Grau von tab10, die Farbe, die am wenigsten auffällt. Um es zu finden, suchst du eine von zwölf Farben in der Legende und dann die Linie.`,
			find: (n: string) =>
				`Um ${n} zu finden, suchst du seine Farbe unter zwölf in der Legende und dann die Linie.`,
			leads: (n: string, months: string) => `${n} ist die oberste Linie im ${months}.`,
			never: (n: string, place: string, month: string) =>
				`${n} ist nie die oberste Linie; bestenfalls liegt es auf Platz ${place} (im ${month}).`,
			alt: (grey: boolean, n: string) =>
				grey
					? `Liniendiagramm der Fänge pro Monat für die 12 Japannetze, März bis November: alle Netze grau, ${n} farbig, breiter und beschriftet. Die meisten Netze erreichen im Oktober ihren Höchststand (N01 mit 310); die Schilfnetze N07 bis N09 stehen nur von April bis September.`
					: `Liniendiagramm der Fänge pro Monat für die 12 Japannetze, März bis November, eine Farbe pro Netz aus der Palette tab10 von matplotlib: N11 hat die Farbe von N01, N12 die von N02. Die meisten Netze erreichen im Oktober ihren Höchststand (N01 mit 310); die Schilfnetze N07 bis N09 stehen nur von April bis September.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const monthName = (m: number) => MONTH_NAMES[lang][m];
	const short = (m: number) => monthName(m).slice(0, 3);

	let mode = $state<'colours' | 'grey'>('colours');
	let net = $state('N08');

	/** "May, June, July and August". */
	function list(months: number[]): string {
		const names = months.map(monthName);
		return names.length < 2
			? names.join('')
			: `${names.slice(0, -1).join(', ')} ${s.and} ${names.at(-1)}`;
	}

	const say = $derived.by(() => {
		if (mode === 'colours') {
			const twin = twinOf(net);
			if (twin) return s.findTwin(net, twin);
			return TAB10_OF[net] === TAB10_GREY ? s.findGrey(net) : s.find(net);
		}
		const top = leads(net);
		if (top.length) return s.leads(net, list(top));
		const b = best(net);
		return s.never(net, s.ordinal(b.place), monthName(b.month));
	});

	/** Grey plus one draws the chosen net last, on top of the grey ones. */
	const order = $derived(mode === 'grey' ? [...NETS.filter((n) => n !== net), net] : NETS);
	const end = $derived(LINES[net].at(-1)!);

	const MARGIN = { top: 16, right: 44, bottom: 32, left: 52 };
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.colours}
			options={[
				{ value: 'colours', label: s.perNet },
				{ value: 'grey', label: s.grey }
			]}
			bind:value={mode}
		/>
		<SegmentedControl
			label={s.net}
			options={NETS.map((n) => ({ value: n, label: n }))}
			bind:value={net}
		/>
	</div>

	<Chart height={300} margin={MARGIN} label={s.alt(mode === 'grey', net)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear([MONTHS[0] - 0.3, MONTHS.at(-1)! + 0.3], [0, w])}
			{@const y = linear([0, 320], [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={[0, 50, 100, 150, 200, 250, 300]}
				label={s.yLabel}
				grid
			/>
			<AxisX scale={x} innerHeight={h} tickValues={MONTHS} format={short} />
			{#each order as n (n)}
				{@const one = mode === 'grey' && n === net}
				<Line
					points={LINES[n]}
					xScale={x}
					yScale={y}
					color={mode === 'colours' ? TAB10_OF[n] : one ? 'var(--series-1)' : 'var(--axis)'}
					width={one ? 3 : mode === 'grey' ? 1.25 : 1.75}
				/>
			{/each}
			{#if mode === 'grey'}
				<text class="end" x={x(end.x) + 6} y={y(end.y)} dominant-baseline="middle">{net}</text>
			{/if}
		{/snippet}
	</Chart>
	{#if mode === 'colours'}
		<Legend items={NETS.map((n) => ({ label: n, color: TAB10_OF[n] }))} />
	{/if}

	<p class="say" aria-live="polite">{say}</p>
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
	.end {
		font-size: 0.85rem;
		font-weight: 700;
		fill: var(--series-1-ink);
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3;
	}
	.say {
		min-height: 3em;
		font-weight: 600;
		margin: 0.75rem 0 0;
	}
</style>
