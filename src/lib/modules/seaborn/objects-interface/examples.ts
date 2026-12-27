// The Python the module shows below the lesson (the lesson's own panel runs `code(state)` from
// objects.ts). objects-interface.test.ts runs both in .venv and pins what they print and draw.

const DATA = String.raw`captures = pd.read_csv("captures.csv")
blackcaps = captures[captures["species"] == "BLACA"]`;

export default {
	/** A Plot is a spec: each method returns a new one, so a base can branch; facet and label it. */
	branch: String.raw`import pandas as pd
import seaborn.objects as so

${DATA}

base = so.Plot(blackcaps, x="wing_mm", y="mass_g")
dots = base.add(so.Dots(), so.Jitter(x=.5))
print(dots is base)

(
    dots
    .add(so.Line(), so.Agg())
    .facet(col="sex")
    .label(x="wing (mm)", y="mass (g)")
)`,

	/** `.on(ax)` draws into an Axes you made: two Plots side by side, in matplotlib's own look. */
	on: String.raw`import matplotlib.pyplot as plt
import pandas as pd
import seaborn.objects as so

${DATA}

fig, (left, right) = plt.subplots(1, 2, figsize=(9, 4), sharey=True)
so.Plot(blackcaps, x="wing_mm", y="mass_g").add(so.Dots(), so.Jitter(x=.5)).on(left).plot()
(
    so.Plot(blackcaps, x="fat", y="mass_g")
    .add(so.Dots(), so.Jitter(x=.5))
    .add(so.Line(), so.Agg())
    .on(right)
    .plot()
)
[line] = right.lines
print(pd.Series(line.get_ydata(), index=line.get_xdata()).round(2))`
};
