// A figure's structure, the same shape for every library: which marks it draws (with their numbers where
// Python has them), what each axis is (label, scale, categories, limits, ticks), legend, colourbar,
// title, facet panels. Missions, the Chart Doctor and the gg crosscheck compare charts through it,
// never through pixels. `_lab_figspec(obj)` runs in the worker and in .venv (testing.ts).
//
// Python sees the numbers of matplotlib/seaborn figures (artists) and plotly figures (the data it
// sends to plotly.js; histograms are binned here with plotly's rule). An Altair chart is only a spec:
// Vega computes its numbers in the browser, so its figspec has structure only (see gg/vega.ts).

export type MarkKind = 'point' | 'line' | 'bar' | 'area' | 'rect' | 'arc' | 'box' | 'text';

export interface FigAxis {
	label: string;
	scale: 'linear' | 'log' | 'time' | 'band';
	/** Band axes: category labels in drawing order (x left→right, y top→bottom). */
	categories?: string[];
	/**
	 * Continuous axes: the view limits (time: ms since 1970). matplotlib always; plotly where the
	 * layout sets a range (plotly.js fits the rest in the browser); Altair from Vega (missions/figures.ts).
	 */
	domain?: [number, number];
	/** The ticks drawn (matplotlib). */
	ticks?: number[];
	/** Axis length in inches (matplotlib), for AutoLocator's nbins. */
	inches?: number;
}

export interface FigMark {
	kind: MarkKind;
	/** Points: how many are drawn. Lines: how many lines. Bars, rects: how many. */
	n?: number;
	/**
	 * Bars: [x, y0, y1], x a category or [x0, x1] for a bin. Horizontal bars (categories on the y axis):
	 * [category, x0, x1], the value span along x.
	 */
	bars?: [string | [number, number], number, number][];
	/**
	 * Bars on a band axis: each bar's centre minus its category's centre, in band steps (the distance
	 * between two categories), as `bars`. 0 for bars on the category's centre; grouped (dodged) bars
	 * sit left and right of it, one slot per colour.
	 */
	offsets?: number[];
	/** Lines: the number of points of each, in drawing order. */
	lengths?: number[];
	/** Lines: the [x, y] points of each (finite ones; time in ms), in drawing order. */
	points?: [number, number][][];
	/**
	 * Lines: the colour of each (hex), in drawing order. Bars: the fill of each, as `bars`. Null where
	 * the figure leaves it to the viewer (plotly.js picks a trace's colour itself when the figure has
	 * none).
	 */
	colors?: (string | null)[];
	/**
	 * Boxes: [group, q1, median, q3, lower whisker end, upper whisker end, outliers], one per box, along
	 * the value axis (x for horizontal boxes).
	 */
	boxes?: [string, number, number, number, number, number, number][];
	/**
	 * Points: how many are drawn with each shape (circle, triangle, square, diamond, cross; others by
	 * the library's own name).
	 */
	shapes?: Record<string, number>;
	/** Points: the dots' opacity, 0–1 (the first trace's or collection's). */
	opacity?: number;
	/** Arcs (pie wedges): each wedge's share of the circle, 0–1, in drawing order. */
	shares?: number[];
	/**
	 * Bars a library bins in the viewer (a plotly histogram that leaves its bins to plotly.js): how
	 * many values it bins. The bars themselves are not in the figure.
	 */
	binned?: number;
	/** Rect cells: [x category, y category, value]. */
	cells?: [string, string, number][];
	/** Rect cells read off Vega's scene graph (gg/vega.ts): each cell's colour (hex), as `cells`. */
	fills?: string[];
	/**
	 * Text on a heatmap (both axes categories): [x category, y category, text, colour (hex)]; the
	 * colour is null where the figure leaves it to the viewer (plotly.js picks a heatmap's).
	 */
	texts?: [string, string, string, string | null][];
}

export interface FigPanel {
	/** Facet panels: the panel's title ("age = adult", "age=adult", or the value). */
	title?: string;
	marks: FigMark[];
	/**
	 * Facet panels (matplotlib only): the panel's own y axis, limits and ticks; with independent y
	 * scales each panel has its own.
	 */
	y?: FigAxis;
	/**
	 * The kinds of the points, lines and areas in the order they are drawn, bottom first (a kind
	 * repeated in a row once): matplotlib by zorder (then call order), plotly by trace, Vega-Lite by
	 * layer.
	 */
	order?: MarkKind[];
}

export interface FigSpec {
	library: 'matplotlib' | 'plotly' | 'vegalite';
	title?: string;
	/**
	 * The line under the title: Altair's `alt.Title(subtitle=…)`, plotly's `title.subtitle`; in
	 * matplotlib the one Axes' title (any `loc`) under a `fig.suptitle`.
	 */
	subtitle?: string;
	/**
	 * Annotations, as written (lines joined by "\n"): matplotlib's `ax.text` and `ax.annotate` with an
	 * arrow (an annotate without one is a value label, as `bar_label` writes); plotly's layout
	 * annotations but facet titles; Altair's text layers that bring their own data (a text layer on the
	 * chart's data labels the marks).
	 */
	notes?: string[];
	x: FigAxis;
	y: FigAxis;
	panels: FigPanel[];
	/**
	 * Facet panels: whether they share one y scale (matplotlib `sharey`, plotly `matches="y"`, Altair
	 * without `resolve_scale(y="independent")`). Undefined for a single panel.
	 */
	sharedY?: boolean;
	/** A discrete colour legend: its title, entries in the legend's order and their colours (hex). */
	legend?: { title: string; entries: string[]; colors?: string[] };
	/**
	 * A continuous colour scale: its title and the colours at 0, ¼, ½, ¾ and 1 of its range, lowest
	 * value first (hex). matplotlib's come from the colormap, plotly's are interpolated between the
	 * colorscale's stops in RGB, as plotly.js does; Altair's come from Vega (gg/vega.ts).
	 */
	colorbar?: { title: string; colors?: string[] };
	/**
	 * The plotting area's width / height, single-panel figures: matplotlib's Axes box as drawn,
	 * plotly's when the layout sets width and height (minus the margins), Altair's when the chart
	 * sets both.
	 */
	aspect?: number;
	/**
	 * Polar coordinates (a polar Axes, plotly's barpolar, an Altair arc on theta): `x` is the angle,
	 * its categories in the axis' direction, `y` the radius. `start` is the compass bearing of the
	 * first category's centre in degrees (0 = north, 90 = east), `clockwise` the direction the
	 * categories go round.
	 */
	coord?: { kind: 'polar'; start: number; clockwise: boolean };
	/**
	 * A second y axis over the first, on the same x: matplotlib's `twinx` (two Axes in one box),
	 * plotly's `yaxis2` with `overlaying`, Altair layers with `resolve_scale(y="independent")`.
	 */
	dualY?: boolean;
}

