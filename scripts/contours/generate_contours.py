#!/usr/bin/env python3
"""
Generate a minimal contour-line SVG from real elevation data (Copernicus DEM GLO-30, public AWS bucket).

Not shipped with the site. Output is a stroke-only SVG used as a faint texture on the portfolio.

Usage (from this folder, with the venv active):
    pip install rasterio numpy scipy scikit-image
    python generate_contours.py                       # Mt. Pulag defaults
    python generate_contours.py --name apo --lat 6.987 --lon 125.270 --summit 2954

Data: Copernicus DEM GLO-30 (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018,
provided under COPERNICUS by the European Union and ESA. Free and open under the Copernicus licence.
No contour is invented: every line comes from the downloaded elevations.
"""
import argparse
import math
import sys
from pathlib import Path

import numpy as np
import rasterio
from rasterio.windows import Window
from scipy.ndimage import gaussian_filter, maximum_filter
from skimage.measure import approximate_polygon, find_contours

BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com"


def tile_url(lat: float, lon: float) -> str:
    """Copernicus tiles are 1x1 degree, named by their south-west corner."""
    ns, ew = ("N" if lat >= 0 else "S"), ("E" if lon >= 0 else "W")
    la, lo = int(math.floor(abs(lat))) if lat >= 0 else int(math.ceil(abs(lat))), int(math.floor(abs(lon))) if lon >= 0 else int(math.ceil(abs(lon)))
    name = f"Copernicus_DSM_COG_10_{ns}{la:02d}_00_{ew}{lo:03d}_00_DEM"
    return f"/vsicurl/{BUCKET}/{name}/{name}.tif"


def read_window(url: str, lat: float, lon: float, half_km: float):
    """Read a square window (in metres) centred on lat/lon. Returns (array, metres per px in x, in y)."""
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif"):
        with rasterio.open(url) as src:
            row, col = src.index(lon, lat)
            px_deg_x, px_deg_y = abs(src.transform.a), abs(src.transform.e)
            m_x = px_deg_x * 111_320 * math.cos(math.radians(lat))
            m_y = px_deg_y * 110_574
            hx, hy = int(half_km * 1000 / m_x), int(half_km * 1000 / m_y)
            win = Window(col - hx, row - hy, 2 * hx, 2 * hy)
            return src.read(1, window=win, boundless=False).astype("float64"), m_x, m_y, src, win


