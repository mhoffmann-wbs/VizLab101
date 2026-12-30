// What a run hands back as charts. The Python below runs in the Pyodide worker and in `.venv`
// (python/testing.ts), so the tests see the same figures as the browser.
//
// - matplotlib (and seaborn, which draws with it): every open figure as a PNG, then closed.
// - plotly: a Figure passed to `fig.show()`, or the value the cell ends with, as the figure's JSON.
// - Altair: a chart passed to `chart.show()`, or the value the cell ends with, as its Vega-Lite spec.
// - seaborn.objects: a `so.Plot` the cell ends with is drawn as a notebook's `_repr_png_` draws it
//   (`p.plot()`, off pyplot: the legend goes outside the axes) and comes back as a PNG like any
//   matplotlib figure, and so does the Plotter `p.plot()` returns. `p.show()` draws through pyplot,
//   where seaborn puts the legend inside the axes' right edge; it comes back as it is.
// A notebook shows the same: a figure the cell ends with is displayed, and so is one you `show()`.

import type { FigSpec } from './figspec.ts';

export type Figure = (
	| { kind: 'png'; data: string }
	/** `fig.to_json()`: `{ data, layout }` for plotly.js, and `frames` for an animation. */
	| { kind: 'plotly'; spec: string }
	/** `chart.to_json()`: a Vega-Lite spec with the data inline. */
	| { kind: 'vegalite'; spec: string }
) & {
	/** The figure's structure (figspec.ts); null if it couldn't be read. Needs FIGSPEC_PY loaded. */
	figspec?: FigSpec | null;
};

/**
 * A picture file the code wrote into the working directory during the run (`fig.savefig("x.png")`),
 * so the panel can show the file as it is on disk, next to the figure as the panel draws it.
 */
export interface SavedFile {
	name: string;
	kind: 'png' | 'jpg' | 'svg' | 'pdf';
	/** Size on disk. */
	bytes: number;
	/** The file's bytes, base64; left out above 8 MB. */
	data?: string;
	/** A PNG's size in pixels, from its header. */
	width?: number;
	height?: number;
}

/**
 * Defines `_lab_files_snapshot()` (call before a run) and `_lab_saved_files(snapshot)` (after it: JSON
 * list of SavedFile for the picture files that are new or changed since the snapshot),
 * `_lab_prepare(code)` (call before a run: resets matplotlib's rcParams to its defaults, as a
 * fresh kernel has them, so a style one run sets doesn't leak into the next; patches `show()` of the
 * libraries the code uses),
 * `_lab_is_chart(value)` and `_lab_figures()` (call after it: JSON list of Figure). The worker and
 * `_lab_run` set `_lab_last_value` to the value the code ended with.
 */
