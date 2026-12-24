// The Python the module shows. grey-plus-one.test.ts runs it in .venv and pins what it draws (against
// nets.ts), and checks that `libraries` is exactly what the grammar engine writes for `spec` (nets.ts).

export default {
	/** One colour per net (matplotlib's default cycle) next to grey plus one, N08 labelled at its end. */
	greyPlusOne: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
# months × nets; empty where a net was closed that month
per_month = captures.groupby(["month", "net_id"]).size().unstack()

highlight = "N08"
fig, (left, right) = plt.subplots(1, 2, sharey=True, figsize=(11, 4))

# left: one colour per net, from matplotlib's default cycle
for name in per_month.columns:
    left.plot(per_month.index, per_month[name], label=name)
left.legend(ncols=2, fontsize="small")
left.set_title("One colour per net")

# right: the other nets in grey, then the one: in colour, wider, on top, named at its end
for name in per_month.columns:
    if name != highlight:
        right.plot(per_month.index, per_month[name], color="#bbbbbb", linewidth=1)
right.plot(per_month.index, per_month[highlight], color="#1f77b4", linewidth=2.5)
end = per_month[highlight].last_valid_index()
right.annotate(highlight, (end, per_month[highlight][end]), xytext=(5, 0), textcoords="offset points",
               va="center", color="#1f77b4", fontweight="bold")
right.set_title(f"{highlight} catches the most birds from May to August")

for ax in (left, right):
    ax.set_xlabel("month")
left.set_ylabel("captures")
plt.show()`,

	/** Grey plus one in four libraries: N08 in colour, every other net in grey. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "net_id"]).size().reset_index(name="count")
others = data[data["net_id"] != "N08"]
highlight = data[data["net_id"] == "N08"]

fig, ax = plt.subplots()
# every net_id but N08 in grey first, then N08 in colour, on top
for name, group in others.groupby("net_id"):
    ax.plot(group["month"], group["count"], color="#bbbbbb")
ax.plot(highlight["month"], highlight["count"], color="#1f77b4")
ax.set_xlabel("month")
ax.set_ylabel("captures")
ax.set_title("N08 catches the most birds from May to August")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "net_id"]).size().reset_index(name="count")
others = data[data["net_id"] != "N08"]
highlight = data[data["net_id"] == "N08"]

# every net_id but N08 in grey (units: one line each; estimator=None: not averaged)
ax = sns.lineplot(others, x="month", y="count", units="net_id", estimator=None, color="#bbbbbb")
# then N08 in colour, on top (errorbar=None: no confidence band)
sns.lineplot(highlight, x="month", y="count", color="#1f77b4", errorbar=None, ax=ax)
ax.set_ylabel("captures")
ax.set_title("N08 catches the most birds from May to August")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month
data = captures.groupby(["month", "net_id"]).size().reset_index(name="count")
others = data[data["net_id"] != "N08"]
highlight = data[data["net_id"] == "N08"]

# every net_id but N08 in grey first, then N08 in colour, on top
fig = px.line(others, x="month", y="count", line_group="net_id", labels={"count": "captures"}, title="N08 catches the most birds from May to August")
fig.update_traces(line_color="#bbbbbb")
fig.add_scatter(x=highlight["month"], y=highlight["count"], mode="lines", line_color="#1f77b4", name="N08", showlegend=False)
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
captures["month"] = captures["caught_at"].dt.month

base = alt.Chart(captures).encode(
    x="month:Q",
    y=alt.Y("count()", title="captures"),
    detail="net_id:N",
)
# every net_id but N08 in grey first, then N08 in colour, on top
others = base.transform_filter(alt.datum.net_id != "N08").mark_line(color="#bbbbbb")
highlight = base.transform_filter(alt.datum.net_id == "N08").mark_line(color="#1f77b4")
(others + highlight).properties(title="N08 catches the most birds from May to August")`
	}
};
