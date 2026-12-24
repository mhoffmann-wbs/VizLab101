// The Python the module shows. aspect-ratio.test.ts runs it in .venv, pins what it prints and the frames
// matplotlib draws, and checks that `libraries` is exactly what the grammar engine writes for `spec`
// (banking.ts).

export default {
	/** The 29-day mean, banked to 45° by Cleveland's rule, drawn in three frames. */
	bank: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
per_day = captures.set_index("caught_at").resample("D").size()
mean = per_day.rolling(29, center=True).mean().dropna()

# each segment's slope in frame units: Δy over the y range against Δx over the x range
y_range = mean.max() - mean.min()
x_range = len(mean) - 1  # days
slopes = mean.diff().abs() / y_range * x_range
banked = slopes.median()
print("banked to 45°:", round(banked, 2), "times as wide as high")

for aspect in [0.5, banked, 8]:
    angle = np.degrees(np.arctan(slopes / aspect)).median()
    fig, ax = plt.subplots()
    ax.plot(mean.index, mean)
    ax.set_box_aspect(1 / aspect)  # height / width of the frame
    ax.set_title(f"{aspect:.2f} : 1, median angle {angle:.0f}°")
    ax.set_ylabel("captures per day (29-day mean)")
plt.show()`,

	/** One chart, four libraries: captures per day in a frame 4.3 times as wide as high. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()
data = captures.groupby("day").size().reset_index(name="count")

fig, ax = plt.subplots(figsize=(8, 2.7))
ax.plot(data["day"], data["count"])
ax.set_xlabel("day")
ax.set_ylabel("count")
ax.set_box_aspect(1 / 4.3)  # the plotting area 4.3 times as wide as high
ax.set_title("Captures per day")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()
data = captures.groupby("day").size().reset_index(name="count")

# without errorbar=None seaborn adds a 95 % confidence interval
ax = sns.lineplot(data, x="day", y="count", errorbar=None)
ax.figure.set_size_inches(8, 2.7)
ax.set_box_aspect(1 / 4.3)  # the plotting area 4.3 times as wide as high
ax.set_title("Captures per day")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()
data = captures.groupby("day").size().reset_index(name="count")

fig = px.line(data, x="day", y="count", title="Captures per day")
# size and margins in px: a 640 × 149 px plotting area (plotly express changes the top margin)
fig.update_layout(width=800, height=329, margin=dict(l=80, r=80, t=100, b=80))
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["day"] = captures["caught_at"].dt.normalize()

alt.Chart(captures).mark_line().encode(
    x="day:T",
    y=alt.Y("count()", title="count"),
).properties(width=600, height=140, title="Captures per day")`
	}
};
