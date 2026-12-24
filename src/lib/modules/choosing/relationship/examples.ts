// The Python the module shows. relationship.test.ts runs it in .venv and pins what it prints and draws
// against birds.ts (the numbers the lesson's hand-built chart uses), and checks that `scatter` is exactly
// what the grammar engine writes for `spec`.

export default {
	/** One line through all birds, then one line per species: seaborn's regplot, without the band. */
	lines: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv")
birds = captures[captures["species"].isin(["ROBIN", "REDST"])]
birds = birds[birds["mass_g"] < 100]  # drop the 192 g robin: a decimal slip

print("all birds:", round(birds["wing_mm"].corr(birds["mass_g"]), 2))
for name, group in birds.groupby("species"):
    print(name, round(group["wing_mm"].corr(group["mass_g"]), 2))

fig, (left, right) = plt.subplots(1, 2, sharey=True, figsize=(9, 4))
sns.regplot(birds, x="wing_mm", y="mass_g", ci=None, ax=left)
left.set_title("one line for all birds")
for (name, group), marker in zip(birds.groupby("species"), ["^", "o"]):
    sns.regplot(group, x="wing_mm", y="mass_g", ci=None, marker=marker, label=name, ax=right)
right.set_title("one line per species")
right.legend()
plt.show()`,

	/** The scatter coloured by species, four libraries: what the grammar engine writes for `spec`. */
	scatter: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

fig, ax = plt.subplots()
for name, group in captures.groupby("species"):
    ax.scatter(group["wing_mm"], group["mass_g"], label=name)
ax.set_xlabel("wing_mm")
ax.set_ylabel("mass_g")
ax.legend(title="species")
ax.set_title("Wing and mass of robins and redstarts")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

ax = sns.scatterplot(captures, x="wing_mm", y="mass_g", hue="species")
ax.set_title("Wing and mass of robins and redstarts")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

fig = px.scatter(captures, x="wing_mm", y="mass_g", color="species", title="Wing and mass of robins and redstarts")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN", "REDST"])]
captures = captures[captures["mass_g"] < 100]

alt.Chart(captures).mark_point().encode(
    x=alt.X("wing_mm:Q", scale=alt.Scale(zero=False)),
    y=alt.Y("mass_g:Q", scale=alt.Scale(zero=False)),
    color="species:N",
).properties(title="Wing and mass of robins and redstarts")`
	}
};
