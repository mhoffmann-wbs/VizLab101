# VizLab101

An interactive, bilingual (English/German) web app for learning data visualisation and exploratory data analysis
in code. You build each chart by hand first: map columns to position, colour and size, pick a mark, a scale and a
palette. Then you draw the same chart with real matplotlib, seaborn, plotly and Altair in the browser (Pyodide),
with nothing to install. Every page links the official documentation.

All examples use one dataset: **Skerryholm Bird Observatory**, a ringing station on a fictional North Sea island,
with birds caught per net, their measurements, migration dates, weather and rings found far away.

## What's inside

- **11 chapters, 62 modules**: why look, choosing a chart, perception & encodings, colour & accessibility, grammar
  of graphics, matplotlib anatomy, seaborn, interactive charts, a guided EDA on the station's data, from chart to
  story, and honest charts.
- **Hand-built charts**: each module starts with an interactive SVG chart you change yourself. Its numbers (bins,
  quartiles, density curves, ticks, palettes) are computed the way the libraries compute them, and tests check
  them against real matplotlib, seaborn and Vega-Lite.
- **Python panels**: editable cells that run pandas, matplotlib, seaborn, plotly and Altair in a Web Worker.
  matplotlib and seaborn come back as images; plotly and Altair charts stay interactive. The dataset's CSV files are
  in the working directory, so `pd.read_csv("captures.csv")` works there and on a local install.
- **Chart builder**: put columns on x, y, colour and facets, and get the chart plus its code in all four libraries,
  with a scratchpad to run it.
- **Missions**: 23 small jobs at the observatory. Your chart is checked by what it shows (marks, scales, numbers,
  legend), not by its pixels, and 20 of them accept any of the four libraries.
- **Chart Doctor**: six broken charts from the station's drafts. Name what misleads, then fix it in code.
- **Glossary**: 76 visualisation terms in a few sentences each, with the modules that explain them and their
  documentation pages.

## Development

Requires Node 22.17 or newer (CI uses 24) and Python 3.14.

```bash
npm ci
python3 -m venv .venv && .venv/bin/pip install -r scripts/requirements.txt   # the libraries for the tests
npm run dev       # dev server; /dev/python/ runs one panel per library
npm run check     # svelte-check
npm run lint      # prettier + eslint
npm test          # vitest; the Python checks run in .venv and are skipped without it
BASE_PATH=/VizLab101 npm run build   # static site in build/
```

`scripts/requirements.txt` pins the libraries to the versions the browser runs (`src/lib/python/versions.ts`), so
the tests check the same Python the readers run.

Built with SvelteKit (adapter-static, prerendered), mdsvex, Pyodide, plotly.js and Vega-Embed. Pushes to `main` are
tested and deployed to GitHub Pages by `.github/workflows/deploy.yml`.

`CLAUDE.md` and `PLAN.md` describe the architecture, the conventions for writing a module and the roadmap.
