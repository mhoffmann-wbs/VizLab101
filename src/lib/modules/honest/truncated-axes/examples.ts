// The Python the module shows: the monthly means in three units with the ratio and the difference of
// July and April, the same means as a line, an area and bars as matplotlib draws them, and the honest
// chart (a line on an axis that fits the data) in four libraries. truncated-axes.test.ts runs every
// snippet in .venv and pins what the text says about them.

const SETUP = String.raw`import calendar
import pandas as pd

weather = pd.read_csv("weather.csv", parse_dates=["date"])
temps = (
    weather.groupby(weather["date"].dt.month)["temp_c"].mean()
    .rename(index=lambda m: calendar.month_abbr[m])
    .rename_axis("month")
)`;

const TITLE = 'Mean temperature per month, Skerryholm 2026';

export default {
	numbers: String.raw`${SETUP}

units = pd.DataFrame({
    "C": temps,
    "F": temps * 9 / 5 + 32,
    "K": temps + 273.15,
})
print(units.round(1))
print("Jul / Apr:", (units.loc["Jul"] / units.loc["Apr"]).round(2).to_dict())
print("Jul - Apr:", (units.loc["Jul"] - units.loc["Apr"]).round(1).to_dict())`,

	/** The same twelve means three times: line, area, bars, each with matplotlib's own y axis. */
	marks: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, (left, middle, right) = plt.subplots(1, 3, figsize=(13, 3.5))
left.plot(temps.index, temps)
left.set_title("line")
middle.fill_between(temps.index, temps)
middle.set_title("area (fill_between)")
right.bar(temps.index, temps)
right.set_title("bars")
for ax in (left, middle, right):
    ax.tick_params(axis="x", labelsize=8)
left.set_ylabel("temp_c")
plt.show()`,

	/** The honest chart in four libraries: a line, on an axis that fits the data. */
	libraries: {
		matplotlib: String.raw`${SETUP}

import matplotlib.pyplot as plt

fig, ax = plt.subplots()
ax.plot(temps.index, temps, marker="o")
ax.set_ylabel("temp_c")
ax.set_title("${TITLE}")
plt.show()`,

		seaborn: String.raw`${SETUP}

import seaborn as sns

ax = sns.lineplot(temps.reset_index(), x="month", y="temp_c", marker="o")
ax.set_title("${TITLE}")`,

		plotly: String.raw`${SETUP}

import plotly.express as px

fig = px.line(temps.reset_index(), x="month", y="temp_c", markers=True,
              title="${TITLE}")
fig.show()`,

		altair: String.raw`${SETUP}

import altair as alt

alt.Chart(temps.reset_index()).mark_line(point=True).encode(
    x=alt.X("month:N", sort=None),
    y=alt.Y("temp_c:Q", scale=alt.Scale(zero=False)),
).properties(title="${TITLE}")`
	}
};
