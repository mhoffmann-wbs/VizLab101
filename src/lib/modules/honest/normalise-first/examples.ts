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
