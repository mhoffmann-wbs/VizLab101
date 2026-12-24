// The Python the module shows. bars-start-at-zero.test.ts runs it in .venv, pins what it prints and the
// axis limits matplotlib picks, and checks that `libraries` is exactly what the grammar engine writes
// for `spec` (robins.ts).

export default {
	/** Bars from 0, bars cut at 16.5 g, and dots: three Axes, the same five means. */
	axes: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
robins = captures[(captures["species"] == "ROBIN") & (captures["mass_g"] < 100)]
robins = robins[robins["fat"] < 5]  # fat 5 and 6: only 7 birds
means = robins.groupby("fat")["mass_g"].mean()
print(means.round(2))
print("fat 4 / fat 0:", round(means[4] / means[0], 2))

fig, (left, middle, right) = plt.subplots(1, 3, figsize=(12, 4))
left.bar(means.index, means)
left.set_title("bars, as matplotlib draws them")
middle.bar(means.index, means)
middle.set_ylim(16.5, 20.5)
middle.set_title("bars cut at 16.5 g")
right.plot(means.index, means, "o")
right.set_title("dots, as matplotlib draws them")
for ax in (left, middle, right):
    ax.set_xlabel("fat")
left.set_ylabel("mass_g")
plt.show()`,

	/** One chart, four libraries: the mean mass per fat class as bars. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN"])]
captures = captures[captures["mass_g"] < 100]
captures = captures[captures["fat"] < 5]

values = captures.groupby("fat")["mass_g"].mean()

fig, ax = plt.subplots()
ax.bar(values.index.astype(str), values.values)
ax.set_xlabel("fat")
ax.set_ylabel("mass_g")
ax.set_title("Mean mass of robins by fat score")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN"])]
captures = captures[captures["mass_g"] < 100]
captures = captures[captures["fat"] < 5]

# seaborn orders categories as they appear in the data: sort them
# without errorbar=None seaborn adds a 95 % confidence interval
ax = sns.barplot(captures, x="fat", y="mass_g", estimator="mean", errorbar=None, order=sorted(captures["fat"].dropna().unique()))
ax.set_title("Mean mass of robins by fat score")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN"])]
captures = captures[captures["mass_g"] < 100]
captures = captures[captures["fat"] < 5]
data = captures.groupby("fat", as_index=False)["mass_g"].mean()

fig = px.bar(data, x="fat", y="mass_g", title="Mean mass of robins by fat score")
fig.update_xaxes(type="category")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")
captures = captures[captures["species"].isin(["ROBIN"])]
captures = captures[captures["mass_g"] < 100]
captures = captures[captures["fat"] < 5]

alt.Chart(captures).mark_bar().encode(
    x="fat:O",
    y=alt.Y("mean(mass_g):Q", title="mass_g"),
).properties(title="Mean mass of robins by fat score")`
	}
};
