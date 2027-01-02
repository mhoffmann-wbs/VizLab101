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
plt.show()`,

	/** The second example: the same daily line with three ways of writing the dates. */
	dates: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import matplotlib.dates as mdates

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.set_index("caught_at").resample("D").size()

fig, axs = plt.subplots(3, 1, figsize=(6.4, 7), layout="constrained")
for ax in axs:
    ax.plot(daily.index, daily.values)

axs[0].set_title("defaults")
axs[1].set_title("MonthLocator, DateFormatter('%b')")
axs[1].xaxis.set_major_locator(mdates.MonthLocator())
axs[1].xaxis.set_major_formatter(mdates.DateFormatter("%b"))
axs[2].set_title("ConciseDateFormatter")
locator = mdates.AutoDateLocator()
axs[2].xaxis.set_major_locator(locator)
axs[2].xaxis.set_major_formatter(mdates.ConciseDateFormatter(locator))

fig.draw_without_rendering()  # place the ticks
for ax in axs:
    axis = ax.xaxis
    print(type(axis.get_major_locator()).__name__, type(axis.get_major_formatter()).__name__)
    print("  ", [t.get_text() for t in ax.get_xticklabels()], repr(axis.get_offset_text().get_text()))
first = axs[0].get_xticks()[0]
print(first, mdates.num2date(first).strftime("%Y-%m-%d"))
plt.show()`,

	/** Percent labels on the cumulative share, and what turning the x labels does to their width. */
	share: String.raw`import pandas as pd
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
daily = captures.set_index("caught_at").resample("D").size()
share = daily.cumsum() / daily.sum()  # the fraction of the season's captures so far

fig, ax = plt.subplots(figsize=(6.4, 3.6))
ax.plot(share.index, share.values)
ax.yaxis.set_major_formatter(PercentFormatter(xmax=1))  # 1.0 is 100 %
ax.set_title("Share of the season's captures so far, 2026")

fig.draw_without_rendering()
label = ax.get_xticklabels()[0]
print("y labels:", [t.get_text() for t in ax.get_yticklabels()])
print("x labels:", [t.get_text() for t in ax.get_xticklabels()])
print(f"flat: {label.get_window_extent().width * 72 / fig.dpi:.1f} pt wide")

ax.tick_params(axis="x", rotation=45)
fig.draw_without_rendering()
print(f"turned: {label.get_window_extent().width * 72 / fig.dpi:.1f} pt wide")
plt.show()`
};
