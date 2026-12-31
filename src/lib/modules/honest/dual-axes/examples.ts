// The Python the module shows: captures and mean temperature per month in one table (and their r),
// the two as lines on twin y axes with the right axis set so they meet in the month you name, and the
// honest chart (two panels on a shared x axis, each line on its own y axis) in four libraries.
// dual-axes.test.ts runs every snippet in .venv and pins what the text says about them.

const SETUP = String.raw`import calendar
import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weather = pd.read_csv("weather.csv", parse_dates=["date"])
monthly = (
    captures.groupby(captures["caught_at"].dt.month).size().to_frame("captures")
    .join(weather.groupby(weather["date"].dt.month)["temp_c"].mean())
    .rename(index=lambda m: calendar.month_abbr[m])
    .rename_axis("month")
)`;

/** The two-panel charts take the table long: one row per month and quantity. */
const LONG = String.raw`long = monthly.reset_index().melt(id_vars="month")`;

const TITLE = 'Captures and mean temperature per month, Skerryholm 2026';

export default {
	numbers: String.raw`${SETUP}

print(monthly.round(1))
print("r =", round(monthly["captures"].corr(monthly["temp_c"]), 2))`,

	/** Twin axes, the right one set so the lines meet in \`meet\`. */
	twin: String.raw`${SETUP}

import matplotlib.pyplot as plt

meet = "May"  # any month from "Mar" to "Nov"

fig, ax = plt.subplots()
ax.plot(monthly.index, monthly["captures"], marker="o", color="C0")
ax.set_ylabel("captures", color="C0")
right = ax.twinx()
right.plot(monthly.index, monthly["temp_c"], marker="s", linestyle="--", color="C1")
right.set_ylabel("temp_c", color="C1")

# how high captures sit in their axis that month: 0 = bottom, 1 = top
bottom, top = ax.get_ylim()
p = (monthly.loc[meet, "captures"] - bottom) / (top - bottom)
# the narrowest right axis that puts temperature there too and keeps the whole line in view
t = monthly["temp_c"]
span = max((t[meet] - t.min()) / p, (t.max() - t[meet]) / (1 - p))
right.set_ylim(t[meet] - p * span, t[meet] - p * span + span)
ax.set_title(f"The lines meet in {meet}")
plt.show()`,

	/** The honest chart in four libraries: two panels, one x axis, a y axis each. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, (upper, lower) = plt.subplots(2, 1, sharex=True)
upper.plot(monthly.index, monthly["captures"], marker="o")
upper.set_ylabel("captures")
lower.plot(monthly.index, monthly["temp_c"], marker="o")
lower.set_ylabel("temp_c")
upper.set_title("${TITLE}")
plt.show()`,

		seaborn: String.raw`${SETUP}
${LONG}

import seaborn as sns

g = sns.relplot(long, x="month", y="value", row="variable", kind="line", marker="o",
                height=2.5, aspect=2.4, facet_kws={"sharey": False})
g.set_titles(row_template="{row_name}")
g.figure.suptitle("${TITLE}", y=1.03)`,

		plotly: String.raw`${SETUP}
${LONG}

import plotly.express as px

fig = px.line(long, x="month", y="value", facet_row="variable", markers=True,
              title="${TITLE}")
fig.update_yaxes(matches=None)
fig.show()`,

		altair: String.raw`${SETUP}
${LONG}

import altair as alt

alt.Chart(long).mark_line(point=True).encode(
    x=alt.X("month:N", sort=None),
    y=alt.Y("value:Q", title=None, scale=alt.Scale(zero=False)),
).properties(height=120).facet(
    row="variable:N", title="${TITLE}"
).resolve_scale(y="independent")`
	}
};
