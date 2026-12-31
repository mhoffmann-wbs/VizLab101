// The Python the module shows: captures per net as matplotlib draws it with one `label` per bar (the
// cluttered start of the lesson), then the decluttered chart in each of the four libraries.
// declutter.test.ts runs every snippet in .venv and pins what the text says about them: the counts of
// grid lines, ticks and legend entries matplotlib draws, the default frames and grids of each library,
// and the bars, numbers and title every decluttered figure carries.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv")
per_net = captures["net_id"].value_counts().sort_index()`;

const TITLE = 'N01 caught the most birds: 851 of 4,499';

export default {
	cluttered: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(8, 4.5))
for net, n in per_net.items():
    ax.bar(net, n, label=net)
ax.grid(True)
ax.legend(title="net", ncols=2)
ax.set(xlabel="net_id", ylabel="captures", title="Captures per net")
plt.show()`,

	/** The same chart, decluttered, in four libraries. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(8, 4.5))
bars = ax.bar(per_net.index, per_net, color="#1f77b4")
ax.bar_label(bars, padding=2)
ax.spines[["top", "right", "left"]].set_visible(False)
ax.yaxis.set_visible(False)
ax.tick_params(axis="x", length=0)
ax.set_xlabel("net_id")
ax.set_title("${TITLE}", loc="left")
plt.show()`,

		seaborn: String.raw`${SETUP}

import seaborn as sns

ax = sns.barplot(x=per_net.index, y=per_net.values, color="#1f77b4")
ax.bar_label(ax.containers[0], padding=2)
sns.despine(left=True)
ax.yaxis.set_visible(False)
ax.tick_params(axis="x", length=0)
ax.set_title("${TITLE}", loc="left")`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.bar(per_net.reset_index(), x="net_id", y="count", text="count",
             template="simple_white", title="${TITLE}")
fig.update_traces(marker_color="#1f77b4", textposition="outside")
fig.update_yaxes(visible=False)
fig.update_xaxes(ticks="")
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

base = alt.Chart(per_net.reset_index()).encode(
    x=alt.X("net_id:N", axis=alt.Axis(ticks=False, labelAngle=0)),
    y=alt.Y("count:Q", axis=None),
)
bars = base.mark_bar(color="#1f77b4")
labels = base.mark_text(dy=-6).encode(text="count:Q")
(bars + labels).properties(
    width=480, title=alt.Title("${TITLE}", anchor="start")
).configure_view(stroke=None)`
	}
};
