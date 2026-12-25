// The Python the module shows. scales.test.ts runs it in .venv and pins what it prints and draws,
// and checks that `libraries` is exactly what the grammar engine writes for the log scale without
// the 0 km bird (scales.ts).

export default {
	/** matplotlib keeps the scale as an object: transData is the function from data to pixels. */
	transform: String.raw`import pandas as pd
import matplotlib.pyplot as plt

recoveries = pd.read_csv("recoveries.csv")

fig, ax = plt.subplots()
ax.scatter(recoveries["distance_km"], recoveries["days"])
ax.set_xlabel("distance_km")
ax.set_ylabel("days")
ax.set_xscale("log")

# the scale is a function: transData turns a point in data units into pixels in the figure
print("scale:", ax.get_xscale(), "limits:", [round(v, 2) for v in ax.get_xlim()])
for km in [0, 1, 10, 100, 1000, 5750]:
    x, y = ax.transData.transform((km, 0))
    print(f"{km:>5} km → x = {x:.0f} px")
plt.show()`,

	/** The log scale without the 0 km bird in four libraries: the engine's code. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

recoveries = pd.read_csv("recoveries.csv")
recoveries = recoveries[recoveries["distance_km"] > 0]

fig, ax = plt.subplots()
ax.scatter(recoveries["distance_km"], recoveries["days"])
ax.set_xlabel("distance_km")
ax.set_ylabel("days")
ax.set_xscale("log")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

recoveries = pd.read_csv("recoveries.csv")
recoveries = recoveries[recoveries["distance_km"] > 0]

ax = sns.scatterplot(recoveries, x="distance_km", y="days")
ax.set(xscale="log")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

recoveries = pd.read_csv("recoveries.csv")
recoveries = recoveries[recoveries["distance_km"] > 0]

fig = px.scatter(recoveries, x="distance_km", y="days", log_x=True)
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

recoveries = pd.read_csv("recoveries.csv")
recoveries = recoveries[recoveries["distance_km"] > 0]

alt.Chart(recoveries).mark_point().encode(
    x=alt.X("distance_km:Q", scale=alt.Scale(type="log")),
    y="days:Q",
)`
	}
};
