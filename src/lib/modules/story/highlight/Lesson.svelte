<!-- Captures per species as 25 bars, most-caught on top. You pick a question (or click a bar to ask
     about one species), and the bars that answer it light up: in colour, with their numbers, the rest
     grey. The title states the answer, and the pandas condition behind the highlight is shown under
     the chart. -->
<script lang="ts">
	import { currentLang } from '#lib/i18n/index.ts';
	import AxisBand from '#lib/viz/AxisBand.svelte';
	import AxisX from '#lib/viz/AxisX.svelte';
	import Chart from '#lib/viz/Chart.svelte';
	import { band, linear, vegaAxis } from '#lib/viz/scales.ts';
	import {
		BARS,
		CONDITION,
		LIT,
		QUESTIONS,
		RARE_BELOW,
		TOTAL,
		conditionFor,
		pct,
		sum,
		type Bar,
		type Question
	} from './questions.ts';

	const long = LIT.long;
	const rare = LIT.rare;
	const top = BARS[0];
	const fmt = (v: number, lang: 'en' | 'de') => v.toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB');
	const places = (bars: Bar[]) => bars.map((b) => b.rank).join(', ');

	const S = {
		en: {
			pick: 'Your question',
			question: {
				none: 'None yet: just the counts',
				most: 'Which species was caught most?',
				long: 'How did the long-distance migrants do?',
				rare: 'Which species were hardly caught?'
			} as Record<Question, string>,
			own: (b: Bar) => `How did the ${b.name} do? (your pick)`,
			click: 'Or click a bar to ask about that species.',
			title: {
				none: 'Captures per species, Skerryholm 2026',
				most: `The robin was caught most: ${top.n} birds, ${pct([top])} % of the captures`,
				long: `Long-distance migrants: ${long.length} of ${BARS.length} species, ${pct(long)} % of the captures`,
				rare: `${rare.length} species with fewer than ${RARE_BELOW} captures each`
			} as Record<Question, string>,
			ownTitle: (b: Bar) => `${b.name}: place ${b.rank} of ${BARS.length}, ${b.n} captures`,
			say: {
				none: `All 25 bars in one colour. The chart holds the answer to many questions and shows none of them at a glance: your eye goes to the longest bar because it is longest, not because it matters.`,
				most: `One bar lights up, and it is already on top: sorting by count answered this question before the colour did. The colour and the title confirm it: ${top.n} of ${fmt(TOTAL, 'en')} captures.`,
				long: `Eleven bars light up, scattered from place 3 to place 25 (places ${places(long)}). Sorting by count can’t group them; colour can, without moving a bar. Only the willow warbler is in the top six, and the two least-caught species are long-distance migrants too. Together ${fmt(sum(long), 'en')} birds.`,
				rare: `The four bars at the bottom light up: ${rare.map((b) => `${b.name} (${b.n})`).join(', ')}, ${sum(rare)} birds together, ${pct(rare)} % of the year. The highlight is a condition on the numbers: change the threshold and the set changes.`
			} as Record<Question, string>,
			ownSay: (b: Bar) =>
				`Your own question: one bar in colour, the other ${BARS.length - 1} as context. The ${b.name} is a ${b.strategy} ${b.strategy === 'resident' ? 'species' : 'migrant'}, place ${b.rank}.`,
			code: 'The highlight in pandas',
			xLabel: 'captures',
			alt: (title: string, lit: Bar[]) =>
				`Horizontal bar chart of captures per species, 25 species, most-caught first (Robin, 538, to Northern Wheatear, 27). Title: ${title}. ${lit.length ? `In colour, with their numbers: ${lit.map((b) => `${b.name} ${b.n}`).join(', ')}; the other bars grey.` : 'All bars in one colour.'} Each bar is a button: pick it to ask about that species.`
		},
		de: {
			pick: 'Deine Frage',
			question: {
				none: 'Noch keine: nur die Zahlen',
				most: 'Welche Art wurde am häufigsten gefangen?',
				long: 'Wie schlugen sich die Langstreckenzieher?',
				rare: 'Welche Arten wurden kaum gefangen?'
			} as Record<Question, string>,
			own: (b: Bar) => `Wie schlug sich ${b.name}? (deine Wahl)`,
			click: 'Oder klicke einen Balken an, um nach dieser Art zu fragen.',
			title: {
				none: 'Fänge pro Art, Skerryholm 2026',
				most: `Das Rotkehlchen wurde am häufigsten gefangen: ${top.n} Vögel, ${pct([top])} % der Fänge`,
				long: `Langstreckenzieher: ${long.length} von ${BARS.length} Arten, ${pct(long)} % der Fänge`,
				rare: `${rare.length} Arten mit jeweils weniger als ${RARE_BELOW} Fängen`
			} as Record<Question, string>,
			ownTitle: (b: Bar) => `${b.name}: Platz ${b.rank} von ${BARS.length}, ${b.n} Fänge`,
			say: {
				none: `Alle 25 Balken in einer Farbe. Das Diagramm enthält die Antwort auf viele Fragen und zeigt keine davon auf einen Blick: Dein Auge geht zum längsten Balken, weil er der längste ist, nicht weil er wichtig ist.`,
				most: `Ein Balken leuchtet auf, und er steht schon oben: Die Sortierung nach Anzahl hat diese Frage beantwortet, bevor die Farbe es tat. Farbe und Titel bestätigen es: ${top.n} von ${fmt(TOTAL, 'de')} Fängen.`,
				long: `Elf Balken leuchten auf, verstreut von Platz 3 bis Platz 25 (Plätze ${places(long)}). Die Sortierung nach Anzahl kann sie nicht zusammenfassen; die Farbe kann es, ohne einen Balken zu verschieben. Nur der Fitis ist unter den ersten sechs, und auch die zwei seltensten Arten sind Langstreckenzieher. Zusammen ${fmt(sum(long), 'de')} Vögel.`,
				rare: `Die vier Balken ganz unten leuchten auf: ${rare.map((b) => `${b.name} (${b.n})`).join(', ')}, zusammen ${sum(rare)} Vögel, ${pct(rare)} % des Jahres. Die Hervorhebung ist eine Bedingung an die Zahlen: Ändere die Schwelle, und die Menge ändert sich.`
			} as Record<Question, string>,
			ownSay: (b: Bar) =>
				`Deine eigene Frage: ein Balken in Farbe, die anderen ${BARS.length - 1} als Kontext. ${b.name} ist ${b.strategy === 'resident' ? 'ein Standvogel' : b.strategy === 'long-distance' ? 'ein Langstreckenzieher' : 'ein Kurzstreckenzieher'}, Platz ${b.rank}.`,
			code: 'Die Hervorhebung in pandas',
			xLabel: 'Fänge',
			alt: (title: string, lit: Bar[]) =>
				`Liegendes Balkendiagramm der Fänge pro Art, 25 Arten, die häufigste zuerst (Robin, 538, bis Northern Wheatear, 27). Titel: ${title}. ${lit.length ? `In Farbe, mit ihren Zahlen: ${lit.map((b) => `${b.name} ${b.n}`).join(', ')}; die anderen Balken grau.` : 'Alle Balken in einer Farbe.'} Jeder Balken ist eine Schaltfläche: Wähle ihn, um nach dieser Art zu fragen.`
		}
	};
	const lang = $derived(currentLang());
	const s = $derived(S[lang]);

	let question = $state<Question | 'own'>('none');
	let own = $state<Bar>(BARS[9]);

	const lit = $derived(question === 'none' ? [] : question === 'own' ? [own] : LIT[question]);
	const litCodes = $derived(new Set(lit.map((b) => b.code)));
	const title = $derived(question === 'own' ? s.ownTitle(own) : s.title[question]);
	const say = $derived(question === 'own' ? s.ownSay(own) : s.say[question]);
	const code = $derived(
		question === 'none' ? null : question === 'own' ? conditionFor(own) : CONDITION[question]
	);

	function choose(b: Bar) {
		own = b;
		question = 'own';
	}
	function onkey(e: KeyboardEvent, b: Bar) {
		if (e.key === 'Enter' || e.key === ' ') {
			e.preventDefault();
			choose(b);
		}
	}

	const max = BARS[0].n;
	const MARGIN = { top: 4, right: 40, bottom: 44, left: 168 };
