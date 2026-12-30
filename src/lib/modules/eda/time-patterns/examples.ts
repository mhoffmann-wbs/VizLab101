// The Python the module shows: birds per ringing day, summarised by weekday (mean and median) and by
// hour and month together (a heatmap), and the weekday spread against shuffled weekdays.
// time-patterns.test.ts runs it in .venv and pins what it prints and draws.

export default {
	clocks: String.raw`import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
effort = pd.read_csv("effort.csv", parse_dates=["date"])

# One value per ringing day (at least one net open); a day without a bird has no row in captures
days = pd.DatetimeIndex(effort["date"].unique())
daily = captures.groupby(captures["caught_at"].dt.normalize()).size().reindex(days, fill_value=0)

weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
by_weekday = daily.groupby(daily.index.day_name()).agg(["mean", "median"]).reindex(weekdays)
print(by_weekday.round(1))

# Shuffle the weekdays over the days: how often do the means spread as widely as the real ones?
no_fall = daily.drop(pd.Timestamp("2026-10-14"))
def spread(labels):
    means = no_fall.groupby(labels).mean()
    return means.max() - means.min()
real = spread(no_fall.index.day_name())
rng = np.random.default_rng(1)
shuffled = np.array([spread(rng.permutation(no_fall.index.day_name())) for _ in range(1000)])
print(f"spread without 14 October: {real:.1f} birds; shuffles at least as wide: {np.mean(shuffled >= real):.0%}")

hours = pd.crosstab(captures["caught_at"].dt.hour, captures["caught_at"].dt.month)
fig, axs = plt.subplots(1, 2, figsize=(12, 4.5), layout="constrained")
by_weekday.plot.bar(ax=axs[0], rot=0)
axs[0].set_title("Birds per ringing day")
sns.heatmap(hours, cmap="viridis", ax=axs[1])
axs[1].set_title("Captures by hour (UTC) and month")`
};
