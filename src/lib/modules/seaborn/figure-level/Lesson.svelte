<!-- The figure sns.relplot makes for the 323 blackcaps with col, row, col_wrap, height and aspect
     (grid.ts), drawn to scale: the SVG's units are points (72 per inch), so panels, fonts and markers
     shrink together as the figure grows, as the PNG does when a page fits it to its width. The white
     figure, black text and blue points are matplotlib's defaults (content, from the model). A readout
     gives the size in inches and pixels, sentences say what to read and the text alternative lists
     every panel with its birds, so nothing depends on reading the tiny print of a wide figure. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		ASPECTS,
		BIRDS,
		COLS,
		DPI,
		ERRORS,
		HEIGHTS,
		MPL,
		ROWS,
		WRAPS,
		X_DOMAIN,
		Y_DOMAIN,
		code,
		error,
		grid,
		levels,
		ticks,
		type Aspect,
		type Col,
		type Height,
		type Row,
		type Wrap
	} from './grid.ts';

	const MONTHS = {
		en: ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
		de: ['', 'Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez']
	};
	/** The months with a single blackcap. */
	const SINGLE = (levels('month') as number[]).filter(
		(m) => BIRDS.filter((b) => b.month === m).length === 1
	);

	const S = {
		en: {
			none: 'none',
			inch: 'in',
			readout: (w: string, h: string, pw: string, ph: string, r: number, c: number) =>
				`Figure ${w} × ${h} in, ${pw} × ${ph} px at ${DPI} dpi · grid ${r} × ${c}`,
			read: {
				size: (w: string, h: string, c: number, pw: string, r: number, ph: string) =>
					`relplot made the figure itself: ${c} column${c > 1 ? 's' : ''} × ${pw} in = ${w} in wide, ${r} row${r > 1 ? 's' : ''} × ${ph} in = ${h} in tall. You don't give a figsize; you give one panel's height and aspect, and seaborn multiplies.`,
				single: 'One panel with all 323 blackcaps.',
				sex: 'col="sex": one panel per sex, M first, because the first blackcap in the file is a male (149 males, 174 females).',
				month: (single: string) =>
					`col="month": 8 panels, not 9. No blackcap was caught in July, so there is no July panel. Four months hold a single bird each (${single}).`,
				age: 'row="age": adults above first-years, in the order of the file again.',
				empty: (n: number, k: number) =>
					`${k} of the ${n} panels are empty: no adult in November, no first-year in March, June or August.`,
				wide: (w: string, px: string) =>
					`At ${w} in wide, the PNG is ${px} px across. Fitted to a page, its text shrinks to a few pixels: you see the shapes, but you can't read the axes.`,
				wrap: (k: number, n: number, r: number, empty: number) =>
					`col_wrap=${k}: ${n} panels in ${r} row${r > 1 ? 's' : ''} of ${k}${empty ? `, ${empty} slot${empty > 1 ? 's' : ''} left empty` : ''}. g.axes is flat now, shape (${n},).`,
				roomy:
					'Two panels keep room for three: col_wrap fixes the number of columns, whatever the number of panels.',
				shared:
					'All panels share both axes (wing 68.45–80.55 mm, mass 15.4–24.2 g), so tick labels and axis labels sit only on the outer panels: y on the first column, x on every panel with nothing below it.'
			},
			why: {
				rowWrap:
					'seaborn refuses before it draws: col_wrap folds one long row of columns into several rows, so the rows are taken. Choose row or col_wrap.',
				noCol:
					'Without col there is nothing to wrap: seaborn counts 0 columns, gets 0 rows and fails with a message that doesn’t say why. Choose a column for col first.'
			},
			panel: (t: string, n: number) => `${t || 'the one panel'}: ${n} bird${n === 1 ? '' : 's'}`,
			alt: (size: string, panels: string) =>
				`Figure as seaborn's relplot draws it, ${size}: scatter plots of wing length against mass of the blackcaps, one per panel. ${panels}.`,
			code: 'Python for this choice'
		},
		de: {
			none: 'keine',
			inch: 'Zoll',
			readout: (w: string, h: string, pw: string, ph: string, r: number, c: number) =>
				`Figure ${w} × ${h} Zoll, ${pw} × ${ph} px bei ${DPI} dpi · Raster ${r} × ${c}`,
			read: {
				size: (w: string, h: string, c: number, pw: string, r: number, ph: string) =>
					`relplot hat die Figure selbst gemacht: ${c} Spalte${c > 1 ? 'n' : ''} × ${pw} Zoll = ${w} Zoll breit, ${r} Zeile${r > 1 ? 'n' : ''} × ${ph} Zoll = ${h} Zoll hoch. Du gibst keine figsize an, sondern Höhe und Seitenverhältnis eines Panels, und seaborn multipliziert.`,
				single: 'Ein Panel mit allen 323 Mönchsgrasmücken.',
				sex: 'col="sex": ein Panel pro Geschlecht, M zuerst, weil die erste Mönchsgrasmücke in der Datei ein Männchen ist (149 Männchen, 174 Weibchen).',
				month: (single: string) =>
					`col="month": 8 Panels, nicht 9. Im Juli wurde keine Mönchsgrasmücke gefangen, also gibt es kein Juli-Panel. Vier Monate haben je nur einen Vogel (${single}).`,
				age: 'row="age": Altvögel über Diesjährigen, wieder in der Reihenfolge der Datei.',
				empty: (n: number, k: number) =>
					`${k} der ${n} Panels sind leer: kein Altvogel im November, kein Diesjähriger im März, Juni oder August.`,
				wide: (w: string, px: string) =>
					`Bei ${w} Zoll Breite ist das PNG ${px} px breit. Auf eine Seite eingepasst, schrumpft seine Schrift auf wenige Pixel: Du siehst die Formen, aber die Achsen kannst du nicht lesen.`,
				wrap: (k: number, n: number, r: number, empty: number) =>
					`col_wrap=${k}: ${n} Panels in ${r} Zeile${r > 1 ? 'n' : ''} zu ${k}${empty ? `, ${empty} Platz${empty > 1 ? 'e' : ''} bleib${empty > 1 ? 'en' : 't'} leer` : ''}. g.axes ist jetzt flach, Form (${n},).`,
				roomy:
					'Zwei Panels behalten Platz für drei: col_wrap legt die Zahl der Spalten fest, egal wie viele Panels es gibt.',
				shared:
					'Alle Panels teilen beide Achsen (Flügel 68,45–80,55 mm, Masse 15,4–24,2 g), deshalb stehen Tick-Beschriftungen und Achsentitel nur an den äußeren Panels: y in der ersten Spalte, x an jedem Panel, unter dem keins mehr kommt.'
			},
			why: {
				rowWrap:
					'seaborn lehnt ab, bevor es zeichnet: col_wrap faltet eine lange Reihe von Spalten in mehrere Zeilen, die Zeilen sind also schon vergeben. Nimm row oder col_wrap.',
				noCol:
					'Ohne col gibt es nichts zu falten: seaborn zählt 0 Spalten, kommt auf 0 Zeilen und scheitert mit einer Meldung, die nicht sagt, warum. Wähl zuerst eine Spalte für col.'
			},
			panel: (t: string, n: number) =>
				`${t || 'das eine Panel'}: ${n} ${n === 1 ? 'Vogel' : 'Vögel'}`,
			alt: (size: string, panels: string) =>
				`Figure, wie seaborns relplot sie zeichnet, ${size}: Streudiagramme von Flügellänge gegen Masse der Mönchsgrasmücken, eins pro Panel. ${panels}.`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 0) => fmt(lang, v, d);
	/** Inches as matplotlib prints them: 2.5, 7.5, 10. */
	const inch = (v: number) => n(v, Number.isInteger(v) ? 0 : 1);

	let col = $state<Col>('none');
	let row = $state<Row>('none');
	let wrap = $state<Wrap>('none');
	let height = $state<Height>(5);
	let aspect = $state<Aspect>(1);
	const st = $derived({ col, row, wrap, height, aspect });
	const err = $derived(error(st));
	const g = $derived(grid(st));
	const tk = $derived(g ? ticks(g) : null);

	const read = $derived.by(() => {
		if (!g) return [];
		const out = [
			s.read.size(
				inch(g.width),
				inch(g.height),
				g.ncol,
				inch(height * aspect),
				g.nrow,
				inch(height)
			)
		];
		if (col === 'none' && row === 'none') out.push(s.read.single);
		if (col === 'sex') out.push(s.read.sex);
		if (col === 'month') out.push(s.read.month(SINGLE.map((m) => MONTHS[lang][m]).join(', ')));
		if (row === 'age') out.push(s.read.age);
		const empty = g.panels.filter((p) => p.birds.length === 0).length;
		if (empty) out.push(s.read.empty(g.panels.length, empty));
		if (wrap !== 'none') {
			out.push(s.read.wrap(wrap, g.panels.length, g.nrow, g.empty));
			if (g.panels.length < wrap) out.push(s.read.roomy);
		}
		if (g.width >= 20) out.push(s.read.wide(inch(g.width), n(g.width * DPI)));
		if (g.panels.length > 1) out.push(s.read.shared);
		return out;
	});

	// ---- Drawing in points -------------------------------------------------------------------------
	const PT = 72;
	let boxWidth = $state(0);
	/** Displayed px per pt: fit the width, at most 420 px tall, never larger than the PNG at 100 dpi. */
	const k = $derived(g ? Math.min(boxWidth / (g.width * PT), 420 / (g.height * PT), DPI / PT) : 1);
	const fmtTick = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(1));
	const inView = (ts: number[], [lo, hi]: [number, number]) =>
		ts.filter((t) => t >= lo - 1e-9 && t <= hi + 1e-9);
	const panelsText = $derived(
		g ? g.panels.map((p) => s.panel(p.title, p.birds.length)).join('; ') : ''
	);
	const sizeText = $derived(g ? `${inch(g.width)} × ${inch(g.height)} ${s.inch}` : '');
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">col</span>
		<SegmentedControl
			label="col"
			options={COLS.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
			bind:value={col}
		/>
		<span class="ctl-label" aria-hidden="true">row</span>
		<SegmentedControl
			label="row"
			options={ROWS.map((v) => ({ value: v, label: v === 'none' ? s.none : `"${v}"` }))}
			bind:value={row}
		/>
		<span class="ctl-label" aria-hidden="true">col_wrap</span>
		<SegmentedControl
			label="col_wrap"
			options={WRAPS.map((v) => ({ value: v, label: v === 'none' ? s.none : String(v) }))}
			bind:value={wrap}
		/>
		<span class="ctl-label" aria-hidden="true">height</span>
		<SegmentedControl
			label="height"
			options={HEIGHTS.map((v) => ({ value: v, label: inch(v) }))}
			bind:value={height}
		/>
		<span class="ctl-label" aria-hidden="true">aspect</span>
		<SegmentedControl
			label="aspect"
			options={ASPECTS.map((v) => ({ value: v, label: inch(v) }))}
			bind:value={aspect}
		/>
	</div>

	{#if err}
		<div class="error" role="status">
			<p><code>ValueError: {ERRORS[err]}</code></p>
			<p>{s.why[err]}</p>
		</div>
	{:else if g && tk}
		<p class="readout">
			{s.readout(
				inch(g.width),
				inch(g.height),
				n(g.width * DPI),
				n(g.height * DPI),
				g.nrow,
				g.ncol
			)}
		</p>
		<div class="figure-box" bind:clientWidth={boxWidth}>
			{#if boxWidth > 0}
				{@const W = g.width * PT}
				{@const H = g.height * PT}
				{@const a = g.axes}
				{@const x = linear(X_DOMAIN, [0, a.width * PT])}
				{@const y = linear(Y_DOMAIN, [a.height * PT, 0])}
				<svg
					width={W * k}
					height={H * k}
					viewBox="0 0 {W} {H}"
					role="img"
					aria-label={s.alt(sizeText, panelsText)}
				>
					<rect width={W} height={H} fill={MPL.face} />
					{#each g.panels as p (p.title)}
						<g
							transform="translate({g.origin(p.r, p.c)[0] * PT},{g.origin(p.r, p.c)[1] * PT})"
							font-size="10"
							fill={MPL.ink}
						>
							<text x={(a.width * PT) / 2} y="-6" text-anchor="middle" font-size="12">
								{p.title}
							</text>
							{#each inView(tk.x, X_DOMAIN) as t (t)}
								<line
									x1={x(t)}
									x2={x(t)}
									y1={a.height * PT}
									y2={a.height * PT + 3.5}
									stroke={MPL.ink}
									stroke-width="0.8"
								/>
								{#if p.xOuter}
									<text x={x(t)} y={a.height * PT + 14} text-anchor="middle">{fmtTick(t)}</text>
								{/if}
							{/each}
							{#each inView(tk.y, Y_DOMAIN) as t (t)}
								<line x1="-3.5" x2="0" y1={y(t)} y2={y(t)} stroke={MPL.ink} stroke-width="0.8" />
								{#if p.yOuter}
									<text x="-6" y={y(t) + 3.5} text-anchor="end">{fmtTick(t)}</text>
								{/if}
							{/each}
							{#if p.xOuter}
								<text x={(a.width * PT) / 2} y={a.height * PT + 27} text-anchor="middle">
									wing_mm
								</text>
							{/if}
							{#if p.yOuter}
								<text
									transform="translate(-30,{(a.height * PT) / 2}) rotate(-90)"
									text-anchor="middle"
								>
									mass_g
								</text>
							{/if}
							{#each p.birds as b, i (i)}
								<circle
									cx={x(b.wing_mm)}
									cy={y(b.mass_g)}
									r="3"
									fill={MPL.point}
									stroke={MPL.face}
									stroke-width="0.48"
								/>
							{/each}
							<rect
								width={a.width * PT}
								height={a.height * PT}
								fill="none"
								stroke={MPL.ink}
								stroke-width="0.8"
							/>
						</g>
					{/each}
				</svg>
			{/if}
		</div>
	{/if}

	<div class="read" aria-live="polite">
		{#each read as r, i (i)}<p><strong>{r}</strong></p>{/each}
	</div>

	{#key code(st)}
		<PythonPanel code={code(st)} label={s.code} />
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
		margin-bottom: 0.6rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
		font-family: var(--mono);
	}
	.readout {
		margin: 0.4rem 0;
		font-family: var(--mono);
		font-size: 0.85rem;
		font-variant-numeric: tabular-nums;
	}
	.figure-box {
		width: 100%;
	}
	svg {
		display: block;
		border: 1px solid var(--border);
		font-family: 'DejaVu Sans', var(--font);
	}
	.error {
		padding: 0.6rem 0.9rem;
		border-left: 3px solid var(--critical);
		background: var(--surface-2);
	}
	.error p {
		margin: 0.3rem 0;
	}
	.read p {
		margin: 0.5rem 0;
	}
</style>
