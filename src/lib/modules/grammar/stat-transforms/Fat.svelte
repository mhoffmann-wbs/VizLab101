<!-- The second example: the mean mass of the 184 garden warblers per fat score as bars, and the count the
     same stat yields: hidden, as the bar's opacity, as a number above the bar, or both. Bars over fewer
     than 10 birds get a dashed outline in the opacity modes, so the weak means are not a shade alone. The
     sentence under the chart gives every mean and count. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import { FAT_BARS, FEW, opacityOf } from './fat.ts';

	type Mode = 'none' | 'shade' | 'number' | 'both';
	const MODES: Mode[] = ['none', 'shade', 'number', 'both'];

	const S = {
		en: {
			count: 'Show the count',
			modes: {
				none: 'hidden',
				shade: 'as shade',
				number: 'as number',
				both: 'both'
			} satisfies Record<Mode, string>,
			x: 'fat score',
			y: 'mean mass_g',
			bar: 'mean mass of the birds with that fat score',
			birds: (n: number) => (n === 1 ? '1 bird' : `${n} birds`),
			few: (n: number) => `fewer than ${n} birds: dashed`,
			shade: 'the paler, the fewer birds',
			read: () =>
				`Garden warblers by fat score, mean mass and birds: ${FAT_BARS.map((b) => `${b.fat}: ${fmt(b.mean, 'en')} g over ${S.en.birds(b.n)}`).join('; ')}.`,
			say: {
				none: 'Seven bars, and the mean rises from 17.78 g to 23.30 g. Every bar looks equally solid, the one over 2 birds as much as the one over 63.',
				shade:
					'The shade is the count. The bar for fat score 6 is very pale (2 birds) and dashed, and so is the one for score 0 (6 birds). Without the numbers you can read that they are weak, not how weak.',
				number:
					'The numbers say how many birds each mean is over: 6 at score 0, 2 at score 6. The bars are equally solid, so you have to read each one.',
				both: 'Shade and number together: the eye sees which bars are weak, the number says how weak. The solid middle of the chart, scores 1 to 5, rests on 12 to 63 birds each.'
			} satisfies Record<Mode, string>,
			alt: (mode: Mode) =>
				`Bar chart: mean mass of garden warblers on Skerryholm for each fat score from 0 to 6, rising from 17.78 to 23.30 grams. Count of birds per bar: ${mode === 'none' ? 'hidden' : 'shown'}. The numbers are in the text below.`
		},
		de: {
			count: 'Anzahl zeigen',
			modes: {
				none: 'versteckt',
				shade: 'als Tönung',
				number: 'als Zahl',
				both: 'beides'
			} satisfies Record<Mode, string>,
			x: 'Fettstufe',
			y: 'mittleres mass_g',
			bar: 'mittlere Masse der Vögel mit dieser Fettstufe',
			birds: (n: number) => (n === 1 ? '1 Vogel' : `${n} Vögel`),
			few: (n: number) => `weniger als ${n} Vögel: gestrichelt`,
			shade: 'je blasser, desto weniger Vögel',
			read: () =>
				`Gartengrasmücken nach Fettstufe, mittlere Masse und Vögel: ${FAT_BARS.map((b) => `${b.fat}: ${fmt(b.mean, 'de')} g über ${S.de.birds(b.n)}`).join('; ')}.`,
			say: {
				none: 'Sieben Balken, und der Mittelwert steigt von 17,78 g auf 23,30 g. Jeder Balken wirkt gleich solide, der über 2 Vögel so sehr wie der über 63.',
				shade:
					'Die Tönung ist die Anzahl. Der Balken für Fettstufe 6 ist sehr blass (2 Vögel) und gestrichelt, ebenso der für Stufe 0 (6 Vögel). Ohne die Zahlen siehst du, dass sie schwach sind, nicht wie schwach.',
				number:
					'Die Zahlen sagen, über wie viele Vögel jeder Mittelwert geht: 6 bei Stufe 0, 2 bei Stufe 6. Die Balken sind gleich solide, du musst also jeden einzeln lesen.',
				both: 'Tönung und Zahl zusammen: Das Auge sieht, welche Balken schwach sind, die Zahl sagt, wie schwach. Die solide Mitte des Diagramms, Stufen 1 bis 5, ruht auf je 12 bis 63 Vögeln.'
			} satisfies Record<Mode, string>,
			alt: (mode: Mode) =>
				`Balkendiagramm: mittlere Masse der Gartengrasmücken auf Skerryholm für jede Fettstufe von 0 bis 6, von 17,78 auf 23,30 Gramm steigend. Anzahl der Vögel pro Balken: ${mode === 'none' ? 'versteckt' : 'gezeigt'}. Die Zahlen stehen im Text darunter.`
		}
	};
	const fmt = (v: number, lang: 'en' | 'de') =>
		v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: 2,
			maximumFractionDigits: 2
		});
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let mode = $state<Mode>('none');
	const shaded = $derived(mode === 'shade' || mode === 'both');
	const numbered = $derived(mode === 'number' || mode === 'both');
	const MARGIN = { top: 26, right: 16, bottom: 48, left: 56 };
