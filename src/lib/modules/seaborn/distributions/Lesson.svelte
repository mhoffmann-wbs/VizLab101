<!-- The wings of 264 chiffchaffs and 34 yellow-browed warblers as seaborn draws them with
     hue="species": histplot (bins, stat, common_norm), kdeplot (common_norm) or ecdfplot (stat), every
     height computed as seaborn computes it (wings.ts). One x axis for every state, so only the heights
     move; a dashed rule marks 55 mm, where the readout compares the two species, and the bin auto
     leaves empty is outlined. Everything the chart shows is also said in words below it. -->
<script lang="ts">
	import { currentLang, fmt } from '#lib/i18n/index.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import AxisY from '#lib/viz/AxisY.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import Legend from '#lib/viz/Legend.svelte';
	import Line from '#lib/viz/Line.svelte';
	import Rects from '#lib/viz/Rects.svelte';
	import RuleX from '#lib/viz/RuleX.svelte';
	import { linear } from '#lib/viz/scales.ts';
	import {
		AT,
		EDGES,
		FUNCS,
		N,
		SPECIES,
		STATS,
		TOTAL,
		X_DOMAIN,
		bars,
		binsApply,
		code,
		densities,
		ecdfs,
		heightAt,
		normApplies,
		settle,
		total,
		wholeMm,
		yAxis,
		type Bins,
		type Func,
		type Norm,
		type Species,
		type Stat
	} from './wings.ts';

	const S = {
		en: {
			func: 'Function',
			bins: 'Bins',
			stat: 'stat',
			norm: 'common_norm',
			countNorm: 'counts aren’t normalised: common_norm changes nothing',
			ecdfNorm: 'ecdfplot has no common_norm: each line is of its own birds',
			noBins: 'only histplot has bins',
			yMeans: 'The y axis',
			adds: 'Adds up to',
			at: `At ${AT} mm`,
			binsFact: 'Bins',
			names: { CHIFF: 'chiffchaff', YEBWA: 'yellow-browed' } satisfies Record<Species, string>,
			means: (f: Func, stat: Stat, norm: Norm) =>
				f === 'histplot'
					? stat === 'count'
						? 'birds per bin'
						: stat === 'density'
							? norm === 'common'
								? `density of all ${TOTAL} birds: the bars of both species together have an area of 1`
								: 'density of each species: each species’ bars have an area of 1'
							: norm === 'common'
								? `percent of all ${TOTAL} birds: all bars together add up to 100`
								: 'percent of each species: each species’ bars add up to 100'
					: f === 'kdeplot'
						? norm === 'common'
							? `density of all ${TOTAL} birds: the two areas add up to 1`
							: 'density of each species: each curve has an area of 1'
						: stat === 'proportion'
							? 'the share of a species’ birds with a wing up to x'
							: 'the number of a species’ birds with a wing up to x',
			area: (v: string) => `area ${v}`,
			endsAt: (v: string) => `ends at ${v}`,
			times: (r: string) => `the yellow-browed’s height is ${r} times the chiffchaff’s`,
			auto: (w: string, lo: string, hi: string) =>
				`bins="auto": 14 bins of ${w} mm from 51 to 63. The one from ${lo} to ${hi} holds no whole millimetre, so it stays empty: a gap that isn’t in the birds`,
			discrete: 'discrete=True: 13 bins, one per millimetre from 51 to 63, centred on it',
			empty: 'empty bin',
			alt: (f: string, means: string, at: string) =>
				`${f} of the wing lengths of ${N.CHIFF} chiffchaffs (blue) and ${N.YEBWA} yellow-browed warblers (orange), on one wing axis from 48 to 65 mm. y: ${means}. At ${AT} mm: ${at}.`,
			code: 'Python for this choice'
		},
		de: {
			func: 'Funktion',
			bins: 'Bins',
			stat: 'stat',
			norm: 'common_norm',
			countNorm: 'Anzahlen werden nicht normiert: common_norm ändert nichts',
			ecdfNorm: 'ecdfplot hat kein common_norm: Jede Linie zeigt ihre eigenen Vögel',
			noBins: 'nur histplot hat Bins',
			yMeans: 'Die y-Achse',
			adds: 'Ergibt zusammen',
			at: `Bei ${AT} mm`,
			binsFact: 'Bins',
			names: { CHIFF: 'Zilpzalp', YEBWA: 'Gelbbrauen' } satisfies Record<Species, string>,
			means: (f: Func, stat: Stat, norm: Norm) =>
				f === 'histplot'
					? stat === 'count'
						? 'Vögel pro Bin'
						: stat === 'density'
							? norm === 'common'
								? `Dichte aller ${TOTAL} Vögel: Die Balken beider Arten haben zusammen die Fläche 1`
								: 'Dichte jeder Art: Die Balken jeder Art haben die Fläche 1'
							: norm === 'common'
								? `Prozent aller ${TOTAL} Vögel: Alle Balken zusammen ergeben 100`
								: 'Prozent jeder Art: Die Balken jeder Art ergeben 100'
					: f === 'kdeplot'
						? norm === 'common'
							? `Dichte aller ${TOTAL} Vögel: Die beiden Flächen ergeben zusammen 1`
							: 'Dichte jeder Art: Jede Kurve hat die Fläche 1'
						: stat === 'proportion'
							? 'der Anteil der Vögel einer Art mit einem Flügel bis x'
							: 'die Zahl der Vögel einer Art mit einem Flügel bis x',
			area: (v: string) => `Fläche ${v}`,
			endsAt: (v: string) => `endet bei ${v}`,
			times: (r: string) =>
				`die Höhe beim Gelbbrauen-Laubsänger ist das ${r}-Fache der beim Zilpzalp`,
			auto: (w: string, lo: string, hi: string) =>
				`bins="auto": 14 Bins zu ${w} mm von 51 bis 63. Der von ${lo} bis ${hi} enthält keinen ganzen Millimeter und bleibt leer: eine Lücke, die nicht in den Vögeln steckt`,
			discrete: 'discrete=True: 13 Bins, einer pro Millimeter von 51 bis 63, auf ihn zentriert',
			empty: 'leerer Bin',
			alt: (f: string, means: string, at: string) =>
				`${f} der Flügellängen von ${N.CHIFF} Zilpzalpen (blau) und ${N.YEBWA} Gelbbrauen-Laubsängern (orange), auf einer Flügelachse von 48 bis 65 mm. y: ${means}. Bei ${AT} mm: ${at}.`,
			code: 'Python für diese Wahl'
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);
	const n = (v: number, d = 2) => fmt(lang, v, d);

	let func = $state<Func>('histplot');
	let bins = $state<Bins>('auto');
	let stat = $state<Stat>('count');
	let norm = $state<Norm>('common');
	const st = $derived(settle({ func, bins, stat, norm }));
	// A new function starts at its own default stat, as seaborn's does.
	let shownFunc: Func = 'histplot';
	$effect(() => {
		if (func !== shownFunc) {
			shownFunc = func;
			stat = STATS[func][0];
		}
	});

	const hasNorm = $derived(normApplies(st));
	const hasBins = $derived(binsApply(st));
	const axis = $derived(yAxis(st));
	const COLOR: Record<Species, string> = { CHIFF: 'var(--series-1)', YEBWA: 'var(--series-2)' };
	const YLABEL: Record<Stat, string> = {
		count: 'Count',
		density: 'Density',
		percent: 'Percent',
		proportion: 'Proportion'
	};
	/** Decimals a tick needs (0.025 → 3). */
	const decimals = (ticks: number[]) =>
		Math.max(0, ...ticks.map((t) => (String(+t.toFixed(10)).split('.')[1] ?? '').length));
	const yDec = $derived(decimals(axis.ticks));

	/** A height in the state's unit. */
	const value = (v: number) =>
		st.stat === 'count'
			? n(v, Number.isInteger(v) ? 0 : 2)
			: st.stat === 'percent'
				? `${n(v, 1)} %`
				: n(v, 3);
	const totals = $derived(
		SPECIES.map((sp) => {
			const t = total(st, sp);
			const v =
				st.func === 'ecdfplot'
					? s.endsAt(value(t))
					: st.stat === 'density' || st.func === 'kdeplot'
						? s.area(n(t, 3))
						: value(t);
			return { sp, text: v };
		})
	);
	const at = $derived(SPECIES.map((sp) => ({ sp, v: heightAt(st, sp) })));
	const atText = $derived(at.map((a) => `${a.sp} ${value(a.v)}`).join(' · '));
	const ratio = $derived(at[1].v / at[0].v);

	const autoEdges = EDGES.auto;
	const emptyBin = (() => {
		const i = wholeMm('auto').findIndex((m) => m.length === 0);
		return { x0: autoEdges[i], x1: autoEdges[i + 1] };
	})();
	const binsText = $derived(
		st.bins === 'auto'
			? s.auto(n(autoEdges[1] - autoEdges[0], 3), n(emptyBin.x0), n(emptyBin.x1))
			: s.discrete
	);
	const XTICKS = [48, 50, 52, 54, 56, 58, 60, 62, 64];
	const MARGIN = { top: 14, right: 16, bottom: 44, left: 60 };
	// seaborn layers the first hue level on top: draw the yellow-browed first.
	const drawOrder: Species[] = ['YEBWA', 'CHIFF'];
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.func}</span>
		<SegmentedControl
			label={s.func}
			options={FUNCS.map((v) => ({ value: v, label: v }))}
			bind:value={func}
		/>
		<span class="ctl-label" aria-hidden="true">{s.bins}</span>
		<div class="row">
			<SegmentedControl
				label={s.bins}
				options={[
					{ value: 'auto', label: 'bins="auto"' },
					{ value: 'discrete', label: 'discrete=True' }
				]}
				bind:value={bins}
				disabled={!hasBins}
			/>
			{#if !hasBins}<span class="muted">{s.noBins}</span>{/if}
		</div>
		<span class="ctl-label" aria-hidden="true">{s.stat}</span>
		<SegmentedControl
			label={s.stat}
			options={STATS[func].map((v) => ({ value: v, label: `"${v}"` }))}
			bind:value={stat}
			disabled={STATS[func].length < 2}
		/>
		<span class="ctl-label" aria-hidden="true">{s.norm}</span>
		<div class="row">
			<SegmentedControl
				label={s.norm}
				options={[
					{ value: 'common', label: 'True' },
					{ value: 'each', label: 'False' }
				]}
				bind:value={norm}
				disabled={!hasNorm}
			/>
			{#if !hasNorm}
				<span class="muted">{st.func === 'ecdfplot' ? s.ecdfNorm : s.countNorm}</span>
			{/if}
		</div>
	</div>

	<Legend
		items={SPECIES.map((sp) => ({
			label: `${sp} (${s.names[sp]}, ${N[sp]})`,
			color: COLOR[sp],
			kind: st.func === 'histplot' ? 'swatch' : 'line',
			opacity: 0.5
		}))}
	/>
	<Chart
		height={300}
		margin={MARGIN}
		label={s.alt(st.func, s.means(st.func, st.stat, st.norm), atText)}
	>
		{#snippet children({ innerWidth: w, innerHeight: h })}
			{@const x = linear(X_DOMAIN, [0, w])}
			{@const y = linear(axis.domain, [h, 0])}
			<AxisY
				scale={y}
				innerWidth={w}
				tickValues={axis.ticks}
				format={(v) => n(v, yDec)}
				label={YLABEL[st.stat]}
			/>
			{#if st.func === 'histplot'}
				{@const all = bars(st)}
				<Rects
					data={drawOrder.flatMap((sp) =>
						all
							.filter((b) => b.species === sp && b.count > 0)
							.map((b) => ({ x0: b.x0, x1: b.x1, y0: 0, y1: b.y, fill: COLOR[sp], opacity: 0.5 }))
					)}
					xScale={x}
					yScale={y}
				/>
				{#if st.bins === 'auto'}
					{@const top = y(axis.domain[1] * 0.45)}
					{@const mid = x((emptyBin.x0 + emptyBin.x1) / 2)}
					<rect
						class="empty"
						x={x(emptyBin.x0)}
						y={top}
						width={x(emptyBin.x1) - x(emptyBin.x0)}
						height={h - top}
					/>
					<text class="empty-label" transform="translate({mid + 4} {(top + h) / 2}) rotate(-90)">
						{s.empty}
					</text>
				{/if}
			{:else}
				{@const curves = st.func === 'kdeplot' ? densities(st) : ecdfs(st)}
				{#each drawOrder as sp (sp)}
					{@const c = curves.find((k) => k.species === sp)!}
					{@const pts =
						st.func === 'ecdfplot'
							? [{ x: X_DOMAIN[0], y: 0 }, ...c.points, { x: X_DOMAIN[1], y: c.points.at(-1)!.y }]
							: c.points}
					<Line points={pts} xScale={x} yScale={y} color={COLOR[sp]} width={1.75} />
				{/each}
			{/if}
			<RuleX value={AT} xScale={x} innerHeight={h} label="{AT} mm" />
			<AxisX scale={x} innerHeight={h} tickValues={XTICKS} label="wing_mm" />
		{/snippet}
	</Chart>

	<dl class="facts">
		<dt>{s.yMeans}</dt>
		<dd>{YLABEL[st.stat]}: {s.means(st.func, st.stat, st.norm)}</dd>
		<dt>{s.adds}</dt>
		<dd>{totals.map((t) => `${t.sp} ${t.text}`).join(' · ')}</dd>
		<dt>{s.at}</dt>
		<dd aria-live="polite">
			{atText}: <strong>{s.times(n(ratio, ratio < 10 ? 2 : 1))}</strong>
		</dd>
		{#if hasBins}
			<dt>{s.binsFact}</dt>
			<dd><strong class:warn={st.bins === 'auto'}>{binsText}</strong></dd>
		{/if}
	</dl>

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
	.row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.6rem;
	}
	.ctl-label,
	.muted {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.empty {
		fill: none;
		stroke: var(--ink);
		stroke-width: 1.25;
		stroke-dasharray: 4 3;
	}
	.empty-label {
		font-size: 11px;
		fill: var(--ink);
		text-anchor: middle;
	}
	.facts {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.3rem 0.9rem;
		margin: 0.75rem 0;
	}
	.facts dt {
		font-weight: 600;
	}
	.facts dd {
		margin: 0;
	}
	.warn {
		color: var(--critical);
	}
</style>
