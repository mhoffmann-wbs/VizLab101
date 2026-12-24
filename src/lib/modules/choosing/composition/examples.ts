// The Python the module shows. composition.test.ts runs it in .venv and pins what it prints and draws
// against months.ts (the numbers the lesson's hand-built chart uses), and checks that `shares` is exactly
// what the grammar engine writes for `spec`.

export default {
	/** One figure, three layouts: seaborn's histplot with multiple="stack", "fill" and "dodge". */
	threeLayouts: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month

print(pd.crosstab(captures["month"], captures["strategy"], margins=True))

months = captures.sort_values("month").astype({"month": str})  # text: one bar per month, not bins
order = ["short-distance", "resident", "long-distance"]  # histplot stacks the first on top
fig, axes = plt.subplots(3, 1, sharex=True, figsize=(7, 9))
for ax, multiple in zip(axes, ["stack", "fill", "dodge"]):
    sns.histplot(months, x="month", hue="strategy", hue_order=order, multiple=multiple, shrink=0.8, ax=ax)
    ax.set_title(f'multiple="{multiple}"')
axes[1].set_ylabel("Share")  # "fill" draws shares but keeps the label "Count"
fig.tight_layout()
plt.show()`,

	/** Each month as shares (100 % stacked), four libraries: what the grammar engine writes for `spec`. */
	shares: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month

table = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)
table = table.div(table.sum(axis=1), axis=0)  # each bar as shares that sum to 1

fig, ax = plt.subplots()
bottom = 0
for name in table.columns:
    ax.bar(table.index.astype(str), table[name], bottom=bottom, label=name)
    bottom = bottom + table[name]
ax.legend(title="strategy")
ax.set_xlabel("month")
ax.set_ylabel("share")
ax.set_ylim(0, 1)
ax.set_title("Captures per month by strategy")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month

# histplot stacks the first hue level on top: reverse the order to put it at the bottom
ax = sns.histplot(captures.sort_values("month").astype({"month": str}), x="month", hue="strategy", hue_order=sorted(captures["strategy"].dropna().unique(), reverse=True), multiple="fill", shrink=0.8)
ax.set_ylabel("share")
ax.set_title("Captures per month by strategy")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "strategy"]).size().reset_index(name="count")
data["share"] = data["count"] / data.groupby("month")["count"].transform("sum")

fig = px.bar(data, x="month", y="share", color="strategy", category_orders={"month": sorted(data["month"].unique()), "strategy": sorted(data["strategy"].unique())}, title="Captures per month by strategy")
fig.update_xaxes(type="category")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month

alt.Chart(captures).mark_bar().encode(
    x="month:O",
    y=alt.Y("count()", stack="normalize", title="share"),
    color="strategy:N",
).properties(title="Captures per month by strategy")`
	}
};
