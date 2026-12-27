// The Python the module shows below the lesson (the lesson's own panel runs `code(colour)` from
// figure.ts). plotly-express.test.ts runs both in .venv and pins what they print and build.

const DATA = String.raw`captures = pd.read_csv("captures.csv")`;

export default {
	/** fig.data, one line per trace: what px split the rows into, and the colour each part got. */
	traces: String.raw`import pandas as pd
import plotly.express as px

${DATA}
fig = px.scatter(captures, x="wing_mm", y="mass_g", color="species")

print(len(fig.data), "traces")
for trace in fig.data:
    print(f"{trace.name:6} {trace.type:9} {len(trace.x):4} {trace.marker.color}")
fig`,

	/** The same traces without px: one go.Scattergl per species, colours from the template. */
	byHand: String.raw`import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

${DATA}

fig = go.Figure()
colours = fig.layout.template.layout.colorway  # the default template's 10 colours
for i, (name, birds) in enumerate(captures.groupby("species", sort=False)):
    fig.add_trace(go.Scattergl(
        x=birds["wing_mm"], y=birds["mass_g"], mode="markers",
        name=name, legendgroup=name, showlegend=True,
        marker=dict(color=colours[i % len(colours)], symbol="circle"),
        xaxis="x", yaxis="y",
        hovertemplate=f"species={name}<br>wing_mm=%{{x}}<br>mass_g=%{{y}}<extra></extra>",
    ))
fig.update_layout(legend_title_text="species", xaxis_title_text="wing_mm", yaxis_title_text="mass_g")

px_fig = px.scatter(captures, x="wing_mm", y="mass_g", color="species")
print(fig.data == px_fig.data)
fig`
};
