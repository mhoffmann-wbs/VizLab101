<!-- The 323 blackcaps as so.Plot draws them, layer by layer (objects.ts): you pick the layers (Dots
     with or without a Jitter, a Line through so.Agg, a Line through so.PolyFit) and where color="sex"
     goes. A table lists Plot() and each layer with its mark, stat, move, colour and the rows it hands
     to the mark; the figure is drawn to scale in points (72 per inch) in seaborn.objects' theme
     (content, from the model); sentences say what to read, and the text alternative names the layers
     and the axes, so nothing depends on colour alone. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import { fit as lsq } from '../regression/fits.ts';
	import {
		BIRDS,
		C0,
		COLOR,
		COLORS,
		FIG,
		FITS,
		JITTER_SCALE,
		LEVELS,
		MEANS,
		POINTS,
		SPOTS,
		THEME,
		axes,
		axesBox,
		code,
		layers,
		legend,
		means,
		polyfit,
		valid,
		type Color,
		type Fit,
		type Means,
		type Points
	} from './objects.ts';

	const of = (sex: string) => BIRDS.filter((b) => b.sex === sex);
	const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
	const ALL_MEANS = means(BIRDS);
	const MASS = [Math.min(...BIRDS.map((b) => b.mass_g)), Math.max(...BIRDS.map((b) => b.mass_g))];
	const SEX = Object.fromEntries(
		LEVELS.map((l) => {
			const bs = of(l);
			const f2 = polyfit(bs, 2);
			return [
				l,
				{
					n: bs.length,
					mass: avg(bs.map((b) => b.mass_g)),
					wing: avg(bs.map((b) => b.wing_mm)),
					at75: means(bs).find(([w]) => w === 75)![1],
					end: f2.at(-1)!,
					from: f2[0][0],
					slope: lsq(bs, 1).beta[1]
				}
			];
		})
	);
	const SLOPE = lsq(BIRDS, 1).beta[1];

	const S = {
		en: {
			points: 'points',
			none: 'none',
			off: 'off',
			on: 'on',
			colorIn: 'color="sex"',
			colorOpts: { none: 'none', plot: 'in Plot()', dots: 'in the Dots layer' },
			layer: 'layer',
			move: 'move',
			color: 'color',
			rows: 'rows to the mark',
			inherited: 'inherited',
			own: 'own',
			caption: 'Plot() and its layers: what each one draws and the table it hands to its mark',
			plotRow: 'the data, x, y',
			read: {
				empty:
					'No layer: Plot() knows the data, x and y, but no mark draws, so the axes run from 0 to 1. A Plot is a description of a chart until a layer adds a mark.',
				dots: (hidden: number, most: number) =>
					`so.Dots(): 323 birds on 12 columns, because wings are measured to the whole mm. ${hidden} birds sit exactly on top of another, up to ${most} on one spot; the faint rings get darker where they overlap, but 8 birds still look like a few.`,
				jitter: (h: string) =>
					`so.Jitter() is the move: it shifts every dot along x by up to ±${h} mm (0.2 of the 0.8 mm a mark gets here) and leaves the mass alone. That is barely a dot's width.`,
				jitter5: (h: string) =>
					`so.Jitter(x=.5) shifts by up to ±${h} mm: the columns open into bands and you see how many birds each wing holds. Read the wing as the whole mm in the middle of its band.`,
				random:
					'The jitter is random: seaborn draws other offsets every time it plots, unless you give it a seed. The lesson keeps one draw.',
				means: (n: number, lo: string, hi: string) =>
					`so.Agg() is the stat: it hands the Line ${n} rows, the mean mass at each whole mm of wing, from ${lo} g (69 mm, one bird) to ${hi} g (78 mm).`,
				meansSex: (
					n: number,
					mAt: string,
					fAt: string,
					mM: string,
					fM: string,
					mW: string,
					fW: string
				) =>
					`With colour the stat runs once per sex: ${n} rows, a mean per wing for each. At the same wing the sexes weigh about the same (75 mm: M ${mAt} g, F ${fAt} g). The males are heavier overall (${mM} against ${fM} g) because their wings are longer (${mW} against ${fW} mm).`,
				fit2: "so.PolyFit() fits order 2 unless you say otherwise: a parabola, not regplot's straight line.",
				fit2All: (lo: string, hi: string) =>
					`It is drawn on 100 points from 69 to 80 mm, ${lo} → ${hi} g.`,
				fit2Sex: (fTo: string, mTo: string) =>
					`One parabola per sex, each over its own wings: F 69–78 mm, M 70–80 mm. The females' curve bends up to ${fTo} g at 78 mm, pulled by four heavy birds; the males' ends at ${mTo} g at 80 mm. The means per wing agree, but the curves part at the ends, where there are few birds.`,
				fit1: (sl: string) =>
					`so.PolyFit(order=1): a straight line through all the birds, ${sl} g per mm of wing.`,
				fit1Sex: (m: string, f: string) =>
					`so.PolyFit(order=1): one straight line per sex, M ${m}, F ${f} g per mm of wing.`,
				plot: 'color in Plot(): every layer inherits it, so each stat runs once per sex and the legend has one entry per sex.',
				dotsColor:
					'color in the Dots layer only: the dots split by sex, and the legend comes from that layer.',
				dotsColorLines:
					'The lines have no colour, so they summarise all 323 birds, and they draw in C0, the same blue as the males. A line that looks like the males’ line is all the birds.',
				noDots: (lo: string, hi: string, mlo: string, mhi: string) =>
					`Without dots the y axis fits the lines alone: ${lo}–${hi} g. The birds weigh ${mlo}–${mhi} g; their spread is out of the picture.`
			},
			alt: (layers: string, x: string, y: string) =>
				`Chart as seaborn.objects draws it, wing_mm against mass_g of the 323 blackcaps. ${layers}. x axis ${x} mm, y axis ${y} g.`,
			altNone: 'no layer, empty axes',
			altLayer: {
				dots: 'dots for the birds',
				means: 'a line through the mean mass per wing',
				fit: 'a fitted line'
			},
			altSplit: (what: string) => `${what}, one colour per sex (M blue, F orange)`,
			code: 'Python for this choice'
		},
		de: {
			points: 'Punkte',
			none: 'keine',
			off: 'aus',
			on: 'an',
			colorIn: 'color="sex"',
			colorOpts: { none: 'keins', plot: 'in Plot()', dots: 'in der Dots-Ebene' },
			layer: 'Ebene',
			move: 'Move',
			color: 'Farbe',
			rows: 'Zeilen an die Mark',
			inherited: 'geerbt',
			own: 'eigene',
			caption:
				'Plot() und seine Ebenen: was jede zeichnet und welche Tabelle sie ihrer Mark übergibt',
			plotRow: 'die Daten, x, y',
			read: {
				empty:
					'Keine Ebene: Plot() kennt die Daten, x und y, aber keine Mark zeichnet, also laufen die Achsen von 0 bis 1. Ein Plot beschreibt ein Diagramm, bis eine Ebene eine Mark hinzufügt.',
				dots: (hidden: number, most: number) =>
					`so.Dots(): 323 Vögel auf 12 Spalten, weil Flügel auf den ganzen mm gemessen werden. ${hidden} Vögel liegen genau auf einem anderen, bis zu ${most} auf einer Stelle; die blassen Ringe werden dunkler, wo sie sich überlagern, aber 8 Vögel sehen immer noch nach wenigen aus.`,
				jitter: (h: string) =>
					`so.Jitter() ist der Move: Er verschiebt jeden Punkt entlang x um bis zu ±${h} mm (0,2 der 0,8 mm, die eine Mark hier bekommt) und lässt die Masse in Ruhe. Das ist kaum eine Punktbreite.`,
				jitter5: (h: string) =>
					`so.Jitter(x=.5) verschiebt um bis zu ±${h} mm: Die Spalten öffnen sich zu Bändern, und du siehst, wie viele Vögel jeder Flügel hat. Lies den Flügel als den ganzen mm in der Mitte seines Bands.`,
				random:
					'Der Jitter ist zufällig: seaborn zieht bei jedem Zeichnen andere Verschiebungen, wenn du keinen Seed angibst. Die Lektion behält eine Ziehung.',
				means: (n: number, lo: string, hi: string) =>
					`so.Agg() ist der Stat: Er übergibt der Line ${n} Zeilen, die mittlere Masse je ganzem mm Flügel, von ${lo} g (69 mm, ein Vogel) bis ${hi} g (78 mm).`,
				meansSex: (
					n: number,
					mAt: string,
					fAt: string,
					mM: string,
					fM: string,
					mW: string,
					fW: string
				) =>
					`Mit Farbe läuft der Stat einmal pro Geschlecht: ${n} Zeilen, ein Mittelwert je Flügel für jedes. Beim gleichen Flügel wiegen die Geschlechter etwa gleich viel (75 mm: M ${mAt} g, F ${fAt} g). Die Männchen sind insgesamt schwerer (${mM} gegen ${fM} g), weil ihre Flügel länger sind (${mW} gegen ${fW} mm).`,
				fit2: 'so.PolyFit() passt Ordnung 2 an, wenn du nichts anderes sagst: eine Parabel, nicht die Gerade von regplot.',
				fit2All: (lo: string, hi: string) =>
					`Sie ist auf 100 Punkten von 69 bis 80 mm gezeichnet, ${lo} → ${hi} g.`,
				fit2Sex: (fTo: string, mTo: string) =>
					`Eine Parabel pro Geschlecht, jede über ihre eigenen Flügel: F 69–78 mm, M 70–80 mm. Die Kurve der Weibchen biegt bei 78 mm auf ${fTo} g hoch, gezogen von vier schweren Vögeln; die der Männchen endet bei 80 mm mit ${mTo} g. Die Mittelwerte je Flügel stimmen überein, aber die Kurven gehen an den Enden auseinander, wo es wenige Vögel gibt.`,
				fit1: (sl: string) =>
					`so.PolyFit(order=1): eine Gerade durch alle Vögel, ${sl} g pro mm Flügel.`,
				fit1Sex: (m: string, f: string) =>
					`so.PolyFit(order=1): eine Gerade pro Geschlecht, M ${m}, F ${f} g pro mm Flügel.`,
				plot: 'color in Plot(): Jede Ebene erbt es, also läuft jeder Stat einmal pro Geschlecht, und die Legende hat einen Eintrag pro Geschlecht.',
				dotsColor:
					'color nur in der Dots-Ebene: Die Punkte teilen sich nach Geschlecht, und die Legende kommt aus dieser Ebene.',
				dotsColorLines:
					'Die Linien haben keine Farbe, also fassen sie alle 323 Vögel zusammen, und sie zeichnen in C0, demselben Blau wie die Männchen. Eine Linie, die wie die der Männchen aussieht, sind alle Vögel.',
				noDots: (lo: string, hi: string, mlo: string, mhi: string) =>
					`Ohne Punkte passt sich die y-Achse nur den Linien an: ${lo}–${hi} g. Die Vögel wiegen ${mlo}–${mhi} g; ihre Streuung ist aus dem Bild.`
			},
			alt: (layers: string, x: string, y: string) =>
				`Diagramm, wie seaborn.objects es zeichnet, wing_mm gegen mass_g der 323 Mönchsgrasmücken. ${layers}. x-Achse ${x} mm, y-Achse ${y} g.`,
			altNone: 'keine Ebene, leere Achsen',
			altLayer: {
				dots: 'Punkte für die Vögel',
				means: 'eine Linie durch die mittlere Masse je Flügel',
				fit: 'eine angepasste Linie'
			},
			altSplit: (what: string) => `${what}, eine Farbe pro Geschlecht (M blau, F orange)`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 0) => fmt(lang, v, d);

	let points = $state<Points>('dots');
	let meansOn = $state<Means>('off');
	let fitOrder = $state<Fit>('none');
	let color = $state<Color>('none');
	// Colour in a Dots layer needs one: without dots there is no layer to carry it.
	$effect(() => {
		if (!valid({ points, means: meansOn, fit: fitOrder, color })) color = 'none';
	});
	const st = $derived({
		points,
		means: meansOn,
		fit: fitOrder,
		color: valid({ points, means: meansOn, fit: fitOrder, color }) ? color : ('none' as Color)
	});
	const ls = $derived(layers(st));
	const ax = $derived(axes(ls));
	const box = $derived(axesBox(st));
	const hasLegend = $derived(legend(st));

	const read = $derived.by(() => {
		const r = s.read;
		const out: string[] = [];
		if (!ls.length) return [r.empty];
		const sexed = st.color === 'plot';
		if (st.points !== 'none') out.push(r.dots(SPOTS.hidden, SPOTS.most));
		if (st.points === 'jitter') out.push(r.jitter(n(JITTER_SCALE.jitter / 2, 2)), r.random);
		if (st.points === 'jitter5') out.push(r.jitter5(n(JITTER_SCALE.jitter5 / 2, 2)), r.random);
		if (st.means === 'on') {
			if (sexed) {
				const [m, f] = [SEX.M, SEX.F];
				out.push(
					r.meansSex(
						ls.find((l) => l.kind === 'means')!.rows,
						n(m.at75, 2),
						n(f.at75, 2),
						n(m.mass, 2),
						n(f.mass, 2),
						n(m.wing, 1),
						n(f.wing, 1)
					)
				);
			} else {
				const top = ALL_MEANS.reduce((a, b) => (b[1] > a[1] ? b : a));
				out.push(r.means(ALL_MEANS.length, n(ALL_MEANS[0][1], 2), n(top[1], 2)));
			}
		}
		if (st.fit === '2') {
			out.push(r.fit2);
			const f = polyfit(BIRDS, 2);
			out.push(
				sexed
					? r.fit2Sex(n(SEX.F.end[1], 2), n(SEX.M.end[1], 2))
					: r.fit2All(n(f[0][1], 2), n(f[99][1], 2))
			);
		}
		if (st.fit === '1')
			out.push(sexed ? r.fit1Sex(n(SEX.M.slope, 2), n(SEX.F.slope, 2)) : r.fit1(n(SLOPE, 2)));
		if (sexed) out.push(r.plot);
		if (st.color === 'dots') {
			out.push(r.dotsColor);
			if (st.means === 'on' || st.fit !== 'none') out.push(r.dotsColorLines);
		}
		if (st.points === 'none')
			out.push(r.noDots(n(ax.y[0], 2), n(ax.y[1], 2), n(MASS[0], 1), n(MASS[1], 1)));
		return out;
	});

	// ---- Drawing in points -------------------------------------------------------------------------
	const PT = 72;
	const W0 = FIG.width * PT;
	const H0 = FIG.height * PT;
	/** The legend sits outside the figure's right edge (anchored at 0.98, 0.55): room for it. */
	const LEGEND_W = 56;
	const W = $derived(W0 + (hasLegend ? LEGEND_W : 0));
	let boxWidth = $state(0);
	/** Displayed px per pt: fit the width, never larger than the PNG at 100 dpi. */
	const k = $derived(Math.min(boxWidth / W, 100 / PT));
	const A = $derived({
		left: box[0] * W0,
		top: (1 - box[1] - box[3]) * H0,
		width: box[2] * W0,
		height: box[3] * H0
	});
	const x = $derived(linear(ax.x, [0, A.width]));
	const y = $derived(linear(ax.y, [A.height, 0]));
	/** ScalarFormatter: every tick with the decimals the step needs. */
	function labels(ts: number[]): string[] {
		const step = ts.length > 1 ? ts[1] - ts[0] : 1;
		const d = Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
		return ts.map((t) => t.toFixed(Number.isInteger(step) ? 0 : d));
	}
	const path = (pts: [number, number][]) =>
		pts.map(([px, py], i) => `${i ? 'L' : 'M'}${x(px).toFixed(2)},${y(py).toFixed(2)}`).join('');
	/** The legend's handles: a ring if the Dots layer has colour, a line if a Line layer has. */
	const handle = $derived({
		dot: ls.some((l) => l.kind === 'dots' && l.color),
		line: ls.some((l) => l.kind !== 'dots' && l.color)
	});

	const altText = $derived.by(() => {
		const parts = ls.map((l) => (l.color ? s.altSplit(s.altLayer[l.kind]) : s.altLayer[l.kind]));
		return s.alt(
			parts.length ? parts.join('; ') : s.altNone,
			`${n(ax.x[0], 1)}–${n(ax.x[1], 1)}`,
			`${n(ax.y[0], 1)}–${n(ax.y[1], 1)}`
		);
	});
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.points}</span>
		<SegmentedControl
			label={s.points}
			options={POINTS.map((v) => ({
				value: v,
				label:
					v === 'none'
						? s.none
						: v === 'dots'
							? 'so.Dots()'
							: v === 'jitter'
								? '+ so.Jitter()'
								: '+ so.Jitter(x=.5)'
			}))}
			bind:value={points}
		/>
		<span class="ctl-label" aria-hidden="true">so.Agg()</span>
		<SegmentedControl
			label="so.Line(), so.Agg()"
			options={MEANS.map((v) => ({ value: v, label: s[v] }))}
			bind:value={meansOn}
		/>
		<span class="ctl-label" aria-hidden="true">so.PolyFit</span>
		<SegmentedControl
			label="so.Line(), so.PolyFit"
			options={FITS.map((v) => ({
				value: v,
				label: v === 'none' ? s.none : v === '2' ? 'PolyFit()' : 'PolyFit(order=1)'
			}))}
			bind:value={fitOrder}
		/>
		<span class="ctl-label" aria-hidden="true">{s.colorIn}</span>
		<SegmentedControl
			label={s.colorIn}
			options={COLORS.filter((v) => v !== 'dots' || points !== 'none').map((v) => ({
				value: v,
				label: s.colorOpts[v]
			}))}
			bind:value={color}
		/>
	</div>

	<div class="out">
		<table>
			<caption>{s.caption}</caption>
			<thead>
				<tr>
					<th scope="col">{s.layer}</th>
					<th scope="col">mark</th>
					<th scope="col">stat</th>
					<th scope="col">{s.move}</th>
					<th scope="col">{s.color}</th>
					<th scope="col" class="num">{s.rows}</th>
				</tr>
			</thead>
			<tbody>
				<tr>
					<th scope="row"><code>so.Plot()</code></th>
					<td colspan="3">{s.plotRow}</td>
					<td>{st.color === 'plot' ? 'sex' : '–'}</td>
					<td class="num">{BIRDS.length}</td>
				</tr>
				{#each ls as l, i (l.kind)}
					<tr>
						<th scope="row"><code>.add()</code> {i + 1}</th>
						<td><code>{l.mark}</code></td>
						<td>
							{#if l.stat}<code>{l.stat}</code>{:else}–{/if}
						</td>
						<td>
							{#if l.move}<code>{l.move}</code>{:else}–{/if}
						</td>
						<td>{l.color ? `sex (${s[l.color]})` : '–'}</td>
						<td class="num">{l.rows}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<div class="figure-box" bind:clientWidth={boxWidth}>
		{#if boxWidth > 0}
			<svg width={W * k} height={H0 * k} viewBox="0 0 {W} {H0}" role="img" aria-label={altText}>
				<rect width={W} height={H0} fill={THEME.face} />
				<g transform="translate({A.left},{A.top})" fill={THEME.ink} font-size="11">
					<rect width={A.width} height={A.height} fill={THEME.axes} />
					{#each ax.xticks as t (t)}
						<line x1={x(t)} x2={x(t)} y1="0" y2={A.height} stroke={THEME.grid} stroke-width="1" />
					{/each}
					{#each ax.yticks as t (t)}
						<line x1="0" x2={A.width} y1={y(t)} y2={y(t)} stroke={THEME.grid} stroke-width="1" />
					{/each}
					{#each labels(ax.xticks) as lab, i (i)}
						<text x={x(ax.xticks[i])} y={A.height + 15} text-anchor="middle">{lab}</text>
					{/each}
					{#each labels(ax.yticks) as lab, i (i)}
						<text x="-4" y={y(ax.yticks[i]) + 4} text-anchor="end">{lab}</text>
					{/each}
					<text x={A.width / 2} y={A.height + 32} text-anchor="middle" font-size="12">wing_mm</text>
					<text
						transform="translate(-30,{A.height / 2}) rotate(-90)"
						text-anchor="middle"
						font-size="12"
					>
						mass_g
					</text>
					{#each ls as l (l.kind)}
						{#each l.dots ?? [] as d, i (i)}
							<circle
								cx={x(d.x)}
								cy={y(d.y)}
								r={THEME.dot.r}
								fill={C0}
								fill-opacity={THEME.dot.fillAlpha}
								stroke={d.color}
								stroke-width={THEME.dot.stroke}
							/>
						{/each}
						{#each l.paths ?? [] as p, i (i)}
							<path d={path(p.points)} fill="none" stroke={p.color} stroke-width={THEME.line} />
						{/each}
					{/each}
				</g>
				{#if hasLegend}
					<g transform="translate({0.98 * W0 + 6},{0.45 * H0 - 26})" fill={THEME.ink}>
						<text x="0" y="0" font-size="12">sex</text>
						{#each LEVELS as lv, i (lv)}
							<g transform="translate(0,{18 + i * 16})">
								{#if handle.line}
									<line
										x1="0"
										x2="20"
										y1="-4"
										y2="-4"
										stroke={COLOR[lv]}
										stroke-width={THEME.line}
									/>
								{/if}
								{#if handle.dot}
									<circle
										cx="10"
										cy="-4"
										r={THEME.dot.r}
										fill={COLOR[lv]}
										fill-opacity={THEME.dot.fillAlpha}
										stroke={COLOR[lv]}
										stroke-width={THEME.dot.stroke}
									/>
								{/if}
								<text x="26" y="0" font-size="11">{lv}</text>
							</g>
						{/each}
					</g>
				{/if}
			</svg>
		{/if}
	</div>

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
	.out {
		overflow-x: auto;
	}
	table {
		width: 100%;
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
		white-space: nowrap;
	}
	th[scope='row'] {
		font-weight: 400;
	}
	.num {
		text-align: right;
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
	.read p {
		margin: 0.5rem 0;
	}
</style>
