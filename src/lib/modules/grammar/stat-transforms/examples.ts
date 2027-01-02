// The Python the module shows. stat-transforms.test.ts runs it in .venv and pins what it prints and
// draws, and checks that `libraries` is exactly what the grammar engine writes for the mean per hour
// (stats.ts; seaborn refuses it, so it has no panel).

export default {
	/** matplotlib does the stats in pandas and NumPy: each one is a small table first. */
	tables: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60
goldcrests = captures[captures["species"] == "GOLDC"]

# bin: each bird's hour, rounded down; then count the birds and average their mass per bin
per_hour = goldcrests.groupby(goldcrests["hour"] // 1)["mass_g"].agg(["count", "mean"])
# fit: the least-squares line through all of them, two numbers
slope, intercept = np.polyfit(goldcrests["hour"], goldcrests["mass_g"], 1)

print(len(goldcrests), "birds in,", len(per_hour), "bins out")
print(per_hour.round(2).T.to_string())
print(f"fit: mass_g = {intercept:.2f} + {slope:.4f} * hour")

fig, axes = plt.subplots(2, 2, figsize=(9, 6), sharex=True)
axes[0, 0].scatter(goldcrests["hour"], goldcrests["mass_g"], s=8)
axes[0, 0].set_title("no stat: 421 rows")
axes[0, 1].bar(per_hour.index, per_hour["count"], width=1, align="edge")
axes[0, 1].set_title("bin + count: 14 rows")
axes[1, 0].bar(per_hour.index, per_hour["mean"], width=1, align="edge")
axes[1, 0].set_title("bin + mean: 14 rows")
ends = np.array([goldcrests["hour"].min(), goldcrests["hour"].max()])
axes[1, 1].plot(ends, intercept + slope * ends)
axes[1, 1].set_title("fit: 2 numbers")
for ax in axes[1]:
    ax.set_xlabel("hour")
plt.show()`,

	/** The second example: one stat (a mean per fat score), two results (the mean and the count), the count on a channel. */
	fat: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
warblers = captures[captures["species"] == "GARWA"]

# the stat: one group per fat score, and what it yields is a count and a mean
print(warblers.groupby("fat")["mass_g"].agg(["count", "mean"]).round(2).T.to_string())

base = alt.Chart(warblers).encode(x=alt.X("fat:O", title="fat score"))
bars = base.mark_bar().encode(
    y=alt.Y("mean(mass_g):Q", title="mean mass_g"),
    opacity=alt.Opacity("count():Q", scale=alt.Scale(domain=[0, 70], range=[0.15, 1]), title="birds"),
)
labels = base.mark_text(dy=-6).encode(
    y=alt.Y("mean(mass_g):Q"),
    text=alt.Text("count():Q"),
)
bars + labels`,

	/** The mean mass per hour in three libraries: the engine's code (seaborn refuses). */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60
captures = captures[captures["species"].isin(["GOLDC"])]

fig, ax = plt.subplots()
means = captures.groupby(captures["hour"] // 1)["mass_g"].mean()
ax.bar(means.index, means.values, width=1, align="edge")
ax.set_xlabel("hour")
ax.set_ylabel("mass_g")
plt.show()`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60
captures = captures[captures["species"].isin(["GOLDC"])]

fig = px.histogram(captures, x="hour", y="mass_g", histfunc="avg")
fig.update_yaxes(title_text="mass_g")  # plotly says "avg of mass_g"
fig.update_traces(xbins=dict(start=3, end=17, size=1))
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60
captures = captures[captures["species"].isin(["GOLDC"])]

alt.Chart(captures).mark_bar().encode(
    x=alt.X("hour:Q", bin=alt.Bin(step=1, extent=[3, 17]), title="hour"),
    y=alt.Y("mean(mass_g):Q", title="mass_g"),
)`
	}
};
