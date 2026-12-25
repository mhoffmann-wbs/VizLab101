// The Python the module shows. pyplot-vs-object.test.ts runs it in .venv, pins what it prints, and
// checks that the lines between the preamble and the printout are the lesson's steps (steps.ts).

const preamble = String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv", parse_dates=["caught_at"])
species = pd.read_csv("species.csv")
captures["strategy"] = captures["species"].map(species.set_index("code")["strategy"])
captures["month"] = captures["caught_at"].dt.month
months = captures.groupby(["month", "strategy"]).size().unstack(fill_value=0)`;

const report = String.raw`for ax in fig.axes:
    print(f"title {ax.get_title()!r}, y label {ax.get_ylabel()!r}, lines {len(ax.lines)}")`;

export default {
	preamble,

	/** pyplot: every call acts on the current Axes, and the titles come too late. */
	pyplot: String.raw`${preamble}

plt.figure(figsize=(9, 3.5))
plt.subplot(1, 2, 1)
plt.plot(months.index, months["long-distance"])
plt.subplot(1, 2, 2)
plt.plot(months.index, months["short-distance"])
plt.title("Long-distance migrants")
plt.title("Short-distance migrants")
plt.ylabel("captures")

fig = plt.gcf()  # the current Figure
${report}
print("current Axes is the right one:", plt.gca() is fig.axes[1])
plt.show()`,

	/** The same lines on named Axes: each call says where it goes. */
	object: String.raw`${preamble}

fig, (left, right) = plt.subplots(1, 2, figsize=(9, 3.5))
left.plot(months.index, months["long-distance"])
right.plot(months.index, months["short-distance"])
left.set_title("Long-distance migrants")
right.set_title("Short-distance migrants")
left.set_ylabel("captures")

${report}
plt.show()`,

	/** Each pyplot function hands its work to the current Axes and returns what the method returns. */
	wrappers: String.raw`import matplotlib.pyplot as plt

fig, ax = plt.subplots()
text = plt.title("Skerryholm")
print(text is ax.title, ax.get_title())
plt.xlim(3, 11)
x0, x1 = ax.get_xlim()
print(x0, x1)
plt.xticks([3, 7, 11])
print([int(t) for t in ax.get_xticks()])
print(plt.gca() is ax, plt.gcf() is fig)`
};
