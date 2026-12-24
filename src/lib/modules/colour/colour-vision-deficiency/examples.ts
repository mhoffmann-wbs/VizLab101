// The Python the module shows. colour-vision-deficiency.test.ts runs it in .venv, pins the colours it
// prints (against seen.ts and lib/viz/cvd.ts) and the lines it draws (against days.ts), and checks that
// `libraries` is exactly what the grammar engine writes for `spec` (seen.ts).

export default {
	/** The three lines in matplotlib's first three colours, seen normally and with two deficiencies. */
	seen: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.colors import to_hex, to_rgb

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
day = captures["caught_at"].dt.normalize()
per_day = pd.crosstab(day, captures["strategy"]).asfreq("D", fill_value=0)
smooth = per_day.rolling(7, center=True).mean()

# Machado, Oliveira & Fernandes (2009), severity 1: without red (L) or green (M) cones
CVD = {
    "protanopia": [
        [0.152286, 1.052583, -0.204868],
        [0.114503, 0.786281, 0.099216],
        [-0.003882, -0.048116, 1.051998],
    ],
    "deuteranopia": [
        [0.367322, 0.860646, -0.227968],
        [0.280085, 0.672501, 0.047413],
        [-0.011820, 0.042940, 0.968881],
    ],
}


def simulate(colour, vision):
    """The colour as someone with this vision sees it."""
    rgb = np.array(to_rgb(colour))
    if vision == "normal":
        return to_hex(rgb)
    linear = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)  # undo the sRGB curve
    seen = np.clip(np.array(CVD[vision]) @ linear, 0, 1)
    return to_hex(np.where(seen <= 0.0031308, 12.92 * seen, 1.055 * seen ** (1 / 2.4) - 0.055))


palette = ["#1f77b4", "#ff7f0e", "#2ca02c"]  # matplotlib's first three colours (tab10)

fig, axes = plt.subplots(3, 1, sharex=True, figsize=(8, 9))
for ax, vision in zip(axes, ["normal", "protanopia", "deuteranopia"]):
    seen = {name: simulate(colour, vision) for name, colour in zip(smooth.columns, palette)}
    print(vision, seen)
    for name in smooth.columns:
        ax.plot(smooth.index, smooth[name], color=seen[name], label=name)
    ax.set_title(vision)
    ax.set_ylabel("captures per day")
    ax.legend(title="strategy")
fig.tight_layout()
plt.show()`,

	/** Captures per month by strategy in four libraries, seaborn's "colorblind" colours stated. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "strategy"]).size().reset_index(name="count")

colors = {"long-distance": "#0173b2", "resident": "#de8f05", "short-distance": "#029e73"}
fig, ax = plt.subplots()
for name, group in data.groupby("strategy"):
    ax.plot(group["month"], group["count"], color=colors[name], label=name)
ax.set_xlabel("month")
ax.set_ylabel("count")
ax.legend(title="strategy")
ax.set_title("Captures per month by strategy")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "strategy"]).size().reset_index(name="count")

# without errorbar=None seaborn adds a 95 % confidence interval
ax = sns.lineplot(data, x="month", y="count", hue="strategy", palette={"long-distance": "#0173b2", "resident": "#de8f05", "short-distance": "#029e73"}, errorbar=None)
ax.set_title("Captures per month by strategy")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "strategy"]).size().reset_index(name="count")

fig = px.line(data, x="month", y="count", color="strategy", color_discrete_map={"long-distance": "#0173b2", "resident": "#de8f05", "short-distance": "#029e73"}, title="Captures per month by strategy")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month

alt.Chart(captures).mark_line().encode(
    x="month:Q",
    y=alt.Y("count()", title="count"),
    color=alt.Color("strategy:N", scale=alt.Scale(domain=["long-distance", "resident", "short-distance"], range=["#0173b2", "#de8f05", "#029e73"])),
).properties(title="Captures per month by strategy")`
	}
};
