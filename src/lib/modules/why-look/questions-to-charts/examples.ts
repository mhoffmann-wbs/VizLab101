// The Python the module shows. questions-to-charts.test.ts checks that `libraries` is exactly what the
// grammar engine writes for the answer to the change-over-time question (`answerSpec`), and runs it.

export default {
	/** One answer, four libraries: net-hours per day through the season. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

effort = pd.read_csv("effort.csv", parse_dates=["date"])
data = effort.groupby("date", as_index=False)["net_hours"].sum()

fig, ax = plt.subplots()
ax.plot(data["date"], data["net_hours"])
ax.set_xlabel("date")
ax.set_ylabel("net_hours")
ax.set_title("Net-hours per day")
plt.show()`,
		seaborn: String.raw`import pandas as pd
import seaborn as sns

effort = pd.read_csv("effort.csv", parse_dates=["date"])
data = effort.groupby("date", as_index=False)["net_hours"].sum()

# without errorbar=None seaborn adds a 95 % confidence interval
ax = sns.lineplot(data, x="date", y="net_hours", errorbar=None)
ax.set_title("Net-hours per day")`,
		plotly: String.raw`import pandas as pd
import plotly.express as px

effort = pd.read_csv("effort.csv", parse_dates=["date"])
data = effort.groupby("date", as_index=False)["net_hours"].sum()

fig = px.line(data, x="date", y="net_hours", title="Net-hours per day")
fig.show()`,
		altair: String.raw`import pandas as pd
import altair as alt

effort = pd.read_csv("effort.csv", parse_dates=["date"])

alt.Chart(effort).mark_line().encode(
    x="date:T",
    y=alt.Y("sum(net_hours):Q", title="net_hours"),
).properties(title="Net-hours per day")`
	}
};