export const FIGURES_PY = String.raw`
_lab_shown = []
_LAB_SAVED_KINDS = {".png": "png", ".jpg": "jpg", ".jpeg": "jpg", ".svg": "svg", ".pdf": "pdf"}

def _lab_files_snapshot():
    import os
    return {e.name: (e.stat().st_mtime_ns, e.stat().st_size) for e in os.scandir(".") if e.is_file()}

def _lab_saved_files(snapshot):
    import base64, json, os, struct
    out = []
    for e in sorted(os.scandir("."), key=lambda e: e.name):
        kind = _LAB_SAVED_KINDS.get(os.path.splitext(e.name)[1].lower())
        if kind is None or not e.is_file():
            continue
        st = e.stat()
        if snapshot.get(e.name) == (st.st_mtime_ns, st.st_size):
            continue
        with open(e.name, "rb") as f:
            data = f.read()
        saved = {"name": e.name, "kind": kind, "bytes": len(data)}
        if len(data) <= 8 * 1024 * 1024:
            saved["data"] = base64.b64encode(data).decode()
        if kind == "png" and data[:8] == b"\x89PNG\r\n\x1a\n":
            saved["width"], saved["height"] = struct.unpack(">II", data[16:24])
        out.append(saved)
    return json.dumps(out)

_lab_last_value = None

def _lab_prepare(code):
    global _lab_last_value
    _lab_shown.clear()
    _lab_last_value = None
    # Every run starts from matplotlib's defaults (the backend is kept: rcdefaults leaves it alone).
    import matplotlib, sys
    matplotlib.rcdefaults()
    # A run that raised leaves its figure open: the next run would draw onto it (seaborn and pyplot
    # draw on the current axes). A notebook starts every cell without one, so close them here.
    if "matplotlib.pyplot" in sys.modules:
        sys.modules["matplotlib.pyplot"].close("all")
    # Agg in Pyodide passes the canvas size as floats and matplotlib 3.10 warns on every savefig of
    # the reader's own: not their problem (the panel's own savefig below silences it too).
    import warnings
    warnings.filterwarnings("ignore", message="The [xy] parameter as float was deprecated")
    # A notebook would render these; here show() hands the figure to the panel instead.
    if "plotly" in code:
        import plotly.basedatatypes
        plotly.basedatatypes.BaseFigure.show = lambda self, *a, **k: _lab_shown.append(self)
    if "altair" in code:
        import altair
        altair.TopLevelMixin.show = lambda self, *a, **k: _lab_shown.append(self)

def _lab_chart_kind(value):
    module = type(value).__module__
    if module.startswith("plotly.") and hasattr(value, "to_plotly_json"):
        return "plotly"
    if module.startswith("altair.") and hasattr(value, "to_dict"):
        return "vegalite"
    return None

def _lab_is_chart(value):
    return _lab_chart_kind(value) is not None

def _lab_so_kind(value):
    # seaborn.objects: "Plot" (a spec, not drawn yet) or "Plotter" (drawn, the figure off pyplot).
    t = type(value)
    if t.__module__.startswith("seaborn._core.") and t.__name__ in ("Plot", "Plotter"):
        return t.__name__
    return None

def _lab_no_nan(value):
    # Altair 6 with pandas 3 leaves a missing value in a string column as float NaN in the
    # inline data, and NaN is not JSON: turn every NaN/inf into null, as Altair does for numbers.
    import math
    if isinstance(value, float):
        return None if math.isnan(value) or math.isinf(value) else value
    if isinstance(value, dict):
        return {k: _lab_no_nan(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_lab_no_nan(v) for v in value]
    return value

def _lab_spec(chart):
    import json
    if _lab_chart_kind(chart) == "vegalite":
        return json.dumps(_lab_no_nan(chart.to_dict()), allow_nan=False)
    return chart.to_json()

def _lab_figspec_or_none(obj):
    import warnings
    try:
        # Reading a figure draws it; Agg in Pyodide warns about fractional sizes (as in savefig below).
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            return _lab_figspec(obj) if "_lab_figspec" in globals() else None
    except Exception:
        return None

def _lab_figures():
    import base64, io, json, sys, warnings
    out = []
    figs = []
    if "matplotlib.pyplot" in sys.modules:
        plt = sys.modules["matplotlib.pyplot"]
        figs = [plt.figure(num) for num in plt.get_fignums()]
    so_kind = _lab_so_kind(_lab_last_value)
    if so_kind == "Plot":
        figs.append(_lab_last_value.plot()._figure)
    elif so_kind == "Plotter" and not any(f is _lab_last_value._figure for f in figs):
        figs.append(_lab_last_value._figure)
    for fig in figs:
        spec = _lab_figspec_or_none(fig)
        buffer = io.BytesIO()
        # Agg in Pyodide warns about fractional sizes: not the reader's problem.
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            fig.savefig(buffer, format="png", dpi=110, bbox_inches="tight")
        out.append({"kind": "png", "data": base64.b64encode(buffer.getvalue()).decode(), "figspec": spec})
    if "matplotlib.pyplot" in sys.modules:
        sys.modules["matplotlib.pyplot"].close("all")
    charts = list(_lab_shown)
    if _lab_is_chart(_lab_last_value) and not any(c is _lab_last_value for c in charts):
        charts.append(_lab_last_value)
    for chart in charts:
        out.append({"kind": _lab_chart_kind(chart), "spec": _lab_spec(chart), "figspec": _lab_figspec_or_none(chart)})
    _lab_shown.clear()
    return json.dumps(out)
`;

/** Runs before any user code: matplotlib draws off-screen, and `plt.show()` leaves the figure open for `_lab_figures`. */
export const SETUP_PY = String.raw`
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.show = lambda *args, **kwargs: None
del plt
`;
