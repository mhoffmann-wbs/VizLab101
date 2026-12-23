<!-- Dev-only test bench for the Python panel: one snippet per library (404 in production builds). -->
<script lang="ts">
	import PythonPanel from '#lib/python/PythonPanel.svelte';

	// The real dataset (src/lib/data/): every capture, under Altair's 5,000-row limit.
	const data = `import pandas as pd
birds = pd.read_csv("captures.csv")
`;
	const snippets = {
		matplotlib: `${data}import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(5, 3))
ax.scatter(birds["wing_mm"], birds["mass_g"])
ax.set_xlabel("wing (mm)")
ax.set_ylabel("mass (g)")
plt.show()`,
		seaborn: `${data}import seaborn as sns

sns.scatterplot(birds, x="wing_mm", y="mass_g", hue="age", s=8)`,
		plotly: `${data}import plotly.express as px

fig = px.scatter(birds, x="wing_mm", y="mass_g", color="age", render_mode="svg", width=500, height=320)
fig.show()`,
		altair: `${data}import altair as alt

alt.Chart(birds).mark_point().encode(x="wing_mm", y="mass_g", color="age")`
	};
</script>

<main style="max-width: 900px; margin: 2rem auto; padding: 0 1rem">
	<h1>Python panel</h1>
	{#each Object.entries(snippets) as [lib, code] (lib)}
		<h2>{lib}</h2>
		<PythonPanel {code} label={lib} />
	{/each}
</main>
