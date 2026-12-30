// The Python the module shows: the loop as one notebook page, a 2×2 figure with one panel per
// question and the numbers each finding rests on printed below. eda-workflow.test.ts runs it in .venv
// and pins the printed numbers and the four panels (through figspec).

export default {
	loop: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
weather = pd.read_csv("weather.csv", parse_dates=["date"])
captures = captures.merge(species[["code", "strategy"]], left_on="species", right_on="code")
captures["day"] = captures["caught_at"].dt.normalize()
captures["month"] = captures["caught_at"].dt.month

fig, axs = plt.subplots(2, 2, figsize=(10, 7), layout="constrained")

# 1  How many birds were caught on each day?
per_day = captures.groupby("day").size()
axs[0, 0].plot(per_day.index, per_day.values)
axs[0, 0].set_title("1  Captures per day")
axs[0, 0].tick_params(axis="x", labelrotation=45)
print(per_day.nlargest(3))
print("median day:", per_day.median())

# 2  Is 14 October an error?
fall = captures[captures["day"] == "2026-10-14"]
sns.countplot(fall, x="species", hue="strategy", ax=axs[0, 1])
axs[0, 1].set_title("2  The birds of 14 October")
axs[0, 1].tick_params(axis="x", labelrotation=90)
print(fall["strategy"].value_counts())

# 3  What brought them down?
week = weather[weather["date"].between("2026-10-08", "2026-10-16")]
axs[1, 0].bar(week["date"].dt.day, week["visibility_km"])
for day, km, wind in zip(week["date"].dt.day, week["visibility_km"], week["wind_dir"]):
    axs[1, 0].text(day, km, wind, ha="center", va="bottom")
axs[1, 0].set_title("3  Visibility (km) and wind, October")
print(week[["date", "wind_dir", "wind_kn", "visibility_km"]].to_string(index=False))

# 4  Which birds make the busy months?
per_month = captures.groupby(["month", "strategy"]).size().reset_index(name="captures")
sns.lineplot(per_month, x="month", y="captures", hue="strategy", ax=axs[1, 1])
axs[1, 1].set_title("4  Captures per month")
print(pd.crosstab(captures["strategy"], captures["month"]))`
};
