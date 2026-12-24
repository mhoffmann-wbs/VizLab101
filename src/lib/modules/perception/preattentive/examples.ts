// The Python the module shows. preattentive.test.ts runs it in .venv and pins what it prints and draws
// (counts, shapes, colours), and checks that `redundant` is exactly what the grammar engine writes for
// `spec` (birds.ts).

export default {
	/** The redstarts among the robins by colour, by shape, and by both: three Axes, colours stated. */
	search: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
birds = captures[captures["species"].isin(["ROBIN", "REDST"])]
birds = birds[birds["mass_g"] < 100]  # drop the 192 g robin: a decimal slip
robins = birds[birds["species"] == "ROBIN"]
redstarts = birds[birds["species"] == "REDST"]
print(len(robins), "robins,", len(redstarts), "redstarts")

looks = [
    ("colour", "tab:orange", "o"),
    ("shape", "tab:blue", "^"),
    ("colour + shape", "tab:orange", "^"),
]
fig, axes = plt.subplots(1, 3, sharex=True, sharey=True, figsize=(12, 4))
for ax, (title, color, marker) in zip(axes, looks):
    ax.scatter(robins["wing_mm"], robins["mass_g"], color="tab:blue", marker="o")
    ax.scatter(redstarts["wing_mm"], redstarts["mass_g"], color=color, marker=marker)
    ax.set_title(f"redstarts by {title}")
    ax.set_xlabel("wing_mm")
axes[0].set_ylabel("mass_g")
plt.show()`,

	/** Colour and shape by species, four libraries: what the grammar engine writes for `spec`. */
	redundant: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

fig, ax = plt.subplots()
markers = {"REDST": "o", "ROBIN": "^"}
for name, group in captures.groupby("species"):
    ax.scatter(group["wing_mm"], group["mass_g"], marker=markers[name], label=name)
ax.set_xlabel("wing_mm")
ax.set_ylabel("mass_g")
ax.legend(title="species")
ax.set_title("Robins and redstarts by colour and shape")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

ax = sns.scatterplot(captures, x="wing_mm", y="mass_g", hue="species", style="species", markers={"REDST": "o", "ROBIN": "^"})
ax.set_title("Robins and redstarts by colour and shape")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

fig = px.scatter(captures, x="wing_mm", y="mass_g", color="species", symbol="species", symbol_map={"REDST": "circle", "ROBIN": "triangle-up"}, title="Robins and redstarts by colour and shape")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

alt.Chart(captures).mark_point().encode(
    x=alt.X("wing_mm:Q", scale=alt.Scale(zero=False)),
    y=alt.Y("mass_g:Q", scale=alt.Scale(zero=False)),
    color="species:N",
    shape=alt.Shape("species:N", scale=alt.Scale(range=["circle", "triangle-up"])),
).properties(title="Robins and redstarts by colour and shape")`
	}
};
