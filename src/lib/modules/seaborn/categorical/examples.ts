// The Python the module shows below the lesson (the lesson's own panel runs `code(state)` from
// goldcrests.ts). categorical.test.ts runs both in .venv and pins what they print and draw.

const DATA = String.raw`captures = pd.read_csv("captures.csv")
goldcrests = captures[captures["species"] == "GOLDC"]`;

export default {
	/** The swarm laid out when the figure is drawn, and how many birds end up on the band's edge. */
	swarm: String.raw`import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

${DATA}

ax = sns.swarmplot(goldcrests, x="fat", y="mass_g")
ax.figure.canvas.draw()  # seaborn lays out the swarm when the figure is drawn
for fat, points in zip(sorted(goldcrests["fat"].unique()), ax.collections):
    x = points.get_offsets()[:, 0]
    on_edge = np.count_nonzero(np.isclose(np.abs(x - fat), 0.4))
    print(f"fat {fat}: {len(x)} birds, {on_edge} on the edge of the band")
plt.show()`,

	/** A box without fliers, every bird on top, and the count under each class. */
	boxAndBirds: String.raw`import pandas as pd
import seaborn as sns

${DATA}

print(goldcrests.groupby("fat")["mass_g"].agg(["count", "median"]))
counts = goldcrests.groupby("fat").size()

ax = sns.boxplot(goldcrests, x="fat", y="mass_g", fill=False, showfliers=False)
sns.stripplot(goldcrests, x="fat", y="mass_g", size=3, alpha=0.5, ax=ax)
ax.set_xticks(range(len(counts)), labels=[f"{fat}\nn={n}" for fat, n in counts.items()])`
};
