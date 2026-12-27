// The Python the module shows below the lesson (the lesson's own panel runs `code(state)` from
// fits.ts). regression.test.ts runs both in .venv and pins what they print and draw.

export default {
	/** Slope and spread of the birds around the line, per species: the spread doesn't shrink with n. */
	spread: String.raw`import numpy as np
import pandas as pd

captures = pd.read_csv("captures.csv")
three = captures[captures["species"].isin(["BLACA", "REDST", "WHEAT"])]

for species, birds in three.groupby("species"):
    slope, intercept = np.polyfit(birds["wing_mm"], birds["mass_g"], 1)
    residuals = birds["mass_g"] - (intercept + slope * birds["wing_mm"])
    print(f"{species}: {len(birds):3} birds, {slope:.2f} g per mm, birds spread {residuals.std():.2f} g")`,

	/** Three runs of the same regplot: three bands, because seaborn bootstraps them. */
	runs: String.raw`import matplotlib.pyplot as plt
import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")
wheatears = captures[captures["species"] == "WHEAT"]

fig, ax = plt.subplots()
for run in range(3):
    sns.regplot(wheatears, x="wing_mm", y="mass_g", scatter=False, ax=ax)
for run, band in enumerate(ax.collections):
    [outline] = band.get_paths()  # the band's outline: lower edge, then upper edge
    wing, mass = outline.vertices.T
    print(f"run {run}: band from {min(mass):.2f} to {max(mass):.2f} g")`
};
