<!-- Dev-only test bench for the Python panel: one snippet per library (404 in production builds). -->
<script lang="ts">
	import PythonPanel from '#lib/python/PythonPanel.svelte';

	const data = `import pandas as pd
birds = pd.DataFrame({
    "species": ["robin", "wren", "robin", "chiffchaff", "wren", "robin"],
    "wing_mm": [74.0, 48.5, 76.0, 59.0, 47.0, 73.5],
    "mass_g": [18.2, 9.1, 19.0, 7.8, 8.6, 17.9],
})
`;
	const snippets = {
		matplotlib: `${data}import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(5, 3))
ax.scatter(birds["wing_mm"], birds["mass_g"])
ax.set_xlabel("wing (mm)")
ax.set_ylabel("mass (g)")
plt.show()`,
		seaborn: `${data}import seaborn as sns

sns.scatterplot(birds, x="wing_mm", y="mass_g", hue="species")`,
		plotly: `${data}import plotly.express as px

fig = px.scatter(birds, x="wing_mm", y="mass_g", color="species", width=500, height=320)
fig.show()`,
		altair: `${data}import altair as alt

alt.Chart(birds).mark_point().encode(x="wing_mm", y="mass_g", color="species")`
	};
</script>

<main style="max-width: 900px; margin: 2rem auto; padding: 0 1rem">
	<h1>Python panel</h1>
	{#each Object.entries(snippets) as [lib, code] (lib)}
		<h2>{lib}</h2>
		<PythonPanel {code} label={lib} />
	{/each}
</main>