</script>

<div class="lesson">
	<div class="row">
		<span class="ctl" aria-hidden="true">{s.count}</span>
		<SegmentedControl
			label={s.count}
			options={MODES.map((m) => ({ value: m, label: s.modes[m] }))}
			bind:value={mode}
		/>
	</div>

	<Chart height={300} margin={MARGIN} label={s.alt(mode)}>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = band(
				FAT_BARS.map((b) => String(b.fat)),
				[0, w],
				{ padding: 0.2 }
			)}
			{@const y = linear([0, 25], [h, 0])}
			<AxisY scale={y} innerWidth={w} tickValues={[0, 5, 10, 15, 20, 25]} label={s.y} grid />
			<AxisBand scale={x} innerHeight={h} label={s.x} />
			{#each FAT_BARS as b (b.fat)}
				{@const bx = x(String(b.fat)) ?? 0}
				<rect
					class="bar"
					class:few={shaded && b.n < FEW}
					x={bx}
					width={x.bandwidth()}
					y={y(b.mean)}
					height={h - y(b.mean)}
					style:opacity={shaded ? opacityOf(b.n) : 1}
				/>
				{#if numbered}
					<text class="n" x={bx + x.bandwidth() / 2} y={y(b.mean) - 6} text-anchor="middle">
						{b.n}
					</text>
				{/if}
			{/each}
		{/snippet}
	</Chart>
	<Legend items={[{ label: s.bar, color: 'var(--series-1)', kind: 'square' }]} />
	{#if shaded}<p class="hint">{s.shade}; {s.few(FEW)}</p>{/if}
	{#if numbered}<p class="hint">
			{lang === 'de' ? 'Zahl über dem Balken: Vögel' : 'number above the bar: birds'}
		</p>{/if}

	<div class="readout" aria-live="polite">
		<p>{s.read()}</p>
		<p>{s.say[mode]}</p>
	</div>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		display: grid;
		gap: 0.6rem;
	}
	.bar {
		fill: var(--series-1);
	}
	/* Few birds: a dashed outline as well as the pale shade, never the shade alone. */
	.bar.few {
		stroke: var(--ink);
		stroke-width: 1.5;
		stroke-dasharray: 4 3;
	}
	.n {
		fill: var(--ink);
		font-size: 0.85rem;
		font-variant-numeric: tabular-nums;
	}
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.ctl {
		font-size: 0.9rem;
		color: var(--muted);
	}
	.hint {
		margin: 0;
		font-size: 0.85rem;
		color: var(--muted);
	}
	.readout p {
		margin: 0.3rem 0;
		font-variant-numeric: tabular-nums;
	}
</style>
