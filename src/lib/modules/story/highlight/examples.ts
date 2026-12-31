// The Python the module shows: captures per species as horizontal bars, most-caught on top, with the
// bars the question asks about in colour and the rest in grey. The highlight is a column computed from
// the question (`counts["highlight"] = …`), and the title from the same column, so swapping the
// question changes one line and both follow. highlight.test.ts runs every snippet in .venv and pins
// the numbers, the colour of every bar in every library (figspec) and the titles.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")

# one row per species: name, strategy and captures, most-caught first
counts = (species.set_index("code")[["name", "strategy"]]
          .join(captures["species"].value_counts())
          .sort_values("count", ascending=False))

# the question decides which bars light up, and the title says what they show
counts["highlight"] = counts["strategy"] == "long-distance"
counts["label"] = counts["count"].astype(str).where(counts["highlight"], "")  # numbers on the lit bars
lit = counts[counts["highlight"]]
share = lit["count"].sum() / counts["count"].sum()
title = f"Long-distance migrants: {len(lit)} of {len(counts)} species, {100 * share:.0f} % of the captures"`;

export default {
	/** The three questions' answers, from the same table. */
	numbers: String.raw`import pandas as pd

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
counts = (species.set_index("code")[["name", "strategy"]]
          .join(captures["species"].value_counts())
          .sort_values("count", ascending=False))
total = counts["count"].sum()

# 1. Which species was caught most?
top = counts.iloc[0]
print(top["name"], top["count"], f"{100 * top['count'] / total:.0f} %")

# 2. How did the long-distance migrants do?
long = counts[counts["strategy"] == "long-distance"]
print(len(long), "species,", long["count"].sum(), "birds,", f"{100 * long['count'].sum() / total:.0f} %")
print(long["name"].head(3).tolist())

# 3. Which species did Skerryholm hardly catch?
rare = counts[counts["count"] < 60]
print(rare[["name", "count"]])`,

	/** The long-distance migrants lit up, in four libraries. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

colors = counts["highlight"].map({True: "#1f77b4", False: "#bbbbbb"})
fig, ax = plt.subplots(figsize=(7, 7))
bars = ax.barh(counts["name"], counts["count"], color=colors)
ax.bar_label(bars, labels=counts["label"], padding=3)
ax.invert_yaxis()  # barh puts the first bar at the bottom
ax.set(xlabel="captures", title=title)
ax.spines[["top", "right"]].set_visible(False)
plt.show()`,

		seaborn: String.raw`${SETUP}

import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(figsize=(7, 7))
sns.barplot(counts, x="count", y="name", hue="highlight",
            palette={True: "#1f77b4", False: "#bbbbbb"}, saturation=1,
            legend=False, ax=ax)
ax.bar_label(ax.containers[1], padding=3)  # one container per hue value: False, True
ax.set(xlabel="captures", ylabel="", title=title)
sns.despine()`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.bar(counts, x="count", y="name", color="highlight", text="label",
             color_discrete_map={True: "#1f77b4", False: "#bbbbbb"},
             category_orders={"name": counts["name"].tolist()},
             template="simple_white", height=650, title=title,
             labels={"count": "captures", "name": ""})
fig.update_traces(textposition="outside")
fig.update_layout(showlegend=False)
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

base = alt.Chart(counts).encode(
    x=alt.X("count:Q", title="captures"),
    y=alt.Y("name:N", sort=None, title=None),  # None: in the order of the rows
)
bars = base.mark_bar().encode(
    color=alt.when(alt.datum.highlight).then(alt.value("#1f77b4")).otherwise(alt.value("#bbbbbb"))
)
labels = base.mark_text(align="left", dx=3).encode(text="label:N")
(bars + labels).properties(title=title, width=450)`
	}
};
