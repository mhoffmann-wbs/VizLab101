// The Python the module shows below the lesson (the lesson's own panel runs `code(carriers)` from
// paper.ts). when-interactive-helps.test.ts runs both in .venv and pins what they print and draw.

export default {
	/** What an interactive file weighs: plotly with and without plotly.js inside, Altair's HTML. */
	weight: String.raw`import os
import altair as alt
import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")

fig = px.scatter(captures, x="wing_mm", y="mass_g",
                 hover_name="species", hover_data=["ring", "caught_at"])
fig.write_html("captures.html")
fig.write_html("captures_cdn.html", include_plotlyjs="cdn")

chart = alt.Chart(captures).mark_circle(size=20).encode(
    x="wing_mm", y="mass_g", tooltip=["species", "ring", "caught_at"]
)
chart.save("captures_altair.html")

for name in ["captures.html", "captures_cdn.html", "captures_altair.html"]:
    print(f"{name:22} {os.path.getsize(name) / 1000:6,.0f} kB")`,

	/** The paper copy in matplotlib: highlight, labels placed by hand, the finding as the title. */
	paper: String.raw`import matplotlib.pyplot as plt
import pandas as pd

captures = pd.read_csv("captures.csv")
errors = captures[(captures.wing_mm < 100) & (captures.mass_g > 50)]

fig, ax = plt.subplots(figsize=(6.4, 4))
ax.scatter(captures.wing_mm, captures.mass_g, s=4, color="darkgrey")
ax.scatter(errors.wing_mm, errors.mass_g, s=12, color="crimson")
offsets = [(8, 0), (8, 6), (8, 0), (8, -6), (8, 0)]  # points, placed by hand
for r, xy in zip(errors.itertuples(), offsets):
    ax.annotate(f"{r.species} {r.ring}", (r.wing_mm, r.mass_g),
                xytext=xy, textcoords="offset points", va="center")
ax.set(xlabel="wing_mm", ylabel="mass_g", title="Five of the 4,499 captures can't be right")
fig.savefig("captures.png", dpi=200)`
};
