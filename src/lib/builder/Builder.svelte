<!-- The chart builder: menus for a table, a mark and the channels (state.ts) → one ChartSpec, drawn
     by the engine (GGChart, with Altair's or matplotlib's axes) and written by codegen/ for the four
     libraries. A choice the engine refuses says why (messages.ts). The state lives in the URL
     (`?c=`, so a link opens the same chart) and in localStorage (so the page reopens where you left). -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { skerryholm } from '#lib/data/index.ts';
	import { fmt, t, type Lang } from '#lib/i18n/index.ts';
	import GGChart from '#lib/gg/GGChart.svelte';
	import { LIBRARIES, codegen, type Library } from '#lib/gg/codegen/index.ts';
	import { render, type Rendered, type Style } from '#lib/gg/render.ts';
	import type { Aggregate, FieldType, MarkType, TableName } from '#lib/gg/spec.ts';
	import PythonPanel from '#lib/python/PythonPanel.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import { extraText, problemText, reasonText } from './messages.ts';
	import { PRESETS } from './presets.ts';
	import {
		AGGREGATES,
		MARKS,
		SORTS,
		TABLES,
		defaultBin,
		emptySlot,
		fieldsFor,
		slotOn,
		startState,
		toSpec,
		usesY,
		type BuilderState,
		type FieldDef,
		type Slot
	} from './state.ts';
	import { decodeState, encodeState, normalise } from './url.ts';

	let {
		lang,
		onscratch
	}: {
		lang: Lang;
		/** Hands the shown library's code to the scratchpad. */
		onscratch?: (code: string) => void;
	} = $props();

	const S = {
		en: {
			start: 'Start from',
			pick: 'a chart…',
			table: 'Table',
			mark: 'Mark',
			marks: {
				point: 'point',
				line: 'line',
				bar: 'bar',
				rect: 'rect (heatmap)',
				boxplot: 'box plot',
				density: 'density',
				ecdf: 'ECDF'
			} satisfies Record<MarkType, string>,
			channel: { x: 'x', y: 'y', color: 'colour', column: 'column' },
			field: 'field',
			type: 'type',
			aggregate: 'aggregate',
			bin: 'bins of',
			log: 'log',
			none: '—',
			countRows: '(rows)',
			own: 'columns',
			derived: 'computed from a date',
			from: (t: string) => `from ${t}`,
			types: {
				quantitative: 'Q number',
				ordinal: 'O ordered',
				nominal: 'N category',
				temporal: 'T date'
			} satisfies Record<FieldType, string>,
			sort: 'sort bars',
			sorts: { none: 'by name', descending: 'largest first', ascending: 'smallest first' },
			title: 'title',
			extras: 'From the lesson',
			extrasNote: 'No menu here for these; remove one to leave it out:',
			remove: (what: string) => `Remove: ${what}`,
			axes: 'Axes as drawn by',
			computed: 'y is computed by the mark',
			rows: (n: string) => `${n} rows`,
			refused: 'The engine doesn’t draw this',
			code: 'Code',
			cannot: 'not in this library',
			scratch: 'Open in the scratchpad',
			link: 'Copy link',
			copied: 'Link copied',
			reset: 'Start over'
		},
		de: {
			start: 'Beginn mit',
			pick: 'einem Diagramm …',
			table: 'Tabelle',
			mark: 'Mark',
			marks: {
				point: 'Punkt',
				line: 'Linie',
				bar: 'Balken',
				rect: 'Rechteck (Heatmap)',
				boxplot: 'Boxplot',
				density: 'Dichte',
				ecdf: 'ECDF'
			} satisfies Record<MarkType, string>,
			channel: { x: 'x', y: 'y', color: 'Farbe', column: 'Spalte' },
			field: 'Feld',
			type: 'Typ',
			aggregate: 'Aggregation',
			bin: 'Klassen zu',
			log: 'log',
			none: '—',
			countRows: '(Zeilen)',
			own: 'Spalten',
			derived: 'aus einem Datum berechnet',
			from: (t: string) => `aus ${t}`,
			types: {
				quantitative: 'Q Zahl',
				ordinal: 'O geordnet',
				nominal: 'N Kategorie',
				temporal: 'T Datum'
			} satisfies Record<FieldType, string>,
			sort: 'Balken sortieren',
			sorts: { none: 'nach Name', descending: 'größte zuerst', ascending: 'kleinste zuerst' },
			title: 'Titel',
			extras: 'Aus der Lektion',
			extrasNote: 'Dafür gibt es hier kein Menü; entfern eins, um es wegzulassen:',
			remove: (what: string) => `Entfernen: ${what}`,
			axes: 'Achsen wie bei',
			computed: 'y berechnet die Mark',
			rows: (n: string) => `${n} Zeilen`,
			refused: 'Das zeichnet die Engine nicht',
			code: 'Code',
			cannot: 'nicht in dieser Bibliothek',
			scratch: 'Im Notizblock öffnen',
			link: 'Link kopieren',
			copied: 'Link kopiert',
			reset: 'Von vorn'
		}
	};
	const s = $derived(S[lang]);

	const KEY = 'vizlab-builder';
	let cfg = $state<BuilderState>(startState());
	let style = $state<Style>('altair');
	let lib = $state<Library>('altair');
	let copied = $state(false);
	let ready = false;

	onMount(() => {
		const c = new URL(location.href).searchParams.get('c');
		let loaded = c ? decodeState(c) : null;
		if (!loaded)
			try {
				const stored = localStorage.getItem(KEY);
				if (stored) loaded = normalise(JSON.parse(stored));
			} catch {
				// Unreadable: start fresh.
			}
		if (loaded) cfg = loaded;
		ready = true;
	});

	// Keep the URL and localStorage in step with the state (after the first read).
	$effect(() => {
		const snapshot = $state.snapshot(cfg);
		if (!ready) return;
		const url = new URL(location.href);
		url.searchParams.set('c', encodeState(snapshot));
		// A shallow replace: the URL changes, the page isn't loaded again.
		goto(url, { shallow: true, replace: true });
		try {
			localStorage.setItem(KEY, JSON.stringify(snapshot));
		} catch {
			// Storage unavailable: the URL still has it.
		}
		copied = false;
	});

	const fields = $derived(fieldsFor(cfg.table));
	const groups = $derived.by(() => {
		const out: { label: string; fields: FieldDef[] }[] = [
			{ label: s.own, fields: fields.filter((f) => !f.derive && !f.lookup) },
			{ label: s.derived, fields: fields.filter((f) => f.derive) }
		];
		for (const tbl of [...new Set(fields.filter((f) => f.lookup).map((f) => f.lookup!.table))])
			out.push({ label: s.from(tbl), fields: fields.filter((f) => f.lookup?.table === tbl) });
		return out.filter((g) => g.fields.length);
	});
	const defOf = (id: string | null) => fields.find((f) => f.id === id);

	const built = $derived(toSpec($state.snapshot(cfg) as BuilderState));
	const rendered = $derived.by((): Rendered | null => {
		if (built.problems.length) return null;
		try {
			return render(built.spec, { style });
		} catch {
			return null;
		}
	});
	const codes = $derived(
		built.problems.length
			? null
			: Object.fromEntries(LIBRARIES.map((l) => [l, codegen(built.spec, l)]))
	);
	const shown = $derived(codes?.[lib]);

	// ---- Changing the state -----------------------------------------------------------------------

	type Channel = 'x' | 'y' | 'color' | 'column';
	const CHANNELS: Channel[] = ['x', 'y', 'color', 'column'];

	function setTable(table: TableName) {
		const first = fieldsFor(table).find((f) => f.type === 'nominal');
		cfg = {
			...startState(),
			table,
			mark: 'bar',
			x: slotOn(table, first?.id ?? null),
			y: { ...emptySlot(), type: 'quantitative', aggregate: 'count' }
		};
	}
	/** A change on x or y drops what a lesson set on it (an order of other values, a title). */
	function dropExtras(ch: Channel) {
		if (!cfg.extras || (ch !== 'x' && ch !== 'y')) return;
		const kept = cfg.extras.filter((e) => e.kind === 'filter' || e.channel !== ch);
		cfg.extras = kept.length ? kept : undefined;
	}
	function removeExtra(i: number) {
		const kept = (cfg.extras ?? []).filter((_, j) => j !== i);
		cfg.extras = kept.length ? kept : undefined;
	}
	function setField(ch: Channel, id: string) {
		dropExtras(ch);
		const field = id === '' ? null : id;
		const old = cfg[ch];
		const def = defOf(field);
		const next: Slot = {
			...old,
			field,
			type: def ? (def.types.includes(old.type) && old.field ? old.type : def.type) : old.type,
			bin: null,
			log: false
		};
		if (!field && ch !== 'color') next.type = 'quantitative';
		cfg[ch] = next;
	}
	function setType(ch: Channel, type: FieldType) {
		dropExtras(ch);
		cfg[ch] = {
			...cfg[ch],
			type,
			bin: type === 'quantitative' ? cfg[ch].bin : null,
			log: type === 'quantitative' && cfg[ch].log
		};
	}
	function setAggregate(ch: Channel, v: string) {
		const aggregate = v === '' ? null : (v as Aggregate);
		dropExtras(ch);
		const next = { ...cfg[ch], aggregate };
		// A count needs no field and is a number.
		if (aggregate === 'count') {
			next.field = null;
			next.type = 'quantitative';
		}
		if (aggregate) next.bin = null;
		cfg[ch] = next;
	}
	function toggleBin() {
		const x = cfg.x;
		cfg.x = { ...x, bin: x.bin ? null : x.field ? defaultBin(cfg.table, x.field) : 1 };
	}
	function setBin(v: number) {
		if (v > 0 && Number.isFinite(v)) cfg.x = { ...cfg.x, bin: v };
	}
	function preset(id: string) {
		const p = PRESETS.find((q) => q.id === id);
		if (p) cfg = structuredClone(p.state);
	}
	async function copyLink() {
		try {
			await navigator.clipboard.writeText(location.href);
			copied = true;
		} catch {
			copied = false;
		}
	}

	const rowCount = (table: TableName) =>
		fmt(lang, skerryholm.find((x) => x.name === table)!.rows.length, 0);
	const libName = (l: Library) => (l === 'altair' ? 'Altair' : l);
