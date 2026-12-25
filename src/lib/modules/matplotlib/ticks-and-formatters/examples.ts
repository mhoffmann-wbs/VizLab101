// The Python the module shows. ticks-and-formatters.test.ts runs it in .venv and pins what it
// prints; the lesson's own panel holds `code(…)` from axis.ts for the chosen state.

const preamble = String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)`;

const plot = String.raw`fig, ax = plt.subplots(figsize=(6.4, 3.6))
for strategy in months.columns:
    ax.plot(months.index, months[strategy], label=strategy)`;

export default {
	preamble,

	/** Each axis has a locator and a formatter; the locator returns a tick past each end of the view. */
	objects: String.raw`${preamble}

${plot}
fig.draw_without_rendering()  # place the ticks

for axis in [ax.xaxis, ax.yaxis]:
    print(type(axis.get_major_locator()).__name__, type(axis.get_major_formatter()).__name__)
x0, x1 = ax.get_xlim()
print(f"x view: {x0:.1f} to {x1:.1f}")
print("x ticks:", [int(t) for t in ax.get_xticks()])
print("y labels:", [t.get_text() for t in ax.get_yticklabels()])
plt.show()`,

	/** set_xticklabels alone: nine names on eleven ticks, from the hidden one at 2. */
	shifted: String.raw`${preamble}
names = ["Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov"]

${plot}
ax.set_xticklabels(names)
fig.draw_without_rendering()

x0, x1 = ax.get_xlim()
for tick, label in zip(ax.get_xticks(), ax.get_xticklabels()):
    seen = "" if x0 <= tick <= x1 else "  (outside the view)"
    print(int(tick), repr(label.get_text()) + seen)
plt.show()`
};
