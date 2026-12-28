// The Python the module shows below the lesson (the lesson's own panel runs `code(…)` from
// frames.ts). plotly-facets-animation.test.ts runs it in .venv and pins what it prints.
import { PREAMBLE } from './frames.ts';

export default {
	/** fig.data against fig.frames: what the figure holds and what each frame brings. */
	frames: String.raw`${PREAMBLE}
fig = px.scatter(captures, x="wing_mm", y="mass_g", color="strategy", animation_frame="month")

print("fig.data:", [trace.name for trace in fig.data])
for frame in fig.frames:
    print(f"{frame.name:>2}", [(trace.name, len(trace.x)) for trace in frame.data])`
};
