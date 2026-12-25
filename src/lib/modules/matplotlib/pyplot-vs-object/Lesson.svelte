<!-- pyplot or objects: the two scripts of steps.ts, run line by line. The sketch shows the figure after
     the lines run so far: the Axes that exist, which one is current (what plt.gca() returns), and
     each one's line, title and y label; the Axes the last line acted on is outlined. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import { MONTHS } from '#lib/modules/choosing/composition/months.ts';
	import Button from '#lib/ui/Button.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { MODES, STEPS, run, target, type Mode, type Side } from './steps.ts';

	const S = {
		en: {
			mode: 'Script',
			modes: { pyplot: 'pyplot', object: 'Axes objects' } satisfies Record<Mode, string>,
			next: 'Run next line',
			back: 'Back',
			reset: 'Start over',
			all: 'Run all',
			lines: 'The script',
			ran: (k: number, n: number) => `${k} of ${n} lines run`,
			current: 'Current Axes (plt.gca())',
			acted: 'The last line acted on',
			none: 'none yet',
			side: { left: 'the left Axes', right: 'the right Axes' } satisfies Record<Side, string>,
			figure: 'the Figure',
			viaCurrent: (side: string) => `the current Axes: ${side}`,
			named: (side: string) => `${side}, by name`,
			badge: 'current',
			noFigure: 'No figure yet',
			say: {
				start: 'Nothing has run yet. Run the script line by line and watch where each line lands.',
				pyplot: [
					'plt.figure makes a new Figure and makes it the current one. It has no Axes yet.',
					'plt.subplot(1, 2, 1) makes the left Axes of a grid of 1 × 2 and makes it current.',
					'plt.plot draws on the current Axes: the left one.',
					'plt.subplot(1, 2, 2) makes the right Axes. From now on that one is current.',
					'plt.plot draws on the current Axes, which is now the right one.',
					'plt.title sets the title of the current Axes. That is still the right one, so the long-distance title lands on the short-distance panel.',
					'The second plt.title goes to the same Axes and replaces the first. The left panel has no title at all.',
					'plt.ylabel goes to the current Axes too: the y label stands on the right panel, between the two.'
				],
				object: [
					'plt.subplots makes the Figure and both Axes at once, and hands you the Axes by name: left and right.',
					'left.plot draws on the left Axes, because the line names it.',
					'right.plot draws on the right Axes.',
					'left.set_title: the title goes where the line says, whichever Axes is current.',
					'right.set_title: the second title, on the second panel.',
					'left.set_ylabel: the y label on the left panel, where it belongs.'
				]
			},
			alt: (desc: string) => `Sketch of the figure after the lines run so far: ${desc}`,
			axesDesc: (side: string, lines: number, title: string, ylabel: string, cur: boolean) =>
				`${side} with ${lines} line${lines === 1 ? '' : 's'}, title ${title ? `“${title}”` : 'none'}, y label ${ylabel ? `“${ylabel}”` : 'none'}${cur ? ' (current)' : ''}`
		},
		de: {
			mode: 'Skript',
			modes: { pyplot: 'pyplot', object: 'Axes-Objekte' } satisfies Record<Mode, string>,
			next: 'Nächste Zeile ausführen',
			back: 'Zurück',
			reset: 'Von vorn',
			all: 'Alles ausführen',
			lines: 'Das Skript',
			ran: (k: number, n: number) => `${k} von ${n} Zeilen ausgeführt`,
			current: 'Aktuelle Axes (plt.gca())',
			acted: 'Die letzte Zeile wirkte auf',
			none: 'noch keine',
			side: { left: 'die linke Axes', right: 'die rechte Axes' } satisfies Record<Side, string>,
			figure: 'die Figure',
			viaCurrent: (side: string) => `die aktuelle Axes: ${side}`,
			named: (side: string) => `${side}, beim Namen genannt`,
			badge: 'aktuell',
			noFigure: 'Noch keine Figure',
			say: {
				start:
					'Noch ist nichts gelaufen. Führ das Skript Zeile für Zeile aus und sieh, wo jede Zeile landet.',
				pyplot: [
					'plt.figure erzeugt eine neue Figure und macht sie zur aktuellen. Axes hat sie noch keine.',
					'plt.subplot(1, 2, 1) erzeugt die linke Axes eines Rasters von 1 × 2 und macht sie zur aktuellen.',
					'plt.plot zeichnet auf die aktuelle Axes: die linke.',
					'plt.subplot(1, 2, 2) erzeugt die rechte Axes. Ab jetzt ist sie die aktuelle.',
					'plt.plot zeichnet auf die aktuelle Axes, jetzt die rechte.',
					'plt.title setzt den Titel der aktuellen Axes. Das ist immer noch die rechte, also landet der Titel der Langstreckenzieher auf dem Panel der Kurzstreckenzieher.',
					'Das zweite plt.title geht an dieselbe Axes und ersetzt das erste. Das linke Panel hat gar keinen Titel.',
					'Auch plt.ylabel geht an die aktuelle Axes: Die y-Beschriftung steht am rechten Panel, zwischen den beiden.'
				],
				object: [
					'plt.subplots erzeugt die Figure und beide Axes auf einmal und gibt dir die Axes mit Namen: left und right.',
					'left.plot zeichnet auf die linke Axes, weil die Zeile sie nennt.',
					'right.plot zeichnet auf die rechte Axes.',
					'left.set_title: Der Titel geht dorthin, wo die Zeile es sagt, egal welche Axes aktuell ist.',
					'right.set_title: der zweite Titel, auf dem zweiten Panel.',
					'left.set_ylabel: die y-Beschriftung am linken Panel, wo sie hingehört.'
				]
			},
			alt: (desc: string) => `Skizze der Figure nach den bisher ausgeführten Zeilen: ${desc}`,
			axesDesc: (side: string, lines: number, title: string, ylabel: string, cur: boolean) =>
				`${side} mit ${lines} Linie${lines === 1 ? '' : 'n'}, Titel ${title ? `„${title}“` : 'keiner'}, y-Beschriftung ${ylabel ? `„${ylabel}“` : 'keine'}${cur ? ' (aktuell)' : ''}`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let mode = $state<Mode>('pyplot');
	let k = $state(0);
	$effect(() => {
		void mode;
		k = 0;
	});
	const steps = $derived(STEPS[mode]);
	const now = $derived(run(mode, k));
	/** What the last line run acted on. */
	const last = $derived(k > 0 ? target(mode, k - 1) : null);
	const lastOn = $derived(k > 0 ? steps[k - 1].on : null);
	const say = $derived(k === 0 ? s.say.start : s.say[mode][k - 1]);
	const acted = $derived(
		last === null
			? s.none
			: last === 'figure'
				? s.figure
				: lastOn === 'current'
					? s.viaCurrent(s.side[last])
					: s.named(s.side[last])
	);

	// The sketch: a 9 × 3.5 in figure as two Axes side by side, at a scale of its own.
	const W = 640;
	const H = 250;
	const AX: Record<Side, { x: number; y: number; w: number; h: number }> = {
		left: { x: 70, y: 40, w: 230, h: 160 },
		right: { x: 380, y: 40, w: 230, h: 160 }
	};
	const SIDES: Side[] = ['left', 'right'];
	const path = (side: Side, strategy: 'long-distance' | 'short-distance') => {
		const a = AX[side];
		const top = Math.max(...MONTHS.map((m) => m.n[strategy])) * 1.05;
		return MONTHS.map(
			(m) => `${a.x + ((m.month - 2.6) / 8.8) * a.w},${a.y + a.h - (m.n[strategy] / top) * a.h}`
		).join(' ');
	};
	const desc = $derived(
		!now.figure
			? s.noFigure
			: SIDES.filter((side) => now.axes[side])
					.map((side) => {
						const a = now.axes[side]!;
						return s.axesDesc(
							s.side[side],
							a.lines.length,
							a.title,
							a.ylabel,
							now.current === side
						);
					})
					.join('; ') || s.figure
	);
</script>

<div class="lesson">
	<div class="controls">
		<span class="ctl-label" aria-hidden="true">{s.mode}</span>
		<SegmentedControl
			label={s.mode}
			options={MODES.map((v) => ({ value: v, label: s.modes[v] }))}
			bind:value={mode}
		/>
	</div>

	<ol class="code" aria-label={s.lines}>
		{#each steps as step, i (step.code)}
			<li
				class:ran={i < k}
				class:last={i === k - 1}
				aria-current={i === k - 1 ? 'step' : undefined}
			>
				<code>{step.code}</code>
			</li>
		{/each}
	</ol>

	<div class="buttons">
		<Button
			variant="primary"
			onclick={() => (k = Math.min(steps.length, k + 1))}
			disabled={k === steps.length}
		>
			{s.next}
		</Button>
		<Button onclick={() => (k = Math.max(0, k - 1))} disabled={k === 0}>{s.back}</Button>
		<Button onclick={() => (k = steps.length)} disabled={k === steps.length}>{s.all}</Button>
		<Button onclick={() => (k = 0)} disabled={k === 0}>{s.reset}</Button>
		<span class="count" aria-live="polite">{s.ran(k, steps.length)}</span>
	</div>

	<p class="say" aria-live="polite">{say}</p>

	<svg viewBox="0 0 {W} {H}" role="img" aria-label={s.alt(desc)}>
		{#if now.figure}
			<rect class="figure" class:hit={last === 'figure'} x="1" y="1" width={W - 2} height={H - 2} />
		{:else}
			<text class="empty" x={W / 2} y={H / 2} text-anchor="middle">{s.noFigure}</text>
		{/if}
		{#each SIDES as side (side)}
			{@const a = AX[side]}
			{@const ax = now.axes[side]}
			{#if ax}
				<rect class="axes" class:hit={last === side} x={a.x} y={a.y} width={a.w} height={a.h} />
				{#each ax.lines as line (line)}
					<polyline
						class="data"
						class:c1={line === 'long-distance'}
						class:c3={line === 'short-distance'}
						points={path(side, line as 'long-distance' | 'short-distance')}
					/>
				{/each}
				{#if ax.title}
					<text class="title" x={a.x + a.w / 2} y={a.y - 10} text-anchor="middle">{ax.title}</text>
				{/if}
				{#if ax.ylabel}
					<text
						class="label"
						transform="translate({a.x - 18} {a.y + a.h / 2}) rotate(-90)"
						text-anchor="middle"
					>
						{ax.ylabel}
					</text>
				{/if}
				{#if now.current === side}
					<g class="badge">
						<rect x={a.x + a.w - 70} y={a.y + a.h + 14} width="70" height="20" rx="10" />
						<text x={a.x + a.w - 35} y={a.y + a.h + 28} text-anchor="middle">{s.badge}</text>
					</g>
				{/if}
			{/if}
		{/each}
	</svg>

	<dl class="facts">
		<dt>{s.current}</dt>
		<dd><strong>{now.current ? s.side[now.current] : s.none}</strong></dd>
		<dt>{s.acted}</dt>
		<dd>{acted}</dd>
	</dl>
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
		max-width: 30rem;
		margin-bottom: 0.75rem;
	}
	.ctl-label {
		font-size: 0.85rem;
		color: var(--muted);
	}
	.code {
		margin: 0 0 0.75rem;
		padding: 0.5rem 0.75rem 0.5rem 2.5rem;
		background: var(--surface-2);
		border-radius: var(--radius);
		font-size: 0.85rem;
		overflow-x: auto;
	}
	.code li {
		color: var(--muted);
		padding: 0.05rem 0.3rem;
		border-radius: 4px;
	}
	.code li code {
		background: none;
		border: none;
		padding: 0;
		white-space: pre;
	}
	.code li.ran {
		color: var(--ink);
	}
	.code li.last {
		background: color-mix(in srgb, var(--accent) 16%, transparent);
		box-shadow: inset 3px 0 0 var(--accent);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem;
	}
	.count {
		font-size: 0.85rem;
		color: var(--muted);
		margin-left: 0.3rem;
	}
	.say {
		font-weight: 600;
		margin: 0.75rem 0;
		min-height: 3em;
	}
	svg {
		display: block;
		width: 100%;
		max-width: 640px;
		height: auto;
		font-family: var(--font);
	}
	.figure {
		fill: var(--surface-2);
		stroke: var(--axis);
	}
	.axes {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 1;
	}
	.hit {
		stroke: var(--accent);
		stroke-width: 3;
	}
	.data {
		fill: none;
		stroke-width: 2;
	}
	.c1 {
		stroke: var(--series-1);
	}
	.c3 {
		stroke: var(--series-3);
	}
	.title {
		font-size: 14px;
		font-weight: 600;
		fill: var(--ink);
	}
	.label {
		font-size: 13px;
		fill: var(--ink);
	}
	.empty {
		font-size: 14px;
		fill: var(--muted);
	}
	.badge rect {
		fill: var(--accent-fill);
	}
	.badge text {
		font-size: 12px;
		font-weight: 700;
		fill: var(--accent-ink);
	}
	.facts {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 0.2rem 0.8rem;
		margin: 0.75rem 0 0;
		font-size: 0.85rem;
	}
	.facts dt {
		color: var(--muted);
	}
	.facts dd {
		margin: 0;
	}
</style>
