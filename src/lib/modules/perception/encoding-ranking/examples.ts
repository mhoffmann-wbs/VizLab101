// The Python the module shows. encoding-ranking.test.ts runs it in .venv, pins what the text says about
// the charts, and checks that `libraries` is exactly what the grammar engine writes for `spec`
// (experiment.ts), so the code under the lesson and the builder never drift apart.

export default {
	pieAndBars: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
per_net = captures["net_id"].value_counts().sort_index()
print(per_net)

fig, (left, right) = plt.subplots(1, 2, figsize=(10, 4))
left.pie(per_net, labels=per_net.index)
left.set_title("Angle: a pie")
right.bar(per_net.index, per_net)
right.tick_params(axis="x", labelrotation=90)
right.set_title("Position: bars on a common baseline")
plt.show()`,

	/** One chart, four libraries: captures per net as bars. */
	libraries: {
		matplotlib: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")

values = captures.groupby("net_id").size()

fig, ax = plt.subplots()
ax.bar(values.index, values.values)
ax.set_xlabel("net_id")
ax.set_ylabel("count")
ax.set_title("Captures per net")
plt.show()`,

		seaborn: String.raw`import pandas as pd
import seaborn as sns

captures = pd.read_csv("captures.csv")

# seaborn orders categories as they appear in the data: sort them
ax = sns.countplot(captures, x="net_id", order=sorted(captures["net_id"].dropna().unique()))
ax.set_title("Captures per net")`,

		plotly: String.raw`import pandas as pd
import plotly.express as px

captures = pd.read_csv("captures.csv")
data = captures.groupby("net_id").size().reset_index(name="count")

fig = px.bar(data, x="net_id", y="count", title="Captures per net")
fig.show()`,

		altair: String.raw`import pandas as pd
import altair as alt

captures = pd.read_csv("captures.csv")

alt.Chart(captures).mark_bar().encode(
    x="net_id:N",
    y=alt.Y("count()", title="count"),
).properties(title="Captures per net")`
	}
};
