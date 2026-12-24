// The Python the module shows. palette-types.test.ts runs it in .venv, pins what it prints and the
// colours matplotlib picks (against calendar.ts), and checks that `libraries` is exactly what the
// grammar engine writes for `spec` (calendar.ts).

export default {
	/** The three calendars, one palette type each: viridis, RdBu centred on 0, three tab10 colours. */
	three: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.colors import CenteredNorm, ListedColormap

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
weather = pd.read_csv("weather.csv", parse_dates=["date"], index_col="date")

# captures per day and group: one row per day with a capture, one column per group
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
counts = pd.crosstab(captures["caught_at"].dt.normalize(), captures["strategy"])
per_day = counts.sum(axis=1)
groups = list(counts.columns)
leader = counts.idxmax(axis=1)  # the group with the most birds that day
lead = leader.map(groups.index)  # as a number: 0, 1, 2

# the wind's east-west part: + from the east, - from the west
season = weather.loc["2026-03-15":"2026-11-15"]
angle = season["wind_dir"].map({"N": 0, "NE": 45, "E": 90, "SE": 135, "S": 180, "SW": 225, "W": 270, "NW": 315})
east_kn = season["wind_kn"] * np.sin(np.radians(angle))

print(f"busiest day: {per_day.idxmax():%Y-%m-%d}, {per_day.max()} birds")
print(f"strongest easterly: {east_kn.idxmax():%Y-%m-%d}, {east_kn.max():.0f} kn")
print(leader.value_counts())


def calendar(values):
    """One row per month, one column per day of the month."""
    return values.groupby([values.index.month, values.index.day]).first().unstack()


fig, (top, middle, bottom) = plt.subplots(3, 1, figsize=(9, 9), sharex=True)
image = top.imshow(calendar(per_day), cmap="viridis")
fig.colorbar(image, ax=top, label="captures")
top.set_title("sequential: captures per day")
image = middle.imshow(calendar(east_kn), cmap="RdBu", norm=CenteredNorm())
fig.colorbar(image, ax=middle, label="east_kn")
middle.set_title("diverging: east-west wind (+ from the east)")
image = bottom.imshow(calendar(lead), cmap=ListedColormap(["tab:blue", "tab:orange", "tab:green"]), vmin=-0.5, vmax=2.5)
fig.colorbar(image, ax=bottom).ax.set_yticks([0, 1, 2], labels=groups)
bottom.set_title("categorical: the group with the most birds")
for ax in (top, middle, bottom):
    ax.set_yticks(range(9), labels=["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"])
bottom.set_xticks([0, 4, 9, 14, 19, 24, 29], labels=[1, 5, 10, 15, 20, 25, 30])
bottom.set_xlabel("day of the month")
plt.show()`,

	/** One heatmap, four libraries, each told to use viridis (their own defaults differ). */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]

table = pd.crosstab(captures["net_id"], captures["month"])

fig, ax = plt.subplots()
image = ax.imshow(table, aspect="auto", cmap="viridis")
ax.set_xticks(range(len(table.columns)), labels=table.columns)
ax.set_yticks(range(len(table.index)), labels=table.index)
ax.set_xlabel("month")
ax.set_ylabel("net_id")
fig.colorbar(image, ax=ax, label="captures")
ax.set_title("Captures per net and month")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]
table = pd.crosstab(captures["net_id"], captures["month"])

ax = sns.heatmap(table, cmap="viridis", cbar_kws={"label": "captures"})
ax.set_title("Captures per net and month")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]
table = pd.crosstab(captures["net_id"], captures["month"])

fig = px.imshow(table, aspect="auto", color_continuous_scale="viridis", labels={"x": "month", "y": "net_id", "color": "captures"}, title="Captures per net and month")
fig.update_xaxes(type="category")  # numbers as categories, not a number line
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]

alt.Chart(captures).mark_rect().encode(
    x="month:O",
    y="net_id:N",
    color=alt.Color("count()", scale=alt.Scale(scheme="viridis"), title="captures"),
).properties(title="Captures per net and month")`
	}
};