</script>

<div class="builder">
	<form class="controls" onsubmit={(e) => e.preventDefault()} aria-label={t(lang, 'nav.builder')}>
		<label class="row">
			<span class="lbl">{s.start}</span>
			<select
				value=""
				onchange={(e) => {
					preset(e.currentTarget.value);
					e.currentTarget.value = '';
				}}
			>
				<option value="">{s.pick}</option>
				{#each PRESETS as p (p.id)}<option value={p.id}>{p.label[lang]}</option>{/each}
			</select>
		</label>
		<label class="row">
			<span class="lbl">{s.table}</span>
			<select value={cfg.table} onchange={(e) => setTable(e.currentTarget.value as TableName)}>
				{#each TABLES as tb (tb)}
					<option value={tb}>{tb} ({s.rows(rowCount(tb))})</option>
				{/each}
			</select>
		</label>
		<label class="row">
			<span class="lbl">{s.mark}</span>
			<select bind:value={cfg.mark}>
				{#each MARKS as m (m)}<option value={m}>{s.marks[m]}</option>{/each}
			</select>
		</label>

		{#each CHANNELS as ch (ch)}
			{@const slot = cfg[ch]}
			{@const def = defOf(slot.field)}
			<fieldset class="channel">
				<legend>{s.channel[ch]}</legend>
				{#if ch === 'y' && !usesY(cfg.mark)}
					<p class="computed">{s.computed}</p>
				{:else}
					<label>
						<span class="sr">{s.channel[ch]}: {s.field}</span>
						<select value={slot.field ?? ''} onchange={(e) => setField(ch, e.currentTarget.value)}>
							<option value="">
								{s.none}{slot.aggregate === 'count' ? ` ${s.countRows}` : ''}
							</option>
							{#each groups as g (g.label)}
								<optgroup label={g.label}>
									{#each g.fields as f (f.id)}<option value={f.id}>{f.id}</option>{/each}
								</optgroup>
							{/each}
						</select>
					</label>
					{#if def && def.types.length > 1}
						<label>
							<span class="sr">{s.channel[ch]}: {s.type}</span>
							<select
								value={slot.type}
								onchange={(e) => setType(ch, e.currentTarget.value as FieldType)}
							>
								{#each def.types as ty (ty)}<option value={ty}>{s.types[ty]}</option>{/each}
							</select>
						</label>
					{:else if def}
						<span class="type">{s.types[slot.type]}</span>
					{/if}
					{#if ch !== 'column'}
						<label>
							<span class="sr">{s.channel[ch]}: {s.aggregate}</span>
							<select
								value={slot.aggregate ?? ''}
								onchange={(e) => setAggregate(ch, e.currentTarget.value)}
							>
								<option value="">{s.aggregate}: {s.none}</option>
								{#each AGGREGATES as a (a)}<option value={a}>{a}</option>{/each}
							</select>
						</label>
					{/if}
					{#if ch === 'x' && slot.type === 'quantitative' && slot.field}
						<label class="check">
							<input type="checkbox" checked={!!slot.bin} onchange={toggleBin} />
							{s.bin}
						</label>
						{#if slot.bin}
							<input
								class="num"
								type="number"
								min="0"
								step="any"
								value={slot.bin}
								aria-label={s.bin}
								onchange={(e) => setBin(Number(e.currentTarget.value))}
							/>
						{/if}
					{/if}
					{#if (ch === 'x' || ch === 'y') && slot.type === 'quantitative' && slot.field}
						<label class="check">
							<input
								type="checkbox"
								checked={slot.log}
								onchange={() => (cfg[ch] = { ...slot, log: !slot.log })}
							/>
							{s.log}
						</label>
					{/if}
				{/if}
			</fieldset>
		{/each}

		{#if cfg.mark === 'bar'}
			<label class="row">
				<span class="lbl">{s.sort}</span>
				<select bind:value={cfg.sort}>
					{#each SORTS as so (so)}<option value={so}>{s.sorts[so]}</option>{/each}
				</select>
			</label>
		{/if}
		<label class="row">
			<span class="lbl">{s.title}</span>
			<input type="text" bind:value={cfg.title} maxlength="200" />
		</label>
		{#if cfg.extras?.length}
			<fieldset class="extras">
				<legend>{s.extras}</legend>
				<p class="note">{s.extrasNote}</p>
				<ul>
					{#each cfg.extras as e, i (i)}
						{@const what = extraText(e, lang)}
						<li>
							<span>{what}</span>
							<button
								type="button"
								class="remove"
								aria-label={s.remove(what)}
								title={s.remove(what)}
								onclick={() => removeExtra(i)}
							>
								×
							</button>
						</li>
					{/each}
				</ul>
			</fieldset>
		{/if}
		<div class="row actions">
			<button type="button" onclick={copyLink}>{s.link}</button>
			<button type="button" onclick={() => (cfg = startState())}>{s.reset}</button>
			<span class="copied" aria-live="polite">{copied ? s.copied : ''}</span>
		</div>
	</form>

	<div class="view">
		<div class="axes">
			<span class="lbl" aria-hidden="true">{s.axes}</span>
			<SegmentedControl
				label={s.axes}
				options={[
					{ value: 'altair', label: 'Altair' },
					{ value: 'matplotlib', label: 'matplotlib' }
				]}
				bind:value={style}
			/>
		</div>
		{#if rendered}
			<GGChart {rendered} {lang} height={340} />
		{:else}
			<div class="refused" role="status">
				<p><strong>{s.refused}</strong></p>
				<ul>
					{#each built.problems as p, i (i)}
						<li>{problemText(p, lang) ?? ('message' in p ? p.message : '')}</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if codes}
			<div class="code">
				<SegmentedControl
					label={s.code}
					options={LIBRARIES.map((l) => ({
						value: l,
						label: codes[l].ok ? libName(l) : `${libName(l)} ✗`
					}))}
					bind:value={lib}
				/>
				{#if shown?.ok}
					{#key shown.code}
						<PythonPanel code={shown.code} label={`${s.code}: ${libName(lib)}`} />
					{/key}
					{#if onscratch}
						<button type="button" class="scratch" onclick={() => onscratch?.(shown.code)}>
							{s.scratch}
						</button>
					{/if}
				{:else if shown}
					<p class="cannot">
						<strong>{libName(lib)}: {s.cannot}.</strong>
						{reasonText(shown.reason, lang) ?? shown.reason}
					</p>
				{/if}
			</div>
		{/if}
	</div>
</div>

<style>
	.builder {
		display: grid;
		grid-template-columns: minmax(15rem, 20rem) minmax(0, 1fr);
		gap: 1.25rem;
		align-items: start;
	}
	@media (max-width: 900px) {
		.builder {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	.controls {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.8rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		background: var(--surface);
		font-size: 0.9rem;
	}
	.row {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		align-items: center;
		gap: 0.4rem;
	}
	.lbl {
		color: var(--muted);
		font-size: 0.85rem;
	}
	select,
	input[type='text'],
	.num {
		font: inherit;
		font-size: 0.85rem;
		color: var(--ink);
		background: var(--bg);
		border: 1px solid var(--border);
		border-radius: var(--radius);
		padding: 0.2rem 0.3rem;
		min-width: 0;
	}
	.num {
		width: 5rem;
	}
	.channel {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.3rem 0.4rem;
		margin: 0;
		padding: 0.35rem 0.5rem 0.5rem;
		border: 1px solid var(--border);
		border-radius: var(--radius);
	}
	.channel legend {
		padding: 0 0.3rem;
		font-family: var(--mono);
		font-weight: 600;
	}
	.extras {
		margin: 0;
		padding: 0.35rem 0.5rem 0.5rem;
		border: 1px dashed var(--border);
		border-radius: var(--radius);
	}
	.extras legend {
		padding: 0 0.3rem;
		font-size: 0.85rem;
	}
	.extras .note {
		margin: 0 0 0.3rem;
		color: var(--muted);
		font-size: 0.8rem;
	}
	.extras ul {
		margin: 0;
		padding: 0;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}
	.extras li {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.4rem;
		font-size: 0.85rem;
	}
	.extras .remove {
		padding: 0 0.45rem;
		line-height: 1.4;
	}
	.check {
		display: inline-flex;
		align-items: center;
		gap: 0.25rem;
	}
	.type,
	.computed {
		margin: 0;
		color: var(--muted);
		font-size: 0.85rem;
	}
	.sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip: rect(0 0 0 0);
		white-space: nowrap;
	}
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	button {
		font: inherit;
		font-size: 0.85rem;
		padding: 0.2rem 0.6rem;
		color: var(--ink);
		background: transparent;
		border: 1px solid var(--border);
		border-radius: var(--radius);
		cursor: pointer;
	}
	.copied {
		color: var(--muted);
		font-size: 0.85rem;
	}
	.view {
		min-width: 0;
	}
	.axes {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.5rem;
	}
	.refused {
		padding: 0.8rem 1rem;
		border: 1px dashed var(--border);
		border-radius: var(--radius);
	}
	.refused p {
		margin: 0 0 0.3rem;
	}
	.refused ul {
		margin: 0;
		padding-left: 1.2rem;
	}
	.code {
		margin-top: 1rem;
	}
	.scratch {
		margin-top: 0.4rem;
	}
	.cannot {
		margin: 0.5rem 0;
	}
</style>
