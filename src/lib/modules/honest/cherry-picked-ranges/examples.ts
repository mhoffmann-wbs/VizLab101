// The Python the module shows: captures per week and the percent change of five windows (pandas), the
// headline's chart (only the window, as matplotlib fits it), and the honest chart (the whole season,
// the window shaded, the finding and the window in the title) in four libraries.
// cherry-picked-ranges.test.ts runs every snippet in .venv and pins what the text says about them.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weekly = captures.resample("7D", on="caught_at").size()  # 7 days from 15 March
weekly = weekly.iloc[:-1]  # the last "week" is one day, 15 November

start, end = pd.Timestamp("2026-10-11"), pd.Timestamp("2026-11-08")
drop = 1 - weekly[end] / weekly[start]
title = f"Down {100 * drop:.0f} % from the October peak: the autumn migration ends"`;

const YLABEL = 'captures per week (7 days from 15 March)';

export default {
	numbers: String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weekly = captures.resample("7D", on="caught_at").size()
print(len(weekly))
print(weekly.tail(3))

def change(first, last):
    return f"{first} → {last}: {100 * (weekly[last] / weekly[first] - 1):+.0f} %"

print(change("2026-07-05", "2026-10-11"))  # boom
print(change("2026-10-11", "2026-11-08"))  # collapse
print(change("2026-05-17", "2026-10-25"))  # no change
print(change("2026-03-15", "2026-11-08"))  # the whole season
print(change("2026-11-08", "2026-11-15"))  # the last week`,

	/** The headline's chart: only the window, the axes fitted to it. */
	window: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
weekly = captures.resample("7D", on="caught_at").size()

window = weekly.loc["2026-10-11":"2026-11-08"]
drop = 1 - window.iloc[-1] / window.iloc[0]

fig, ax = plt.subplots()
ax.plot(window.index, window, marker="o")
ax.set(title=f"Captures down {100 * drop:.0f} %", ylabel="captures per week")
plt.show()`,

	/** The honest chart in four libraries: the whole season, the window shaded and named. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(9, 4))
ax.axvspan(start, end, color="0.9")
ax.plot(weekly.index, weekly, marker="o")
ax.set(title=title, ylabel="${YLABEL}")
plt.show()`,

		seaborn: String.raw`${SETUP}

import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(figsize=(9, 4))
ax.axvspan(start, end, color="0.9")
sns.lineplot(x=weekly.index, y=weekly.values, marker="o", ax=ax)
ax.set(title=title, ylabel="${YLABEL}")`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.line(x=weekly.index, y=weekly.values, markers=True, title=title,
              labels={"x": "", "y": "${YLABEL}"})
fig.add_vrect(x0=start, x1=end, fillcolor="lightgrey", opacity=0.4, line_width=0,
              layer="below")
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

data = weekly.rename_axis("week").reset_index(name="birds")
line = alt.Chart(data).mark_line(point=True).encode(
    x=alt.X("week:T", title=None),
    y=alt.Y("birds:Q", title="${YLABEL}"),
)
span = alt.Chart(pd.DataFrame({"start": [start], "end": [end]})).mark_rect(
    color="lightgrey", opacity=0.4
).encode(x="start:T", x2="end:T")

alt.layer(span, line).properties(width=600, title=title)`
	}
};
