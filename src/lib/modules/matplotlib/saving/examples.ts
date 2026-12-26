// The Python the module shows. saving.test.ts runs it in .venv and pins what it prints; the lesson's
// own panel holds `code(…)` from saving.ts for the chosen state.
import { PREAMBLE, figureCode } from './saving.ts';

export default {
	/** Saved as it is: the file is the figure, and the legend runs past its right edge. */
	sizes: String.raw`${PREAMBLE}

${figureCode('default')}

fig.savefig("captures.png")
height, width, _ = plt.imread("captures.png").shape
print(f"captures.png: {width} x {height} px")
w, h = fig.get_size_inches()
print(f"figure: {w} x {h} in at {fig.dpi:.0f} dpi")
legend = ax.get_legend().get_window_extent()
print(f"legend: {legend.x0:.0f} to {legend.x1:.0f} px from the left edge")
box = fig.get_tightbbox()
print(f"everything drawn: {box.x0:.2f} to {box.x1:.2f} in")`,

	/** plt.savefig saves the current figure: after the figure is closed, a new, empty one. */
	closed: String.raw`import numpy as np
${PREAMBLE}

${figureCode('default')}

plt.close(fig)  # what a script's plt.show() does to it once you close the window
plt.savefig("pyplot.png")  # the current figure: there is none, so pyplot makes a new, empty one
fig.savefig("fig.png")  # the figure you made, closed or not

for name in ["pyplot.png", "fig.png"]:
    image = plt.imread(name)
    height, width, _ = image.shape
    print(f"{name}: {width} x {height} px, darkest pixel {np.min(image[..., :3]):.2f}")`
};
