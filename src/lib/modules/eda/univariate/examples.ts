// The Python the module shows: one column at a time, the whole column as a histogram on a log axis
// and one strip per species, with every value measured against its species' median. univariate.test.ts
// runs it in .venv and pins the printed numbers, the flagged rows and both panels (through figspec).

export default {
	column: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

col = "mass_g"
k = 2
captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
captures = captures.merge(species[["code", "name"]], left_on="species", right_on="code")
print(captures[col].agg(["mean", "median", "skew"]).round(2))

# Each bird against the median of its own species
captures["ratio"] = captures[col] / captures.groupby("species")[col].transform("median")
suspects = captures[(captures["ratio"] > k) | (captures["ratio"] < 1 / k)]
print(suspects[["capture_id", "name", "wing_mm", "mass_g", "ratio"]].round(2).to_string(index=False))

# The species from the lowest median to the highest (ties stay in A–Z order)
order = captures.groupby("name")[col].median().sort_values(kind="stable").index

fig, axs = plt.subplots(1, 2, figsize=(11, 6), layout="constrained")
sns.histplot(captures, x=col, log_scale=True, ax=axs[0])
axs[0].set_title("The whole column")
sns.stripplot(captures, x=col, y="name", order=order, log_scale=True, size=2.5, alpha=0.5, ax=axs[1])
sns.stripplot(suspects, x=col, y="name", order=order, jitter=False, marker="D", size=7, color="C3", ax=axs[1])
axs[1].set_title("One row per species")`
};
