<!-- The same chart in each library: pick one, read and run its code (one PythonPanel, swapped on switch). -->
<script lang="ts">
	import { currentLang, t } from '#lib/i18n/index.ts';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import PythonPanel from './PythonPanel.svelte';

	type Library = 'matplotlib' | 'seaborn' | 'plotly' | 'altair';
	let { code, start = 'matplotlib' }: { code: Partial<Record<Library, string>>; start?: Library } =
		$props();

	const NAMES: Record<Library, string> = {
		matplotlib: 'matplotlib',
		seaborn: 'seaborn',
		plotly: 'plotly',
		altair: 'Altair'
	};
	const libs = $derived(
		(['matplotlib', 'seaborn', 'plotly', 'altair'] as const).filter((l) => code[l])
	);
	// svelte-ignore state_referenced_locally
	let lib = $state<Library>(start);
	const lang = $derived(currentLang());
</script>

<div class="libs">
	<SegmentedControl
		label={t(lang, 'python.library')}
		options={libs.map((l) => ({ value: l, label: NAMES[l] }))}
		bind:value={lib}
	/>
	{#key lib}
		<PythonPanel code={code[lib]!} />
	{/key}
</div>

<style>
	.libs {
		margin: 1rem 0;
	}
	.libs :global(.seg) {
		margin-bottom: 0.25rem;
	}
</style>
