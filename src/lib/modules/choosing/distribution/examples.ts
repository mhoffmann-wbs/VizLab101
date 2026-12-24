// The Python the module shows. distribution.test.ts runs it in .venv and pins what it prints and
// draws against whitethroats.ts (the numbers the lesson's hand-built charts use).

export default {
	/** One column, five charts on a shared x axis. */
	fiveViews: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv")
wings = captures[captures["species"].isin(["WHITE", "LESWH"])]

print(wings["wing_mm"].describe().round(1))
print("share below 68 mm:", round((wings["wing_mm"] < 68).mean(), 3))

fig, axes = plt.subplots(5, 1, sharex=True, figsize=(6, 9))
sns.stripplot(wings, x="wing_mm", ax=axes[0])
sns.histplot(wings, x="wing_mm", discrete=True, ax=axes[1])
sns.kdeplot(wings, x="wing_mm", ax=axes[2])
sns.boxplot(wings, x="wing_mm", ax=axes[3])
sns.ecdfplot(wings, x="wing_mm", ax=axes[4])
for ax, name in zip(axes, ["strip", "histogram", "density", "box plot", "ECDF"]):
    ax.set_title(name)
fig.tight_layout()
plt.show()`
};
