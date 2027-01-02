// The Python the module shows. comparison.test.ts checks that `libraries` and `grouped` are exactly
// what the grammar engine writes for `spec` (species.ts) and `groupedSpec` (ages.ts) and runs them in
// .venv.

export default {
	/** One chart, four libraries: captures per species, sorted, as horizontal bars. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")

values = captures.groupby("species").size().sort_values(ascending=False)

fig, ax = plt.subplots()
ax.barh(values.index, values.values)
ax.invert_yaxis()  # barh draws the first bar at the bottom: put it on top
ax.set_xlabel("count")
ax.set_ylabel("species")
ax.set_title("Captures per species")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
order = captures.groupby("species").size().sort_values(ascending=False).index

ax = sns.countplot(captures, y="species", order=order)
ax.set_title("Captures per species")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
data = captures.groupby("species").size().reset_index(name="count").sort_values("count", ascending=False)

fig = px.bar(data, x="count", y="species", orientation="h", title="Captures per species")
# plotly draws the first category at the bottom: reverse the axis to put it on top
fig.update_yaxes(autorange="reversed")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")

alt.Chart(captures).mark_bar().encode(
    x=alt.X("count()", title="count"),
    y=alt.Y("species:N", sort="-x"),
).properties(title="Captures per species")`
	},
	/** The second example: six species by age, the two ages side by side (grouped bars). */
	grouped: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import numpy as np

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["BLUTI", "DUNNO", "GOLDC", "GRETI", "ROBIN", "WREN"])]

table = captures.groupby(["species", "age"]).size().unstack()  # a missing pair: NaN, no bar

fig, ax = plt.subplots()
# side by side: one slot per age in each species, together 0.8 wide
positions = np.arange(len(table.index))
width = 0.8 / len(table.columns)
for i, name in enumerate(table.columns):
    offset = (i - (len(table.columns) - 1) / 2) * width
    ax.bar(positions + offset, table[name], width=width, label=name)
ax.set_xticks(positions, labels=table.index)
ax.legend(title="age")
ax.set_xlabel("species")
ax.set_ylabel("count")
ax.set_title("Captures per species and age")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["BLUTI", "DUNNO", "GOLDC", "GRETI", "ROBIN", "WREN"])]

# hue: one bar per colour, side by side in each category (seaborn dodges them)
# seaborn orders categories as they appear in the data: sort them
ax = sns.countplot(captures, x="species", hue="age", hue_order=sorted(captures["age"].dropna().unique()), order=sorted(captures["species"].dropna().unique()))
ax.set_title("Captures per species and age")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["BLUTI", "DUNNO", "GOLDC", "GRETI", "ROBIN", "WREN"])]
data = captures.groupby(["species", "age"]).size().reset_index(name="count")

fig = px.bar(data, x="species", y="count", color="age", category_orders={"species": sorted(data["species"].unique()), "age": sorted(data["age"].unique())}, barmode="group", title="Captures per species and age")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["BLUTI", "DUNNO", "GOLDC", "GRETI", "ROBIN", "WREN"])]

alt.Chart(captures).mark_bar().encode(
    x="species:N",
    y=alt.Y("count()", title="count"),
    color="age:N",
    xOffset="age:N",
).properties(title="Captures per species and age")`
	}
};
