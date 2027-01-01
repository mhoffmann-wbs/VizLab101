<!-- The 265 whitethroat wings as a histogram, drawn as matplotlib's `hist` draws given edges: you
     pick the bin width (1–7 mm) and the start (each width has as many starts as it is millimetres
     wide), and the readout measures the deepest dip. Colouring by species shows what the column
     holds. Under it every width from every start as a small histogram with its dip, to click. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import { linear, mplAxis } from '#lib/viz/scales.ts';
	import { BIRDS, HEAPING, WIDTHS, bins, dip, starts, type Species, type Width } from './dips.ts';

	const S = {
		en: {
			width: 'Bin width',
			start: 'First edge',
			species: 'Species',
			speciesModes: { off: 'not shown', on: 'coloured' },
			names: { LESWH: 'Lesser Whitethroat', WHITE: 'Common Whitethroat' } as Record<
				Species,
				string
			>,
			count: 'birds',
			dip: (
				w: string,
				s: string,
				n: number,
				v: number,
				a: string,
				b: string,
				lower: number,
				p: number
			) =>
				`${w} mm bins from ${s}: ${n} bins. The deepest dip, ${v} birds at ${a}–${b} mm, lies ${p} % below the lower of the two humps around it (${lower} birds).`,
			flat: (w: string, s: string, n: number) =>
				`${w} mm bins from ${s}: ${n} bins and one hump. No bin lies lower than a bin on each side of it.`,
			heaping: (a: number, b: number) =>
				`The two tallest bars, 65 and 70 mm, are where ringer ${HEAPING} rounds to: ${a} and ${b} of their birds. At 1 mm the bars show how the wings were measured as well as the birds.`,
			reveal: (l: string, c: string) =>
				`The column holds two species: Lesser Whitethroats ${l} mm, Common Whitethroats ${c} mm. They overlap at 67–69 mm, where the dip is when the bins show one.`,
			grid: 'Every width from every start',
			gridNote:
				'Each small histogram is one choice, labelled with its dip. Click one to draw it above.',
			none: 'no dip',
			thumb: (w: number, s: string, p: number) =>
				`${w} mm bins from ${s}: ${p ? `dip ${p} %` : 'no dip'}`,
			alt: (w: string, s: string, items: string) =>
				`Histogram of 265 whitethroat wings, ${w} mm bins from ${s}: ${items}.`
		},
		de: {
			width: 'Klassenbreite',
			start: 'Erste Kante',
			species: 'Arten',
			speciesModes: { off: 'nicht gezeigt', on: 'eingefärbt' },
			names: { LESWH: 'Klappergrasmücke', WHITE: 'Dorngrasmücke' } as Record<Species, string>,
			count: 'Vögel',
			dip: (
				w: string,
				s: string,
				n: number,
				v: number,
				a: string,
				b: string,
				lower: number,
				p: number
			) =>
				`Klassen von ${w} mm ab ${s}: ${n} Klassen. Die tiefste Senke, ${v} Vögel bei ${a}–${b} mm, liegt ${p} % unter dem niedrigeren der beiden Gipfel daneben (${lower} Vögel).`,
			flat: (w: string, s: string, n: number) =>
				`Klassen von ${w} mm ab ${s}: ${n} Klassen und ein Gipfel. Keine Klasse liegt niedriger als je eine Klasse links und rechts von ihr.`,
			heaping: (a: number, b: number) =>
				`Die beiden höchsten Balken, 65 und 70 mm, liegen dort, wohin Beringer ${HEAPING} rundet: ${a} bzw. ${b} der Vögel darin hat ${HEAPING} gemessen. Bei 1 mm zeigen die Balken neben den Vögeln auch, wie gemessen wurde.`,
			reveal: (l: string, c: string) =>
				`Die Spalte enthält zwei Arten: Klappergrasmücken ${l} mm, Dorngrasmücken ${c} mm. Sie überlappen bei 67–69 mm, dort, wo die Senke liegt, wenn die Klassen eine zeigen.`,
			grid: 'Jede Breite von jedem Start',
			gridNote:
				'Jedes kleine Histogramm ist eine Wahl, beschriftet mit seiner Senke. Klick eins an, dann wird es oben gezeichnet.',
			none: 'keine Senke',
			thumb: (w: number, s: string, p: number) =>
				`Klassen von ${w} mm ab ${s}: ${p ? `Senke ${p} %` : 'keine Senke'}`,
			alt: (w: string, s: string, items: string) =>
				`Histogramm von 265 Grasmückenflügeln, Klassen von ${w} mm ab ${s}: ${items}.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const num = (v: number, digits = 1) =>
		v.toLocaleString(currentLang() === 'de' ? 'de-DE' : 'en-GB', {
			minimumFractionDigits: digits,
			maximumFractionDigits: digits
		});

	let width = $state<Width>(2);
	let start = $state(58.5);
	let species = $state<'off' | 'on'>('off');

	/** Pick a width: keep the start's place in the cycle where the new width has one. */
	function pickWidth(w: Width) {
		const i = Math.round(58.5 - start);
		width = w;
		start = starts(w)[Math.min(i, w - 1)];
	}

	const bs = $derived(bins(width, start));
	const d = $derived(dip(bs));
	const pct = (v: number) => Math.round(v * 100);
	const axis = $derived(mplAxis([0, ...bs.map((b) => b.count)], { sticky: [0] }));
	const X_DOMAIN: [number, number] = [52, 84];

	const COLOR: Record<Species, string> = { LESWH: 'var(--series-1)', WHITE: 'var(--series-2)' };

	const rects = $derived(
		species === 'off'
			? bs.map((b) => ({ x0: b.x0, x1: b.x1, y0: 0, y1: b.count, fill: 'var(--series-1)' }))
			: bs.flatMap((b) => [
					{ x0: b.x0, x1: b.x1, y0: 0, y1: b.by.LESWH, fill: COLOR.LESWH },
					{ x0: b.x0, x1: b.x1, y0: b.by.LESWH, y1: b.count, fill: COLOR.WHITE }
				])
	);
	const hatched = $derived(
		species === 'on'
			? bs.map((b) => ({ x0: b.x0, x1: b.x1, y0: b.by.LESWH, y1: b.count, fill: 'url(#bc-hatch)' }))
			: []
	);

	const rsAt = (mm: number) => BIRDS.filter((b) => b.wing === mm && b.ringer === HEAPING).length;
	const span = (sp: Species) => {
		const w = BIRDS.filter((b) => b.species === sp).map((b) => b.wing);
		return `${Math.min(...w)}–${Math.max(...w)}`;
	};

	const readout = $derived.by(() => {
		const w = String(width);
		const st = num(start);
		const text =
			d.depth > 0
				? s.dip(
						w,
						st,
						bs.length,
						d.valley!.count,
						num(d.valley!.x0),
						num(d.valley!.x1),
						Math.min(d.left!.count, d.right!.count),
						pct(d.depth)
					)
				: s.flat(w, st, bs.length);
		const parts = [text];
		if (width === 1) parts.push(s.heaping(rsAt(65), rsAt(70)));
		if (species === 'on') parts.push(s.reveal(span('LESWH'), span('WHITE')));
		return parts.join(' ');
	});

	/** Thumbnails: every width from every start, on one x scale. */
	const TW = 88;
	const TH = 40;
	const tx = linear(X_DOMAIN, [0, TW]);
	const THUMBS = WIDTHS.map((w) =>
		starts(w).map((st) => {
			const b = bins(w, st);
			const top = Math.max(...b.map((x) => x.count));
			return { w, st, bins: b, top, depth: dip(b).depth };
		})
	);
</script>

<div class="lesson">
	<div class="controls">
		<SegmentedControl
			label={s.width}
			options={WIDTHS.map((w) => ({ value: w, label: `${w} mm` }))}
			bind:value={() => width, (w) => pickWidth(w as Width)}
		/>
		<SegmentedControl
			label={s.start}
			options={starts(width).map((v) => ({ value: v, label: num(v) }))}
			bind:value={start}
		/>
		<SegmentedControl
			label={s.species}
			options={(['off', 'on'] as const).map((v) => ({ value: v, label: s.speciesModes[v] }))}
			bind:value={species}
		/>
	</div>

	{#if species === 'on'}
		<Legend
			items={[
				{ label: s.names.LESWH, color: COLOR.LESWH, kind: 'swatch' as const },
				{ label: `${s.names.WHITE} (///)`, color: COLOR.WHITE, kind: 'swatch' as const }
			]}
		/>
	{/if}

	<Chart
		height={280}
		margin={{ top: 12, right: 16, bottom: 44, left: 48 }}
		label={s.alt(
			String(width),
			num(start),
			bs
				.map((b) =>
					species === 'on'
						? `${num(b.x0)}–${num(b.x1)} ${b.count} (${b.by.LESWH} + ${b.by.WHITE})`
						: `${num(b.x0)}–${num(b.x1)} ${b.count}`
				)
				.join(', ')
		)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(X_DOMAIN, [0, w])}
			{@const y = linear(axis.domain, [h, 0])}
			<defs>
				<pattern
					id="bc-hatch"
					width="5"
					height="5"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<line class="hatch" x1="0" y1="0" x2="0" y2="5" />
				</pattern>
			</defs>
			<AxisY scale={y} innerWidth={w} tickValues={axis.ticks} label={s.count} grid />
			<Rects data={rects} xScale={x} yScale={y} gap={1} />
			<Rects data={hatched} xScale={x} yScale={y} gap={1} />
			{#if d.depth > 0}
				{@const lower = Math.min(d.left!.count, d.right!.count)}
				<line class="level" x1={x(d.left!.x0)} x2={x(d.right!.x1)} y1={y(lower)} y2={y(lower)} />
				<line
					class="depth"
					x1={x((d.valley!.x0 + d.valley!.x1) / 2)}
					x2={x((d.valley!.x0 + d.valley!.x1) / 2)}
					y1={y(lower)}
					y2={y(d.valley!.count)}
				/>
				<text
					class="pct"
					x={x((d.valley!.x0 + d.valley!.x1) / 2)}
					y={y(lower) - 6}
					text-anchor="middle"
				>
					−{pct(d.depth)} %
				</text>
			{/if}
			<AxisX scale={x} innerHeight={h} ticks={8} format={(v) => num(v, 0)} label="wing_mm" />
		{/snippet}
	</Chart>

	<p class="readout" aria-live="polite">{readout}</p>

	<h3>{s.grid}</h3>
	<p class="note">{s.gridNote}</p>
	<div class="grid">
		{#each THUMBS as row (row[0].w)}
			<div class="row">
				<span class="wlabel">{row[0].w} mm</span>
				{#each row as t (t.st)}
					<button
						class="thumb"
						class:on={t.w === width && t.st === start}
						aria-pressed={t.w === width && t.st === start}
						aria-label={s.thumb(t.w, num(t.st), pct(t.depth))}
						onclick={() => {
							width = t.w;
							start = t.st;
						}}
					>
						<svg width={TW} height={TH} aria-hidden="true">
							{#each t.bins as b (b.x0)}
								{@const hgt = (b.count / t.top) * (TH - 2)}
								<rect
									x={tx(b.x0) + 0.5}
									width={Math.max(0, tx(b.x1) - tx(b.x0) - 1)}
									y={TH - hgt}
									height={hgt}
								/>
							{/each}
						</svg>
						<span class="cap">{num(t.st)}</span>
						<span class="cap">{t.depth ? `−${pct(t.depth)} %` : s.none}</span>
					</button>
				{/each}
			</div>
		{/each}
	</div>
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
		align-items: end;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.readout {
		min-height: 3em;
		margin: 0.5rem 0 0;
		font-weight: 600;
	}
	h3 {
		margin: 1.25rem 0 0.25rem;
		font-size: 1rem;
	}
	.note {
		color: var(--muted);
		margin: 0 0 0.5rem;
	}
	.grid {
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
		overflow-x: auto;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 0.35rem;
	}
	.wlabel {
		flex: 0 0 3rem;
		font-size: 0.85rem;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.thumb {
		flex: 0 0 auto;
		width: calc(88px + 0.5rem);
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0.2rem;
		border: 1px solid var(--border);
		border-radius: 4px;
		background: var(--surface-2);
		cursor: pointer;
		font: inherit;
	}
	.thumb.on {
		outline: 2px solid var(--accent);
		outline-offset: 1px;
	}
	.thumb rect {
		fill: var(--series-1);
	}
	.cap {
		font-size: 0.72rem;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	.hatch {
		stroke: var(--ink);
		stroke-width: 1.2;
		opacity: 0.55;
	}
	.level,
	.depth {
		stroke: var(--ink);
		stroke-width: 1.25;
	}
	.level {
		stroke-dasharray: 4 3;
	}
	.pct {
		font-size: 12px;
		font-weight: 600;
		fill: var(--ink);
	}
</style>
