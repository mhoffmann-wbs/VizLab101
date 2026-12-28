// The Python the module shows below the lesson (the lesson's own panel runs `code(brush, link)` from
// brush.ts). altair-selections.test.ts runs it in .venv and pins what it prints.

export default {
	/** The selection is a named parameter in the spec; Python writes it and never sees a brush. */
	spec: String.raw`import altair as alt
import pandas as pd

captures = pd.read_csv("captures.csv")
brush = alt.selection_interval(name="brush", encodings=["x"])
days = alt.Chart(captures).mark_bar().encode(
    x="yearmonthdate(caught_at):T",
    y="count()",
    color=alt.when(brush).then(alt.value("#4c78a8")).otherwise(alt.value("lightgray")),
).add_params(brush)
birds = alt.Chart(captures).mark_circle(size=12).encode(
    x="wing_mm",
    y="mass_g",
).transform_filter(brush)

spec = (days & birds).to_dict()
print(spec["params"][0]["select"])
print(spec["vconcat"][0]["encoding"]["color"])
print(spec["vconcat"][1]["transform"])
days & birds`
};
