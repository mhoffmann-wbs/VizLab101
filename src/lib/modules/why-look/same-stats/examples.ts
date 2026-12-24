// The Python the module shows. same-stats.test.ts runs it in .venv and pins the numbers it prints and
// the four panels seaborn draws.

export default {
	quartet: String.raw`import pandas as pd
import seaborn as sns

quartet = pd.read_csv("quartet.csv")

# The same numbers for every net ...
print(quartet.groupby("net")[["wind_kn", "birds"]].agg(["mean", "std"]).round(2))
print(quartet.groupby("net")["wind_kn"].corr(quartet["birds"]).round(2))

# ... and four different pictures
sns.lmplot(quartet, x="wind_kn", y="birds", col="net", col_wrap=2, ci=None, height=3)`
};
