// The Python the module shows. subplots-layout.test.ts runs it in .venv and pins what it prints
// against the lesson's layout (layout.ts). Pyodide measures text a little differently from .venv
// (titles come out about 1.4 pt lower), so the snippets print whether title and x label overlap, not
// the space between them in points. Positions without an engine are the same in both; with
// constrained layout the browser's can differ in the third decimal (0.959 instead of 0.956).

const preamble = String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
per_month = captures.groupby(captures["caught_at"].dt.month).size()
per_hour = captures.groupby(captures["caught_at"].dt.hour).size()
per_net = captures.groupby("net_id").size()`;

const draw = String.raw`axd["season"].plot(per_month.index, per_month.values)
axd["season"].set(title="Captures per month", xlabel="month", ylabel="captures")
axd["wings"].hist(captures["wing_mm"], bins=40)
axd["wings"].set(title="Wing length", xlabel="wing (mm)", ylabel="birds")
axd["nets"].barh(per_net.index, per_net.values)
axd["nets"].set(title="Captures per net", xlabel="captures", ylabel="net")
axd["hours"].bar(per_hour.index, per_hour.values)
axd["hours"].set(title="Captures per hour", xlabel="hour (UTC)", ylabel="captures")`;

const report = String.raw`fig.draw_without_rendering()  # lay the figure out, as drawing it would
for name in axd:
    x0, y0, x1, y1 = axd[name].get_position().extents
    print(f"{name:7} x {x0:.3f} to {x1:.3f}, y {y0:.3f} to {y1:.3f}")

# does the lower row's title reach up into the upper row's x label?
title = axd["nets"].title.get_window_extent()
xlabel = axd["season"].xaxis.label.get_window_extent()
print("title runs into the x label:", title.y1 > xlabel.y0)
plt.show()`;

const mosaic = (layout: string) => String.raw`fig, axd = plt.subplot_mosaic(
    [["season", "wings"],
     ["nets", "hours"]],
    figsize=(8, 6),${layout}
)`;

export default {
	preamble,

	/** No layout engine: the grid at matplotlib's default fractions. */
	none: String.raw`${preamble}

${mosaic('')}
${draw}

${report}`,

	/** The same figure with constrained layout. */
	constrained: String.raw`${preamble}

${mosaic('\n    layout="constrained",')}
${draw}

${report}`,

	/** plt.subplots hands back an array of Axes, subplot_mosaic a dict; a span covers two cells. */
	grid: String.raw`import matplotlib.pyplot as plt

fig, axs = plt.subplots(2, 2, layout="constrained")
print(type(axs).__name__, axs.shape)
print(axs[1, 0].get_subplotspec().rowspan, axs[1, 0].get_subplotspec().colspan)

fig, axd = plt.subplot_mosaic([["season", "season"],
                               ["wings", "nets"]], layout="constrained")
print(list(axd))
print(axd["season"].get_subplotspec().rowspan, axd["season"].get_subplotspec().colspan)`
};
