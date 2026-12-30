// The Python the module shows: the correlation matrix of five columns as seaborn's heatmap (each bird
// against its species), a pair plot of three of them with the strategy as hue, and fat and the hour
// fitted together. multivariate.test.ts runs it in .venv and pins the numbers and both figures.

export default {
	many: String.raw`import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60
captures["day"] = captures["caught_at"].dt.dayofyear

# Without the five errors, each bird with its species' strategy and against its species' median
errors = captures["capture_id"].isin([538, 1336, 1706, 2278, 3337])
birds = captures[~errors].merge(species[["code", "strategy"]], left_on="species", right_on="code")
median = birds.groupby("species")[["wing_mm", "mass_g"]].transform("median")
birds["relative_wing"] = birds["wing_mm"] / median["wing_mm"]
birds["relative_mass"] = birds["mass_g"] / median["mass_g"]

corr = birds[["relative_wing", "relative_mass", "fat", "hour", "day"]].corr()
fig, ax = plt.subplots(figsize=(6, 5), layout="constrained")
sns.heatmap(corr, annot=True, fmt=".2f", vmin=-1, vmax=1, cmap="RdBu", square=True, ax=ax)
ax.set_title("Each bird against its species")

sns.pairplot(birds, vars=["relative_mass", "fat", "hour"], hue="strategy", corner=True,
             plot_kws={"s": 6, "alpha": 0.4})

# Fat and the hour at once: relative_mass = a + b·fat + c·hour
X = np.column_stack([np.ones(len(birds)), birds["fat"], birds["hour"]])
a, b, c = np.linalg.lstsq(X, birds["relative_mass"])[0]
print(f"per fat class: {b:+.2%}, per hour: {c:+.2%}")`
};
