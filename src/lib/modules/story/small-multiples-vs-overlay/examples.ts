// The Python the module shows: captures per month for the 12 nets, first as one overlay of twelve
// lines, then as twelve panels on one shared axis, a row per habitat (three nets each), every panel
// with its net in colour and the other eleven in grey. The context comes from one table that holds
// every net once per panel (`merge(how="cross")`). small-multiples-vs-overlay.test.ts runs every
// snippet in .venv and pins the panels, their order, their shared axis and the colours of their lines.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
nets = pd.read_csv("nets.csv")

captures["month"] = captures["caught_at"].dt.month
per_month = (captures.groupby(["net_id", "month"]).size().reset_index(name="count")
             .merge(nets[["net_id", "habitat"]], on="net_id"))
per_month["panel"] = per_month["net_id"] + " " + per_month["habitat"]  # "N01 garden"

# every net once in every panel: its own line in colour, the other eleven as grey context
panels = per_month[["panel", "net_id"]].drop_duplicates().rename(columns={"net_id": "panel_net"})
context = panels.merge(per_month.drop(columns="panel"), how="cross")
context["self"] = context["net_id"] == context["panel_net"]
context = context.sort_values(["panel", "self", "net_id", "month"])  # grey first, the net on top`;

export default {
	/** The overlay: twelve lines in matplotlib's default colours. */
	overlay: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
# months × nets; empty where a reed net was closed
per_month = captures.groupby(["month", "net_id"]).size().unstack()
print(per_month)

fig, ax = plt.subplots(figsize=(8, 4.5))
per_month.plot(ax=ax)
ax.set(ylabel="captures", title="Captures per month and net, Skerryholm 2026")
ax.legend(ncols=2, fontsize="small")
plt.show()`,

	/** Twelve panels, a row per habitat, every net against the other eleven in grey. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, axes = plt.subplots(4, 3, sharex=True, sharey=True, figsize=(9, 9))
for ax, (panel, data) in zip(axes.flat, context.groupby("panel")):
    for (net_id, is_self), line in data.groupby(["net_id", "self"]):
        if not is_self:
            ax.plot(line["month"], line["count"], color="#bbbbbb", linewidth=0.8)
    own = data[data["self"]]
    ax.plot(own["month"], own["count"], color="#1f77b4", linewidth=2)
    ax.set_title(panel)
fig.suptitle("Captures per month: each net against the other eleven")
fig.supylabel("captures")
plt.show()`,

		seaborn: String.raw`${SETUP}

import seaborn as sns

g = sns.relplot(context, x="month", y="count", col="panel", col_wrap=3,
                hue="self", palette={False: "#bbbbbb", True: "#1f77b4"},
                units="net_id", estimator=None, kind="line",
                height=2, aspect=1.4, legend=False)
g.set_titles("{col_name}")
g.set_axis_labels("month", "captures")
g.figure.suptitle("Captures per month: each net against the other eleven", y=1.02)`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.line(context, x="month", y="count", facet_col="panel", facet_col_wrap=3,
              color="self", line_group="net_id", render_mode="svg",
              color_discrete_map={False: "#bbbbbb", True: "#1f77b4"},
              template="simple_white", height=750, labels={"count": "captures"},
              title="Captures per month: each net against the other eleven")
fig.for_each_annotation(lambda a: a.update(text=a.text.split("=")[1]))  # "panel=N01 garden" → "N01 garden"
fig.update_layout(showlegend=False)
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

base = alt.Chart(context).encode(
    x=alt.X("month:Q", title="month"),
    y=alt.Y("count:Q", title="captures"),
    detail="net_id:N",
)
others = base.transform_filter(~alt.datum.self).mark_line(color="#bbbbbb", strokeWidth=0.8)
own = base.transform_filter(alt.datum.self).mark_line(color="#1f77b4", strokeWidth=2)
(others + own).properties(width=160, height=90).facet(
    facet=alt.Facet("panel:N", title=None), columns=3,
    title="Captures per month: each net against the other eleven",
)`
	}
};
