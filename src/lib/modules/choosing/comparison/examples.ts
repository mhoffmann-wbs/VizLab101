// The Python the module shows. comparison.test.ts checks that `libraries` is exactly what the grammar
// engine writes for `spec` (species.ts) and runs it in .venv.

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
	}
};
