// The Python the module shows: the numbers the annotations state (from the captures and the weather),
// then the season by day with three annotations (a note with an arrow at 14 October, the median day as
// a reference line, October as a shaded span) in each of the four libraries. The note texts are
// computed from the data, not typed in. annotate.test.ts runs every snippet in .venv and pins the
// numbers, the notes each figure carries (figspec) and what the text says about each library.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.resample("D", on="caught_at").size()  # 0 where no bird was caught

fall = pd.Timestamp("2026-10-14")
median = daily.median()
october = daily.loc["2026-10"].sum() / daily.sum()
note_fall = f"{fall.day} {fall:%B}: {daily[fall]} birds,\nafter two days of east wind"
note_median = f"median day: {median:.0f} birds"
note_october = f"October:\n{100 * october:.0f} % of\nthe year's birds"`;

export default {
	numbers: String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weather = pd.read_csv("weather.csv", parse_dates=["date"]).set_index("date")
daily = captures.resample("D", on="caught_at").size()

print(daily.nlargest(3))
print("median day:", daily.median())
print("October:", daily.loc["2026-10"].sum(), "of", daily.sum())
print(weather.loc["2026-10-12":"2026-10-14", ["wind_dir", "wind_kn", "visibility_km"]])`,

	/** The season by day with its three annotations, in four libraries. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(9, 4.5))
ax.axvspan(pd.Timestamp("2026-10-01"), pd.Timestamp("2026-10-31"), color="0.92")
ax.plot(daily.index, daily, linewidth=1)
ax.axhline(median, color="grey", linestyle="--", linewidth=0.8)

ax.annotate(note_fall, xy=(fall, daily[fall]), xytext=(pd.Timestamp("2026-07-20"), 250),
            arrowprops=dict(arrowstyle="->", color="black"), va="center")
ax.text(pd.Timestamp("2026-06-05"), median + 4, note_median, color="grey")
ax.text(pd.Timestamp("2026-10-17"), 160, note_october, va="top")

ax.set(ylabel="captures per day", title="Captures per day, Skerryholm 2026")
ax.spines[["top", "right"]].set_visible(False)
plt.show()`,

		seaborn: String.raw`${SETUP}

import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(figsize=(9, 4.5))
sns.lineplot(x=daily.index, y=daily.values, linewidth=1, ax=ax)
ax.axvspan(pd.Timestamp("2026-10-01"), pd.Timestamp("2026-10-31"), color="0.92", zorder=0)
ax.axhline(median, color="grey", linestyle="--", linewidth=0.8)

ax.annotate(note_fall, xy=(fall, daily[fall]), xytext=(pd.Timestamp("2026-07-20"), 250),
            arrowprops=dict(arrowstyle="->", color="black"), va="center")
ax.text(pd.Timestamp("2026-06-05"), median + 4, note_median, color="grey")
ax.text(pd.Timestamp("2026-10-17"), 160, note_october, va="top")

ax.set(ylabel="captures per day", title="Captures per day, Skerryholm 2026")
sns.despine()`,

		plotly: String.raw`${SETUP}

import plotly.express as px

br = lambda text: "<br>".join(text.splitlines())  # plotly.js breaks lines at <br>
fig = px.line(x=daily.index, y=daily.values, template="simple_white",
              labels={"x": "", "y": "captures per day"},
              title="Captures per day, Skerryholm 2026")
fig.add_vrect(x0="2026-10-01", x1="2026-10-31", fillcolor="lightgrey", opacity=0.4,
              line_width=0, layer="below")
fig.add_hline(y=median, line_dash="dash", line_color="grey", line_width=1)

fig.add_annotation(x=fall, y=daily[fall], text=br(note_fall), showarrow=True,
                   arrowhead=2, ax=-150, ay=20, align="left")
fig.add_annotation(x="2026-06-05", y=median, text=note_median, showarrow=False,
                   xanchor="left", yanchor="bottom", font_color="grey")
fig.add_annotation(x="2026-10-17", y=160, text=br(note_october), showarrow=False,
                   xanchor="left", yanchor="top", align="left")
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

data = daily.rename_axis("day").reset_index(name="birds")
line = alt.Chart(data).mark_line(strokeWidth=1).encode(
    x=alt.X("day:T", title=None),
    y=alt.Y("birds:Q", title="captures per day"),
)
span = alt.Chart(pd.DataFrame({"start": ["2026-10-01"], "end": ["2026-10-31"]})).mark_rect(
    color="lightgrey", opacity=0.4
).encode(x="start:T", x2="end:T")
rule = alt.Chart(pd.DataFrame({"birds": [median]})).mark_rule(
    color="grey", strokeDash=[4, 4]
).encode(y="birds:Q")

# Altair has no arrow: a point marks the day, the note sits next to it
peak = pd.DataFrame({"day": [fall], "birds": [daily[fall]], "note": [note_fall]})
dot = alt.Chart(peak).mark_point(color="black", filled=True).encode(x="day:T", y="birds:Q")
note = alt.Chart(peak).mark_text(align="right", dx=-8, lineBreak="\n").encode(
    x="day:T", y="birds:Q", text="note:N"
)
labels = alt.Chart(pd.DataFrame({
    "day": ["2026-06-05", "2026-10-17"],
    "birds": [median + 4, 160],
    "note": [note_median, note_october],
})).mark_text(align="left", baseline="bottom", lineBreak="\n").encode(
    x="day:T", y="birds:Q", text="note:N"
)

alt.layer(span, line, rule, dot, note, labels).properties(
    width=600, title="Captures per day, Skerryholm 2026"
)`
	}
};
