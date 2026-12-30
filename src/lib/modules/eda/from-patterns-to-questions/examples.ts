// The Python the module shows: the two open questions of the EDA loop as one notebook page. The
// busiest day per 100 net-hours, then migrants per 100 net-hours against the median day of the
// month, by the wind of the day before, in the months migrants pass, without the fall.
// from-patterns-to-questions.test.ts runs it in .venv and pins the printed numbers and the figure.

export default {
	questions: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
effort = pd.read_csv("effort.csv", parse_dates=["date"])
weather = pd.read_csv("weather.csv", parse_dates=["date"]).set_index("date")
captures = captures.merge(species[["code", "strategy"]], left_on="species", right_on="code")
captures["date"] = captures["caught_at"].dt.normalize()
migrants = captures[captures["strategy"] != "resident"]

# One row per ringing day: net-hours, birds, migrants
days = effort.groupby("date")["net_hours"].sum().to_frame()
days["birds"] = captures.groupby("date").size().reindex(days.index, fill_value=0)
days["migrants"] = migrants.groupby("date").size().reindex(days.index, fill_value=0)

# Question 1: was 14 October busy only because the nets were open long?
days["per_100h"] = 100 * days["birds"] / days["net_hours"]
print(days.nlargest(3, "per_100h").round(1))
print(days[["net_hours", "per_100h"]].median().round(1))

# Question 2: do days after an easterly catch more migrants than their month's median day?
days["wind_before"] = weather["wind_dir"].shift(1).reindex(days.index)
q = days[days.index.month.isin([4, 5, 8, 9, 10])].drop(pd.to_datetime(["2026-10-14", "2026-10-15"]))
q["rate"] = 100 * q["migrants"] / q["net_hours"]
q["vs_month"] = q["rate"] / q.groupby(q.index.month)["rate"].transform("median")
q["easterly"] = q["wind_before"].isin(["NE", "E", "SE"])
print(q.groupby("easterly")["vs_month"].agg(["size", "median"]).round(2))
print(q.groupby([q.index.month, "easterly"])["rate"].median().unstack().round(1))

order = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
fig, ax = plt.subplots(figsize=(8, 4.5))
sns.stripplot(q, x="wind_before", y="vs_month", order=order, hue="easterly", alpha=0.6, ax=ax)
sns.pointplot(q, x="wind_before", y="vs_month", order=order, estimator="median", errorbar=None,
              linestyle="none", marker="_", markersize=24, color="black", ax=ax)
ax.axhline(1, color="grey", linewidth=0.8, linestyle="--")
ax.set(xlabel="Wind the day before", ylabel="Migrants per 100 net-hours / month's median day")`
};
