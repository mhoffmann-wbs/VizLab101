// The Python the module shows. figure-and-axes.test.ts runs it in .venv and pins what it prints, and
// checks the lesson's layout (anatomy.ts) against the same figure at every size and dpi.

export default {
	/** The lesson's figure, then what it is made of: sizes, the Axes' place, the artists inside. */
	anatomy: String.raw`from collections import Counter
import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)

fig, ax = plt.subplots(figsize=(6.4, 4.8), dpi=100)  # matplotlib's defaults, written out
for strategy in months.columns:
    ax.plot(months.index, months[strategy], label=strategy)
ax.set_title("Captures per month, 2026")
ax.set_xlabel("month")
ax.set_ylabel("captures")
ax.legend(title="strategy", loc="upper left")

fig.draw_without_rendering()  # lay out the text, so every artist knows its size
w, h = fig.get_size_inches()
print(f"{type(fig).__name__}: {w} x {h} in at {fig.dpi:.0f} dpi = {w * fig.dpi:.0f} x {h * fig.dpi:.0f} px")
left, bottom, width, height = ax.get_position().bounds
print(f"{type(ax).__name__}: left {left:.3f}, bottom {bottom:.3f}, width {width:.3f}, height {height:.3f}")
print("inside the Axes:", dict(Counter(type(a).__name__ for a in ax.get_children())))
x0, x1 = ax.get_xlim()
print("x ticks:", [int(t) for t in ax.get_xticks() if x0 <= t <= x1])
print("y label inside the figure:", ax.yaxis.label.get_window_extent().x0 >= 0)
plt.show()`
};
