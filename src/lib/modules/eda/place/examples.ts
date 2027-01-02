// The Python the module shows: the nets on the island (sized by captures per 100 net-hours) and the
// recoveries over the coastline of land.geojson, with the distances per strategy. place.test.ts runs
// it in .venv and pins what it prints and draws. `speed` is the second example: the recoveries by how
// fast they came, the same map in each of the four libraries (`speed` below).

/** What each library's map starts from: the finds away from the island, with km per day. */
const SPEED_SETUP = String.raw`import json
import numpy as np
import pandas as pd

captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
recoveries = pd.read_csv("recoveries.csv")

# Each recovery with the species and strategy of the bird (its first capture is its ringing)
ringed = captures.drop_duplicates("ring")[["ring", "species"]]
recoveries = recoveries.merge(ringed, on="ring").merge(species[["code", "strategy"]], left_on="species", right_on="code")

# The residents were found on the island; the other 50 birds travelled, so they have a speed
away = recoveries[recoveries["distance_km"] > 5].copy()
away["km_per_day"] = away["distance_km"] / away["days"]
print(away.groupby("strategy")["km_per_day"].median().round(1))
print(away.sort_values("km_per_day", ascending=False).head(3)[["ring", "species", "distance_km", "days", "km_per_day"]].round(1))
print(away[away["species"] == "CHIFF"].sort_values("km_per_day")[["ring", "distance_km", "days", "km_per_day"]].round(1))

with open("land.geojson") as f:
    land = json.load(f)
station = pd.read_csv("nets.csv").set_index("net_id").loc["N01"]  # distances are measured from N01`;