</script>

<div class="lesson">
	<fieldset>
		<legend>{s.pick}</legend>
		{#each QUESTIONS as q (q)}
			<label class:on={question === q}>
				<input type="radio" name="highlight-question" value={q} bind:group={question} />
				{s.question[q]}
			</label>
		{/each}
		{#if question === 'own'}
			<label class="on">
				<input type="radio" name="highlight-question" value="own" bind:group={question} />
				{s.own(own)}
			</label>
		{/if}
		<p class="hint">{s.click}</p>
	</fieldset>

	<figure>
		<figcaption>{title}</figcaption>
		<Chart height={520} margin={MARGIN} label={s.alt(title, lit)}>
			{#snippet children({ innerWidth: w, innerHeight: h })}
				{@const ax = vegaAxis([0, max], w)}
				{@const y = band(
					BARS.map((b) => b.name),
					[0, h],
					{ padding: 0.15 }
				)}
				{@const x = linear(ax.domain, [0, w])}
				<AxisX scale={x} innerHeight={h} tickValues={ax.ticks} label={s.xLabel} grid />
				{#each BARS as b (b.code)}
					{@const on = litCodes.has(b.code)}
					<rect
						x={0}
						y={y(b.name)}
						width={x(b.n)}
						height={y.bandwidth()}
						class="bar"
						class:all={question === 'none'}
						class:on
						role="button"
						tabindex="0"
						aria-label="{b.name}, {b.n}"
						aria-pressed={question === 'own' && own.code === b.code}
						onclick={() => choose(b)}
						onkeydown={(e) => onkey(e, b)}
					/>
					{#if on}
						<text
							class="value"
							x={x(b.n) + 5}
							y={(y(b.name) ?? 0) + y.bandwidth() / 2}
							dy="0.32em"
							aria-hidden="true"
						>
							{b.n}
						</text>
					{/if}
				{/each}
				<AxisBand scale={y} orient="left" />
			{/snippet}
		</Chart>
	</figure>

	<p class="say" aria-live="polite">{say}</p>
	{#if code}
		<p class="code">
			<span>{s.code}:</span>
			<code>counts["highlight"] = {code}</code>
		</p>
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
	fieldset {
		border: 0;
		margin: 0 0 1rem;
		padding: 0;
		display: grid;
		gap: 0.35rem;
	}
	legend {
		font-weight: 600;
		margin-bottom: 0.4rem;
	}
	label {
		display: flex;
		gap: 0.5rem;
		align-items: baseline;
		padding: 0.3rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	label.on {
		border-color: var(--accent);
		background: var(--surface-2);
	}
	.hint {
		margin: 0.2rem 0 0;
		font-size: 0.9rem;
		color: var(--muted);
	}
	figure {
		margin: 0;
	}
	figcaption {
		font-weight: 700;
		margin-bottom: 0.5rem;
	}
	.bar {
		fill: var(--axis);
		cursor: pointer;
	}
	.bar.all,
	.bar.on {
		fill: var(--series-1);
	}
	.bar:focus-visible {
		outline: none;
		stroke: var(--ink);
		stroke-width: 2;
	}
	.value {
		font-size: 0.8rem;
		font-weight: 700;
		fill: var(--series-1-ink);
	}
	.say {
		min-height: 4.5em;
		margin: 0.75rem 0 0;
		font-weight: 600;
	}
	.code {
		margin: 0.5rem 0 0;
		font-size: 0.9rem;
	}
	.code span {
		color: var(--muted);
	}
</style>
