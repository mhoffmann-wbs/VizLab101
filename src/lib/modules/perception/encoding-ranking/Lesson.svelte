<!-- The same twelve numbers (captures per net) in five encodings. Two nets are marked A and B; you
     estimate B as a percentage of A, check, and your error per encoding builds up a ranking. -->
<script lang="ts">
	import { arc, pie } from 'd3';
	import { currentLang } from '#lib/i18n/index.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import Slider from '#lib/ui/Slider.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear } from '#lib/viz/scales.ts';
	import {
		ENCODINGS,
		FIRST,
		PAIRS,
		counts,
		ranking,
		share,
		type Encoding,
		type Pair,
		type Trial
	} from './experiment.ts';

	const S = {
		en: {
			encoding: 'Encoding',
			names: {
				position: 'Position',
				length: 'Length',
				angle: 'Angle',
				area: 'Area',
				colour: 'Colour'
			},
			alt: (e: string, a: string, b: string) =>
				`Captures of the twelve nets, encoded as ${e}. A is net ${a}, B is net ${b}.`,
			guess: 'B is about … % of A',
			check: 'Check',
			next: 'New pair',
			truth: (s: number, a: string, na: number, b: string, nb: number) =>
				`B is ${s} % of A (${b}: ${nb} captures, ${a}: ${na}).`,
			off: (e: number) => (e < 0.5 ? 'Spot on.' : `You were ${e.toFixed(1)} points off.`),
			table: 'Your mean error per encoding',
			tries: 'tries',
			points: 'points',
			empty: 'Check a few pairs in each encoding: the table ranks them by your mean error.'
		},
		de: {
			encoding: 'Kodierung',
			names: {
				position: 'Position',
				length: 'Länge',
				angle: 'Winkel',
				area: 'Fläche',
				colour: 'Farbe'
			},
			alt: (e: string, a: string, b: string) =>
				`Fänge der zwölf Netze, kodiert als ${e}. A ist Netz ${a}, B ist Netz ${b}.`,
			guess: 'B ist etwa … % von A',
			check: 'Prüfen',
			next: 'Neues Paar',
			truth: (s: number, a: string, na: number, b: string, nb: number) =>
				`B ist ${String(s).replace('.', ',')} % von A (${b}: ${nb} Fänge, ${a}: ${na}).`,
			off: (e: number) =>
				e < 0.5 ? 'Genau getroffen.' : `Du lagst ${e.toFixed(1).replace('.', ',')} Punkte daneben.`,
			table: 'Dein mittlerer Fehler je Kodierung',
			tries: 'Versuche',
			points: 'Punkte',
			empty:
				'Prüfe in jeder Kodierung ein paar Paare: Die Tabelle ordnet sie nach deinem mittleren Fehler.'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let encoding = $state<Encoding>('angle');
	let pair = $state<Pair>(FIRST);
	let guess = $state(50);
	let checked = $state<number | null>(null);
	let trials = $state<Trial[]>([]);

	const [ia, ib] = $derived(pair);
	const truth = $derived(share(pair));
	const max = Math.max(...counts.map((c) => c.n));
	const role = (i: number) => (i === ia ? 'A' : i === ib ? 'B' : null);
	// Length without a common baseline: every bar starts at its own height (fixed, not random).
	const OFFSETS = [0.22, 0.05, 0.3, 0.12, 0.26, 0.02, 0.18, 0.09, 0.28, 0.14, 0.04, 0.2];

	function check() {
		checked = Math.abs(guess - truth);
		trials.push({ encoding, error: checked });
	}
	function next() {
		let p: Pair;
		do p = PAIRS[Math.floor(Math.random() * PAIRS.length)];
		while (p[0] === pair[0] && p[1] === pair[1]);
		pair = p;
		guess = 50;
		checked = null;
	}
	const table = $derived(ranking(trials));
</script>

<div class="lesson">
	<SegmentedControl
		label={s.encoding}
		options={ENCODINGS.map((e) => ({ value: e, label: s.names[e] }))}
		bind:value={encoding}
	/>

	<Chart
		height={300}
		margin={{ top: 16, right: 12, bottom: 28, left: 12 }}
		label={s.alt(s.names[encoding], counts[ia].net, counts[ib].net)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{#if encoding === 'position' || encoding === 'length'}
				{@const x = band(
					counts.map((c) => c.net),
					[0, w],
					{ padding: 0.35 }
				)}
				{@const y = linear([0, max * 1.12], [encoding === 'length' ? h * 0.76 : h, 0])}
				{#if encoding === 'position'}
					<line x1={0} x2={w} y1={h} y2={h} class="axis" />
					<line x1={0} x2={0} y1={0} y2={h} class="axis" />
				{/if}
				{#each counts as c, i (c.net)}
					{@const cx = (x(c.net) ?? 0) + x.bandwidth() / 2}
					{@const r = role(i)}
					{#if encoding === 'position'}
						<circle {cx} cy={y(c.n)} r={r ? 6 : 5} class="mark" class:marked={r} />
						{#if r}<text x={cx} y={y(c.n) - 12} class="role">{r}</text>{/if}
					{:else}
						{@const base = h - OFFSETS[i] * h}
						{@const len = y(0) - y(c.n)}
						<rect
							x={x(c.net)}
							y={base - len}
							width={x.bandwidth()}
							height={len}
							class="mark"
							class:marked={r}
						/>
						{#if r}<text x={cx} y={base - len - 6} class="role">{r}</text>{/if}
					{/if}
					<text x={cx} y={h + 18} class="net">{c.net}</text>
				{/each}
			{:else if encoding === 'angle'}
				{@const radius = Math.min(w, h) / 2 - 18}
				{@const slices = pie<(typeof counts)[number]>()
					.value((c) => c.n)
					.sort(null)(counts)}
				{@const wedge = arc<(typeof slices)[number]>().innerRadius(0).outerRadius(radius)}
				{@const label = arc<(typeof slices)[number]>()
					.innerRadius(radius + 10)
					.outerRadius(radius + 10)}
				{@const inner = arc<(typeof slices)[number]>()
					.innerRadius(radius * 0.62)
					.outerRadius(radius * 0.62)}
				<g transform="translate({w / 2},{h / 2})">
					{#each slices as sl, i (sl.data.net)}
						{@const r = role(i)}
						{@const [lx, ly] = label.centroid(sl)}
						<path d={wedge(sl)} class="mark wedge" class:marked={r} />
						<text x={lx} y={ly} class="net" dy="0.32em">{sl.data.net}</text>
						{#if r}
							{@const [rx, ry] = inner.centroid(sl)}
							<text x={rx} y={ry} class="role on-mark" dy="0.32em">{r}</text>
						{/if}
					{/each}
				</g>
			{:else}
				<!-- area and colour: a 6 × 2 grid of cells -->
				{@const cw = w / 6}
				{@const ch = (h - 20) / 2}
				{#each counts as c, i (c.net)}
					{@const cx = (i % 6) * cw + cw / 2}
					{@const cy = Math.floor(i / 6) * (ch + 20) + ch / 2}
					{@const r = role(i)}
					{#if encoding === 'area'}
						{@const rad = (Math.min(cw, ch) / 2 - 4) * Math.sqrt(c.n / max)}
						<circle {cx} {cy} r={rad} class="mark" class:marked={r} />
					{:else}
						<rect
							x={cx - cw / 2 + 3}
							y={cy - ch / 2 + 3}
							width={cw - 6}
							height={ch - 6}
							rx="4"
							style:fill="color-mix(in srgb, var(--series-1) {Math.round((100 * c.n) / max)}%,
							var(--surface))"
							class="tile"
							class:marked={r}
						/>
					{/if}
					{#if r}<text x={cx - cw / 2 + 10} y={cy - ch / 2 + 16} class="role corner on-mark">
							{r}
						</text>{/if}
					<text x={cx} y={cy + ch / 2 + 12} class="net">{c.net}</text>
				{/each}
			{/if}
		{/snippet}
	</Chart>

	<div class="controls">
		<Slider label={s.guess} bind:value={guess} min={0} max={100} format={(v) => `${v} %`} />
		<Button variant="primary" onclick={check} disabled={checked !== null}>{s.check}</Button>
		<Button onclick={next}>{s.next}</Button>
	</div>
	<p class="feedback" aria-live="polite">
		{#if checked !== null}
			{s.truth(truth, counts[ia].net, counts[ia].n, counts[ib].net, counts[ib].n)}
			{s.off(checked)}
		{/if}
	</p>

	<h3>{s.table}</h3>
	{#if table.length}
		<table>
			<tbody>
				{#each table as row (row.encoding)}
					<tr>
						<th scope="row">{s.names[row.encoding]}</th>
						<td class="tabular">{row.error.toFixed(1)} {s.points}</td>
						<td class="tabular muted">{row.tries} {s.tries}</td>
					</tr>
				{/each}
			</tbody>
		</table>
	{:else}
		<p class="muted">{s.empty}</p>
	{/if}
</div>

<style>
	.lesson {
		margin: 1.25rem 0;
		padding: 1rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
	}
	.axis {
		stroke: var(--axis);
	}
	.mark {
		fill: var(--series-1);
		fill-opacity: 0.75;
	}
	.wedge {
		stroke: var(--surface);
		stroke-width: 1.5;
	}
	.tile {
		stroke: none;
	}
	.marked {
		fill-opacity: 1;
		stroke: var(--ink);
		stroke-width: 2.5;
	}
	.net {
		font-size: 11px;
		fill: var(--muted);
		text-anchor: middle;
	}
	.role {
		font-size: 14px;
		font-weight: 700;
		fill: var(--ink);
		text-anchor: middle;
	}
	.role.corner {
		text-anchor: start;
	}
	.role.on-mark {
		paint-order: stroke;
		stroke: var(--surface);
		stroke-width: 3px;
	}
	.controls {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 0.75rem;
		margin-top: 0.75rem;
	}
	.controls :global(.slider) {
		flex: 1 1 16rem;
	}
	.feedback {
		min-height: 1.5em;
		margin: 0.5rem 0;
	}
	h3 {
		font-size: 0.95rem;
		margin: 0.75rem 0 0.25rem;
	}
	table {
		border-collapse: collapse;
	}
	th,
	td {
		text-align: left;
		padding: 0.15rem 1rem 0.15rem 0;
		font-weight: normal;
	}
	.muted {
		color: var(--muted);
	}
</style>
