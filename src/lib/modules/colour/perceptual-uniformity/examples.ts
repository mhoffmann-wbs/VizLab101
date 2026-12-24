// The Python the module shows. perceptual-uniformity.test.ts runs it in .venv, pins what it prints
// and the lightness it computes (against temperature.ts), and checks that `libraries` is exactly what
// the grammar engine writes for `spec` (temperature.ts).

export default {
	/** The calendar in jet and in viridis, and the lightness (L*) along both maps. */
	two: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

weather = pd.read_csv("weather.csv", parse_dates=["date"])
weather["month"] = weather["date"].dt.month
weather["day"] = weather["date"].dt.day
calendar = weather.pivot_table(index="month", columns="day", values="temp_c")
print("coldest:", weather["temp_c"].min(), "warmest:", weather["temp_c"].max())


def lightness(cmap):
    """CIELAB L* (0 black to 100 white) of a colormap's 256 colours, as a screen shows them."""
    rgb = np.round(cmap(np.linspace(0, 1, 256))[:, :3] * 255) / 255  # 8-bit red, green, blue
    linear = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    y = linear @ [0.2126729, 0.7151522, 0.0721750]  # relative luminance
    return np.where(y > 216 / 24389, 116 * np.cbrt(y) - 16, 24389 / 27 * y)


fig, (top, middle, bottom) = plt.subplots(3, 1, figsize=(9, 10))
for ax, name in [(top, "jet"), (middle, "viridis")]:
    image = ax.imshow(calendar, cmap=name, aspect="auto")
    fig.colorbar(image, ax=ax, label="temp_c")
    ax.set_title(f'cmap="{name}"')
    ax.set_yticks(range(12), labels=calendar.index)
    ax.set_ylabel("month")
middle.set_xticks([0, 4, 9, 14, 19, 24, 29], labels=[1, 5, 10, 15, 20, 25, 30])
middle.set_xlabel("day of the month")
top.set_xticks([])

temps = np.linspace(weather["temp_c"].min(), weather["temp_c"].max(), 256)
for name in ["jet", "viridis"]:
    L = pd.Series(lightness(plt.colormaps[name]), index=temps)  # L* by temperature
    bottom.plot(L.index, L, label=name)
    print(f"{name}: L* from {L.iloc[0]:.0f} to {L.iloc[-1]:.0f}, highest {L.max():.0f} at {L.idxmax():.1f} °C")
bottom.set_xlabel("temp_c")
bottom.set_ylabel("lightness L*")
bottom.legend()
plt.show()`,

	/** The calendar in four libraries, in viridis. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

weather = pd.read_csv("weather.csv", parse_dates=["date"])
weather["month"] = weather["date"].dt.month
weather["day"] = weather["date"].dt.day

table = weather.pivot_table(index="month", columns="day", values="temp_c", aggfunc="mean")

fig, ax = plt.subplots()
image = ax.imshow(table, aspect="auto", cmap="viridis")
ax.set_xticks(range(len(table.columns)), labels=table.columns)
ax.set_yticks(range(len(table.index)), labels=table.index)
ax.set_xlabel("day")
ax.set_ylabel("month")
fig.colorbar(image, ax=ax, label="temp_c")
ax.set_title("Temperature 2026")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

weather = pd.read_csv("weather.csv", parse_dates=["date"])
weather["month"] = weather["date"].dt.month
weather["day"] = weather["date"].dt.day
table = weather.pivot_table(index="month", columns="day", values="temp_c", aggfunc="mean")

ax = sns.heatmap(table, cmap="viridis", xticklabels=True, cbar_kws={"label": "temp_c"})
ax.set_title("Temperature 2026")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

weather = pd.read_csv("weather.csv", parse_dates=["date"])
weather["month"] = weather["date"].dt.month
weather["day"] = weather["date"].dt.day
table = weather.pivot_table(index="month", columns="day", values="temp_c", aggfunc="mean")

fig = px.imshow(table, aspect="auto", color_continuous_scale="viridis", labels={"x": "day", "y": "month", "color": "temp_c"}, title="Temperature 2026")
fig.update_xaxes(type="category")  # numbers as categories, not a number line
fig.update_yaxes(type="category")  # numbers as categories, not a number line
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

weather = pd.read_csv("weather.csv", parse_dates=["date"])
weather["month"] = weather["date"].dt.month
weather["day"] = weather["date"].dt.day

alt.Chart(weather).mark_rect().encode(
    x="day:O",
    y="month:O",
    color=alt.Color("mean(temp_c):Q", scale=alt.Scale(scheme="viridis"), title="temp_c"),
).properties(title="Temperature 2026")`
	}
};
