// The Python the module shows. facets.test.ts runs it in .venv and pins what it prints and draws,
// and checks that `libraries` is exactly what the grammar engine writes for the facets with their own
// y scales (facets.ts).

const preamble = String.raw`captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month`;

const counted = String.raw`data = captures.groupby(["strategy", "month"]).size().reset_index(name="count")`;

export default {
	/** In matplotlib a facet is a loop: one Axes per strategy, with and without a shared y. */
	loop: String.raw`import pandas as pd
import matplotlib.pyplot as plt

${preamble}

# one row per month, one column per strategy (a month without a capture gets 0)
counts = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)
print(counts.to_string())

# a facet is a loop: the same chart once per strategy, each in its own Axes
for share in [True, False]:
    fig, axes = plt.subplots(1, 3, sharex=True, sharey=share, figsize=(10, 3), layout="constrained")
    for ax, name in zip(axes, counts.columns):
        ax.plot(counts.index, counts[name])
        ax.set_title(name)
        ax.set_xlabel("month")
    axes[0].set_ylabel("captures")
    fig.suptitle(f"sharey={share}")
plt.show()`,

	/** The facets with their own y scales in four libraries: the engine's code. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

${preamble}
${counted}

panels = data.groupby("strategy")
# no sharey: each Axes scales its y axis to its own data
fig, axes = plt.subplots(1, panels.ngroups, sharex=True, figsize=(4 * panels.ngroups, 4))
for ax, (value, panel) in zip(axes, panels):
    ax.plot(panel["month"], panel["count"])
    ax.set_xlabel("month")
    ax.set_title(f"strategy = {value}")
axes[0].set_ylabel("captures")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

${preamble}
${counted}

# without errorbar=None seaborn adds a 95 % confidence interval
# facet_kws=dict(sharey=False): each panel scales its y axis to its own data
g = sns.relplot(data, x="month", y="count", col="strategy", col_order=sorted(data["strategy"].dropna().unique()), facet_kws=dict(sharey=False), kind="line", errorbar=None)
g.set_ylabels("captures")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

${preamble}
${counted}

fig = px.line(data, x="month", y="count", facet_col="strategy", category_orders={"strategy": sorted(data["strategy"].dropna().unique())}, labels={"count": "captures"})
# matches=None: each panel its own y range (plotly express ties them to the first);
# showticklabels: label every one, not only the first
fig.update_yaxes(matches=None, showticklabels=True)
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

${preamble}

alt.Chart(captures).mark_line().encode(
    x="month:Q",
    y=alt.Y("count()", title="captures"),
    column="strategy:N",
).resolve_scale(y="independent")`
	}
};
