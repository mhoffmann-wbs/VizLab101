// The Python the module shows. distribution.test.ts runs it in .venv and pins what it prints and
// draws against whitethroats.ts (the numbers the lesson's hand-built charts use), and checks that
// `boxes` is exactly what the grammar engine writes for `boxSpec`.

export default {
	/** One column, five charts on a shared x axis. */
	fiveViews: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv")
wings = captures[captures["species"].isin(["WHITE", "LESWH"])]

print(wings["wing_mm"].describe().round(1))
print("share below 68 mm:", round((wings["wing_mm"] < 68).mean(), 3))

fig, axes = plt.subplots(5, 1, sharex=True, figsize=(6, 9))
sns.stripplot(wings, x="wing_mm", ax=axes[0])
sns.histplot(wings, x="wing_mm", discrete=True, ax=axes[1])
sns.kdeplot(wings, x="wing_mm", ax=axes[2])
sns.boxplot(wings, x="wing_mm", ax=axes[3])
sns.ecdfplot(wings, x="wing_mm", ax=axes[4])
for ax, name in zip(axes, ["strip", "histogram", "density", "box plot", "ECDF"]):
    ax.set_title(name)
fig.tight_layout()
plt.show()`,

	/** One box per species, four libraries: what the grammar engine writes for `boxSpec`. */
	boxes: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["WHITE", "LESWH"])]

groups = [(name, group.dropna()) for name, group in captures.groupby("species")["wing_mm"]]

fig, ax = plt.subplots()
ax.boxplot([g for _, g in groups], orientation="horizontal", tick_labels=[name for name, _ in groups])
ax.invert_yaxis()  # boxplot puts the first box at the bottom: put it on top
ax.set_xlabel("wing_mm")
ax.set_ylabel("species")
ax.set_title("Wing length per species")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["WHITE", "LESWH"])]

# seaborn orders categories as they appear in the data: sort them
ax = sns.boxplot(captures, x="wing_mm", y="species", order=sorted(captures["species"].dropna().unique()))
ax.set_title("Wing length per species")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["WHITE", "LESWH"])]

# plotly.js computes the quartiles itself, by its own rule (not NumPy’s)
fig = px.box(captures, x="wing_mm", y="species", category_orders={"species": sorted(captures["species"].dropna().unique())}, title="Wing length per species")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["WHITE", "LESWH"])]

alt.Chart(captures).mark_boxplot().encode(
    x=alt.X("wing_mm:Q", scale=alt.Scale(zero=False)),
    y="species:N",
).properties(title="Wing length per species")`
	}
};
