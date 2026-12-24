// The Python the module shows. change-over-time.test.ts runs it in .venv and pins what it prints and
// draws against days.ts (the numbers the lesson's hand-built chart uses), and checks that `perDay` is
// exactly what the grammar engine writes for `spec`.

export default {
	/** One figure, three views: per day, a centred 7-day mean, and that mean per strategy. */
	threeViews: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])

daily = captures.resample("D", on="caught_at").size()  # one row per day, 0 where no bird was caught
print(daily.nlargest(3))
smooth = daily.rolling(7, center=True).mean()  # each day with the three before and the three after

day = captures["caught_at"].dt.normalize()
by_strategy = pd.crosstab(day, captures["strategy"]).asfreq("D", fill_value=0)
smooth_by = by_strategy.rolling(7, center=True).mean()

fig, axes = plt.subplots(3, 1, sharex=True, figsize=(8, 9))
axes[0].plot(daily.index, daily, linewidth=1)
axes[0].set_title("Captures per day")
axes[1].plot(daily.index, daily, color="lightgrey", linewidth=1)
axes[1].plot(smooth.index, smooth)
axes[1].set_title("7-day mean")
for name in smooth_by.columns:
    axes[2].plot(smooth_by.index, smooth_by[name], label=name)
axes[2].legend(title="strategy")
axes[2].set_title("7-day mean by strategy")
fig.tight_layout()
plt.show()`,

	/** Captures per day, four libraries: what the grammar engine writes for `spec`. */
	perDay: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()
data = captures.groupby("day").size().reset_index(name="count")

fig, ax = plt.subplots()
ax.plot(data["day"], data["count"])
ax.set_xlabel("day")
ax.set_ylabel("count")
ax.set_title("Captures per day")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()
data = captures.groupby("day").size().reset_index(name="count")

# without errorbar=None seaborn adds a 95 % confidence interval
ax = sns.lineplot(data, x="day", y="count", errorbar=None)
ax.set_title("Captures per day")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()
data = captures.groupby("day").size().reset_index(name="count")

fig = px.line(data, x="day", y="count", title="Captures per day")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()

alt.Chart(captures).mark_line().encode(
    x="day:T",
    y=alt.Y("count()", title="count"),
).properties(title="Captures per day")`
	}
};
