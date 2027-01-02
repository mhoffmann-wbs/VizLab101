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

	/** Weekly sums as bars next to the centred 7-day sum (weekly.ts draws the same). */
	weekly: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.resample("D", on="caught_at").size()

rule = "W"  # weeks end on Sunday ("W-SUN"); pandas labels each week with that day
weekly = daily.resample(rule).sum()
days = daily.resample(rule).size()  # how many days of the season each week holds
print(weekly.nlargest(3))
print("days in the first and the last week:", days.iloc[0], days.iloc[-1])
any7 = daily.rolling(7, center=True).sum()  # any seven days in a row, no boundary
print("any 7 days:", int(any7.max()), "around", any7.idxmax().strftime("%d %b"))

fig, ax = plt.subplots(figsize=(8, 4))
# a bar covers its week's days: from half a day before the first to half a day after the last
left = weekly.index - pd.to_timedelta(days - 0.5, unit="D")
ax.bar(left, weekly, width=days, align="edge", color="lightsteelblue", label=f"weekly sum ({rule})")
ax.plot(any7.index, any7, color="tab:orange", label="7-day sum, centred")
ax.set_ylabel("birds")
ax.legend()
ax.set_title("Captures per week, and in any 7 days")
plt.show()`,

	/** Captures per 100 net-hours per day, with gaps, and Altair's rolling mean of it. */
	rate: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
effort = pd.read_csv("effort.csv", parse_dates=["date"])

daily = captures.resample("D", on="caught_at").size()
hours = effort.groupby("date")["net_hours"].sum()  # a day with every net closed has no row
table = pd.DataFrame({"captures": daily, "net_hours": hours}).rename_axis("day").reset_index()
table["rate"] = table["captures"] / table["net_hours"] * 100  # NaN where nobody counted
print("every net closed:", table[table["net_hours"].isna()]["day"].dt.strftime("%d %b").tolist())
print(table["rate"].rolling(7, center=True).mean().isna().sum(), "days without a pandas 7-day mean")

base = alt.Chart(table).encode(x=alt.X("day:T", title="day"))
rate = base.mark_line(color="lightgrey").encode(
    y=alt.Y("rate:Q", title="captures per 100 net-hours")
)
mean = base.transform_window(mean_rate="mean(rate)", frame=[-3, 3]).mark_line().encode(
    y="mean_rate:Q"
)
(rate + mean).properties(title="Captures per 100 net-hours, and its 7-day mean")`,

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
