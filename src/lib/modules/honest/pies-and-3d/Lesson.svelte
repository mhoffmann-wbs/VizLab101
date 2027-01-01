<!-- Captures per habitat as a pie you can tilt into 3D and turn, next to sorted bars of the same
     numbers. The table under it measures what you see: each habitat's true share, its share of the
     angles as drawn, and its share of the ink (top face + the rim in front). In the flat pie all three
     agree; in 3D the wedge in front grows and the ones at the sides shrink, while the bars stay put. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { COUNTS, HABITATS, SHARE, TILTED, rimPoint, wedges, type Habitat } from './pie3d.ts';

	const S = {
		en: {
			question: 'Which nets caught more birds, scrub or reed?',
			answer: 'Your answer',
			answers: { scrub: 'scrub', reed: 'reed' },
			pie: 'Pie',
			pies: { flat: 'flat', tilted: '3D', steep: '3D, steeper' },
			rotation: 'Turn the pie',
			bars: 'Bars, same numbers',
			names: { garden: 'garden', scrub: 'scrub', reed: 'reed', dune: 'dune' } as Record<
				Habitat,
				string
			>,
			head: ['Habitat', 'Captures', 'Share', 'Share of the angles', 'Share of the ink'],
			flat: 'Seen from straight above, all three columns agree: a flat pie draws every share as its angle and its area.',
			looks: (big: string, small: string, a: string, b: string) =>
				`As drawn, ${big} looks bigger than ${small}: ${a} % of the ink against ${b} %.`,
			truth: (diff: number) => `The scrub nets caught ${diff} birds more than the reed nets.`,
			guess: (g: string, right: boolean) =>
				right
					? `You said ${g}. Right, though by 1.5 points of share a pie can't show.`
					: `You said ${g}. The bars say scrub: 23.6 % against 22.1 %.`,
			alt: (items: string) => `Pie of captures per habitat: ${items}.`,
			barsAlt: (items: string) => `Bars of captures per habitat, sorted: ${items}.`
		},
		de: {
			question: 'Welche Netze haben mehr Vögel gefangen, Gebüsch oder Schilf?',
			answer: 'Deine Antwort',
			answers: { scrub: 'Gebüsch', reed: 'Schilf' },
			pie: 'Torte',
			pies: { flat: 'flach', tilted: '3D', steep: '3D, steiler' },
			rotation: 'Dreh die Torte',
			bars: 'Balken, dieselben Zahlen',
			names: { garden: 'Garten', scrub: 'Gebüsch', reed: 'Schilf', dune: 'Düne' } as Record<
				Habitat,
				string
			>,
			head: ['Lebensraum', 'Fänge', 'Anteil', 'Anteil an den Winkeln', 'Anteil an der Farbe'],
			flat: 'Genau von oben stimmen alle drei Spalten überein: Eine flache Torte zeichnet jeden Anteil als seinen Winkel und seine Fläche.',
			looks: (big: string, small: string, a: string, b: string) =>
				`So gezeichnet wirkt ${big} größer als ${small}: ${a} % der Farbe gegen ${b} %.`,
			truth: (diff: number) =>
				`Die Gebüschnetze haben ${diff} Vögel mehr gefangen als die Schilfnetze.`,
			guess: (g: string, right: boolean) =>
				right
					? `Du hast ${g} gesagt. Richtig, aber um 1,5 Prozentpunkte, die eine Torte nicht zeigen kann.`
					: `Du hast ${g} gesagt. Die Balken sagen Gebüsch: 23,6 % gegen 22,1 %.`,
			alt: (items: string) => `Torte der Fänge pro Lebensraum: ${items}.`,
			barsAlt: (items: string) => `Balken der Fänge pro Lebensraum, sortiert: ${items}.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const locale = $derived(lang === 'de' ? 'de-DE' : 'en-GB');
	const pct = (v: number) =>
		(v * 100).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
	const int = (v: number) => v.toLocaleString(locale);

	const COLOR: Record<Habitat, string> = {
		garden: 'var(--series-1)',
		scrub: 'var(--series-2)',
		reed: 'var(--series-3)',
		dune: 'var(--series-4)'
	};
	/** A second signal besides colour: each wedge and bar carries a pattern. */
	const PATTERN: Record<Habitat, string> = {
		garden: '',
		scrub: 'url(#p3-dots)',
		reed: 'url(#p3-lines)',
		dune: 'url(#p3-cross)'
	};

	type PieMode = 'flat' | 'tilted' | 'steep';
	let mode = $state<PieMode>('tilted');
	let rotation = $state(240);
	let guess = $state<'scrub' | 'reed' | null>(null);

	const view = $derived(
		mode === 'flat'
			? { elevation: 90, depth: 0, rotation }
			: mode === 'tilted'
				? { ...TILTED, rotation }
				: { elevation: 18, depth: TILTED.depth, rotation }
	);
	const ws = $derived(wedges(view));
	const by = $derived(
		Object.fromEntries(ws.map((w) => [w.habitat, w])) as Record<Habitat, (typeof ws)[number]>
	);

	// The pie's box: radius R, centred; room below for the rim.
	const R = 110;
	const CX = 130;
	const CY = 125;
	const sinE = $derived(Math.sin((view.elevation * Math.PI) / 180));
	const wallPx = $derived(view.depth * Math.cos((view.elevation * Math.PI) / 180) * R);
	const P = (phi: number, dy = 0) => {
		const [x, y] = rimPoint(phi, view.elevation, dy);
		return `${(CX + R * x).toFixed(2)},${(CY + R * y).toFixed(2)}`;
	};
	const arc = (a: number, b: number, sweep: 0 | 1) =>
		`A ${R} ${(R * sinE).toFixed(2)} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${sweep} `;

	const topPath = (start: number, end: number) =>
		end - start >= 359.999
			? `M ${P(0)} ${arc(0, 180, 1)}${P(180)} ${arc(180, 360, 1)}${P(360)} Z`
			: `M ${CX},${CY} L ${P(start)} ${arc(start, end, 1)}${P(end)} Z`;
	const wallPath = (p: number, q: number) => {
		const dy = wallPx / R;
		return `M ${P(p)} ${arc(p, q, 1)}${P(q)} L ${P(q, dy)} ${arc(q, p, 0)}${P(p, dy)} Z`;
	};

	const bigger = $derived(by.reed.inkShare > by.scrub.inkShare ? 'reed' : 'scrub');
	const smaller = $derived(bigger === 'reed' ? 'scrub' : 'reed');
	const readout = $derived.by(() => {
		const parts = [
			mode === 'flat'
				? s.flat
				: s.looks(
						s.names[bigger],
						s.names[smaller],
						pct(by[bigger].inkShare),
						pct(by[smaller].inkShare)
					),
			s.truth(COUNTS.scrub - COUNTS.reed)
		];
		if (guess) parts.push(s.guess(s.answers[guess], guess === 'scrub'));
		return parts.join(' ');
	});

	// Bars: sorted (value_counts order), the share at the end of each.
	const BW = 300;
	const BH = 30;
	const LABEL = 70;
	const bx = (v: number) => (v / 0.5) * (BW - LABEL - 50);
</script>

<div class="lesson">
	<p class="question">{s.question}</p>
	<div class="controls">
		<SegmentedControl
			label={s.answer}
			options={(['scrub', 'reed'] as const).map((v) => ({ value: v, label: s.answers[v] }))}
			bind:value={() => guess ?? '', (v) => (guess = v as 'scrub' | 'reed')}
		/>
		<SegmentedControl
			label={s.pie}
			options={(['flat', 'tilted', 'steep'] as const).map((v) => ({ value: v, label: s.pies[v] }))}
			bind:value={mode}
		/>
		<label class="slider">
			<span>{s.rotation}: {rotation}°</span>
			<input type="range" min="0" max="355" step="5" bind:value={rotation} />
		</label>
	</div>

	<div class="charts">
		<svg
			viewBox="0 0 260 {CY + R * sinE + wallPx + 12}"
			class="pie"
			role="img"
			aria-label={s.alt(HABITATS.map((h) => `${s.names[h]} ${pct(by[h].inkShare)} %`).join(', '))}
		>
			<defs>
				<pattern id="p3-dots" width="6" height="6" patternUnits="userSpaceOnUse">
					<circle cx="3" cy="3" r="1.1" class="pat" />
				</pattern>
				<pattern
					id="p3-lines"
					width="6"
					height="6"
					patternUnits="userSpaceOnUse"
					patternTransform="rotate(45)"
				>
					<line x1="0" y1="0" x2="0" y2="6" class="pat-line" />
				</pattern>
				<pattern id="p3-cross" width="7" height="7" patternUnits="userSpaceOnUse">
					<path d="M0,0 L7,7 M7,0 L0,7" class="pat-line" />
				</pattern>
			</defs>
			{#if wallPx > 0}
				{#each ws as w (w.habitat)}
					{#each w.rims as [p, q], k (k)}
						<path d={wallPath(p, q)} fill={COLOR[w.habitat]} />
						<path d={wallPath(p, q)} class="shade" />
						{#if PATTERN[w.habitat]}<path d={wallPath(p, q)} fill={PATTERN[w.habitat]} />{/if}
					{/each}
				{/each}
			{/if}
			{#each ws as w (w.habitat)}
				<path d={topPath(w.start, w.end)} fill={COLOR[w.habitat]} class="top" />
				{#if PATTERN[w.habitat]}<path d={topPath(w.start, w.end)} fill={PATTERN[w.habitat]} />{/if}
			{/each}
		</svg>

		<figure class="bars">
			<figcaption>{s.bars}</figcaption>
			<svg
				viewBox="0 0 {BW} {HABITATS.length * BH + 4}"
				role="img"
				aria-label={s.barsAlt(HABITATS.map((h) => `${s.names[h]} ${pct(SHARE[h])} %`).join(', '))}
			>
				{#each HABITATS as h, i (h)}
					<text class="blabel" x={LABEL - 6} y={i * BH + BH / 2 + 4} text-anchor="end">
						{s.names[h]}
					</text>
					<rect x={LABEL} y={i * BH + 4} width={bx(SHARE[h])} height={BH - 8} fill={COLOR[h]} />
					{#if PATTERN[h]}<rect
							x={LABEL}
							y={i * BH + 4}
							width={bx(SHARE[h])}
							height={BH - 8}
							fill={PATTERN[h]}
						/>{/if}
					<text class="value" x={LABEL + bx(SHARE[h]) + 4} y={i * BH + BH / 2 + 4}>
						{pct(SHARE[h])} %
					</text>
				{/each}
			</svg>
		</figure>
	</div>

	<table>
		<thead>
			<tr>
				{#each s.head as h (h)}<th scope="col">{h}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each HABITATS as h (h)}
				<tr>
					<th scope="row"><span class="sw" style:background={COLOR[h]}></span>{s.names[h]}</th>
					<td>{int(COUNTS[h])}</td>
					<td>{pct(SHARE[h])} %</td>
					<td class:off={Math.abs(by[h].angleShare - SHARE[h]) > 0.02}>
						{pct(by[h].angleShare)} %
					</td>
					<td class:off={Math.abs(by[h].inkShare - SHARE[h]) > 0.02}>{pct(by[h].inkShare)} %</td>
				</tr>
			{/each}
		</tbody>
	</table>

	<p class="readout" aria-live="polite">{readout}</p>
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.question {
		margin: 0 0 0.5rem;
		font-weight: 600;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem 1.25rem;
		margin-bottom: 0.75rem;
	}
	.slider {
		display: flex;
		flex-direction: column;
		font-size: 0.9rem;
		color: var(--ink-2);
		min-width: 12rem;
	}
	.charts {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 2rem;
		align-items: center;
	}
	.pie {
		width: 260px;
		max-width: 100%;
	}
	.bars {
		margin: 0;
		flex: 1 1 260px;
		max-width: 360px;
	}
	.bars figcaption {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.top {
		stroke: var(--surface);
		stroke-width: 1;
	}
	.shade {
		fill: var(--ink);
		opacity: 0.3;
	}
	.pat {
		fill: var(--ink);
		opacity: 0.55;
	}
	.pat-line {
		stroke: var(--ink);
		stroke-width: 1.1;
		opacity: 0.55;
	}
	.blabel,
	.value {
		font-size: 12px;
		fill: var(--ink);
	}
	table {
		margin-top: 0.75rem;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	th,
	td {
		padding: 0.2rem 0.6rem;
		text-align: right;
		border-bottom: 1px solid var(--border);
	}
	th[scope='row'] {
		text-align: left;
		font-weight: 500;
	}
	.sw {
		display: inline-block;
		width: 0.8em;
		height: 0.8em;
		margin-right: 0.4em;
		border-radius: 2px;
	}
	td.off {
		font-weight: 700;
	}
	.readout {
		min-height: 3em;
		margin: 0.5rem 0 0;
		font-weight: 600;
	}
</style>
