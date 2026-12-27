// The Python the module shows below the lesson (the lesson's own panel runs `code(state)` from
// grid.ts). figure-level.test.ts runs both in .venv and pins what they print and draw.

const DATA = String.raw`captures = pd.read_csv("captures.csv")
blackcaps = captures[captures["species"] == "BLACA"]`;

export default {
	/** What relplot returns: a FacetGrid, labelled through its own methods; the legend widens the figure. */
	facetgrid: String.raw`import pandas as pd
import seaborn as sns

${DATA}

g = sns.relplot(blackcaps, x="wing_mm", y="mass_g", col="sex", hue="fat")
g.set_titles("{col_name}")
g.set_axis_labels("wing (mm)", "mass (g)")
print(type(g).__name__, g.axes.shape)
print(g.figure.get_size_inches())`,

	/** pairplot takes every numeric column it finds, the ID and a True/False column too. */
	pairplot: String.raw`import pandas as pd
import seaborn as sns

${DATA}

g = sns.pairplot(blackcaps)
print(g.x_vars)
print(g.axes.shape, g.figure.get_size_inches())`
};