export const FIGSPEC_PY = String.raw`
def _fs_clean(v):
    import math
    import numpy as np
    if isinstance(v, (np.floating, float)):
        v = float(v)
        return None if math.isnan(v) or math.isinf(v) else v
    if isinstance(v, np.integer):
        return int(v)
    return v

_FS_SYMBOLS = {"triangle-up": "triangle", "0": "circle", "1": "square", "2": "diamond", "3": "cross", "5": "triangle"}
_FS_MARKERS = {"o": "circle", "^": "triangle", "s": "square", "D": "diamond", "P": "cross", "X": "x", "v": "triangle-down", "d": "thin_diamond", "*": "star", "p": "pentagon", "h": "hexagon"}

def _fs_shape(path):
    """The name of a matplotlib marker path (scatter and seaborn store them in marker units)."""
    import numpy as np
    from matplotlib.markers import MarkerStyle
    def norm(v):
        v = np.asarray(v, dtype=float)
        s = np.abs(v).max()
        return v / s if s else v
    v = norm(path.vertices)
    for code, name in _FS_MARKERS.items():
        ms = MarkerStyle(code)
        ref = norm(ms.get_path().transformed(ms.get_transform()).vertices)
        if ref.shape == v.shape and np.allclose(ref, v, atol=1e-6):
            return name
    return "other"

def _fs_label(v):
    import numpy as np, pandas as pd
    if isinstance(v, (float, np.floating)) and float(v).is_integer():
        v = int(v)
    if isinstance(v, (pd.Timestamp, np.datetime64)):
        return str(pd.Timestamp(v).date())
    return str(v)

# ---- matplotlib ---------------------------------------------------------------------------------

def _fs_mpl_axis(ax, which, fig):
    import numpy as np
    from matplotlib.ticker import FixedFormatter, FixedLocator, FuncFormatter
    axis = ax.xaxis if which == "x" else ax.yaxis
    conv = axis.get_converter() if hasattr(axis, "get_converter") else axis.converter
    name = type(conv).__name__ if conv is not None else ""
    label = axis.get_label().get_text()
    lim = ax.get_xlim() if which == "x" else ax.get_ylim()
    locs = list(axis.get_ticklocs())
    texts = [t.get_text() for t in axis.get_majorticklabels()]
    # Labelled fixed ticks (set_xticks(..., labels=...), imshow, sns.heatmap) are categories too.
    # (a polar angle wraps its locator in a ThetaLocator)
    locator = getattr(axis.get_major_locator(), "base", axis.get_major_locator())
    fixed = isinstance(locator, FixedLocator) and isinstance(axis.get_major_formatter(), (FixedFormatter, FuncFormatter))
    # A shared axis (sharex) keeps the converter on the first Axes only; the others still have the
    # category locator.
    category = "StrCategory" in name or "StrCategory" in type(locator).__name__
    if category or fixed:
        lo, hi = min(lim), max(lim)
        mapping = getattr(axis.units, "_mapping", None) if category else None
        if mapping and not any(texts):
            # Shared axes (sharex/sharey) hide the inner Axes' tick labels: take the categories from
            # the axis's unit mapping (category → position) instead.
            locs, texts = list(mapping.values()), [str(k) for k in mapping]
        pairs = [(l, t) for l, t in zip(locs, texts) if lo - 1e-9 <= l <= hi + 1e-9]
        # Drawing order: x left to right, y top to bottom (display coordinates); a polar angle in the
        # axis' own direction, from its first category.
        if which == "x" and ax.name == "polar":
            pairs.sort(key=lambda p: p[0])
        elif which == "x":
            disp = lambda l: ax.transData.transform((l, 0))[0]
            pairs.sort(key=lambda p: disp(p[0]))
        else:
            disp = lambda l: -ax.transData.transform((0, l))[1]
            pairs.sort(key=lambda p: disp(p[0]))
        return {"label": label, "scale": "band", "categories": [t for _, t in pairs], "_locs": [l for l, _ in pairs]}
    pos = ax.get_position()
    inches = pos.width * fig.get_figwidth() if which == "x" else pos.height * fig.get_figheight()
    if "Date" in name:
        return {"label": label, "scale": "time", "domain": [lim[0] * 86400000.0, lim[1] * 86400000.0], "inches": inches}
    scale = "log" if axis.get_scale() == "log" else "linear"
    lo, hi = min(lim), max(lim)
    eps = 1e-10 * (hi - lo)
    ticks = [float(t) for t in locs if lo - eps <= t <= hi + eps]
    out = {"label": label, "scale": scale, "domain": [float(lim[0]), float(lim[1])], "inches": inches}
    if scale == "linear":
        out["ticks"] = ticks
    return out

def _fs_points(x, y):
    import numpy as np
    def ms(a):
        a = np.asarray(a)
        if a.dtype.kind == "M":
            return a.astype("datetime64[ms]").astype(float)
        try:
            return a.astype(float)
        except (TypeError, ValueError):
            return None
    fx, fy = ms(x), ms(y)
    if fx is None or fy is None:
        return []
    ok = np.isfinite(fx) & np.isfinite(fy)
    return [[float(a), float(b)] for a, b in zip(fx[ok], fy[ok])]
def _fs_mpl_boxes(ax, xa, ya):
    # Box plots (plt.boxplot, sns.boxplot) are drawn as plain artists: a rectangle per box (a closed
    # 5-point line, or a patch with patch_artist / in seaborn), whiskers along the value axis from the
    # box to their ends, a median across the box, fliers as a marker-only line. Read them back from that.
    import numpy as np
    from matplotlib.lines import Line2D
    from matplotlib.patches import PathPatch, Rectangle
    from matplotlib.path import Path
    if ya["scale"] == "band" and xa["scale"] != "band":
        v, c, cat = 0, 1, ya
    elif xa["scale"] == "band" and ya["scale"] != "band":
        v, c, cat = 1, 0, xa
    else:
        return [], set()
    def rect(pts):
        pts = np.asarray(pts, dtype=float)
        if len(pts) < 4 or not np.isfinite(pts).all():
            return None
        xs, ys = np.unique(np.round(pts[:, 0], 9)), np.unique(np.round(pts[:, 1], 9))
        if len(xs) != 2 or len(ys) != 2:
            return None
        return pts[:, 0].min(), pts[:, 0].max(), pts[:, 1].min(), pts[:, 1].max()
    rects = []
    used = set()
    for line in ax.lines:
        xy = np.column_stack([np.asarray(d, dtype=float) for d in line.get_data()]) if len(line.get_xdata()) == 5 else None
        r = rect(xy) if xy is not None and np.allclose(xy[0], xy[-1]) else None
        if r:
            rects.append(r)
            used.add(id(line))
    for p in ax.patches:
        if isinstance(p, PathPatch) and not isinstance(p, Rectangle):
            path = p.get_path()
            verts = path.vertices if path.codes is None else path.vertices[path.codes != Path.CLOSEPOLY]
            r = rect(verts)
            if r:
                rects.append(r)
    two = [l for l in ax.lines if id(l) not in used and len(l.get_xdata()) == 2 and l.get_linestyle() not in ("None", "")]
    marked = [l for l in ax.lines if l.get_marker() not in ("None", "", None) and l.get_linestyle() in ("None", "")]
    out = []
    for r in rects:
        lo, hi = (r[0], r[1]) if v == 0 else (r[2], r[3])
        c0, c1 = (r[2], r[3]) if v == 0 else (r[0], r[1])
        cc, w = (c0 + c1) / 2, c1 - c0
        med, wlo, whi, nfl = None, lo, hi, 0
        for l in two:
            pts = np.column_stack([np.asarray(d, dtype=float) for d in l.get_data()])
            if abs(pts[0, v] - pts[1, v]) < 1e-9 and abs(abs(pts[0, c] - pts[1, c]) - w) < 1e-6 * max(1, w) and abs((pts[0, c] + pts[1, c]) / 2 - cc) < 1e-6:
                if lo - 1e-9 <= pts[0, v] <= hi + 1e-9:
                    med = float(pts[0, v])
                    used.add(id(l))
            elif abs(pts[0, c] - cc) < 1e-6 and abs(pts[1, c] - cc) < 1e-6:
                a, b = sorted(pts[:, v])
                if abs(b - lo) < 1e-9 * max(1, abs(lo)):
                    wlo = float(a)
                    used.add(id(l))
                elif abs(a - hi) < 1e-9 * max(1, abs(hi)):
                    whi = float(b)
                    used.add(id(l))
            elif abs(pts[0, v] - pts[1, v]) < 1e-9 and abs((pts[0, c] + pts[1, c]) / 2 - cc) < 1e-6:
                used.add(id(l))  # a cap
        for l in marked:
            pts = np.column_stack([np.asarray(d, dtype=float) for d in l.get_data()]) if len(l.get_xdata()) else np.zeros((0, 2))
            near = np.abs(pts[:, c] - cc) <= w / 2 + 1e-9 if len(pts) else np.zeros(0, bool)
            if len(pts) == 0 or near.all():
                nfl += int(near.sum())
                if len(pts) == 0 or near.any():
                    used.add(id(l))
        name = _fs_nearest(cat["_locs"], cat["categories"], cc) if cat["categories"] else ""
        out.append([name, float(lo), med if med is not None else float("nan"), float(hi), wlo, whi, nfl])
    return out, used
def _fs_nearest(locs, cats, v):
    i = min(range(len(locs)), key=lambda k: abs(locs[k] - v))
    return cats[i]

def _fs_mpl_marks(ax, xa, ya):
    import numpy as np
    from matplotlib.collections import PathCollection, PolyCollection, QuadMesh
    from matplotlib.patches import Rectangle
    marks = {}
    def band_or_span(a, lo, hi):
        if a["scale"] == "band":
            return _fs_nearest(a["_locs"], a["categories"], (lo + hi) / 2)
        return [float(lo), float(hi)]
    for c in ax.collections:
        if isinstance(c, PathCollection):
            off = np.ma.masked_invalid(np.ma.asarray(c.get_offsets()))
            ok = ~np.ma.getmaskarray(off).any(axis=1) if off.size else np.zeros(0, bool)
            # A log axis does not draw values at or below 0.
            if off.size and ax.get_xscale() == "log":
                ok &= np.ma.getdata(off)[:, 0] > 0
            if off.size and ax.get_yscale() == "log":
                ok &= np.ma.getdata(off)[:, 1] > 0
            n = int(ok.sum())
            m = marks.setdefault("point", {"kind": "point", "n": 0, "shapes": {}})
            m["n"] += n
            if "opacity" not in m:
                a = c.get_alpha()
                fc = c.get_facecolors()
                m["opacity"] = float(a if a is not None else (fc[0][3] if len(fc) else 1.0))
            # One path for every point, or one per point (seaborn's style=).
            paths = c.get_paths()
            names = [_fs_shape(p) for p in paths] if paths else []
            for i in np.flatnonzero(ok):
                if names:
                    k = names[i] if len(names) > 1 else names[0]
                    m["shapes"][k] = m["shapes"].get(k, 0) + 1
        elif isinstance(c, QuadMesh):
            arr = np.ma.masked_invalid(np.ma.asarray(c.get_array()))
            coords = c.get_coordinates()
            rows, cols = coords.shape[0] - 1, coords.shape[1] - 1
            arr = arr.reshape(rows, cols)
            cells = []
            for i in range(rows):
                for j in range(cols):
                    if arr.mask is not np.ma.nomask and np.ma.getmaskarray(arr)[i, j]:
                        continue
                    cx = (coords[i, j, 0] + coords[i + 1, j + 1, 0]) / 2
                    cy = (coords[i, j, 1] + coords[i + 1, j + 1, 1]) / 2
                    cells.append([_fs_nearest(xa["_locs"], xa["categories"], cx), _fs_nearest(ya["_locs"], ya["categories"], cy), float(arr[i, j])])
            m = marks.setdefault("rect", {"kind": "rect", "cells": []})
            m["cells"] += cells
        elif isinstance(c, PolyCollection):
            paths = [p for p in c.get_paths() if len(p.vertices)]
            if paths:
                m = marks.setdefault("area", {"kind": "area", "n": 0})
                m["n"] += len(paths)
    for im in ax.images:
        arr = np.ma.masked_invalid(np.ma.asarray(im.get_array()))
        x0, x1, y0, y1 = im.get_extent()
        rows, cols = arr.shape[:2]
        cells = []
        for i in range(rows):
            for j in range(cols):
                if np.ma.getmaskarray(arr)[i, j]:
                    continue
                cx = x0 + (j + 0.5) * (x1 - x0) / cols
                # extent is (left, right, bottom, top); with origin "upper" row 0 is at the top.
                cy = (y1 + (i + 0.5) * (y0 - y1) / rows) if im.origin == "upper" else (y0 + (i + 0.5) * (y1 - y0) / rows)
                cells.append([_fs_nearest(xa["_locs"], xa["categories"], cx), _fs_nearest(ya["_locs"], ya["categories"], cy), float(arr[i, j])])
        m = marks.setdefault("rect", {"kind": "rect", "cells": []})
        m["cells"] += cells
    if xa["scale"] == "band" and ya["scale"] == "band" and ax.texts:
        from matplotlib.colors import to_hex
        texts = []
        for t in ax.texts:
            tx, ty = t.get_position()
            texts.append([_fs_nearest(xa["_locs"], xa["categories"], float(tx)), _fs_nearest(ya["_locs"], ya["categories"], float(ty)), t.get_text(), to_hex(t.get_color())])
        marks["text"] = {"kind": "text", "n": len(texts), "texts": texts}
    boxes, used = _fs_mpl_boxes(ax, xa, ya)
    if boxes:
        marks["box"] = {"kind": "box", "n": len(boxes), "boxes": boxes}
    lengths = []
    points = []
    colors = []
    from matplotlib.colors import to_hex
    for line in ax.lines:
        if id(line) in used:
            continue
        x, y = (np.asarray(d, dtype=float) if np.asarray(d).dtype.kind in "fiu" else np.asarray(d) for d in line.get_data())
        # On a time axis, seaborn hands matplotlib date numbers (days since 1970), plt.plot datetimes.
        if xa["scale"] == "time" and x.dtype.kind in "fiu":
            x = (x * 86400000.0).astype("datetime64[ms]")
        if ya["scale"] == "time" and y.dtype.kind in "fiu":
            y = (y * 86400000.0).astype("datetime64[ms]")
        n = len(x)
        if n >= 2:
            lengths.append(n)
            points.append(_fs_points(x, y))
            colors.append(to_hex(line.get_color()))
    if lengths:
        marks["line"] = {"kind": "line", "n": len(lengths), "lengths": lengths, "points": points, "colors": colors}
    from matplotlib.patches import Wedge
    wedges = [p for p in ax.patches if isinstance(p, Wedge)]
    if wedges:
        marks["arc"] = {"kind": "arc", "n": len(wedges), "shares": [float(((w.theta2 - w.theta1) % 360 or 360) / 360) for w in wedges]}
    bars, fills, offsets = [], [], []
    def offset_in(a, lo, hi):
        # the bar's centre from its category's, in steps between two categories
        locs = a["_locs"]
        c = (lo + hi) / 2
        step = min((abs(u - v) for u, v in zip(locs, locs[1:])), default=1.0) or 1.0
        return round(float(c - min(locs, key=lambda l: abs(l - c))) / step, 6)
    for p in ax.patches:
        if not isinstance(p, Rectangle):
            continue
        w, h = p.get_width(), p.get_height()
        if not (np.isfinite(w) and np.isfinite(h)) or h == 0 or w == 0:
            continue
        fills.append(to_hex(p.get_facecolor()))
        x0, y0 = p.get_x(), p.get_y()
        if ya["scale"] == "band" and xa["scale"] != "band":
            # Horizontal bars (barh, a categorical y in seaborn): the category from y, the span along x.
            bars.append([band_or_span(ya, y0, y0 + h), float(min(x0, x0 + w)), float(max(x0, x0 + w))])
            offsets.append(offset_in(ya, y0, y0 + h))
        else:
            bars.append([band_or_span(xa, x0, x0 + w), float(min(y0, y0 + h)), float(max(y0, y0 + h))])
            if xa["scale"] == "band":
                offsets.append(offset_in(xa, x0, x0 + w))
    if bars:
        marks["bar"] = {"kind": "bar", "n": len(bars), "bars": bars, "colors": fills}
        if len(offsets) == len(bars):
            marks["bar"]["offsets"] = offsets
    for m in marks.values():
        if "cells" in m:
            m["n"] = len(m["cells"])
    return list(marks.values())

_FS_COLOR_AT = (0, 0.25, 0.5, 0.75, 1.0)

def _fs_hex(rgba):
    return "#" + "".join(f"{round(float(c) * 255):02x}" for c in rgba[:3])

def _fs_rgb(color):
    """'#rrggbb' or 'rgb(r, g, b)' → (r, g, b), 0–255."""
    c = color.strip()
    if c.startswith("#"):
        return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))
    return tuple(float(v) for v in c[c.index("(") + 1:c.index(")")].split(",")[:3])

def _fs_css_hex(color):
    """A plotly colour ('#rrggbb', 'rgb(…)', a CSS name) as '#rrggbb'; None when there is none."""
    if not isinstance(color, str):
        return None
    try:
        return "#" + "".join(f"{round(v):02x}" for v in _fs_rgb(color))
    except ValueError:
        from matplotlib.colors import to_hex
        try:
            return to_hex(color)
        except ValueError:
            return None

def _fs_colorscale_at(stops, t):
    """A plotly colorscale's colour at t: linear in RGB between the two stops around it."""
    stops = [(float(p), _fs_rgb(c)) for p, c in stops]
    for (p0, c0), (p1, c1) in zip(stops, stops[1:]):
        if p0 <= t <= p1:
            f = 0 if p1 == p0 else (t - p0) / (p1 - p0)
            return "#" + "".join(f"{round(a + f * (b - a)):02x}" for a, b in zip(c0, c1))
    return "#" + "".join(f"{round(v):02x}" for v in stops[-1][1])

def _fs_handle_color(h):
    """The colour a legend handle shows: a line's colour, a patch's or a marker's fill."""
    from matplotlib.colors import to_hex
    from matplotlib.lines import Line2D
    if isinstance(h, Line2D):
        return to_hex(h.get_color() if h.get_linestyle() not in ("None", "") else h.get_markerfacecolor())
    fc = h.get_facecolor()
    return to_hex(fc[0] if getattr(fc, "ndim", 1) == 2 else fc)

def _fs_mpl_order(ax):
    # matplotlib draws an Axes' artists sorted by zorder; ties keep the order they were added in.
    from matplotlib.collections import PathCollection, PolyCollection
    from matplotlib.lines import Line2D
    kinds = []
    for a in sorted(ax._children, key=lambda a: a.get_zorder()):
        if not a.get_visible():
            continue
        k = ("point" if isinstance(a, PathCollection) else "area" if isinstance(a, PolyCollection)
             else "line" if isinstance(a, Line2D) and len(a.get_xdata()) and a.get_linestyle() not in ("None", "") else None)
        if k and (not kinds or kinds[-1] != k):
            kinds.append(k)
    return kinds

def _fs_matplotlib(fig):
    fig.canvas.draw()
    colorbars = [ax for ax in fig.axes if getattr(ax, "_colorbar", None) is not None]
    axes = [ax for ax in fig.axes if ax not in colorbars and ax.get_visible()]
    out = {"library": "matplotlib", "panels": []}
    xa = _fs_mpl_axis(axes[0], "x", fig)
    ya = _fs_mpl_axis(axes[0], "y", fig)
    # Facets label only the outer axes: take the first label any panel has.
    for ax in axes:
        xa["label"] = xa["label"] or ax.get_xlabel()
        ya["label"] = ya["label"] or ax.get_ylabel()
    for ax in axes:
        axx = _fs_mpl_axis(ax, "x", fig)
        axy = _fs_mpl_axis(ax, "y", fig)
        panel = {"marks": _fs_mpl_marks(ax, axx, axy), "order": _fs_mpl_order(ax)}
        if len(axes) > 1:
            panel["title"] = ax.get_title()
            panel["y"] = {k: v for k, v in axy.items() if k != "_locs"}
        out["panels"].append(panel)
    if len(axes) > 1:
        out["sharedY"] = all(axes[0].get_shared_y_axes().joined(axes[0], ax) for ax in axes[1:])
        # twinx: two Axes in the same box, sharing x
        boxes = [tuple(round(v, 6) for v in ax.get_position().bounds) for ax in axes]
        if len(set(boxes)) < len(boxes):
            out["dualY"] = True
    for a in (xa, ya):
        a.pop("_locs", None)
    out["x"], out["y"] = xa, ya
    sup = fig._suptitle.get_text() if fig._suptitle is not None else ""
    # One Axes: its title at any loc ("left", "center", "right"; the first one set wins).
    ax_title = next((t for t in (axes[0].get_title(loc) for loc in ("left", "center", "right")) if t), "") if len(axes) == 1 else ""
    title = sup or ax_title
    if title:
        out["title"] = title
    if sup and ax_title:
        out["subtitle"] = ax_title
    legend = next((ax.get_legend() for ax in axes if ax.get_legend() is not None), None) or (fig.legends[0] if fig.legends else None)
    if legend is not None:
        out["legend"] = {"title": legend.get_title().get_text(), "entries": [t.get_text() for t in legend.get_texts()],
                         "colors": [_fs_handle_color(h) for h in legend.legend_handles]}
    if colorbars:
        cax = colorbars[0]
        cmap = cax._colorbar.cmap
        out["colorbar"] = {"title": cax.get_ylabel() or cax.get_xlabel(), "colors": [_fs_hex(cmap(t)) for t in _FS_COLOR_AT]}
    if axes[0].name == "polar":
        import math
        ax = axes[0]
        locs = sorted(float(l) for l in ax.xaxis.get_ticklocs())
        # the angle on screen, counterclockwise from east, then as a compass bearing
        screen = ax.get_theta_offset() + ax.get_theta_direction() * (locs[0] if locs else 0.0)
        out["coord"] = {"kind": "polar", "start": round((90 - math.degrees(screen)) % 360, 9), "clockwise": bool(ax.get_theta_direction() < 0)}
    from matplotlib.text import Annotation, Text
    notes = []
    for ax in axes:
        heat = any(m.get("kind") == "text" for p in out["panels"] for m in p["marks"])
        for t in ax.texts:
            if heat or not t.get_text():
                continue
            if type(t) is Text or (isinstance(t, Annotation) and t.arrow_patch is not None):
                notes.append(t.get_text())
    if notes:
        out["notes"] = notes
    if len(axes) == 1 and axes[0].name != "polar":
        box = axes[0].get_position()
        w, h = fig.get_size_inches()
        out["aspect"] = float(box.width * w / (box.height * h))
    return out

# ---- plotly ---------------------------------------------------------------------------------------

def _fs_arr(v):
    # plotly sends numeric arrays as {"dtype", "bdata"(, "shape")}: base64 of the raw values.
    import base64, re
    import numpy as np
    if v is None:
        return np.asarray([])
    if isinstance(v, dict) and "bdata" in v:
        arr = np.frombuffer(base64.b64decode(v["bdata"]), dtype=np.dtype(v["dtype"]))
        shape = v.get("shape")
        if shape:
            arr = arr.reshape([int(n) for n in str(shape).split(",")])
        return arr.astype(float)
    arr = np.asarray(v)
    if arr.dtype.kind == "O" or arr.dtype.kind == "U":
        flat = [x for x in arr.ravel() if x is not None]
        if flat and all(isinstance(x, (int, float)) for x in flat):
            return np.asarray([np.nan if x is None else x for x in arr.ravel()], dtype=float).reshape(arr.shape)
        if flat and all(isinstance(x, str) and re.match(r"\d{4}-\d{2}-\d{2}", x) for x in flat):
            return arr.astype("datetime64[ns]")
    return arr

def _fs_plotly(fig):
    import math, re
    import numpy as np
    d = fig.to_dict()
    for tr in d.get("data", []):
        for k in ("x", "y", "z", "r", "theta"):
            if k in tr:
                tr[k] = _fs_arr(tr[k])
    layout = d.get("layout", {})
    traces = d.get("data", [])
    if traces and traces[0].get("type") == "barpolar":
        return _fs_plotly_polar(layout, traces)
    def text(obj):
        t = (obj or {}).get("title")
        if isinstance(t, dict):
            return t.get("text") or ""
        return t or ""
    def kind_of(values):
        arr = np.asarray(values) if values is not None else np.asarray([])
        if arr.dtype.kind == "M":
            return "time"
        if arr.dtype.kind in "fiub":
            return "linear"
        return "band"
    def axis(name, values):
        lay = layout.get(name, {})
        t = lay.get("type")
        scale = {"log": "log", "category": "band", "date": "time", "linear": "linear"}.get(t) or kind_of(values)
        out = {"label": text(lay), "scale": scale}
        rng = lay.get("range")
        if scale in ("linear", "log") and isinstance(rng, (list, tuple)) and len(rng) == 2 and all(isinstance(v, (int, float)) for v in rng):
            # a log axis' range is in powers of ten
            out["domain"] = [float(10 ** rng[0]), float(10 ** rng[1])] if scale == "log" else [float(rng[0]), float(rng[1])]
        if scale == "band":
            cats = []
            for tr in traces:
                for v in tr.get("x" if name.startswith("x") else "y", []):
                    # plotly.js draws nothing for a missing value (null in the figure's JSON)
                    if v is None or (isinstance(v, float) and math.isnan(v)):
                        continue
                    s = _fs_label(v)
                    if s not in cats:
                        cats.append(s)
            if lay.get("categoryarray") is not None and lay.get("categoryorder") in (None, "array"):
                cats = [_fs_label(v) for v in lay["categoryarray"]]
            if lay.get("autorange") == "reversed" or name.startswith("y"):
                # plotly draws the first y category at the bottom unless the axis is reversed (px.imshow).
                cats = cats if lay.get("autorange") == "reversed" else cats[::-1]
            out["categories"] = cats
        return out
    first = traces[0] if traces else {}
    out = {"library": "plotly"}
    xvals = first.get("x")
    yvals = first.get("y")
    out["x"] = axis("xaxis", xvals)
    out["y"] = axis("yaxis", yvals)
    if not out["y"]["label"] and first.get("type") == "histogram":
        out["y"]["label"] = "count"
    title = text(layout)
    if title:
        out["title"] = title
    sub = (layout.get("title") or {}).get("subtitle") if isinstance(layout.get("title"), dict) else None
    if isinstance(sub, dict) and sub.get("text"):
        out["subtitle"] = sub["text"]
    # Panels: one per x axis (facet_col, wrapped or not), in the order they are drawn: top row first,
    # left to right (plotly express numbers wrapped facets' axes from the bottom row up).
    names = sorted({tr.get("xaxis", "x") for tr in traces}, key=lambda a: int(a[1:] or 1))
    yof = {}
    for tr in traces:
        yof.setdefault(tr.get("xaxis", "x"), tr.get("yaxis", "y"))
    def dom(axis_name):
        return layout.get(axis_name[0] + "axis" + axis_name[1:], {}).get("domain", [0, 1])
    names.sort(key=lambda a: (-round(dom(yof[a])[1], 6), dom(a)[0]))
    # A facet's title: the paper annotation at the top centre of its panel ("panel=N01 garden", or as
    # renamed with for_each_annotation).
    facet_titles = set()
    notes = []
    for a in names:
        xd, yd = dom(a), dom(yof[a])
        hit = next((n for n in layout.get("annotations", []) if n.get("xref") == "paper" and n.get("yref") == "paper"
                    and abs(n.get("x", -1) - (xd[0] + xd[1]) / 2) < 1e-6 and abs(n.get("y", -1) - yd[1]) < 1e-6), None)
        notes.append(hit or {"text": ""})
        if hit is not None:
            facet_titles.add(id(hit))
    barmode = layout.get("barmode")
    panels = []
    for i, a in enumerate(names):
        marks = {}
        stack = {}
        # Grouped bars (barmode "group", plotly.js's default): each bar trace its own slot in the
        # category, left to right in trace order, together 1 - bargap of the step wide.
        bar_traces = [t for t in traces if t.get("xaxis", "x") == a and t.get("type") == "bar"]
        grouped = barmode in (None, "group") and len(bar_traces) > 1
        gap = layout.get("bargap", 0.2)
        for tr in [t for t in traces if t.get("xaxis", "x") == a]:
            typ = tr.get("type", "scatter")
            x = tr.get("x")
            y = tr.get("y")
            if typ in ("scatter", "scattergl"):
                mode = tr.get("mode", "markers")
                def valid(a):
                    a = np.asarray(a)
                    if a.dtype.kind == "f":
                        return ~np.isnan(a)
                    if a.dtype.kind == "M":
                        return ~np.isnat(a)
                    return np.asarray([v is not None for v in a])
                ok = valid(x) & valid(y)
                # A log axis does not draw values at or below 0.
                for v, ax_name in ((x, "xaxis"), (y, "yaxis")):
                    if layout.get(ax_name, {}).get("type") == "log":
                        ok &= np.asarray(v, dtype=float) > 0
                if "markers" in mode:
                    m = marks.setdefault("point", {"kind": "point", "n": 0, "shapes": {}})
                    m["n"] += int(sum(ok))
                    if "opacity" not in m:
                        op = (tr.get("marker") or {}).get("opacity", tr.get("opacity", 1))
                        m["opacity"] = float(op) if isinstance(op, (int, float)) else 1.0
                    sym = (tr.get("marker") or {}).get("symbol", "circle")
                    syms = list(sym) if isinstance(sym, (list, tuple, np.ndarray)) else [sym] * len(ok)
                    for s_, keep in zip(syms, ok):
                        if keep:
                            k = _FS_SYMBOLS.get(str(s_), str(s_))
                            m["shapes"][k] = m["shapes"].get(k, 0) + 1
                if "lines" in mode:
                    m = marks.setdefault("line", {"kind": "line", "n": 0, "lengths": [], "points": [], "colors": []})
                    m["n"] += 1
                    m["lengths"].append(int(sum(ok)))
                    m["points"].append(_fs_points(np.asarray(x)[ok], np.asarray(y)[ok]))
                    m["colors"].append(_fs_css_hex((tr.get("line") or {}).get("color")))
            elif typ == "bar":
                m = marks.setdefault("bar", {"kind": "bar", "n": 0, "bars": [], "colors": [], "offsets": []})
                slot = bar_traces.index(tr) if grouped else None
                off = ((slot + 0.5) / len(bar_traces) - 0.5) * (1 - gap) if grouped else 0.0
                # orientation "h": the categories in y, the values in x.
                pairs = list(zip(y, x) if tr.get("orientation") == "h" else zip(x, y))
                # marker.color: one for the trace or one per bar
                mc = (tr.get("marker") or {}).get("color")
                fills = list(mc) if isinstance(mc, (list, tuple, np.ndarray)) else [mc] * len(pairs)
                for (xv, yv), fill in zip(pairs, fills):
                    yv = _fs_clean(yv)
                    if yv is None or yv == 0:
                        continue
                    m["colors"].append(_fs_css_hex(fill))
                    k = _fs_label(xv)
                    base = stack.get(k, 0) if barmode in ("relative", "stack") else 0
                    # lower end first, as for matplotlib's patches (a negative bar hangs below its base)
                    m["bars"].append([k, float(min(base, base + yv)), float(max(base, base + yv))])
                    m["offsets"].append(round(off, 6))
                    if barmode in ("relative", "stack"):
                        stack[k] = base + yv
                m["n"] = len(m["bars"])
            elif typ == "box":
                # plotly.js computes the box itself: quartiles at position p·n − 0.5 (its "linear"
                # quartilemethod), whiskers at the most extreme values within 1.5·IQR.
                horizontal = tr.get("orientation") == "h"
                vals = np.asarray(x if horizontal else y, dtype=float)
                grp = y if horizontal else x
                grp = [_fs_label(g) for g in grp] if grp is not None and len(grp) == len(vals) else [""] * len(vals)
                m = marks.setdefault("box", {"kind": "box", "n": 0, "boxes": []})
                for g in dict.fromkeys(grp):
                    a = np.sort(vals[(np.asarray(grp) == g) & ~np.isnan(vals)])
                    if not len(a):
                        continue
                    def q(p):
                        t = p * len(a) - 0.5
                        if t < 0:
                            return float(a[0])
                        if t > len(a) - 1:
                            return float(a[-1])
                        lo = int(math.floor(t))
                        return float(a[lo] + (t - lo) * (a[int(math.ceil(t))] - a[lo]))
                    q1, med, q3 = q(0.25), q(0.5), q(0.75)
                    lf, uf = q1 - 1.5 * (q3 - q1), q3 + 1.5 * (q3 - q1)
                    wlo = min(q1, float(a[a >= lf].min()))
                    whi = max(q3, float(a[a <= uf].max()))
                    m["boxes"].append([g, q1, med, q3, wlo, whi, int(((a < wlo) | (a > whi)).sum())])
                m["n"] = len(m["boxes"])
            elif typ == "histogram":
                xb = tr.get("xbins") or {}
                start, end, size = xb.get("start"), xb.get("end"), xb.get("size")
                m = marks.setdefault("bar", {"kind": "bar", "n": 0, "bars": []})
                if None not in (start, end, size):
                    vals = np.asarray(x, dtype=float)
                    # histfunc "avg": the mean of y over each bin's rows (plotly.js's default counts them)
                    avg = tr.get("histfunc") == "avg" and y is not None
                    ys = np.asarray(y, dtype=float) if avg else np.zeros(len(vals))
                    keep = ~np.isnan(vals) & ~np.isnan(ys)
                    vals, ys = vals[keep], ys[keep]
                    nb = int(math.floor((end - start) / size + 1e-9))
                    k = np.floor((vals - start) / size + 1e-9).astype(int)
                    for b in range(nb):
                        inside = (k == b) & (vals >= start) & (vals < end + 1e-9)
                        c = int(inside.sum())
                        if c:
                            v = float(ys[inside].mean()) if avg else float(c)
                            m["bars"].append([[start + b * size, start + (b + 1) * size], min(0.0, v), max(0.0, v)])
                elif kind_of(x) == "band":
                    # Categories: plotly.js gives each its rows' count (histfunc "count", the default),
                    # or the sum or mean of y over them; traces stack under barmode "relative"/"stack".
                    func = tr.get("histfunc") or "count"
                    ys = np.asarray(y, dtype=float) if y is not None and func != "count" else None
                    groups = {}
                    for j, xv in enumerate(x):
                        if xv is None or (isinstance(xv, float) and math.isnan(xv)) or (ys is not None and math.isnan(ys[j])):
                            continue
                        groups.setdefault(_fs_label(xv), []).append(1.0 if ys is None else float(ys[j]))
                    for k, vs in groups.items():
                        v = float(sum(vs)) if func in ("count", "sum") else float(np.mean(vs)) if func == "avg" else None
                        if v is None or v == 0:
                            continue
                        base = stack.get(k, 0) if barmode in ("relative", "stack") else 0
                        m["bars"].append([k, float(min(base, base + v)), float(max(base, base + v))])
                        if barmode in ("relative", "stack"):
                            stack[k] = base + v
                elif x is not None:
                    # Numbers without stated bins: plotly.js picks the bins in the browser, so the figure
                    # holds no bars, only the values it will bin.
                    vals = np.asarray(x, dtype=float)
                    m["binned"] = m.get("binned", 0) + int((~np.isnan(vals)).sum())
                m["n"] = len(m["bars"])
            elif typ == "pie":
                vals = np.asarray(_fs_arr(tr.get("values")), dtype=float)  # base64 in the figure's JSON
                m = marks.setdefault("arc", {"kind": "arc", "n": 0, "shares": []})
                m["shares"] += (vals / vals.sum()).tolist()
                m["n"] = len(m["shares"])
            elif typ == "heatmap":
                z = np.asarray(tr.get("z"), dtype=float)
                xs = [_fs_label(v) for v in tr.get("x")]
                ys = [_fs_label(v) for v in tr.get("y")]
                cells = [[xs[j], ys[i], float(z[i, j])] for i in range(z.shape[0]) for j in range(z.shape[1]) if not math.isnan(z[i, j])]
                m = marks.setdefault("rect", {"kind": "rect", "cells": []})
                m["cells"] += cells
                m["n"] = len(m["cells"])
                tpl = tr.get("texttemplate")
                if tpl:
                    # "%{z}" or "%{z:.1f}" (d3-format, which Python's format() reads alike for these)
                    fmt = re.fullmatch(r"%\{z(?::([^}]*))?\}", tpl)
                    color = _fs_css_hex((tr.get("textfont") or {}).get("color"))
                    def show(v):
                        return format(v, fmt.group(1)) if fmt and fmt.group(1) else _fs_label(v)
                    texts = [[c[0], c[1], str(show(c[2])), color] for c in cells]
                    t = marks.setdefault("text", {"kind": "text", "texts": []})
                    t["texts"] += texts
                    t["n"] = len(t["texts"])
        panel = {"marks": list(marks.values()), "order": []}
        for tr in [t for t in traces if t.get("xaxis", "x") == names[i]]:
            mode = tr.get("mode") or ""
            k = ("line" if "lines" in mode else "point") if tr.get("type", "scatter") in ("scatter", "scattergl") else None
            if k and (not panel["order"] or panel["order"][-1] != k):
                panel["order"].append(k)
        if len(names) > 1 and notes[i]["text"]:
            panel["title"] = notes[i]["text"]
        panels.append(panel)
    out["panels"] = panels
    if len(names) > 1:
        # plotly express ties each facet's y axis to the first one (matches="y") unless told not to.
        ys = sorted({tr.get("yaxis", "y") for tr in traces} - {"y"})
        out["sharedY"] = all(layout.get("yaxis" + a[1:], {}).get("matches") == "y" for a in ys)
    if first.get("type") == "heatmap":
        out["x"]["categories"] = [_fs_label(v) for v in first.get("x")]
        ys = [_fs_label(v) for v in first.get("y")]
        out["y"]["categories"] = ys if layout.get("yaxis", {}).get("autorange") == "reversed" else ys[::-1]
    # layout.showlegend False hides the legend whatever the traces say
    shown = [tr for tr in traces if tr.get("showlegend", True) and tr.get("name")] if layout.get("showlegend", True) else []
    legend_title = text(layout.get("legend"))
    if shown and legend_title:
        entries, colors = [], []
        for tr in shown:
            if tr["name"] not in entries:
                entries.append(tr["name"])
                c = (tr.get("line") or {}).get("color") if "lines" in (tr.get("mode") or "") else None
                c = c or (tr.get("marker") or {}).get("color")
                colors.append("#" + "".join(f"{round(v):02x}" for v in _fs_rgb(c)) if isinstance(c, str) else None)
        out["legend"] = {"title": legend_title, "entries": entries, "colors": colors}
    # plotly.js draws a coloraxis' colour bar unless showscale is off; px.imshow sets only the colorscale.
    ca = layout.get("coloraxis") or {}
    if (ca.get("colorbar") is not None or ca.get("colorscale")) and ca.get("showscale", True):
        out["colorbar"] = {"title": text(ca.get("colorbar") or {})}
        stops = ca.get("colorscale")
        if stops:
            out["colorbar"]["colors"] = [_fs_colorscale_at(stops, t) for t in _FS_COLOR_AT]
    plotly_notes = [str(a.get("text", "")).replace("<br>", "\n") for a in layout.get("annotations", [])
                    if a.get("text") and id(a) not in facet_titles and not ("=" in str(a["text"]) and a.get("yref") == "paper")]
    if plotly_notes:
        out["notes"] = plotly_notes
    if any(isinstance(v, dict) and v.get("overlaying") for k, v in layout.items() if k.startswith("yaxis")):
        out["dualY"] = True
    if layout.get("width") and layout.get("height") and len(out.get("panels", [])) <= 1:
        m = {"l": 80, "r": 80, "t": 100, "b": 80, **(layout.get("margin") or {})}
        out["aspect"] = (layout["width"] - m["l"] - m["r"]) / (layout["height"] - m["t"] - m["b"])
    return out

def _fs_plotly_polar(layout, traces):
    # Bars on a polar axis: theta the categories (plotly spaces them equally), r the values. The
    # angular axis starts at "rotation" (degrees counterclockwise from east) and goes "direction".
    pol = layout.get("polar", {})
    ang = pol.get("angularaxis", {})
    cats = []
    for tr in traces:
        for v in tr.get("theta", []):
            if _fs_label(v) not in cats:
                cats.append(_fs_label(v))
    if ang.get("categoryarray") is not None and ang.get("categoryorder") in (None, "array"):
        cats = [_fs_label(v) for v in ang["categoryarray"]]
    bars = []
    for tr in traces:
        for t, r in zip(tr.get("theta", []), tr.get("r", [])):
            r = _fs_clean(r)
            if r:
                bars.append([_fs_label(t), 0.0, float(r)])
    def text(obj):
        t = (obj or {}).get("title")
        return (t.get("text") or "") if isinstance(t, dict) else (t or "")
    out = {
        "library": "plotly",
        "x": {"label": text(ang), "scale": "band", "categories": cats},
        "y": {"label": text(pol.get("radialaxis")), "scale": "linear"},
        "panels": [{"marks": [{"kind": "bar", "n": len(bars), "bars": bars}], "order": []}],
        "coord": {"kind": "polar", "start": (90 - ang.get("rotation", 0)) % 360, "clockwise": ang.get("direction", "counterclockwise") == "clockwise"},
    }
    title = text(layout)
    if title:
        out["title"] = title
    return out

# ---- Altair (Vega-Lite) ---------------------------------------------------------------------------

def _fs_altair(chart):
    spec = chart.to_dict()
    # A facet operator (chart.facet(column=…), the only way to facet a layered chart): its inner
    # spec, with the column as if encoded.
    inner = spec.get("spec") if isinstance(spec.get("facet"), dict) else None
    facet = spec["facet"].get("column", spec["facet"]) if inner else None
    # A layered chart (e.g. grey lines + the highlighted one): its first layer's mark and encoding,
    # passing over a shaded span (a rect on x and x2 with no y: axvspan's counterpart).
    top = inner or spec
    def span(u):
        m = u.get("mark")
        return (m.get("type") if isinstance(m, dict) else m) == "rect" and "y" not in u.get("encoding", {})
    layers = top.get("layer") or []
    first = next((u for u in layers if not span(u)), layers[0]) if layers else top
    mark = first.get("mark")
    mark = mark.get("type") if isinstance(mark, dict) else mark
    enc = first.get("encoding", {})
    data = spec.get("datasets", {}).get(spec.get("data", {}).get("name"), [])
    def values(field):
        vals = [r.get(field) for r in data if r.get(field) is not None]
        uniq = sorted(set(vals), key=lambda v: (isinstance(v, str), v))
        return [_fs_label(v) for v in uniq]
    def sorted_by(ch, by):
        # sort="-x" / "y": the categories ordered by the other channel's aggregate (ties keep name order).
        other = enc.get(by.lstrip("-"), {})
        agg, f = other.get("aggregate"), other.get("field")
        groups = {}
        for r in data:
            k = r.get(ch["field"])
            if k is None:
                continue
            groups.setdefault(_fs_label(k), []).append(r.get(f) if f else None)
        def value(vs):
            xs = [v for v in vs if v is not None]
            if agg == "count":
                return len(vs)
            if agg == "sum":
                return sum(xs)
            if agg == "mean":
                return sum(xs) / len(xs)
            s = sorted(xs)
            return (s[(len(s) - 1) // 2] + s[len(s) // 2]) / 2
        names = values(ch["field"])
        sign = -1 if by.startswith("-") else 1
        return sorted(names, key=lambda n: sign * value(groups[n]))
    def title(ch):
        if "title" in ch:
            return ch["title"]
        f = ch.get("field", "")
        agg = ch.get("aggregate")
        if agg == "count":
            return "Count of Records"
        if agg:
            return f"{agg.capitalize()} of {f}"
        if ch.get("bin"):
            return f"{f} (binned)"
        return f
    def axis(ch):
        t = ch.get("type")
        if ch.get("aggregate") == "count":
            t = "quantitative"
        if t in ("nominal", "ordinal"):
            srt = ch.get("sort")
            if "sort" in ch and srt is None:  # sort=None: the order the rows bring
                cats = list(dict.fromkeys(_fs_label(r[ch["field"]]) for r in data if r.get(ch["field"]) is not None))
            else:
                cats = sorted_by(ch, srt) if srt in ("x", "-x", "y", "-y") else [_fs_label(v) for v in srt] if isinstance(srt, list) else values(ch["field"])
            return {"label": title(ch), "scale": "band", "categories": cats}
        if t == "temporal":
            return {"label": title(ch), "scale": "time"}
        return {"label": title(ch), "scale": "log" if ch.get("scale", {}).get("type") == "log" else "linear"}
    out = {"library": "vegalite", "x": axis(enc.get("x", {})), "y": axis(enc.get("y", {}))}
    if "theta" in enc and enc["theta"].get("type") in ("nominal", "ordinal"):
        # Polar bars: theta a band scale over its range (default the full circle from north,
        # clockwise), radius the value. Vega-Lite draws no axes, so no titles.
        import math
        out["x"] = {**axis(enc["theta"]), "label": ""}
        out["y"] = {**axis(enc.get("radius", {})), "label": ""}
        lo, hi = (enc["theta"].get("scale") or {}).get("range", [0, 2 * math.pi])
        n = len(out["x"]["categories"]) or 1
        first = lo + (hi - lo) / n / 2
        out["coord"] = {"kind": "polar", "start": round(math.degrees(first) % 360, 9), "clockwise": hi > lo}
    kind = {"point": "point", "circle": "point", "square": "point", "line": "line", "bar": "bar", "rect": "rect", "area": "area", "arc": "arc", "boxplot": "box"}.get(mark, mark)
    col = enc.get("column") or (facet if facet and facet.get("field") else None)
    if col:
        out["panels"] = [{"title": v, "marks": [{"kind": kind}]} for v in values(col["field"])]
        out["sharedY"] = (spec.get("resolve") or {}).get("scale", {}).get("y") != "independent"
    else:
        out["panels"] = [{"marks": [{"kind": kind}]}]
    t = spec.get("title")
    def lines(v):
        return "\n".join(v) if isinstance(v, list) else v
    if t:
        out["title"] = lines(t.get("text") if isinstance(t, dict) else t)
    if isinstance(t, dict) and t.get("subtitle"):
        out["subtitle"] = lines(t["subtitle"])
    if isinstance(spec.get("width"), (int, float)) and isinstance(spec.get("height"), (int, float)) and not col:
        out["aspect"] = spec["width"] / spec["height"]
    color = enc.get("color")
    if color:
        if color.get("type") in ("nominal", "ordinal"):
            out["legend"] = {"title": title(color), "entries": values(color["field"])}
            scale = color.get("scale") or {}
            if isinstance(scale.get("range"), list) and isinstance(scale.get("domain"), list):
                by = dict(zip(scale["domain"], scale["range"]))
                out["legend"]["colors"] = [by.get(e, "").lower() or None for e in out["legend"]["entries"]]
        else:
            out["colorbar"] = {"title": title(color)}
    # Notes: text layers with their own data (or a literal text); one on the chart's data labels marks.
    alt_notes = []
    for layer in top.get("layer") or [top]:
        m = layer.get("mark")
        if (m.get("type") if isinstance(m, dict) else m) != "text":
            continue
        lit = (m.get("text") if isinstance(m, dict) else None) or (layer.get("encoding", {}).get("text") or {}).get("value")
        if lit is not None:
            alt_notes.append(lines(lit))
            continue
        own = layer.get("data")
        field = (layer.get("encoding", {}).get("text") or {}).get("field")
        if not own or not field:
            continue
        rows = spec.get("datasets", {}).get(own.get("name"), []) if "name" in own else own.get("values", [])
        alt_notes += [str(r[field]) for r in rows if r.get(field) is not None]
    if alt_notes:
        out["notes"] = alt_notes
    if not inner and top.get("layer") and ((spec.get("resolve") or {}).get("scale") or {}).get("y") == "independent":
        out["dualY"] = True
    return out

def _lab_figspec(obj):
    """The figspec of a matplotlib Figure, a plotly Figure or an Altair chart, as a dict."""
    module = type(obj).__module__
    if module.startswith("matplotlib."):
        return _fs_matplotlib(obj)
    if module.startswith("plotly."):
        return _fs_plotly(obj)
    if module.startswith("altair."):
        return _fs_altair(obj)
    raise TypeError(f"no figspec for {type(obj).__name__}")
`;
