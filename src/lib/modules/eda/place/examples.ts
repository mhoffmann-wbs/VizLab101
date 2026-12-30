// The Python the module shows: the nets on the island (sized by captures per 100 net-hours) and the
// recoveries over the coastline of land.geojson, with the distances per strategy. place.test.ts runs
// it in .venv and pins what it prints and draws.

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
flyway.set_title("Where Skerryholm's birds were found")`
};
