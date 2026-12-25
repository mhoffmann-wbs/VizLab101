// The Python the module shows. layers.test.ts runs it in .venv and pins what it prints and draws, and
// checks that `libraries` is exactly what the grammar engine writes for the fitted line on top of the
// points (layers.ts; plotly refuses the fit, so it has no panel).

const preamble = String.raw`captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60`;

const goldcrests = String.raw`captures = captures[captures["species"].isin(["GOLDC"])]`;

export default {
	/** matplotlib layers by zorder, not by the order of the calls. */
	zorder: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt

${preamble}
goldcrests = captures[captures["species"] == "GOLDC"]
slope, intercept = np.polyfit(goldcrests["hour"], goldcrests["mass_g"], 1)
ends = np.array([goldcrests["hour"].min(), goldcrests["hour"].max()])

fig, (left, right) = plt.subplots(1, 2, sharey=True, figsize=(9, 3.5), layout="constrained")
for ax in (left, right):
    # the line first, then the points: the points should end up on top
    ax.plot(ends, intercept + slope * ends, color="#d62728", linewidth=4)
    ax.set_xlabel("hour")
left.scatter(goldcrests["hour"], goldcrests["mass_g"], s=12)
right.scatter(goldcrests["hour"], goldcrests["mass_g"], s=12, zorder=3)
left.set_title("scatter called last")
right.set_title("scatter called last, zorder=3")
left.set_ylabel("mass_g")

for ax in (left, right):
    print(ax.get_title(), [(type(a).__name__, a.get_zorder()) for a in (*ax.lines, *ax.collections)])
plt.show()`,

	/** The fitted line on top of the points in three libraries: the engine's code. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import numpy as np

${preamble}
${goldcrests}

fig, ax = plt.subplots()
ax.scatter(captures["hour"], captures["mass_g"])
# the least-squares line y = intercept + slope · x, drawn from the first x to the last
slope, intercept = np.polyfit(captures["hour"], captures["mass_g"], 1)
ends = np.array([captures["hour"].min(), captures["hour"].max()])
ax.plot(ends, intercept + slope * ends, color="#d62728")
ax.set_xlabel("hour")
ax.set_ylabel("mass_g")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

${preamble}
${goldcrests}

# regplot draws the points and the least-squares line; ci=None: no band around the line
ax = sns.regplot(captures, x="hour", y="mass_g", ci=None, line_kws=dict(color="#d62728"))`,
		altair: String.raw`import pandas as pd
import altair as alt

${preamble}
${goldcrests}

base = alt.Chart(captures).encode(
    x=alt.X("hour:Q", scale=alt.Scale(zero=False)),
    y=alt.Y("mass_g:Q", scale=alt.Scale(zero=False)),
)
points = base.mark_point()
# transform_regression: the least-squares line y = a + b·x, over the x range of the data
line = base.transform_regression("hour", "mass_g").mark_line(color="#d62728")
# the first layer at the bottom, each later one on top
points + line`
	}
};
