// The Python the module shows: the default chart pandas draws for captures per month by age (the
// "before"), the shares the finding is about, then the made-over chart in each of the four libraries
// (one line of shares, months by name, 0–100 %, decluttered, a reference at half, the autumn in
// colour with its numbers, the finding as the title). makeover.test.ts runs every snippet in .venv
// and pins what the text says about them.

import { SUBTITLE, TITLE } from './makeover.ts';

const READ = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])`;

const SETUP = String.raw`import calendar
${READ}
months = captures["caught_at"].dt.month.rename("month")
share = (
    pd.crosstab(months, captures["age"], normalize="index")["first-year"]
    .rename("share")
    .rename(index=lambda m: calendar.month_abbr[m])
)
spring, autumn = share[:"Jun"], share["Aug":]
spring_note = f"Mar–Jun: {spring.min():.0%}–{spring.max():.0%}"
autumn_note = f"Aug–Nov: {autumn.min():.0%}–{autumn.max():.0%}"`;

const T = TITLE.en;
const ST = SUBTITLE.en;

/** matplotlib calls the seaborn version shares with the matplotlib one, after the lines are drawn. */
const MPL_REST = String.raw`ax.axhline(0.5, color="dimgrey", linewidth=0.8, linestyle="--")
ax.text("Mar", 0.51, "half", color="dimgrey")
ax.text("Mar", spring.min() - 0.1, spring_note, color="dimgrey")
ax.text("Aug", autumn.max() + 0.06, autumn_note, color="#1f77b4")
ax.set_ylim(0, 1)
ax.yaxis.set_major_formatter(PercentFormatter(1))`;

const MPL_TITLES = String.raw`fig.suptitle("${T}", x=0.02, ha="left", fontweight="bold")
ax.set_title("${ST}", loc="left", fontsize=10, color="dimgrey")`;

export default {
	before: String.raw`${READ}

counts = pd.crosstab(captures["caught_at"].dt.month, captures["age"])
counts.plot.bar()`,

	numbers: String.raw`${SETUP}

print(share.round(3))
print(spring_note)
print(autumn_note)`,

	/** The made-over chart in four libraries. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter

fig, ax = plt.subplots(figsize=(8, 4.5), layout="constrained")
ax.plot(share.index, share, color="#bbbbbb", marker="o")
ax.plot(autumn.index, autumn, color="#1f77b4", marker="o", linewidth=3)
${MPL_REST}
ax.spines[["top", "right"]].set_visible(False)
${MPL_TITLES}
plt.show()`,

		seaborn: String.raw`${SETUP}

import seaborn as sns
from matplotlib.ticker import PercentFormatter

data = share.reset_index()
ax = sns.lineplot(data, x="month", y="share", color="#bbbbbb", marker="o")
sns.lineplot(data[data["month"].isin(autumn.index)], x="month", y="share",
             color="#1f77b4", marker="o", linewidth=3, ax=ax)
${MPL_REST}
ax.set(xlabel=None, ylabel=None)
sns.despine()
fig = ax.figure
${MPL_TITLES}`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.line(share.reset_index(), x="month", y="share", markers=True,
              template="simple_white", title="${T}",
              subtitle="${ST}")
fig.update_traces(line_color="#bbbbbb")
fig.add_scatter(x=autumn.index, y=autumn, mode="lines+markers",
                line=dict(color="#1f77b4", width=4), showlegend=False)
fig.add_hline(y=0.5, line_dash="dash", line_width=1, line_color="dimgrey",
              annotation_text="half", annotation_position="top left")
fig.add_annotation(x="Mar", y=spring.min() - 0.1, text=spring_note, showarrow=False,
                   xanchor="left", font_color="dimgrey")
fig.add_annotation(x="Aug", y=autumn.max() + 0.08, text=autumn_note, showarrow=False,
                   xanchor="left", font_color="#1f77b4")
fig.update_yaxes(range=[0, 1], tickformat=".0%", title=None)
fig.update_xaxes(title=None)
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

data = share.reset_index()
data["autumn"] = data["month"].isin(autumn.index)
x = alt.X("month:N", sort=None, title=None, axis=alt.Axis(labelAngle=0))
y = alt.Y("share:Q", title=None, scale=alt.Scale(domain=[0, 1]),
          axis=alt.Axis(format="%", grid=False))

line = alt.Chart(data).mark_line(
    color="#bbbbbb", point={"color": "#bbbbbb"}
).encode(x=x, y=y)
autumn_line = alt.Chart(data).mark_line(
    color="#1f77b4", strokeWidth=3, point={"color": "#1f77b4"}
).encode(x=x, y=y).transform_filter(alt.datum.autumn)
half = alt.Chart(pd.DataFrame({"share": [0.5]})).mark_rule(
    color="dimgrey", strokeDash=[4, 4]
).encode(y="share:Q")
notes = alt.Chart(pd.DataFrame({
    "month": ["Mar", "Aug", "Mar"],
    "share": [spring.min() - 0.1, autumn.max() + 0.08, 0.52],
    "note": [spring_note, autumn_note, "half"],
    "colour": ["dimgrey", "#1f77b4", "dimgrey"],
})).mark_text(align="left").encode(
    x=x, y=y, text="note:N", color=alt.Color("colour:N", scale=None)
)

alt.layer(line, autumn_line, half, notes).properties(
    width=560,
    title=alt.Title("${T}", subtitle="${ST}", anchor="start"),
).configure_view(stroke=None)`
	}
};
