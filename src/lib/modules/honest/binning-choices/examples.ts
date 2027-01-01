// The Python the module shows: the counts of 4 mm bins from each of their four starts (NumPy), the
// four histograms side by side as matplotlib draws them, and the honest histogram (2 mm bins from
// 58.5 mm, the choice named on the axis) in four libraries. binning-choices.test.ts runs every snippet
// in .venv and pins what the text says about them.

const SETUP = String.raw`import pandas as pd

captures = pd.read_csv("captures.csv")
birds = captures[captures["species"].isin(["WHITE", "LESWH"])]
wings = birds["wing_mm"]`;

const TITLE = 'Whitethroat wings: two humps with a dip at 67–68 mm';
const LABEL = 'wing_mm (2 mm bins from 58.5)';

export default {
	numbers: String.raw`${SETUP}

import numpy as np

print(len(wings), wings.min(), wings.max(), (wings % 1 == 0).all())

width = 4
for start in [58.5, 57.5, 56.5, 55.5]:
    counts, edges = np.histogram(wings, bins=np.arange(start, wings.max() + width, width))
    print(start, counts)`,

	/** The same width from its four starts, side by side. */
	starts: String.raw`${SETUP}

import numpy as np
import matplotlib.pyplot as plt

width = 4
fig, axes = plt.subplots(1, 4, figsize=(12, 3), sharey=True)
for ax, start in zip(axes, [58.5, 57.5, 56.5, 55.5]):
    ax.hist(wings, bins=np.arange(start, wings.max() + width, width))
    ax.set_title(f"{width} mm bins from {start}")
    ax.set_xlabel("wing_mm")
plt.show()`,

	/** The honest histogram in four libraries: 2 mm bins from 58.5, the choice on the axis. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import numpy as np
import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.hist(wings, bins=np.arange(58.5, 80, 2))
ax.set_xlabel("${LABEL}")
ax.set_ylabel("birds")
ax.set_title("${TITLE}")
plt.show()`,

		seaborn: String.raw`${SETUP}

import seaborn as sns

ax = sns.histplot(birds, x="wing_mm", binwidth=2, binrange=(58.5, 78.5))
ax.set(xlabel="${LABEL}", ylabel="birds", title="${TITLE}")`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.histogram(birds, x="wing_mm", labels={"wing_mm": "${LABEL}"},
                   title="${TITLE}")
fig.update_traces(xbins=dict(start=58.5, end=78.5, size=2))
fig.update_layout(yaxis_title="birds")
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

alt.Chart(birds).mark_bar().encode(
    x=alt.X("wing_mm:Q", bin=alt.Bin(step=2, anchor=58.5), title="${LABEL}"),
    y=alt.Y("count()", title="birds"),
).properties(title="${TITLE}")`
	}
};
