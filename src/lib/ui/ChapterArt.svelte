<!--
	Decorative illustration for a chapter tile on the start page (vocabulary in art.css). Each chapter
	tells a short Skerryholm story in phases (ArtPhases): while the tile is hovered or focused the phases
	play in a loop and CSS transitions animate between them. At rest it shows the last phase, the
	finished picture.
-->
<script lang="ts">
	import { ART_H, ART_W, BASE, bell, polyline, range, tr } from './art.ts';
	import { ArtPhases } from './artPhases.svelte.ts';
	import { chapters } from '#lib/modules/chapters.ts';

	let { chapter }: { chapter: string } = $props();

	const PHASES: Record<string, number> = {
		'why-look': 5,
		choosing: 6,
		perception: 5,
		colour: 4,
		grammar: 4,
		matplotlib: 5,
		seaborn: 4,
		interactive: 5,
		eda: 4,
		story: 4,
		honest: 3
	};
	const n = $derived(chapters.find((c) => c.id === chapter)?.number ?? 0);
	const art = new ArtPhases(() => PHASES[chapter] ?? 1);
	const p = $derived(art.phase);

	// why-look: four nets, one fitted line each (the same), and four different clouds of points
	const QX = (q: number) => 6 + q * 58;
	const QUARTET: [number, number][][] = [
		[
			[6, 62],
			[12, 50],
			[18, 56],
			[24, 42],
			[30, 46],
			[36, 30],
			[42, 34],
			[46, 20]
		],
		[
			[4, 70],
			[10, 48],
			[16, 32],
			[22, 22],
			[28, 18],
			[34, 20],
			[40, 28],
			[46, 40]
		],
		[
			[4, 62],
			[10, 57],
			[16, 52],
			[22, 47],
			[28, 42],
			[34, 37],
			[38, 6],
			[46, 28]
		],
		[
			[10, 30],
			[10, 44],
			[10, 58],
			[10, 66],
			[10, 38],
			[10, 52],
			[10, 62],
			[46, 10]
		]
	];
	// choosing: five questions, five kinds of chart
	const KINDS = range(5);
	const KX = (k: number) => 10 + k * 46;
	// perception: one value (0.7) as position, length, angle, area
	const V = 0.7;
	const wedge = (() => {
		const a = V * Math.PI * 2;
		const [cx, cy, r] = [150, 62, 22];
		const x = cx + r * Math.sin(a);
		const y = cy - r * Math.cos(a);
		return `M${cx},${cy}V${cy - r}A${r},${r} 0 ${a > Math.PI ? 1 : 0} 1 ${x.toFixed(1)},${y.toFixed(1)}Z`;
	})();
	// colour: eight cells per palette row
	const CELLS = range(8);
	// grammar: three table rows, where each lands as a point
	const ROWS = [
		{ x: 150, y: 74 },
		{ x: 178, y: 50 },
		{ x: 208, y: 30 }
	];
	// seaborn: two species, their bins and density curves
	const HA = [8, 22, 38, 30, 14, 4];
	const HB = [0, 0, 6, 16, 26, 18, 8];
	// interactive: a cloud of captures, and the brush over some of them
	const CLOUD = range(22).map((i) => ({
		x: 34 + ((i * 53) % 150) + ((i * 7) % 11),
		y: 86 - (((i * 53) % 150) * 0.38 + ((i * 29) % 23))
	}));
	const inBrush = (d: { x: number; y: number }) => d.x >= 96 && d.x <= 150;
	// eda: captures per day, spring and autumn passage, and one October day
	const SEASON = range(57).map((i) => {
		const x = 14 + i * 3.8;
		const y =
			BASE -
			4 -
			22 * Math.exp(-0.5 * ((i - 12) / 5) ** 2) -
			30 * Math.exp(-0.5 * ((i - 40) / 6) ** 2) -
			(((i * 37) % 11) - 5) * 1.2 -
			(i === 43 ? 48 : 0);
		return [x, y] as [number, number];
	});
	const SPIKE = SEASON[43];
	// story: twelve nets as grey lines, one in colour
	const NETS = range(6).map((k) =>
		polyline(
			range(9).map((i): [number, number] => [
				20 + i * 24,
				78 - k * 6 - Math.sin(i * 0.8 + k) * 8 - (k === 2 ? i * 4.2 : 0)
			])
		)
	);
