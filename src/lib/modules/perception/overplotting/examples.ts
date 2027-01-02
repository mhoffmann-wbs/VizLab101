// The Python the module shows. overplotting.test.ts runs it in .venv, pins what it prints and the
// hexagons matplotlib counts (against lib/viz/hexbin.ts), and checks that `libraries` is exactly what
// the grammar engine writes for `spec` (captures.ts).

export default {
	/** Opaque dots, transparent dots and hexagons: three Axes, the same 4,499 captures. */
	three: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
small = (captures["wing_mm"] < 105) & (captures["mass_g"] < 40)
thrushes = captures["wing_mm"] >= 105
print("small birds:", small.sum(), f"({small.mean():.0%})")
print("thrushes:", thrushes.sum())

fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13, 4), sharex=True, sharey=True)
left.scatter(captures["wing_mm"], captures["mass_g"])
left.set_title("dots")
middle.scatter(captures["wing_mm"], captures["mass_g"], alpha=0.05)
middle.set_title("alpha=0.05")
hb = right.hexbin(captures["wing_mm"], captures["mass_g"], gridsize=30, mincnt=1)
right.set_title("hexbin, gridsize=30")
fig.colorbar(hb, ax=right, label="captures")
print("densest hexagon:", int(hb.norm.vmax), "birds")  # the top of the colour scale
for ax in (left, middle, right):
    ax.set_xlabel("wing_mm")
left.set_ylabel("mass_g")
plt.show()`,

	/** The second example: 421 goldcrests on a grid, as dots, jittered and as a 2D histogram. */
	grid: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
goldcrests = captures[captures["species"] == "GOLDC"]
stacks = goldcrests.groupby(["fat", "mass_g"]).size()
print(len(goldcrests), "birds on", len(stacks), "spots, up to", stacks.max(), "on one")

rng = np.random.default_rng(0)
jittered = goldcrests["fat"] + rng.uniform(-0.3, 0.3, len(goldcrests))

fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13, 4), sharex=True, sharey=True)
left.scatter(goldcrests["fat"], goldcrests["mass_g"])
left.set_title("dots")
middle.scatter(jittered, goldcrests["mass_g"], s=10)
middle.set_title("jitter ± 0.3")
# one column per fat score, rows of 0.2 g with their edges between two weighings
bins = [np.arange(-0.5, 6), np.arange(4.75, 7.2, 0.2)]
counts, xedges, yedges, image = right.hist2d(goldcrests["fat"], goldcrests["mass_g"], bins=bins, cmin=1)
right.set_title("hist2d")
fig.colorbar(image, ax=right, label="birds")
for ax in (left, middle, right):
    ax.set_xlabel("fat")
left.set_ylabel("mass_g")
plt.show()`,

	/** One chart, four libraries: every capture as a dot with 10 % ink. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")

fig, ax = plt.subplots()
ax.scatter(captures["wing_mm"], captures["mass_g"], alpha=0.1)
ax.set_xlabel("wing_mm")
ax.set_ylabel("mass_g")
ax.set_title("Every capture of 2026")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")

ax = sns.scatterplot(captures, x="wing_mm", y="mass_g", alpha=0.1)
ax.set_title("Every capture of 2026")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")

# above 1,000 points plotly express switches to WebGL; SVG works in every browser
fig = px.scatter(captures, x="wing_mm", y="mass_g", opacity=0.1, render_mode="svg", title="Every capture of 2026")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")

alt.Chart(captures).mark_point(filled=True, opacity=0.1).encode(
    x="wing_mm:Q",
    y="mass_g:Q",
).properties(title="Every capture of 2026")`
	}
};
