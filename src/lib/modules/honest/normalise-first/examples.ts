// The Python the module shows: the nets table with captures, days, hours and the three rates, ranked
// four ways; the count and the rate side by side as matplotlib draws them; and the honest chart (the
// nets sorted by captures per 100 net-hours) in four libraries. normalise-first.test.ts runs every
// snippet in .venv and pins what the text says about them.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv")
effort = pd.read_csv("effort.csv")
nets = pd.read_csv("nets.csv").set_index("net_id")

nets["captures"] = captures["net_id"].value_counts()
nets["days"] = effort.groupby("net_id").size()
nets["hours"] = effort.groupby("net_id")["net_hours"].sum()
nets["per_day"] = nets["captures"] / nets["days"]
nets["per_100h"] = 100 * nets["captures"] / nets["hours"]
nets["per_1000mh"] = 1000 * nets["captures"] / (nets["hours"] * nets["length_m"])`;

/** The libraries panel: the rate, highest first. */
const RATE = String.raw`rate = nets["per_100h"].sort_values(ascending=False).reset_index()`;

const TITLE = 'N08, a reed net, catches the most per 100 net-hours';
const LABEL = 'captures per 100 net-hours';

export default {
	numbers: String.raw`${SETUP}

measures = ["captures", "per_day", "per_100h", "per_1000mh"]
print(nets[["habitat", "length_m", "days", "hours", *measures]].round(1))
print(nets[measures].rank(ascending=False).astype(int))`,

	/** Count and rate side by side, each sorted: the order changes. */
	sideBySide: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, (left, right) = plt.subplots(1, 2, figsize=(10, 4))
nets["captures"].sort_values().plot.barh(ax=left)
left.set_title("captures")
nets["per_100h"].sort_values().plot.barh(ax=right)
right.set_title("captures per 100 net-hours")
plt.show()`,

	/** A rate on little effort is noisy: every net-month against what its habitat caught, as a funnel. */
	funnel: String.raw`import numpy as np
import pandas as pd

captures = pd.read_csv("captures.csv")
effort = pd.read_csv("effort.csv")
nets = pd.read_csv("nets.csv")

effort["month"] = pd.to_datetime(effort["date"]).dt.month
captures["month"] = pd.to_datetime(captures["caught_at"]).dt.month
cells = effort.groupby(["net_id", "month"])["net_hours"].sum().to_frame("hours")
cells["captures"] = captures.groupby(["net_id", "month"]).size()
cells = cells.fillna(0).reset_index().merge(nets[["net_id", "habitat"]], on="net_id")

# what the net's habitat caught that month per net-hour, times this net's hours
habitat = cells.groupby(["habitat", "month"])[["captures", "hours"]].transform("sum")
cells["expected"] = habitat["captures"] / habitat["hours"] * cells["hours"]
cells["ratio"] = cells["captures"] / cells["expected"]
cells["z"] = (cells["captures"] - cells["expected"]) / np.sqrt(cells["expected"])
print(len(cells), (cells["z"].abs() > 2).sum(), (cells["z"].abs() > 3).sum())

import matplotlib.pyplot as plt

fig, ax = plt.subplots()
for name, g in cells.groupby("habitat"):
    ax.scatter(g["expected"], g["ratio"], label=name, marker=dict(dune="o", reed="s", garden="^", scrub="D")[name])
e = np.geomspace(2, 350, 60)
for k, style in ((2, "--"), (3, "-")):
    ax.plot(e, 1 + k / np.sqrt(e), "gray", ls=style)
    ax.plot(e, np.clip(1 - k / np.sqrt(e), 0, None), "gray", ls=style)
ax.axhline(1, color="black", lw=1)
ax.set_xscale("log")
ax.set_xlabel("captures expected (log scale)")
ax.set_ylabel("captures / expected")
ax.set_title("Few expected captures, wide scatter; N08 (reed) stays above the funnel")
ax.legend()
plt.show()`,

	/** The honest chart in four libraries: the nets by the rate, highest first. */
	libraries: {
		matplotlib: String.raw`${SETUP}
${RATE}

import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.bar(rate["net_id"], rate["per_100h"])
ax.set_ylabel("${LABEL}")
ax.set_title("${TITLE}")
plt.show()`,

		seaborn: String.raw`${SETUP}
${RATE}

import seaborn as sns

ax = sns.barplot(rate, x="net_id", y="per_100h", errorbar=None)
ax.set(ylabel="${LABEL}", title="${TITLE}")`,

		plotly: String.raw`${SETUP}
${RATE}

import plotly.express as px

fig = px.bar(rate, x="net_id", y="per_100h", labels={"per_100h": "${LABEL}"},
             title="${TITLE}")
fig.show()`,

		altair: String.raw`${SETUP}
${RATE}

import altair as alt

alt.Chart(rate).mark_bar().encode(
    x=alt.X("net_id:N", sort="-y"),
    y=alt.Y("per_100h:Q", title="${LABEL}"),
).properties(title="${TITLE}")`
	}
};
