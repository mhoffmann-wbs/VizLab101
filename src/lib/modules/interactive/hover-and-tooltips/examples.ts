// The Python the module shows below the lesson (the lesson's own panel runs `code(choice)` from
// hover.ts). hover-and-tooltips.test.ts runs both in .venv and pins what they print and build.

const DATA = String.raw`captures = pd.read_csv("captures.csv")`;

/** Captures per day and strategy, zeros included: a day without a capture is a 0, not a gap. */
const DAILY = String.raw`captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")

strategy = captures["species"].map(species.set_index("code")["strategy"])
daily = (
    pd.crosstab(captures["caught_at"].dt.floor("D"), strategy, rownames=["day"], colnames=["strategy"])
    .stack()
    .reset_index(name="captures")
)`;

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
chart`,

	/** Three lines, one per strategy: which hovermode, which date format. */
	lines: String.raw`import pandas as pd
import plotly.express as px

${DAILY}
fig = px.line(daily, x="day", y="captures", color="strategy", line_dash="strategy")
print(fig.layout.hovermode)
print(fig.data[0].hovertemplate)

fig.update_layout(hovermode="x unified")
fig.update_traces(hovertemplate="%{y}")
fig.update_xaxes(hoverformat="%d %b")
fig`,

	/** The same lines in Altair: one tooltip per point, the date with a format. */
	linesAltair: String.raw`import altair as alt
import pandas as pd

${DAILY}
chart = alt.Chart(daily).mark_line(point=True).encode(
    x="day:T",
    y="captures:Q",
    color="strategy:N",
    strokeDash="strategy:N",
    tooltip=[alt.Tooltip("day:T", format="%d %b"), "strategy:N", "captures:Q"],
)
chart`
};
