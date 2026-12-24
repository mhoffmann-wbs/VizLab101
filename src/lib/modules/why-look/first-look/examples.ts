// The Python the module shows. first-look.test.ts runs it in .venv and pins what it prints and draws.

export default {
	firstLook: String.raw`import pandas as pd
import matplotlib.pyplot as plt

captures = pd.read_csv("captures.csv")
print(captures[["wing_mm", "mass_g"]].describe().round(1))

captures.hist(column=["wing_mm", "mass_g"], bins=10, figsize=(10, 4))
plt.show()`
};
