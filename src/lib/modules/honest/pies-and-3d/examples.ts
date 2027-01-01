// The Python the module shows: captures per habitat and their shares (pandas), the same numbers as
// matplotlib's default pie with its percentages written on, and the honest chart (sorted bars with the
// shares as labels) in four libraries. pies-and-3d.test.ts runs every snippet in .venv and pins what the
// text says about them.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv")
nets = pd.read_csv("nets.csv")
habitat = captures.merge(nets, on="net_id")["habitat"].value_counts()
percent = 100 * habitat / habitat.sum()`;

const TITLE = 'The garden nets caught almost half of the birds';
const XLABEL = 'share of 4,499 captures (%)';

export default {
	numbers: String.raw`${SETUP}

print(habitat)
print(percent.round(1))
print(habitat["scrub"] - habitat["reed"])`,

	/** matplotlib's pie as it comes, with the percentages on the wedges. */
	pie: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.pie(habitat, labels=habitat.index, autopct="%.1f %%")
ax.set_title("Captures per habitat")
plt.show()`,

	/** The honest chart in four libraries: sorted bars, the shares written on them. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots()
bars = ax.barh(percent.index, percent)
ax.invert_yaxis()  # the largest at the top
ax.bar_label(bars, fmt="%.1f %%")
ax.set(xlabel="${XLABEL}", title="${TITLE}")
plt.show()`,

		seaborn: String.raw`${SETUP}

import seaborn as sns

ax = sns.barplot(x=percent.values, y=percent.index)
ax.bar_label(ax.containers[0], fmt="%.1f %%")
ax.set(xlabel="${XLABEL}", ylabel="", title="${TITLE}")`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.bar(x=percent.values, y=percent.index, orientation="h",
             text=[f"{p:.1f} %" for p in percent],
             category_orders={"y": list(percent.index)},
             labels={"x": "${XLABEL}", "y": ""}, title="${TITLE}")
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

data = percent.rename_axis("habitat").reset_index(name="percent")
bars = alt.Chart(data).mark_bar().encode(
    x=alt.X("percent:Q", title="${XLABEL}"),
    y=alt.Y("habitat:N", sort=None, title=None),
)
labels = bars.mark_text(align="left", dx=3).encode(text=alt.Text("percent:Q", format=".1f"))

(bars + labels).properties(title="${TITLE}")`
	}
};
