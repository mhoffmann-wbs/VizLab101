// The Python the module shows. styling-rcparams.test.ts runs it in .venv and pins what it prints;
// the lesson's own panel holds `code(…)` from styles.ts for the chosen state.

const preamble = String.raw`import pandas as pd
import matplotlib as mpl
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)`;

export default {
	preamble,

	/** A style sheet is a dict of rcParams; `plt.style.context` sets it for a with block only. */
	library: String.raw`${preamble}

ggplot = mpl.style.library["ggplot"]
print(f"ggplot sets {len(ggplot)} of {len(mpl.rcParams)} rcParams")
for key in ["axes.facecolor", "axes.grid", "grid.color", "axes.titlesize"]:
    print(f"{key}: {mpl.rcParams[key]!r} -> {ggplot[key]!r}")

with plt.style.context("ggplot"):
    print("inside the with block:", mpl.rcParams["axes.facecolor"])
    fig, ax = plt.subplots(figsize=(6.4, 3.6))
    for strategy in months.columns:
        ax.plot(months.index, months[strategy], label=strategy)
    ax.set_title("Captures per month, 2026")
    ax.legend(title="strategy", loc="upper left")
print("after it:", mpl.rcParams["axes.facecolor"])
plt.show()`,

	/** The style set after `plt.subplots`: what each artist got. */
	late: String.raw`${preamble}

fig, ax = plt.subplots(figsize=(6.4, 4.8))
plt.style.use("fivethirtyeight")
for strategy in months.columns:
    ax.plot(months.index, months[strategy], label=strategy)
ax.set_title("Captures per month, 2026")
ax.legend(title="strategy", loc="upper left")

line = ax.get_lines()[0]
print("Axes background:", mpl.colors.to_hex(ax.get_facecolor()))
print("grid:", ax.xaxis.get_gridlines()[0].get_visible())
print("first line:", mpl.colors.to_hex(line.get_color()), "width", line.get_linewidth())
print("tick labels:", ax.xaxis.get_ticklabels()[0].get_fontsize(), "pt")
print("title:", round(ax.title.get_fontsize(), 2), "pt")
plt.show()`
};
