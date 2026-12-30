// The Python the module shows: one notebook page with a check for each kind of error. The last digit
// of every wing per ringer (heaping), the robins in 1 mm bins with RS's birds stacked on top, and the
// five impossible masses with the fix each asks for, on log axes with the line mass = wing.
// quality-by-eye.test.ts runs it in .venv and pins the printed numbers and the three panels.

export default {
	checks: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

captures = pd.read_csv("captures.csv")

# 1. Heaping: the last digit of every wing, as a share of each ringer's wings
digits = pd.crosstab(captures["ringer"], captures["wing_mm"] % 10, normalize="index")
print((digits[0] + digits[5]).round(3))

# 2. What it does to one species: the robins, RS against everyone else
captures["measured by"] = captures["ringer"].where(captures["ringer"] == "RS", "others")
robins = captures[captures["species"] == "ROBIN"]
print(robins.groupby("measured by")["wing_mm"].agg(["count", "mean", "median", "std"]).round(2))

# 3. Slips and swaps: each mass against its species' median, and the fix each error asks for
captures["ratio"] = captures["mass_g"] / captures.groupby("species")["mass_g"].transform("median")
suspects = captures[captures["ratio"] > 3].copy()
swapped = suspects["wing_mm"] < 40  # no species here has a wing that short
suspects["wing_fixed"] = suspects["wing_mm"].where(~swapped, suspects["mass_g"])
suspects["mass_fixed"] = (suspects["mass_g"] / 10).where(~swapped, suspects["wing_mm"])
print(suspects[["capture_id", "species", "wing_mm", "mass_g", "wing_fixed", "mass_fixed"]].to_string(index=False))

fig, axs = plt.subplots(1, 3, figsize=(15, 4.6), layout="constrained")
sns.heatmap(digits, cmap="Blues", vmin=0, ax=axs[0])
axs[0].set_title("Last digit of wing_mm, share per ringer")
sns.histplot(robins, x="wing_mm", hue="measured by", discrete=True, multiple="stack", ax=axs[1])
axs[1].set_title("Robins, 1 mm bins")
sns.scatterplot(captures, x="wing_mm", y="mass_g", s=6, alpha=0.3, linewidth=0, ax=axs[2])
sns.scatterplot(suspects, x="wing_mm", y="mass_g", marker="D", s=40, color="C3", ax=axs[2])
for _, r in suspects.iterrows():
    axs[2].annotate("", xy=(r["wing_fixed"], r["mass_fixed"]), xytext=(r["wing_mm"], r["mass_g"]),
                    arrowprops={"arrowstyle": "->", "color": "C3"})
axs[2].axline((10, 10), (100, 100), color="grey", linewidth=0.8, linestyle="--")
axs[2].set(xscale="log", yscale="log", xlim=(5, 250), ylim=(5, 250), aspect="equal")
axs[2].set_title("Mass against wing, each error and its fix")`
};
