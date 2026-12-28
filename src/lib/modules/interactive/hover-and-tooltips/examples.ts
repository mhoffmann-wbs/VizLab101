// The Python the module shows below the lesson (the lesson's own panel runs `code(choice)` from
// hover.ts). hover-and-tooltips.test.ts runs both in .venv and pins what they print and build.

const DATA = String.raw`captures = pd.read_csv("captures.csv")`;

export default {
	/** custom_data carries the columns without a line of their own; the template says where they go. */
	template: String.raw`import pandas as pd
import plotly.express as px

${DATA}
fig = px.scatter(captures, x="wing_mm", y="mass_g",
                 hover_name="species", custom_data=["ring", "caught_at", "ringer"])
print(fig.data[0].hovertemplate)

fig.update_traces(hovertemplate=(
    "<b>%{hovertext}</b> %{customdata[0]}<br>"
    "%{x} mm, %{y:.1f} g<br>"
    "%{customdata[1]}, ringer %{customdata[2]}"
    "<extra></extra>"
))
print(fig.data[0].customdata[537])
fig`,

	/** Altair draws no tooltip until you encode one. */
	altair: String.raw`import altair as alt
import pandas as pd

${DATA}
chart = alt.Chart(captures).mark_circle(size=20).encode(
    x="wing_mm",
    y="mass_g",
    tooltip=["species", "ring", "caught_at", "ringer", "wing_mm", "mass_g"],
)
chart`
};