</script>

<svg
	class="art"
	viewBox="0 0 {ART_W} {ART_H}"
	aria-hidden="true"
	focusable="false"
	{@attach art.attach}
>
	<!-- art.css colours descendants of .art: the chapter colour goes on a group, not the svg. -->
	<g class="c{(n % 8) + 1}">
		{#if chapter === 'why-look'}
			<!-- four nets with the same fitted line; the points arrive panel by panel, and no two look alike -->
			{#each QUARTET as pts, q (q)}
				<g transform="translate({QX(q)}, 16)">
					<path class="axis" d="M0,0V84H50" />
					<path class="guide" d="M2,64L48,20" />
					{#each pts as [x, y], i (i)}
						<circle
							class="t dot oc"
							cx={x}
							cy={y}
							r="3.2"
							style:transform={p > q ? 'none' : 'scale(0)'}
							style:transition-delay="{i * 40}ms"
						/>
					{/each}
				</g>
			{/each}
		{:else if chapter === 'choosing'}
			<!-- a question, and five charts that could answer it: one after another lights up -->
			{#each KINDS as k (k)}
				{@const lit = p === 5 ? k === 2 : p === k + 1}
				<g transform="translate({KX(k)}, 30)" class="t" style:opacity={lit || p === 0 ? 1 : 0.45}>
					<rect class="ink" class:lit width="38" height="52" rx="5" />
					{#if k === 0}
						{#each [30, 22, 14] as w, i (i)}
							<rect class="fill" x="6" y={10 + i * 12} width={w} height="8" rx="2" />
						{/each}
					{:else if k === 1}
						{#each [8, 18, 28, 16, 6] as h, i (i)}
							<rect class="fill" x={5 + i * 6} y={44 - h} width="5" height={h} />
						{/each}
					{:else if k === 2}
						{#each [[8, 40], [13, 33], [18, 36], [24, 24], [29, 20], [32, 12]] as [x, y], i (i)}
							<circle class="dot" cx={x} cy={y} r="2.6" />
						{/each}
					{:else if k === 3}
						{#each [0, 1, 2] as i (i)}
							<rect
								class="fill"
								x={6 + i * 10}
								y="14"
								width="8"
								height="30"
								rx="1"
								opacity="0.35"
							/>
							<rect
								class="fill"
								x={6 + i * 10}
								y={26 + i * 4}
								width="8"
								height={18 - i * 4}
								rx="1"
							/>
						{/each}
					{:else}
						<path class="line" d="M5,40L12,30L18,34L25,18L33,12" />
					{/if}
				</g>
			{/each}
			<text class="label" x="120" y="102" text-anchor="middle">?</text>
		{:else if chapter === 'perception'}
			<!-- the same value as position, length, angle and area: each encoding joins in turn -->
			<g class="t" style:opacity={p >= 1 ? 1 : 0.2}>
				<path class="axis" d="M22,20V96" />
				<circle class="dot" cx="22" cy={96 - V * 76} r="5" />
			</g>
			<g class="t" style:opacity={p >= 2 ? 1 : 0.2}>
				<path class="axis" d="M56,96H104" />
				<rect
					class="t fill"
					x="70"
					y={96 - V * 76}
					width="20"
					height={V * 76}
					rx="2"
					style:transform={p >= 2 ? 'none' : 'scaleY(0.1)'}
					style:transform-origin="50% 100%"
				/>
			</g>
			<g class="t" style:opacity={p >= 3 ? 1 : 0.2}>
				<circle class="soft" cx="150" cy="62" r="22" />
				<path class="fill" d={wedge} />
			</g>
			<g class="t" style:opacity={p >= 4 ? 1 : 0.2}>
				<circle class="soft" cx="208" cy="62" r="24" />
				<circle class="fill" cx="208" cy="62" r={24 * Math.sqrt(V)} />
			</g>
		{:else if chapter === 'colour'}
			<!-- one row of cells per kind of palette: categorical, sequential, diverging -->
			{#each CELLS as i (i)}
				<rect
					class="t fill c{i + 1}"
					x={20 + i * 25}
					y="18"
					width="22"
					height="22"
					rx="3"
					style:opacity={p >= 1 ? 1 : 0}
					style:transition-delay="{i * 40}ms"
				/>
				<rect
					class="t"
					x={20 + i * 25}
					y="47"
					width="22"
					height="22"
					rx="3"
					style:fill="color-mix(in srgb, var(--series-1) {12 + i * 12.5}%, var(--surface))"
					style:opacity={p >= 2 ? 1 : 0}
					style:transition-delay="{i * 40}ms"
				/>
				<rect
					class="t"
					x={20 + i * 25}
					y="76"
					width="22"
					height="22"
					rx="3"
					style:fill="color-mix(in srgb, {i < 4 ? 'var(--series-2)' : 'var(--series-1)'}
					{Math.abs(i - 3.5) * 28}%, var(--surface))"
					style:opacity={p >= 3 ? 1 : 0}
					style:transition-delay="{i * 40}ms"
				/>
			{/each}
		{:else if chapter === 'grammar'}
			<!-- a table, a mapping column → channel, and each row becomes a point -->
			{#each ROWS as r, i (i)}
				<rect class="cell" x="16" y={28 + i * 20} width="30" height="16" rx="2" />
				<rect class="cell" x="49" y={28 + i * 20} width="30" height="16" rx="2" />
				<circle
					class="t dot"
					cx="32"
					cy={36 + i * 20}
					r="4"
					style:transform={p >= 3 ? tr(r.x - 32, r.y - (36 + i * 20)) : 'none'}
					style:transition-delay="{i * 80}ms"
				/>
			{/each}
			<rect class="fill" x="16" y="10" width="30" height="14" rx="3" />
			<rect class="fill" x="49" y="10" width="30" height="14" rx="3" opacity="0.6" />
			<text class="label t" x="90" y="22" style:opacity={p >= 1 ? 1 : 0}>x, y</text>
			<path class="t axis" d="M132,14V94H226" style:opacity={p >= 2 ? 1 : 0} />
		{:else if chapter === 'matplotlib'}
			<!-- the Figure, the Axes on it, then the artists: a line, ticks, a title -->
			<rect class="ink" x="20" y="6" width="200" height="108" rx="4" />
			<rect
				class="t soft"
				x="46"
				y="26"
				width="160"
				height="70"
				style:opacity={p >= 1 ? 0.45 : 0}
			/>
			<path class="t axis" d="M46,26V96H206" style:opacity={p >= 1 ? 1 : 0} />
			<path
				class="t line wire"
				pathLength="1"
				d="M52,84L78,70L104,76L130,50L156,56L182,36L200,40"
				style:stroke-dashoffset={p >= 2 ? 0 : 1}
			/>
			{#each range(5) as i (i)}
				<path
					class="t axis"
					d="M{62 + i * 34},96v4M46,{88 - i * 14}h-4"
					style:opacity={p >= 3 ? 1 : 0}
				/>
			{/each}
			<rect
				class="t fill"
				x="96"
				y="12"
				width="60"
				height="6"
				rx="3"
				style:opacity={p >= 4 ? 1 : 0}
			/>
		{:else if chapter === 'seaborn'}
			<!-- one call: the bins of two species, each in its own colour, then their density curves -->
			<path class="axis" d="M20,{BASE}H220" />
			{#each HA as h, i (i)}
				<rect
					class="t fill"
					x={30 + i * 16}
					y={BASE - h * 2}
					width="15"
					height={h * 2}
					opacity="0.75"
					style:transform={p >= 1 ? 'none' : 'scaleY(0)'}
					style:transform-origin="50% 100%"
					style:transition-delay="{i * 40}ms"
				/>
			{/each}
			{#each HB as h, i (i)}
				<rect
					class="t fill c2"
					x={94 + i * 16}
					y={BASE - h * 2}
					width="15"
					height={h * 2}
					opacity="0.6"
					style:transform={p >= 2 ? 'none' : 'scaleY(0)'}
					style:transform-origin="50% 100%"
					style:transition-delay="{i * 40}ms"
				/>
			{/each}
			<path
				class="t line wire"
				pathLength="1"
				d={bell(74, 20, 76, 24, 140)}
				style:stroke-dashoffset={p >= 3 ? 0 : 1}
			/>
			<path
				class="t line wire c2"
				pathLength="1"
				d={bell(166, 18, 52, 110, 222)}
				style:stroke-dashoffset={p >= 3 ? 0 : 1}
			/>
		{:else if chapter === 'interactive'}
			<!-- a brush sweeps over the captures; the birds under it light up, one gets its label -->
			<path class="axis" d="M24,12V{BASE}H226" />
			<rect
				class="t soft ox"
				x="96"
				y="12"
				width="54"
				height="88"
				style:transform={p >= 2 ? 'none' : 'scaleX(0)'}
				style:opacity={p >= 1 ? 1 : 0}
			/>
			{#each CLOUD as d, i (i)}
				<circle
					class="t dot"
					class:c2={p >= 3 && inBrush(d)}
					cx={d.x}
					cy={d.y}
					r="3.2"
					style:opacity={p >= 3 && !inBrush(d) ? 0.35 : 1}
				/>
			{/each}
			<g class="t" style:opacity={p >= 4 ? 1 : 0}>
				<rect class="ink" x="150" y="16" width="62" height="24" rx="4" />
				<rect class="fill" x="156" y="22" width="40" height="4" rx="2" />
				<rect class="soft" x="156" y="30" width="28" height="4" rx="2" />
			</g>
		{:else if chapter === 'eda'}
			<!-- the season, day by day: two passages, one October day far above the rest, and a question -->
			<path class="axis" d="M12,8V{BASE}H228" />
			<path
				class="t line wire"
				pathLength="1"
				d={polyline(SEASON)}
				style:stroke-dashoffset={p >= 1 ? 0 : 1}
			/>
			<circle
				class="t line c2 oc"
				cx={SPIKE[0]}
				cy={SPIKE[1]}
				r="9"
				style:transform={p >= 2 ? 'none' : 'scale(0)'}
			/>
			<text class="label t" x={SPIKE[0] + 14} y={SPIKE[1] + 5} style:opacity={p >= 3 ? 1 : 0}>
				?
			</text>
		{:else if chapter === 'story'}
			<!-- twelve nets in grey; one takes the colour, gets a note, and the title says why -->
			<path class="axis" d="M14,20V{BASE}H228" />
			{#each NETS as d, k (k)}
				<path
					class="t line"
					{d}
					style:stroke={k === 2 && p >= 1 ? 'var(--c)' : 'var(--axis)'}
					style:stroke-width={k === 2 && p >= 1 ? 3.5 : 2}
				/>
			{/each}
			<g class="t" style:opacity={p >= 2 ? 1 : 0}>
				<path class="guide" d="M180,20Q200,14 206,30" />
				<circle class="dot" cx="212" cy="37" r="4" />
			</g>
			<rect
				class="t fill ox"
				x="14"
				y="4"
				width="120"
				height="7"
				rx="3.5"
				style:transform={p >= 3 ? 'none' : 'scaleX(0)'}
			/>
		{:else if chapter === 'honest'}
			<!-- two bars on a cut axis look far apart; from zero they are almost the same -->
			{@const cut = p === 0}
			<path class="axis" d="M50,12V{BASE}H200" />
			<path
				class="t guide"
				d="M44,{BASE - 4}l12,-6M44,{BASE - 10}l12,-6"
				style:opacity={cut ? 1 : 0}
			/>
			{#each [[76, 70, 20], [136, 82, 86]] as [x, h, hc], i (i)}
				<rect
					class="t fill"
					class:bad={cut}
					{x}
					y={BASE - h}
					width="40"
					height={h}
					rx="3"
					style:transform={cut ? `scaleY(${hc / h})` : 'none'}
					style:transform-origin="50% 100%"
				/>
			{/each}
			<text class="label t" x="38" y={BASE + 4} text-anchor="end">{cut ? '16' : '0'}</text>
			<text class="label t" x="210" y="40" style:opacity={p >= 2 ? 1 : 0}>+18 %</text>
		{/if}
	</g>
</svg>