export default {
	maps: String.raw`import json
import numpy as np
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns

nets = pd.read_csv("nets.csv")
effort = pd.read_csv("effort.csv")
captures = pd.read_csv("captures.csv")
species = pd.read_csv("species.csv")
recoveries = pd.read_csv("recoveries.csv")

# Captures per net, and per 100 hours the net was open
nets["captures"] = nets["net_id"].map(captures["net_id"].value_counts())
nets["per_100h"] = 100 * nets["captures"] / nets["net_id"].map(effort.groupby("net_id")["net_hours"].sum())
print(nets.sort_values("per_100h", ascending=False)[["net_id", "habitat", "captures", "per_100h"]].head(4).round(1))

# Each recovery with the species and strategy of the bird (its first capture is its ringing)
ringed = captures.drop_duplicates("ring")[["ring", "species"]]
recoveries = recoveries.merge(ringed, on="ring").merge(species[["code", "strategy"]], left_on="species", right_on="code")
print(recoveries.groupby("strategy")["distance_km"].agg(["count", "median", "max"]))

with open("land.geojson") as f:
    land = json.load(f)
station = nets.loc[nets["net_id"] == "N01"].iloc[0]

fig, island = plt.subplots(figsize=(8, 3.6), layout="constrained")
sns.scatterplot(nets, x="x_km", y="y_km", hue="habitat", size="per_100h", sizes=(30, 400), ax=island)
for _, net in nets.iterrows():
    island.annotate(net["net_id"], (net["x_km"], net["y_km"]), xytext=(7, 7), textcoords="offset points")
island.set_aspect("equal")
sns.move_legend(island, "center left", bbox_to_anchor=(1.02, 0.5))
island.set_title("The nets, sized by captures per 100 net-hours")

fig, flyway = plt.subplots(figsize=(6, 7), layout="constrained")
for polygon in land["features"][0]["geometry"]["coordinates"]:
    lon, lat = np.array(polygon[0]).T
    flyway.fill(lon, lat, facecolor="0.9", edgecolor="0.6", linewidth=0.5)
sns.scatterplot(recoveries, x="lon", y="lat", hue="strategy", style="strategy", ax=flyway)
flyway.scatter(station["lon"], station["lat"], marker="*", s=200, color="black", zorder=3)
sns.move_legend(flyway, "lower left")
flyway.set_xlim(-25, 30)
flyway.set_ylim(0, 67)
flyway.set_aspect(1 / np.cos(np.radians(45)))
flyway.set_title("Where Skerryholm's birds were found")`,

	/** The recoveries by km per day, on the coastline, in each library. */
	speed: {
		matplotlib: String.raw`${SPEED_SETUP}
import matplotlib.pyplot as plt

fig, ax = plt.subplots(figsize=(6, 7), layout="constrained")
for polygon in land["features"][0]["geometry"]["coordinates"]:
    lon, lat = np.array(polygon[0]).T
    ax.fill(lon, lat, facecolor="0.9", edgecolor="0.6", linewidth=0.5)
colors = {"short-distance": "tab:blue", "long-distance": "tab:orange"}
for strategy, finds in away.groupby("strategy"):
    ax.scatter(finds["lon"], finds["lat"], s=10 + 2 * finds["km_per_day"], color=colors[strategy], alpha=0.8, label=strategy)
ax.scatter(station["lon"], station["lat"], marker="*", s=200, color="black", zorder=3)
ax.legend(title="strategy", loc="lower left")
ax.set_xlim(-25, 30)
ax.set_ylim(0, 67)
ax.set_aspect(1 / np.cos(np.radians(45)))
ax.set_title("Where the birds were found, sized by km per day")`,
		seaborn: String.raw`${SPEED_SETUP}
import matplotlib.pyplot as plt
import seaborn as sns

fig, ax = plt.subplots(figsize=(6, 7), layout="constrained")
for polygon in land["features"][0]["geometry"]["coordinates"]:
    lon, lat = np.array(polygon[0]).T
    ax.fill(lon, lat, facecolor="0.9", edgecolor="0.6", linewidth=0.5)
sns.scatterplot(away, x="lon", y="lat", hue="strategy", size="km_per_day", sizes=(10, 300), alpha=0.8, ax=ax)
ax.scatter(station["lon"], station["lat"], marker="*", s=200, color="black", zorder=3)
sns.move_legend(ax, "lower left")
ax.set_xlim(-25, 30)
ax.set_ylim(0, 67)
ax.set_aspect(1 / np.cos(np.radians(45)))
ax.set_title("Where the birds were found, sized by km per day")`,
		plotly: String.raw`${SPEED_SETUP}
import plotly.graph_objects as go

fig = go.Figure()
for polygon in land["features"][0]["geometry"]["coordinates"]:
    lon, lat = np.array(polygon[0]).T
    fig.add_trace(go.Scatter(x=lon, y=lat, mode="lines", fill="toself", fillcolor="lightgrey",
                             line=dict(color="grey", width=0.5), showlegend=False, hoverinfo="skip"))
colors = {"short-distance": "#1f77b4", "long-distance": "#ff7f0e"}
for strategy, finds in away.groupby("strategy"):
    fig.add_trace(go.Scatter(x=finds["lon"], y=finds["lat"], mode="markers", name=strategy,
                             text=finds["ring"] + ": " + finds["distance_km"].astype(str) + " km in " + finds["days"].astype(str) + " days",
                             marker=dict(color=colors[strategy], size=finds["km_per_day"], sizemode="area", sizeref=2 * away["km_per_day"].max() / 25**2, sizemin=3)))
fig.add_trace(go.Scatter(x=[station["lon"]], y=[station["lat"]], mode="markers", name="Skerryholm",
                         marker=dict(symbol="star", size=14, color="black")))
fig.update_xaxes(range=[-25, 30], title="lon")
fig.update_yaxes(range=[0, 67], title="lat", scaleanchor="x", scaleratio=1 / np.cos(np.radians(45)))
fig.update_layout(title="Where the birds were found, sized by km per day", width=560, height=650)
fig`,
		altair: String.raw`${SPEED_SETUP}
import altair as alt

coast = alt.Chart(alt.Data(values=land["features"])).mark_geoshape(fill="lightgrey", stroke="grey", strokeWidth=0.5)
finds = alt.Chart(away).mark_circle(opacity=0.8).encode(
    longitude="lon:Q",
    latitude="lat:Q",
    color=alt.Color("strategy:N", scale=alt.Scale(domain=["short-distance", "long-distance"], range=["#1f77b4", "#ff7f0e"])),
    size=alt.Size("km_per_day:Q", scale=alt.Scale(range=[20, 500])),
    tooltip=["ring", "distance_km", "days", "km_per_day"],
)
home = alt.Chart(station.to_frame().T).mark_point(shape="triangle-up", size=150, color="black", filled=True).encode(
    longitude="lon:Q", latitude="lat:Q"
)
chart = (coast + finds + home).project(type="azimuthalEquidistant", rotate=[-station["lon"], -station["lat"], 0], clipAngle=90, scale=250)
chart.properties(width=520, height=520, title="Where the birds were found, sized by km per day")`
	}
};
