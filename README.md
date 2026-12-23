# VizLab101

An interactive, bilingual (English/German) web app for learning data visualisation and exploratory data analysis
in code. You build each chart by hand first: map columns to position, colour and size, pick a mark, a scale and a
palette. Then you draw the same chart with real matplotlib, seaborn, plotly and Altair in the browser (Pyodide),
with nothing to install. Every page links the official documentation.

All examples use one dataset: **Skerryholm Bird Observatory**, a ringing station on a fictional North Sea island,
with birds caught per net, their measurements, migration dates, weather and rings found far away.

> Work in progress: the app shell, the Python panels for all four libraries and the docs links are in place; the
> dataset and the chapters come next (see `PLAN.md`).

## What's planned

- **11 chapters**: why look, choosing a chart, perception & encodings, colour & accessibility, grammar of graphics,
  matplotlib anatomy, seaborn, interactive charts, a guided EDA, from chart to story, and honest charts.
- **Python panels**: editable cells that run pandas, matplotlib, seaborn, plotly and Altair in a Web Worker.
  matplotlib and seaborn come back as images; plotly and Altair charts stay interactive.
- **Chart builder**: drag columns onto x, y, colour and facets, and get the chart plus its code in four libraries.
- **Chart Doctor, missions and a glossary**: broken charts to diagnose and fix, small tasks checked by what your
  chart shows (not its pixels), and every term in a few sentences.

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
