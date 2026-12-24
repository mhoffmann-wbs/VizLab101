// The Python the module shows. chart-chooser.test.ts runs it in .venv and pins what it prints and draws,
// and checks that `heatmap` is exactly what the grammar engine writes for `heatmapSpec`.

export default {
	/** The chooser's three kinds of column, as pandas sees them: dtype and number of distinct values. */
	kinds: String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])

def kind(column):
    """The chooser's three kinds: a date, a number (many distinct values) or a category."""
    if pd.api.types.is_datetime64_any_dtype(column):
        return "date"
    if pd.api.types.is_numeric_dtype(column) and column.nunique() > 20:
        return "number"
    return "category"

kinds = pd.DataFrame({
    "dtype": captures.dtypes.astype(str),
    "distinct": captures.nunique(),
    "kind": captures.apply(kind),
})
print(kinds)`,

	/** Captures per net and strategy as a heat map, four libraries: the engine's code for `heatmapSpec`. */
	heatmap: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])

table = pd.crosstab(captures["strategy"], captures["net_id"])

fig, ax = plt.subplots()
image = ax.imshow(table, aspect="auto", cmap="viridis")
ax.set_xticks(range(len(table.columns)), labels=table.columns)
ax.set_yticks(range(len(table.index)), labels=table.index)
ax.set_xlabel("net_id")
ax.set_ylabel("strategy")
fig.colorbar(image, ax=ax, label="count")
ax.set_title("Captures per net and strategy")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
table = pd.crosstab(captures["strategy"], captures["net_id"])

ax = sns.heatmap(table, cmap="viridis", cbar_kws={"label": "count"})
ax.set_title("Captures per net and strategy")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
table = pd.crosstab(captures["strategy"], captures["net_id"])

fig = px.imshow(table, aspect="auto", color_continuous_scale="viridis", labels={"x": "net_id", "y": "strategy", "color": "count"}, title="Captures per net and strategy")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])

alt.Chart(captures).mark_rect().encode(
    x="net_id:N",
    y="strategy:N",
    color=alt.Color("count()", scale=alt.Scale(scheme="viridis"), title="count"),
).properties(title="Captures per net and strategy")`
	}
};
