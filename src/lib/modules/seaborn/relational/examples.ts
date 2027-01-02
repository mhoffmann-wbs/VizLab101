// The Python the module shows below the lessons (the first lesson's own panel runs `code(state)` from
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
)`,

	/** The second example: captures per day of the three strategies, averaged per month with a band. */
	lineband: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
effort = pd.read_csv("effort.csv", parse_dates=["date"])

captures = captures.merge(species[["code", "strategy"]], left_on="species", right_on="code")
captures["date"] = captures["caught_at"].dt.normalize()
# one row per day and strategy: a day without a bird of that strategy is a row with 0
index = pd.MultiIndex.from_product(
    [sorted(effort["date"].unique()), sorted(species["strategy"].unique())],
    names=["date", "strategy"],
)
daily = captures.groupby(["date", "strategy"]).size().reindex(index, fill_value=0).rename("n").reset_index()
daily["month"] = daily["date"].dt.month
print(len(daily), "rows: one per day and strategy")

# rows that share a month are averaged; a seed makes the bootstrap behind the band repeatable
ax = sns.lineplot(daily, x="month", y="n", hue="strategy", style="strategy", seed=0)

# the band is one PolyCollection per strategy; read its lower and upper edge at each month
means = daily.groupby(["strategy", "month"])["n"].mean()
strategies = sorted(species["strategy"].unique())
rows = []
for strategy, poly in zip(strategies, ax.collections):
    vertices = poly.get_paths()[0].vertices
    for month in range(3, 12):
        edge = vertices[vertices[:, 0] == month, 1]
        rows += [(strategy, month, means[strategy, month], min(edge), max(edge))]
bands = pd.DataFrame(rows, columns=["strategy", "month", "mean", "lo", "hi"])
bands["width"] = bands["hi"] - bands["lo"]
print(bands.sort_values("width", ascending=False).head(4).round(2).to_string(index=False))

october = daily[(daily["strategy"] == "short-distance") & (daily["month"] == 10)]
print(october.nlargest(3, "n")[["date", "n"]].to_string(index=False))`
};
