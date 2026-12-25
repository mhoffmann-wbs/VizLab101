// The Python the module shows. data-aesthetics-marks.test.ts runs it in .venv and pins what it prints
// and draws, and checks that `libraries` is exactly what the grammar engine writes for the lesson's
// start (grammar.ts).

export default {
	/** The three parts of the grammar in Altair, and the chart as the data it really is: a spec. */
	grammar: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["GOLDC", "BLACA", "REDWI"])]

chart = alt.Chart(captures).mark_point().encode(  # data, then the mark
    x="wing_mm:Q",  # encodings: which column drives which channel, and its type
    y="mass_g:Q",
    color="species:N",
)

spec = chart.to_dict()  # the Vega-Lite spec Altair writes: no picture yet
print("mark:", spec["mark"])
print("encoding:", spec["encoding"])
print("rows:", len(spec["datasets"][spec["data"]["name"]]))
chart`,

	/** The lesson's start in four libraries: the engine's code for `specOf(START)`. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["GOLDC", "BLACA", "REDWI"])]

fig, ax = plt.subplots()
for name, group in captures.groupby("species"):
    ax.scatter(group["wing_mm"], group["mass_g"], label=name)
ax.set_xlabel("wing_mm")
ax.set_ylabel("mass_g")
ax.legend(title="species")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["GOLDC", "BLACA", "REDWI"])]

ax = sns.scatterplot(captures, x="wing_mm", y="mass_g", hue="species")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["GOLDC", "BLACA", "REDWI"])]

# above 1,000 points plotly express switches to WebGL; SVG works in every browser
fig = px.scatter(captures, x="wing_mm", y="mass_g", color="species", render_mode="svg")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["GOLDC", "BLACA", "REDWI"])]

alt.Chart(captures).mark_point().encode(
    x="wing_mm:Q",
    y="mass_g:Q",
    color="species:N",
)`
	}
};
