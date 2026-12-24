// The Python the module shows. contrast-and-labels.test.ts runs it in .venv and pins what it prints and
// draws (against cells.ts), and checks that `libraries` is exactly what the grammar engine writes for
// `spec` (cells.ts).

export default {
	/** The heatmap with every count in its cell, the text colour chosen by contrast; each rule's count. */
	contrast: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]
table = pd.crosstab(captures["net_id"], captures["month"])


def luminance(rgb):
    """Relative luminance (WCAG 2) of sRGB colours, channels 0-1: 0 for black, 1 for white."""
    linear = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return linear @ [0.2126, 0.7152, 0.0722]


def contrast(a, b):
    """Contrast ratio (WCAG 2) of two luminances: 1 (none) to 21 (black on white)."""
    return (np.maximum(a, b) + 0.05) / (np.minimum(a, b) + 0.05)


fig, ax = plt.subplots(figsize=(6, 6))
image = ax.imshow(table, aspect="auto", cmap="viridis")
cell = luminance(image.cmap(image.norm(table.to_numpy()))[..., :3])

# every label in black, every label in white, or the better of the two for each cell
on_black = contrast(cell, 0.0)
on_white = contrast(cell, 1.0)
better = np.maximum(on_black, on_white)
for name, ratio in [("black", on_black), ("white", on_white), ("the better one", better)]:
    print(f"{name}: {(ratio < 4.5).sum()} of {ratio.size} labels below 4.5:1, worst {ratio.min():.2f}:1")

for (i, j), value in np.ndenumerate(table.to_numpy()):
    color = "black" if on_black[i, j] > on_white[i, j] else "white"
    ax.text(j, i, value, ha="center", va="center", color=color)
ax.set_xticks(range(len(table.columns)), labels=table.columns)
ax.set_yticks(range(len(table.index)), labels=table.index)
ax.set_xlabel("month")
fig.colorbar(image, ax=ax, label="captures")
ax.set_title("Captures per net and month")
plt.show()`,

	/** The labelled heatmap in four libraries: seaborn and plotly.js pick the text colour themselves. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import numpy as np

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]

table = pd.crosstab(captures["net_id"], captures["month"])

fig, ax = plt.subplots()
image = ax.imshow(table, aspect="auto", cmap="viridis")
ax.set_xticks(range(len(table.columns)), labels=table.columns)
ax.set_yticks(range(len(table.index)), labels=table.index)
ax.set_xlabel("month")
ax.set_ylabel("net_id")
fig.colorbar(image, ax=ax, label="captures")

# each cell’s value in black or white, whichever contrasts more with the cell: black above
# a relative luminance (WCAG) of 0.179, white below
rgb = image.cmap(image.norm(table.to_numpy()))[..., :3]
linear = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
luminance = linear @ [0.2126, 0.7152, 0.0722]
for (i, j), value in np.ndenumerate(table.to_numpy()):
    color = "black" if luminance[i, j] > 0.179 else "white"
    ax.text(j, i, value, ha="center", va="center", color=color)
ax.set_title("Captures per net and month")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]
table = pd.crosstab(captures["net_id"], captures["month"])

# annot: seaborn writes each value, in dark grey or white by the cell’s luminance
ax = sns.heatmap(table, cmap="viridis", annot=True, fmt="d", cbar_kws={"label": "captures"})
ax.set_title("Captures per net and month")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]
table = pd.crosstab(captures["net_id"], captures["month"])

# text_auto: plotly.js writes each value, in white or dark grey, whichever contrasts more
fig = px.imshow(table, text_auto=True, aspect="auto", color_continuous_scale="viridis", labels={"x": "month", "y": "net_id", "color": "captures"}, title="Captures per net and month")
fig.update_xaxes(type="category")  # numbers as categories, not a number line
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
captures = captures[captures["month"].isin([4, 5, 6, 7, 8, 9])]

base = alt.Chart(captures).transform_aggregate(
    captures="count()", groupby=["month", "net_id"]
).encode(
    x="month:O",
    y="net_id:N",
)
cells = base.mark_rect().encode(
    color=alt.Color("captures:Q", scale=alt.Scale(scheme="viridis"), title="captures"),
)
# each cell’s value in black or white, whichever contrasts more with the cell: black above
# a relative luminance (WCAG) of 0.179, white below; Vega reads the cell’s colour off the scale
labels = base.mark_text().encode(
    text="captures:Q",
    color=alt.condition("luminance(scale('color', datum.captures)) > 0.179", alt.value("black"), alt.value("white")),
)
(cells + labels).properties(title="Captures per net and month")`
	}
};