def smooth_path(pts, closed):
    """Turn a polyline into a smooth curve: quadratic segments between segment midpoints."""
    mid = lambda a, b: ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
    fmt = lambda p: f"{p[0]:.1f} {p[1]:.1f}"
    if closed:
        pts = pts[:-1] if pts[0] == pts[-1] else pts
        n = len(pts)
        mids = [mid(pts[i], pts[(i + 1) % n]) for i in range(n)]
        return "M" + fmt(mids[-1]) + "".join(f"Q{fmt(pts[i])} {fmt(mids[i])}" for i in range(n)) + "Z"
    mids = [mid(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    d = "M" + fmt(pts[0]) + "L" + fmt(mids[0])
    d += "".join(f"Q{fmt(pts[i])} {fmt(mids[i])}" for i in range(1, len(pts) - 1))
    return d + "L" + fmt(pts[-1])


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--name", default="pulag")
    ap.add_argument("--lat", type=float, default=16.5961)
    ap.add_argument("--lon", type=float, default=120.8986)
    ap.add_argument("--summit", type=float, default=2926, help="published summit height in metres, used only as a sanity check")
    ap.add_argument("--size-km", type=float, default=8.0, help="width of the square area, in km")
    ap.add_argument("--interval", type=float, default=60.0, help="contour interval in metres")
    ap.add_argument("--index-every", type=int, default=5, help="every Nth contour is an index line")
    ap.add_argument("--smooth", type=float, default=2.4, help="gaussian sigma in pixels (30 m each)")
    ap.add_argument("--tolerance", type=float, default=1.1, help="path simplification tolerance in pixels")
    ap.add_argument("--min-length", type=float, default=26.0, help="drop lines shorter than this many pixels")
    ap.add_argument("--out", default=None, help="output SVG path (default: ../../public/textures/<name>-contours.svg)")
    a = ap.parse_args()

    out = Path(a.out) if a.out else Path(__file__).resolve().parents[2] / "public" / "textures" / f"{a.name}-contours.svg"
    url = tile_url(a.lat, a.lon)
    print(f"Reading elevation data: {url}")
    try:
        # First a wider window to find the true local high point near the given coordinates.
        z0, mx, my, src, win0 = read_window(url, a.lat, a.lon, 3.0)
    except Exception as e:  # network blocked, tile missing, GDAL error...
        print(f"\nCould not download elevation data: {e}", file=sys.stderr)
        print("Download the tile manually and pass it in, rather than faking data:\n"
              f"  {url.replace('/vsicurl/', '')}\n"
              "Save it here and edit tile_url() to point at the local file.", file=sys.stderr)
        return 1

    z0 = np.where(z0 < -100, np.nan, z0)  # no-data
    peak_r, peak_c = np.unravel_index(np.nanargmax(gaussian_filter(np.nan_to_num(z0), 1.0)), z0.shape)
    peak_z = float(np.nanmax(z0))
    plon, plat = src.xy(win0.row_off + peak_r, win0.col_off + peak_c)
    print(f"Highest point within 3 km of the given coordinates: {peak_z:.0f} m at {plat:.4f} N, {plon:.4f} E "
          f"(published summit: {a.summit:.0f} m)")
    if abs(peak_z - a.summit) > 60:
        print("WARNING: the data's high point differs from the published summit by more than 60 m. "
              "Check the coordinates before using this texture.", file=sys.stderr)

    z, mx, my, src, _ = read_window(url, plat, plon, a.size_km / 2)
    z = np.where(z < -100, np.nan, z)
    if np.isnan(z).any():
        z = np.where(np.isnan(z), np.nanmin(z), z)
    z = gaussian_filter(z, a.smooth)
    rows, cols = z.shape
    print(f"Window: {cols}x{rows} px, elevations {z.min():.0f}-{z.max():.0f} m")

    # Output coordinates: a 1000-unit-wide viewBox, with the real aspect ratio of the area.
    width_m, height_m = cols * mx, rows * my
    scale = 1000 / width_m
    vb_w, vb_h = 1000, height_m * scale

    first = math.ceil(z.min() / a.interval) * a.interval
    levels = np.arange(first, z.max(), a.interval)
    minor, index = [], []
    kept = 0
    for lv in levels:
        is_index = int(round(lv / a.interval)) % a.index_every == 0
        for c in find_contours(z, lv):
            c = approximate_polygon(c, a.tolerance)
            if len(c) < 3:
                continue
            length = float(np.sum(np.hypot(*np.diff(c, axis=0).T)))
            if length < a.min_length:
                continue
            pts = [(x * mx * scale, y * my * scale) for y, x in c]
            closed = bool(np.allclose(c[0], c[-1]))
            d = smooth_path(pts, closed)
            (index if is_index else minor).append(d)
            kept += 1

    def group(paths, width, name):
        if not paths:
            return ""
        return (f'<path id="{name}" d="{"".join(paths)}" fill="none" stroke="currentColor" '
                f'stroke-width="{width}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>')

    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vb_w:.0f} {vb_h:.0f}" fill="none">'
           f'<title>Contour lines of {a.name.title()} from Copernicus DEM GLO-30, every {a.interval:.0f} m</title>'
           f'{group(minor, 0.6, "minor")}{group(index, 1.1, "index")}</svg>')
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(svg, encoding="utf-8")
    print(f"Wrote {out} ({len(svg) / 1024:.1f} KB, {kept} lines, {len(levels)} levels every {a.interval:.0f} m)")
    if len(svg) > 60 * 1024:
        print("Over 60 KB: raise --tolerance, --interval, or --min-length.", file=sys.stderr)
    return 0


if __name__ == "__main__":
    sys.exit(main())
