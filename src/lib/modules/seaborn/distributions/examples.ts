// The Python the module shows below the lesson (the lesson's own panel runs `code(state)` from
// wings.ts). distributions.test.ts runs both in .venv and pins what they print and draw.

const DATA = String.raw`captures = pd.read_csv("captures.csv")
# ringer RS rounds every wing to 0 or 5 mm: leave their birds out
warblers = captures[captures["species"].isin(["CHIFF", "YEBWA"]) & (captures["ringer"] != "RS")]`;

export default {
	/** The edges seaborn asks NumPy for, which whole millimetres land in each bin, then one bar per mm. */
	bins: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

${DATA}

# the edges histplot asks NumPy for with its default bins="auto"
edges = np.histogram_bin_edges(warblers["wing_mm"], bins="auto")
print(f"bin width: {edges[1] - edges[0]:.3f} mm")
whole = np.unique(warblers["wing_mm"])
for left, right in zip(edges[:-1], edges[1:]):
    last = right == edges[-1]  # the last bin includes its right edge
    inside = [int(mm) for mm in whole if left <= mm < right or (last and mm == right)]
    print(f"{left:.2f} to {right:.2f}: {inside}")

fig, axes = plt.subplots(1, 2, figsize=(9, 3.5), sharey=True)
sns.histplot(warblers, x="wing_mm", hue="species", ax=axes[0])
sns.histplot(warblers, x="wing_mm", hue="species", discrete=True, ax=axes[1])
axes[0].set_title('bins="auto"')
axes[1].set_title("discrete=True")
plt.show()`,

	/** Birds per mm, the two shares at 55 mm, and the two percent histograms they become. */
	shares: String.raw`import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

${DATA}

counts = pd.crosstab(warblers["wing_mm"], warblers["species"])
print(counts)

at55 = pd.DataFrame({
    f"of all {len(warblers)} birds": 100 * counts.loc[55] / len(warblers),
    "of each species": 100 * counts.loc[55] / counts.sum(),
}).round(1)
print()
print("percent at 55 mm")
print(at55.T)

fig, axes = plt.subplots(1, 2, figsize=(9, 3.5))
sns.histplot(warblers, x="wing_mm", hue="species", discrete=True, stat="percent", common_norm=True, ax=axes[0])
sns.histplot(warblers, x="wing_mm", hue="species", discrete=True, stat="percent", common_norm=False, ax=axes[1])
axes[0].set_title("common_norm=True")
axes[1].set_title("common_norm=False")
plt.show()`
};
