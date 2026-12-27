<!-- Style sheets and rcParams: the captures per month of the three strategies under a style sheet,
     with or without your own rcParams on top, set before or after plt.subplots (styles.ts). The
     sketch draws the figure in the colours, widths and font sizes matplotlib gives it (the colours are
     the styles' own: content, not the theme); the table says, for each part, which rcParams it reads,
     the value it got, where that came from and which call read it. Set after plt.subplots, the parts
     the Axes made keep matplotlib's defaults. The lesson's panel holds the script for the state. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import {
		FIGSIZE,
		LEGEND_EDGE,
		ROWS,
		SERIES,
		STYLES,
		WHENS,
		XLIM,
		YLIM,
		code,
		resolve,
		type RowId,
		type Source,
		type Style,
		type When
	} from './styles.ts';

	const S = {
		en: {
			style: 'Style sheet',
			mine: 'Your rcParams',
			when: 'Set them',
			whens: { before: 'before plt.subplots', after: 'after plt.subplots' } satisfies Record<
				When,
				string
			>,
			off: 'none',
			on: 'five on top',
			caption: 'What each part of the figure reads, and where its value came from',
			part: 'Part',
			keys: 'rcParams',
			value: 'Value',
			from: 'From',
			reader: 'Read by',
			rows: {
				figure: 'Figure background',
				position: 'Axes position (fractions)',
				background: 'Axes background',
				edges: 'Spines: colour, width',
				spines: 'Top and right spine',
				grid: 'Grid',
				cycle: 'Line colours',
				ticks: 'Ticks: label size, length, colour',
				labels: 'Axis labels: size, colour',
				width: 'Line width',
				title: 'Title: size, place',
				legend: 'Legend: frame, text'
			} satisfies Record<RowId, string>,
			sources: {
				default: 'default',
				style: 'style sheet',
				mine: 'your rcParams',
				late: 'set too late: default'
			} satisfies Record<Source, string>,
			shown: 'shown',
			hidden: 'hidden',
			gridOff: 'off',
			frame: 'frame',
			noFrame: 'no frame',
			long: 'long',
			say: {
				before: 'Set before plt.subplots, every value reaches the figure.',
				after: (n: number) =>
					n === 0
						? 'Set after plt.subplots, but nothing here changes what the Axes made: the figure is the same.'
						: `Set after plt.subplots: ${n} of the 12 parts were made already and keep matplotlib’s default. Only the lines, the title and the legend, made later, take the new values.`
			},
			alt: (style: string, bg: string, grid: boolean, colors: string, title: string) =>
				`Sketch of the figure under the ${style} style: the captures per month of three strategies as three lines (${colors}) on a ${bg} Axes, ${grid ? 'with' : 'without'} a grid, the title ${title}. The table below lists every value.`,
			centred: 'centred',
			left: 'on the left',
			title: 'Captures per month, 2026',
			month: 'month',
			captures: 'captures',
			strategy: 'strategy',
			code: 'Python for this choice'
		},
		de: {
			style: 'Style-Sheet',
			mine: 'Deine rcParams',
			when: 'Gesetzt',
			whens: { before: 'vor plt.subplots', after: 'nach plt.subplots' } satisfies Record<
				When,
				string
			>,
			off: 'keine',
			on: 'fünf obendrauf',
			caption: 'Was jeder Teil der Figure liest und woher sein Wert kam',
			part: 'Teil',
			keys: 'rcParams',
			value: 'Wert',
			from: 'Aus',
			reader: 'Gelesen von',
			rows: {
				figure: 'Hintergrund der Figure',
				position: 'Lage der Axes (Anteile)',
				background: 'Hintergrund der Axes',
				edges: 'Spines: Farbe, Breite',
				spines: 'Obere und rechte Spine',
				grid: 'Gitter',
				cycle: 'Linienfarben',
				ticks: 'Ticks: Labelgröße, Länge, Farbe',
				labels: 'Achsenbeschriftung: Größe, Farbe',
				width: 'Linienbreite',
				title: 'Titel: Größe, Lage',
				legend: 'Legende: Rahmen, Text'
			} satisfies Record<RowId, string>,
			sources: {
				default: 'Voreinstellung',
				style: 'Style-Sheet',
				mine: 'deine rcParams',
				late: 'zu spät gesetzt: Voreinstellung'
			} satisfies Record<Source, string>,
			shown: 'sichtbar',
			hidden: 'versteckt',
			gridOff: 'aus',
			frame: 'Rahmen',
			noFrame: 'kein Rahmen',
			long: 'lang',
			say: {
				before: 'Vor plt.subplots gesetzt, erreicht jeder Wert die Figure.',
				after: (n: number) =>
					n === 0
						? 'Nach plt.subplots gesetzt, aber nichts davon ändert, was die Axes angelegt hat: Die Figure bleibt gleich.'
						: `Nach plt.subplots gesetzt: ${n} der 12 Teile gab es schon, sie behalten matplotlibs Voreinstellung. Nur Linien, Titel und Legende, die später entstehen, bekommen die neuen Werte.`
			},
			alt: (style: string, bg: string, grid: boolean, colors: string, title: string) =>
				`Skizze der Figure im Style ${style}: die Fänge pro Monat dreier Strategien als drei Linien (${colors}) auf einer Axes in ${bg}, ${grid ? 'mit' : 'ohne'} Gitter, der Titel ${title}. Die Tabelle darunter nennt jeden Wert.`,
			centred: 'mittig',
			left: 'links',
			title: 'Captures per month, 2026',
			month: 'month',
			captures: 'captures',
			strategy: 'strategy',
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let style = $state<Style>('fivethirtyeight');
	let mine = $state<'off' | 'on'>('off');
	let when = $state<When>('after');

	const st = $derived(resolve(style, mine === 'on', when));
	const f = $derived(st.figure);
	/** Up to `d` decimals, as many as the value has (11 pt, 0.8 pt, 15.84 pt). */
	const n = (v: number, d = 2) => {
		const r = Number(v.toFixed(d));
		return fmt(lang, r, (String(r).split('.')[1] ?? '').length);
	};
	const pt = (v: number) => `${n(v)} pt`;
	const lateCount = $derived(ROWS.filter((r) => st.sources[r.id] === 'late').length);

	/** The value each row shows, as matplotlib reports it. */
	function value(id: RowId): string {
		const rc = st.at['plt.subplots'];
		switch (id) {
			case 'figure':
				return f.facecolor;
			case 'position':
				return `${n(rc['figure.subplot.left'], 3)}–${n(rc['figure.subplot.right'], 3)} × ${n(rc['figure.subplot.bottom'], 3)}–${n(rc['figure.subplot.top'], 3)}`;
			case 'background':
				return f.facecolor2;
			case 'edges':
				return `${f.edgecolor}, ${pt(f.spineWidth)}`;
			case 'spines':
				return f.spines.top ? s.shown : s.hidden;
			case 'grid':
				return f.grid ? `${f.grid.color}, ${pt(f.grid.width)}` : s.gridOff;
			case 'cycle':
				return f.colors.join(', ');
			case 'ticks':
				return `${pt(f.tick.size)}, ${pt(f.tick.length)} ${s.long}, ${f.tick.color}`;
			case 'labels':
				return `${pt(f.label.size)}, ${f.label.color}`;
			case 'width':
				return pt(f.lineWidth);
			case 'title':
				return `${pt(f.title.size)}, ${f.title.loc}`;
			case 'legend':
				return `${f.legend.frameon ? s.frame : s.noFrame}, ${pt(f.legend.size)}`;
		}
	}

	// The figure in points (matplotlib's display units, origin bottom left), drawn about 1 px per point.
	const W = FIGSIZE[0] * 72;
	const H = FIGSIZE[1] * 72;
	/** Room around the figure: with fivethirtyeight the x label ends up past its bottom edge. */
	const PAD = { left: 30, right: 6, top: 6, bottom: 22 };
	const vw = PAD.left + W + PAD.right;
	const vh = PAD.top + H + PAD.bottom;
	const sx = (x: number) => PAD.left + x;
	const sy = (y: number) => PAD.top + H - y;
	const a = $derived(f.axes);
	const px = $derived((x: number) => a.x + ((x - XLIM[0]) / (XLIM[1] - XLIM[0])) * a.width);
	const py = $derived((y: number) => a.y + ((y - YLIM[0]) / (YLIM[1] - YLIM[0])) * a.height);
	const tickPad = 3.5;
	/** DejaVu Sans digits are about 0.64 em wide. */
	const yLabelWidth = $derived(
		Math.max(...f.yticks.map((t) => String(t).length)) * 0.64 * f.tick.size
	);
	const textColor = $derived(st.rc['text.color']);
	const legendRows = $derived(f.legend.size * 1.35);
	const legendBox = $derived({
		x: a.x + 5,
		yTop: a.y + a.height - 5,
		width: f.legend.size * 10.8,
		height: f.legend.size * 1.35 * 4 + 9
	});
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.style}</span>
		<SegmentedControl
			label={s.style}
			options={STYLES.map((v) => ({ value: v, label: v }))}
			bind:value={style}
		/>
		<span class="ctl-label" aria-hidden="true">{s.mine}</span>
		<SegmentedControl
			label={s.mine}
			options={[
				{ value: 'off', label: s.off },
				{ value: 'on', label: s.on }
			]}
			bind:value={mine}
		/>
		<span class="ctl-label" aria-hidden="true">{s.when}</span>
		<SegmentedControl
			label={s.when}
			options={WHENS.map((v) => ({ value: v, label: s.whens[v] }))}
			bind:value={when}
		/>
	</div>

	<p class="say" aria-live="polite">
		{when === 'before' ? s.say.before : s.say.after(lateCount)}
	</p>

	<div class="sketch">
		<svg
			viewBox="0 0 {vw} {vh}"
			role="img"
			aria-label={s.alt(
				style,
				f.facecolor2,
				f.grid !== false,
				f.colors.join(', '),
				f.title.loc === 'left' ? s.left : s.centred
			)}
		>
			<!-- the Figure and the Axes' background (ax.patch) -->
			<rect class="edge" x={sx(0)} y={sy(H)} width={W} height={H} fill={f.facecolor} />
			<rect
				x={sx(a.x)}
				y={sy(a.y + a.height)}
				width={a.width}
				height={a.height}
				fill={f.facecolor2}
			/>

			{#if f.grid}
				{#each f.xticks as t (t)}
					<line
						x1={sx(px(t))}
						x2={sx(px(t))}
						y1={sy(a.y)}
						y2={sy(a.y + a.height)}
						stroke={f.grid.color}
						stroke-width={f.grid.width}
					/>
				{/each}
				{#each f.yticks as t (t)}
					<line
						x1={sx(a.x)}
						x2={sx(a.x + a.width)}
						y1={sy(py(t))}
						y2={sy(py(t))}
						stroke={f.grid.color}
						stroke-width={f.grid.width}
					/>
				{/each}
			{/if}

			<clipPath id="rc-clip">
				<rect x={sx(a.x)} y={sy(a.y + a.height)} width={a.width} height={a.height} />
			</clipPath>
			<g clip-path="url(#rc-clip)">
				{#each SERIES as ser, i (ser.strategy)}
					<polyline
						class="data"
						points={ser.points.map((p) => `${sx(px(p.x))},${sy(py(p.y))}`).join(' ')}
						stroke={f.colors[i]}
						stroke-width={f.lineWidth}
					/>
				{/each}
			</g>

			<!-- spines: left and bottom always, top and right as the rcParams say -->
			<g stroke={f.edgecolor} stroke-width={f.spineWidth} stroke-linecap="square">
				<line x1={sx(a.x)} x2={sx(a.x)} y1={sy(a.y)} y2={sy(a.y + a.height)} />
				<line x1={sx(a.x)} x2={sx(a.x + a.width)} y1={sy(a.y)} y2={sy(a.y)} />
				{#if f.spines.top}
					<line
						x1={sx(a.x)}
						x2={sx(a.x + a.width)}
						y1={sy(a.y + a.height)}
						y2={sy(a.y + a.height)}
					/>
				{/if}
				{#if f.spines.right}
					<line
						x1={sx(a.x + a.width)}
						x2={sx(a.x + a.width)}
						y1={sy(a.y)}
						y2={sy(a.y + a.height)}
					/>
				{/if}
			</g>

			<!-- ticks and tick labels -->
			<g fill={f.tick.color} font-size={f.tick.size}>
				{#each f.xticks as t (t)}
					{#if f.tick.length > 0}
						<line
							x1={sx(px(t))}
							x2={sx(px(t))}
							y1={sy(a.y)}
							y2={sy(a.y) + f.tick.length}
							stroke={f.tick.color}
							stroke-width="0.8"
						/>
					{/if}
					<text
						x={sx(px(t))}
						y={sy(a.y) + f.tick.length + tickPad + f.tick.size * 0.76}
						text-anchor="middle"
					>
						{t}
					</text>
				{/each}
				{#each f.yticks as t (t)}
					{#if f.tick.length > 0}
						<line
							x1={sx(a.x) - f.tick.length}
							x2={sx(a.x)}
							y1={sy(py(t))}
							y2={sy(py(t))}
							stroke={f.tick.color}
							stroke-width="0.8"
						/>
					{/if}
					<text
						x={sx(a.x) - f.tick.length - tickPad}
						y={sy(py(t)) + f.tick.size * 0.36}
						text-anchor="end"
					>
						{t}
					</text>
				{/each}
			</g>

			<!-- axis labels -->
			<g fill={f.label.color} font-size={f.label.size}>
				<text
					x={sx(a.x + a.width / 2)}
					y={sy(a.y) + f.tick.length + tickPad + f.tick.size + 4 + f.label.size * 0.76}
					text-anchor="middle"
				>
					{s.month}
				</text>
				<text
					transform="translate({sx(a.x) -
						f.tick.length -
						tickPad -
						yLabelWidth -
						4 -
						f.label.size * 0.24} {sy(a.y + a.height / 2)}) rotate(-90)"
					text-anchor="middle"
				>
					{s.captures}
				</text>
			</g>

			<!-- the title, 6 pt above the Axes, centred or at its left edge -->
			<text
				x={sx(f.title.loc === 'left' ? a.x : a.x + a.width / 2)}
				y={sy(a.y + a.height + 6) - f.title.size * 0.24}
				text-anchor={f.title.loc === 'left' ? 'start' : 'middle'}
				font-size={f.title.size}
				fill={f.title.color}
			>
				{s.title}
			</text>

			<!-- legend: 5 pt in from the upper left corner -->
			<g font-size={f.legend.size} fill={textColor}>
				{#if f.legend.frameon}
					<rect
						x={sx(legendBox.x)}
						y={sy(legendBox.yTop)}
						width={legendBox.width}
						height={legendBox.height}
						rx="2"
						fill={f.facecolor2}
						fill-opacity="0.8"
						stroke={LEGEND_EDGE}
						stroke-width="1"
					/>
				{/if}
				<text
					x={sx(legendBox.x + legendBox.width / 2)}
					y={sy(legendBox.yTop) + 4 + legendRows * 0.8}
					text-anchor="middle"
				>
					{s.strategy}
				</text>
				{#each SERIES as ser, i (ser.strategy)}
					{@const y = sy(legendBox.yTop) + 4 + legendRows * (i + 1.8)}
					<line
						x1={sx(legendBox.x) + 5}
						x2={sx(legendBox.x) + 5 + 2 * f.legend.size}
						y1={y - f.legend.size * 0.35}
						y2={y - f.legend.size * 0.35}
						stroke={f.colors[i]}
						stroke-width={f.lineWidth}
					/>
					<text x={sx(legendBox.x) + 9 + 2.8 * f.legend.size} {y}>{ser.strategy}</text>
				{/each}
			</g>
		</svg>
	</div>

	<div class="out">
		<table>
			<caption>{s.caption}</caption>
			<thead>
				<tr>
					<th scope="col">{s.part}</th>
					<th scope="col">{s.keys}</th>
					<th scope="col">{s.value}</th>
					<th scope="col">{s.from}</th>
					<th scope="col">{s.reader}</th>
				</tr>
			</thead>
			<tbody>
				{#each ROWS as row (row.id)}
					{@const src = st.sources[row.id]}
					<tr>
						<th scope="row">{s.rows[row.id]}</th>
						<td class="keys">
							{#each row.keys as k, i (k)}<code>{k}</code>{i < row.keys.length - 1
									? ' '
									: ''}{/each}
						</td>
						<td class="val">
							{#if row.id === 'cycle'}
								{#each f.colors as c (c)}<span class="sw" style:background={c}></span>{/each}
							{/if}
							{value(row.id)}
						</td>
						<td><span class="src {src}">{s.sources[src]}</span></td>
						<td><code>{row.reader}</code></td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	{#key code(style, mine === 'on', when)}
		<PythonPanel code={code(style, mine === 'on', when)} label={s.code} />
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
	}
	.say {
		font-weight: 600;
		margin: 0.5rem 0 0.75rem;
	}
	.sketch {
		overflow-x: auto;
	}
	svg {
		display: block;
		width: 100%;
		max-width: 520px;
		height: auto;
		font-family: 'DejaVu Sans', var(--font);
	}
	.edge {
		stroke: var(--axis);
		stroke-width: 1;
	}
	.data {
		fill: none;
		stroke-linejoin: round;
	}
	.out {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.8rem;
		margin: 0.75rem 0;
	}
	caption {
		text-align: left;
		color: var(--muted);
		margin-bottom: 0.25rem;
	}
	th,
	td {
		padding: 0.2rem 0.7rem 0.2rem 0;
		border-bottom: 1px solid var(--border);
		text-align: left;
		vertical-align: top;
	}
	th[scope='row'] {
		font-weight: 400;
	}
	.keys code {
		font-size: 0.75rem;
	}
	.val {
		font-family: var(--mono);
		font-size: 0.75rem;
		white-space: nowrap;
	}
	.sw {
		display: inline-block;
		width: 0.7rem;
		height: 0.7rem;
		margin-right: 0.15rem;
		border: 1px solid var(--border);
		vertical-align: -0.1rem;
	}
	.src {
		white-space: nowrap;
		padding: 0 0.3rem;
		border-radius: 0.2rem;
		border: 1px solid var(--border);
	}
	.src.style,
	.src.mine {
		border-color: var(--accent);
		color: var(--accent);
	}
	.src.mine {
		font-weight: 700;
	}
	.src.late {
		border-color: var(--critical);
		color: var(--critical);
		font-weight: 700;
	}
</style>
