// The Python the module shows: three pairs in one figure (wing and mass with the five errors marked;
// relative mass by fat and by hour, as means per x with seaborn's regplot) and the numbers behind
// them. bivariate.test.ts runs it in .venv and pins the printed numbers and the three panels.

export default {
	pairs: String.raw`import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["hour"] = captures["caught_at"].dt.hour + captures["caught_at"].dt.minute / 60

# The five values found in the last module: four decimal slips and one swap
errors = captures["capture_id"].isin([538, 1336, 1706, 2278, 3337])
birds = captures[~errors].copy()
birds["relative_mass"] = birds["mass_g"] / birds.groupby("species")["mass_g"].transform("median")

print(birds[["mass_g", "relative_mass"]].corrwith(birds["fat"]).round(2))
print(birds.groupby("fat")[["mass_g", "relative_mass"]].mean().round(2))
print("relative mass per hour:", np.polyfit(birds["hour"], birds["relative_mass"], 1).round(4))

fig, axs = plt.subplots(1, 3, figsize=(13, 4.2), layout="constrained")
sns.scatterplot(captures, x="wing_mm", y="mass_g", s=8, alpha=0.4, ax=axs[0])
sns.scatterplot(captures[errors], x="wing_mm", y="mass_g", marker="D", s=50, color="C3", ax=axs[0])
axs[0].set_title("Every capture")
sns.regplot(birds, x="fat", y="relative_mass", x_estimator=np.mean, x_ci=None, ci=None, ax=axs[1])
axs[1].set_title("Mass for its species, by fat")
sns.regplot(birds, x="hour", y="relative_mass", x_bins=np.arange(3, 17), x_ci=None, ci=None, ax=axs[2])
axs[2].set_title("Mass for its species, by hour (UTC)")`,

	/** The second example: the joint view of wing and mass, each column's histogram in its margin. */
	joint: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
errors = captures["capture_id"].isin([538, 1336, 1706, 2278, 3337])
birds = captures[~errors]

# the cloud in the middle, each column's histogram along its own axis
g = sns.jointplot(birds, x="wing_mm", y="mass_g", alpha=0.1)
print("bars:", len(g.ax_marg_x.patches), "for the wing,", len(g.ax_marg_y.patches), "for the mass")
print("no mass between", birds.loc[birds["mass_g"] < 40, "mass_g"].max(), "and", birds.loc[birds["mass_g"] > 40, "mass_g"].min(), "g")`
};
