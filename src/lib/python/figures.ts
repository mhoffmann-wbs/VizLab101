// What a run hands back as charts. The Python below runs in the Pyodide worker and in `.venv`
// (python/testing.ts), so the tests see the same figures as the browser.
//
// - matplotlib (and seaborn, which draws with it): every open figure as a PNG, then closed.
// - plotly: a Figure passed to `fig.show()`, or the value the cell ends with, as the figure's JSON.
// - Altair: a chart passed to `chart.show()`, or the value the cell ends with, as its Vega-Lite spec.
// A notebook shows the same: a figure the cell ends with is displayed, and so is one you `show()`.

import type { FigSpec } from './figspec.ts';

export type Figure = (
	| { kind: 'png'; data: string }
	/** `fig.to_json()`: `{ data, layout }` for plotly.js. */
	| { kind: 'plotly'; spec: string }
	/** `chart.to_json()`: a Vega-Lite spec with the data inline. */
	| { kind: 'vegalite'; spec: string }
) & {
	/** The figure's structure (figspec.ts); null if it couldn't be read. Needs FIGSPEC_PY loaded. */
	figspec?: FigSpec | null;
};

/**
 * Defines `_lab_prepare(code)` (call before a run: resets matplotlib's rcParams to its defaults, as a
 * fresh kernel has them, so a style one run sets doesn't leak into the next; patches `show()` of the
 * libraries the code uses),
 * `_lab_is_chart(value)` and `_lab_figures()` (call after it: JSON list of Figure). The worker and
 * `_lab_run` set `_lab_last_value` to the value the code ended with.
 */
export const FIGURES_PY = String.raw`
_lab_shown = []
_lab_last_value = None

def _lab_prepare(code):
    global _lab_last_value
    _lab_shown.clear()
    _lab_last_value = None
    # Every run starts from matplotlib's defaults (the backend is kept: rcdefaults leaves it alone).
    import matplotlib
    matplotlib.rcdefaults()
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
    if "matplotlib.pyplot" in sys.modules:
        plt = sys.modules["matplotlib.pyplot"]
        for num in plt.get_fignums():
            spec = _lab_figspec_or_none(plt.figure(num))
            buffer = io.BytesIO()
            # Agg in Pyodide warns about fractional sizes: not the reader's problem.
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                plt.figure(num).savefig(buffer, format="png", dpi=110, bbox_inches="tight")
            out.append({"kind": "png", "data": base64.b64encode(buffer.getvalue()).decode(), "figspec": spec})
        plt.close("all")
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
