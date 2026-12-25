// The Python the module shows. coordinates.test.ts runs it in .venv and pins what it prints and draws,
// and checks that `libraries` is exactly what the grammar engine writes for the compass rose
// (coordinates.ts; seaborn draws on Cartesian axes only, so it has no panel).

const preamble = String.raw`weather = pd.read_csv("weather.csv")`;

export default {
	/** In matplotlib the coordinate system belongs to the Axes: the same bar call, two Axes. */
	sameCall: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

${preamble}
compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]
days = weather["wind_dir"].value_counts().reindex(compass)
print(days.to_dict())

angles = np.arange(8) * 2 * np.pi / 8  # 0, 45°, 90°, … in radians
fig = plt.figure(figsize=(9, 4), layout="constrained")
left = fig.add_subplot(1, 2, 1)
right = fig.add_subplot(1, 2, 2, projection="polar")
for ax in (left, right):
    # the same call on both Axes: x = the angles, height = the days
    ax.bar(angles, days.values, width=2 * np.pi / 8)
    ax.set_xticks(angles, labels=compass)
right.set_theta_zero_location("N")
right.set_theta_direction(-1)

for ax in (left, right):
    x0, x1 = ax.get_xlim()
    y0, y1 = ax.get_ylim()
    print(f"{type(ax).__name__}: x {x0:.2f} to {x1:.2f}, y {y0:.2f} to {y1:.2f}")
plt.show()`,

	/** The compass rose in three libraries: the engine's code. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import numpy as np

${preamble}

values = weather.groupby("wind_dir").size().reindex(["N", "NE", "E", "SE", "S", "SW", "W", "NW"])

# one equal sector per wind_dir: the first centred on north, the others clockwise
angles = np.arange(len(values)) * 2 * np.pi / len(values)
fig, ax = plt.subplots(subplot_kw=dict(projection="polar"))
ax.bar(angles, values.values, width=2 * np.pi / len(values))
ax.set_theta_zero_location("N")  # angle 0 at the top (matplotlib’s is on the right)
ax.set_theta_direction(-1)  # clockwise (matplotlib’s goes counterclockwise)
ax.set_xticks(angles, labels=values.index)
plt.show()`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

${preamble}
data = weather.groupby("wind_dir").size().reset_index(name="count")

# bar_polar: one equal sector per category, the first centred on north, the others clockwise
fig = px.bar_polar(data, theta="wind_dir", r="count", category_orders={"wind_dir": ["N", "NE", "E", "SE", "S", "SW", "W", "NW"]})
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt
import math

${preamble}

# one equal sector per wind_dir, clockwise from north. Vega-Lite starts the first one at north:
# turn the range back by half a sector (there are 8), so each wedge is centred on its angle
half = math.pi / 8
base = alt.Chart(weather).encode(
    theta=alt.Theta("wind_dir:N", sort=["N", "NE", "E", "SE", "S", "SW", "W", "NW"], scale=alt.Scale(range=[-half, 2 * math.pi - half])),
    radius="count():Q",
)
# Vega-Lite draws no polar axes: a text layer names each wedge, just past its end
wedges = base.mark_arc()
labels = base.mark_text(radiusOffset=12).encode(text="wind_dir:N")
wedges + labels`
	}
};
