// The Python the module shows below the lesson (the lesson's own panel runs `code(state)` from
// blackcaps.ts). relational.test.ts runs both in .venv and pins what they print and draw.

const DATA = String.raw`captures = pd.read_csv("captures.csv")
blackcaps = captures[captures["species"] == "BLACA"]`;

export default {
	/** The colour and the area seaborn gave each fat score, read back from the points. */
	mapping: String.raw`import pandas as pd
import seaborn as sns
from matplotlib.colors import to_hex

${DATA}

ax = sns.scatterplot(blackcaps, x="wing_mm", y="mass_g", hue="fat", size="fat")
[points] = ax.collections  # one PathCollection: all 323 birds
mapped = pd.DataFrame({
    "fat": blackcaps["fat"].to_numpy(),
    "colour": [to_hex(c) for c in points.get_facecolor()],
    "area_pt2": points.get_sizes(),
})
print(mapped.drop_duplicates().sort_values("fat").to_string(index=False))`,

	/** A number on hue with a ramp whose light end stays visible, a category on style. */
	better: String.raw`import pandas as pd
import seaborn as sns

${DATA}

sns.scatterplot(
    blackcaps, x="wing_mm", y="mass_g",
    hue="fat", palette="ch:light=.55", style="sex",
)`
};
