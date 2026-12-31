// The Python the module shows: the numbers behind the title, then the same chart with its finding as
// the title and its label as the subtitle in each of the four libraries.
// title-states-finding.test.ts runs every snippet in .venv and pins the printed numbers, the title
// and subtitle each figure carries (figspec) and the library defaults the text names.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures = captures.merge(species[["code", "strategy"]], left_on="species", right_on="code")
counts = pd.crosstab(captures["caught_at"].dt.month.rename("month"), captures["strategy"])`;

const LONG = String.raw`long = counts.stack().reset_index(name="captures")`;

const TITLE = 'Short-distance migrants make October the busiest month';
const SUBTITLE = 'Captures per month by migration strategy, Skerryholm 2026';

export default {
	numbers: String.raw`${SETUP}
print(counts)

october = counts.loc[10]
print(october.sum(), "captures in October,", round(100 * october.sum() / counts.values.sum()), "% of the year")
print(round(100 * october["short-distance"] / october.sum()), "% of them short-distance migrants")`,

	/** One chart, four libraries: the finding as the title, the label as the subtitle. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(8, 4.5), layout="constrained")
counts.plot(ax=ax, marker="o")
fig.suptitle("${TITLE}", x=0.02, ha="left", fontweight="bold")
ax.set_title("${SUBTITLE}", loc="left", fontsize=10, color="dimgrey")
ax.set(xlabel="month", ylabel="captures")
plt.show()`,

		seaborn: String.raw`${SETUP}
${LONG}

import seaborn as sns

ax = sns.lineplot(long, x="month", y="captures", hue="strategy", marker="o")
ax.figure.suptitle("${TITLE}", x=0.02, ha="left", fontweight="bold")
ax.set_title("${SUBTITLE}", loc="left", fontsize=10, color="dimgrey")`,

		plotly: String.raw`${SETUP}
${LONG}

import plotly.express as px

fig = px.line(long, x="month", y="captures", color="strategy", markers=True,
              title="${TITLE}",
              subtitle="${SUBTITLE}")
fig.show()`,

		altair: String.raw`${SETUP}
${LONG}

import altair as alt

alt.Chart(long, title=alt.Title(
    "${TITLE}",
    subtitle="${SUBTITLE}",
    anchor="start",
)).mark_line(point=True).encode(
    x="month:O",
    y="captures:Q",
    color="strategy:N",
)`
	}
};
