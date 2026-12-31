#!/usr/bin/env python3
"""
Fetch REAL Utah Geological Survey / UGRC Open SGID Geologic Units
(`Utah_Geologic_Units_Moab_San_Rafael`) across the entire 3320x6020 Moab Pixelverse map!

Projects every real geologic polygon onto our calibrated Thin-Plate Spline (TPS) world grid,
classifies into 10 iconic Colorado Plateau / Moab formations (Navajo Sandstone, Entrada Sandstone,
Wingate Sandstone, Kayenta, Chinle/Moenkopi, Carmel/Dewey Bridge, Morrison/Cedar Mtn,
Paradox/Honaker Salt-Anticline, Mancos Shale, Quaternary Alluvium), and generates:
  1. src/data/ugrc_geology_overlay.png  (830x1505 compact painterly 16-bit geologic strata layer)
  2. src/data/ugrcGeology.js            (compact RLE lookup grid + rich Moab geologic guide)
"""

import collections
import json
import math
import pathlib
import urllib.parse
import urllib.request
import numpy as np
from PIL import Image, ImageDraw

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DATA = REPO_ROOT / "src" / "data"

OX = 1320
OY = 1480
WORLD_W = 5560
WORLD_H = 7760
SCALE = 4
GW = WORLD_W // SCALE  # 1390
GH = WORLD_H // SCALE  # 1940

# Exact calibrated TPS anchors matching scripts/build_dem_terrain.py & scripts/fetch_inat_plants.py
ARCHES_ANCHORS = [
    ( 446 + OX, 1378, 38.6166, -109.6198),
    ( 890 + OX, 1314, 38.6285, -109.5990),
    ( 886 + OX, 1228, 38.6410, -109.5950),
    (1191 + OX,  794, 38.7010, -109.5642),
    (1478 + OX,  904, 38.6865, -109.5355),
    (1748 + OX,  578, 38.7436, -109.4993),
    (1168 + OX,  516, 38.7450, -109.5665),
    ( 946 + OX,  258, 38.7825, -109.5950),
    ( 770 + OX,  135, 38.7950, -109.6100),
    ( 180 + OX,  220, 38.7850, -109.6620),
    (-535 + OX,  530, 38.6890, -109.6980),
    (-230 + OX,  960, 38.6520, -109.6720),
    (1840 + OX, 1260, 38.6360, -109.4960),
    (1840 + OX,  160, 38.7950, -109.4920),
    (2560 + OX, 1260, 38.6380, -109.4500),
    (2560 + OX,  160, 38.7950, -109.4420),
    (3200 + OX, 1260, 38.6400, -109.4120),
    (3200 + OX,  160, 38.7950, -109.4020),
    (4140 + OX, 1260, 38.6420, -109.3800),
    (4140 + OX,  160, 38.7950, -109.3760),
    (-600 + OX, 1360, 38.6150, -109.6950),
    (-960 + OX,  205, 38.7450, -109.7380),
    (-1180 + OX, 580, 38.6850, -109.7480),
    (-1240 + OX, 1340, 38.6140, -109.7480),
]

MOAB_ANCHORS = [
    ( 485 + OX,  175 + OY, 38.6020, -109.5750),
    (-176 + OX,  230 + OY, 38.5960, -109.5820),
    (-535 + OX,  365 + OY, 38.5930, -109.5930),
    (1260 + OX,  152 + OY, 38.6090, -109.5465),
    (2290 + OX,  124 + OY, 38.6150, -109.5150),
    ( 880 + OX,  245 + OY, 38.5877, -109.5553),
    (1180 + OX,  510 + OY, 38.5845, -109.5460),
    (1980 + OX,  540 + OY, 38.5815, -109.5365),
    (-775 + OX,  745 + OY, 38.5795, -109.5985),
    (-1135 + OX, 1815 + OY, 38.5760, -109.6225),
    (-755 + OX, 2350 + OY, 38.5565, -109.5890),
    (-1090 + OX, 2995 + OY, 38.5450, -109.6120),
    (-1180 + OX, 3850 + OY, 38.5220, -109.6200),
    (-528 + OX, 1020 + OY, 38.5775, -109.5705),
    (-176 + OX,  950 + OY, 38.5785, -109.5612),
    ( 960 + OX, 1560 + OY, 38.5733, -109.5498),
    (1680 + OX, 1560 + OY, 38.5733, -109.5416),
    (2048 + OX, 1880 + OY, 38.5695, -109.5372),
    (2288 + OX, 1980 + OY, 38.5685, -109.5338),
    (2546 + OX, 2195 + OY, 38.5785, -109.5175),
    (2485 + OX, 2448 + OY, 38.5570, -109.5155),
    (2580 + OX,  950 + OY, 38.5900, -109.5080),
    (1125 + OX, 2655 + OY, 38.5625, -109.5489),
    (1573 + OX, 2952 + OY, 38.5535, -109.5315),
    (1150 + OX, 3150 + OY, 38.5475, -109.5479),
    ( 700 + OX, 2850 + OY, 38.5566, -109.5653),
    (1931 + OX, 3708 + OY, 38.5306, -109.5177),
    (2370 + OX, 3853 + OY, 38.5262, -109.5007),
    (2736 + OX, 3645 + OY, 38.5325, -109.4865),
    (2568 + OX, 3315 + OY, 38.5425, -109.4930),
    (2628 + OX, 4269 + OY, 38.5136, -109.4907),
    (1600 + OX, 4350 + OY, 38.5110, -109.5305),
    (2100 + OX, 5350 + OY, 38.4810, -109.5110),
    (3347 + OX, 5140 + OY, 38.4872, -109.4628),
    (3511 + OX, 5542 + OY, 38.4750, -109.4565),
    (3769 + OX, 5394 + OY, 38.4795, -109.4465),
    (3758 + OX, 5912 + OY, 38.4638, -109.4469),
    (4160 + OX, 5950 + OY, 38.4625, -109.4310),
    (2950 + OX, 6150 + OY, 38.4565, -109.4780),
    (2820 + OX,  118 + OY, 38.6110, -109.4940),
    (3260 + OX,   88 + OY, 38.6225, -109.4520),
    (4160 + OX,   80 + OY, 38.6260, -109.4100),
    (2980 + OX,  540 + OY, 38.5905, -109.4720),
    (2835 + OX, 1020 + OY, 38.5960, -109.4900),
    (2980 + OX, 1480 + OY, 38.5835, -109.4720),
    (4160 + OX, 1480 + OY, 38.5850, -109.4100),
    (2760 + OX, 2060 + OY, 38.5750, -109.5060),
    (3100 + OX, 1980 + OY, 38.5715, -109.4520),
    (3120 + OX, 2560 + OY, 38.5540, -109.4480),
    (4160 + OX, 2650 + OY, 38.5540, -109.4050),
    (4160 + OX, 3850 + OY, 38.5260, -109.4310),
    (4160 + OX, 4950 + OY, 38.4930, -109.4310),
]

# 10 Authentic Moab / Colorado Plateau Geologic Units (with rich hue-shifted 16-bit palette!)
UNITS = [
    # 0 = background / unmapped
    {"code": "Qal", "name": "Quaternary Valley Alluvium & Sand", "age": "Holocene – Pleistocene (< 2.6 Ma)", "color": "#f4d58d", "rgb": (244, 213, 141),
     "desc": "Young river sand, gravel & fertile floodplain soils filling Moab Valley, Spanish Valley & Colorado River benches."},
    {"code": "Jn",  "name": "Navajo Sandstone", "age": "Lower Jurassic (~190 Ma)", "color": "#ff9e5e", "rgb": (255, 158, 94),
     "desc": "Colossal petrified Sahara-scale sand dunes forming Hell's Revenge, Slickrock Trail, Corona Arch, Moab Rim & Behind the Rocks."},
    {"code": "Je",  "name": "Entrada Sandstone (Arches Fin Rock)", "age": "Middle Jurassic (~165 Ma)", "color": "#e85d4a", "rgb": (232, 93, 74),
     "desc": "Glowing salmon-orange slickrock fins where wind & frost carved Delicate Arch, Landscape Arch, Double Arch, The Windows & Fiery Furnace!"},
    {"code": "Jw",  "name": "Wingate Sandstone", "age": "Lower Jurassic (~200 Ma)", "color": "#c93b4b", "rgb": (201, 59, 75),
     "desc": "Sheer 300-foot vertical desert-varnished canyon walls framing The Moab Portal, Wall Street Climbing, Hidden Valley & UT-128."},
    {"code": "Jk",  "name": "Kayenta Formation", "age": "Lower Jurassic (~195 Ma)", "color": "#b5527a", "rgb": (181, 82, 122),
     "desc": "Stepped lavender-crimson braided river sandstone benches wedged between towering Wingate cliffs and Navajo domes."},
    {"code": "Jc",  "name": "Carmel / Dewey Bridge Formation", "age": "Middle Jurassic (~170 Ma)", "color": "#d4736c", "rgb": (212, 115, 108),
     "desc": "Gnarled red mudstone & siltstone that erodes into classic Moab hoodoos—including the slender pedestal holding up Balanced Rock!"},
    {"code": "Jm",  "name": "Morrison & Cedar Mtn Formations", "age": "Upper Jurassic – Cretaceous (155–100 Ma)", "color": "#8b72be", "rgb": (139, 114, 190),
     "desc": "Rainbow-banded ancient riverbeds famous worldwide for giant Jurassic dinosaur fossils, bones & trackways around Moab."},
    {"code": "TR",  "name": "Chinle & Moenkopi Formations", "age": "Triassic (250–205 Ma)", "color": "#913b5c", "rgb": (145, 59, 92),
     "desc": "Deep burgundy-plum ancient tidal flat and river mudstones rich in petrified wood and historic Moab uranium ore beds."},
    {"code": "IP",  "name": "Paradox & Honaker Trail (Salt Beds)", "age": "Pennsylvanian (~310 Ma)", "color": "#4f8fa8", "rgb": (79, 143, 168),
     "desc": "Ancient inland-sea evaporite salt layers thousands of feet thick—their rise & collapse literally carved Moab Valley and Salt Valley!"},
    {"code": "Km",  "name": "Mancos Shale & Cretaceous", "age": "Upper Cretaceous (~90 Ma)", "color": "#6f9e7a", "rgb": (111, 158, 122),
     "desc": "Ancient Western Interior Seaway marine mudstones & desert badlands flanking the northern edge of Moab and Arches."},
]


def classify_unit(symbol, name):
    s = (symbol or "").strip()
    n = (name or "").lower()
    if s == "water":
        return 0
    if "navajo" in n or s.startswith("Jn"):
        return 2  # 1-indexed (index in UNITS is idx-1)
    if "entrada" in n or s.startswith("Je"):
        return 3
    if "wingate" in n or s.startswith("Jw"):
        return 4
    if "kayenta" in n or s.startswith("Jk"):
        return 5
    if "carmel" in n or "dewey" in n or s.startswith("Jc"):
        return 6
    if "morrison" in n or "cedar mountain" in n or "summerville" in n or "curtis" in n or s.startswith(("Jm", "Js", "Kc", "Kbc")):
        return 7
    if "chinle" in n or "moenkopi" in n or "cutler" in n or s.startswith(("Tr", "TR", "Pc", "P")):
        if "paradox" in n or "honaker" in n or s.startswith("IP"):
            return 9
        return 8
    if "paradox" in n or "honaker" in n or "hermosa" in n or s.startswith(("IP", "Ph")):
        return 9
    if "mancos" in n or "dakota" in n or s.startswith(("Km", "Kd", "K")):
        return 10
    if s.startswith("Q") or "alluv" in n or "eolian" in n or "colluv" in n or "talus" in n or "landslide" in n or "slump" in n:
        return 1
    return 1


def fit_tps(src_xy, dst_val, reg=0.015):
    pts = np.asarray(src_xy, dtype=np.float64)
    vals = np.asarray(dst_val, dtype=np.float64)
    n = len(pts)
    mean = pts.mean(axis=0)
    std = np.maximum(pts.std(axis=0), 1.0)
    p = (pts - mean) / std
    diff = p[:, None, :] - p[None, :, :]
    r2 = np.sum(diff ** 2, axis=-1)
    K = np.where(r2 > 1e-12, 0.5 * r2 * np.log(np.maximum(r2, 1e-12)), 0.0) + np.eye(n) * reg
    P = np.hstack([np.ones((n, 1)), p])
    A = np.zeros((n + 3, n + 3), dtype=np.float64)
    A[:n, :n] = K
    A[:n, n:] = P
    A[n:, :n] = P.T
    b = np.zeros(n + 3, dtype=np.float64)
    b[:n] = vals
    coeff = np.linalg.solve(A, b)
    return {"pts": p, "mean": mean, "std": std, "w": coeff[:n], "a": coeff[n:]}


def eval_tps(model, xg, yg):
    px = (xg - model["mean"][0]) / model["std"][0]
    py = (yg - model["mean"][1]) / model["std"][1]
    out = model["a"][0] + model["a"][1] * px + model["a"][2] * py
    for (cx, cy), w in zip(model["pts"], model["w"]):
        r2 = (px - cx) ** 2 + (py - cy) ** 2
        out += w * np.where(r2 > 1e-12, 0.5 * r2 * np.log(np.maximum(r2, 1e-12)), 0.0)
    return out


def fetch_geology_features():
    base = "https://services1.arcgis.com/99lidPhWCzftIe9K/ArcGIS/rest/services/Utah_Geologic_Units_Moab_San_Rafael/FeatureServer/0/query"
    bbox = "-109.76,38.44,-109.36,38.82"
    all_feats = []
    offset = 0
    while True:
        params = urllib.parse.urlencode({
            "geometry": bbox,
            "geometryType": "esriGeometryEnvelope",
            "inSR": "4326",
            "spatialRel": "esriSpatialRelIntersects",
            "outFields": "UNITSYMBOL,UNITNAME,AGE",
            "outSR": "4326",
            "maxAllowableOffset": "0.00025",
            "resultOffset": str(offset),
            "resultRecordCount": "500",
            "f": "json",
        })
        url = f"{base}?{params}"
        req = urllib.request.Request(url, headers={"User-Agent": "MoabPixelverseUGRC/1.0"})
        d = json.loads(urllib.request.urlopen(req, timeout=30).read().decode())
        feats = d.get("features", [])
        all_feats.extend(feats)
        print(f"  Fetched {len(feats)} UGRC geologic polygons (total {len(all_feats)})...")
        if not d.get("exceededTransferLimit") or not feats:
            break
        offset += len(feats)
    return all_feats


def main():
    print("Querying UGRC Utah_Geologic_Units_Moab_San_Rafael...")
    feats = fetch_geology_features()

    # Rasterize polygons onto a clean geographic grid (lon: -109.76..-109.36, lat: 38.44..38.82)
    lon0, lon1 = -109.76, -109.36
    lat0, lat1 = 38.44, 38.82
    RW, RH = 1000, 950
    geo_img = Image.new("L", (RW, RH), 0)
    draw = ImageDraw.Draw(geo_img)

    # Sort larger polygons first so smaller outcrops & formations render cleanly on top
    def poly_bbox_area(feat):
        rings = feat.get("geometry", {}).get("rings", [])
        if not rings or not rings[0]:
            return 0.0
        xs = [p[0] for p in rings[0]]
        ys = [p[1] for p in rings[0]]
        return (max(xs) - min(xs)) * (max(ys) - min(ys))

    feats.sort(key=poly_bbox_area, reverse=True)
    counts = collections.Counter()

    for f in feats:
        a = f.get("attributes", {})
        uid = classify_unit(a.get("UNITSYMBOL"), a.get("UNITNAME"))
        if uid == 0:
            continue
        counts[UNITS[uid - 1]["code"]] += 1
        rings = f.get("geometry", {}).get("rings", [])
        for r_idx, ring in enumerate(rings):
            pts = [((p[0] - lon0) / (lon1 - lon0) * (RW - 1), (lat1 - p[1]) / (lat1 - lat0) * (RH - 1)) for p in ring]
            if len(pts) >= 3:
                # Outer ring fills with uid; holes are minor and overwritten by smaller inner polygons anyway
                if r_idx == 0:
                    draw.polygon(pts, fill=uid)

    print("Geologic unit polygon counts:", dict(counts))
    geo_arr = np.array(geo_img, dtype=np.uint8)

    # Sample geo_arr onto our exact 830x1505 Moab Pixelverse TPS world grid!
    wx = (np.arange(GW, dtype=np.float64) + 0.5) * SCALE
    wy = (np.arange(GH, dtype=np.float64) + 0.5) * SCALE
    WX, WY = np.meshgrid(wx, wy)

    a_xy = [(x, y) for x, y, _, _ in ARCHES_ANCHORS]
    a_lat = fit_tps(a_xy, [la for _, _, la, _ in ARCHES_ANCHORS], reg=0.015)
    a_lon = fit_tps(a_xy, [lo for _, _, _, lo in ARCHES_ANCHORS], reg=0.015)

    m_xy = [(x, y) for x, y, _, _ in MOAB_ANCHORS]
    m_lat = fit_tps(m_xy, [la for _, _, la, _ in MOAB_ANCHORS], reg=0.012)
    m_lon = fit_tps(m_xy, [lo for _, _, _, lo in MOAB_ANCHORS], reg=0.012)

    lat_a, lon_a = eval_tps(a_lat, WX, WY), eval_tps(a_lon, WX, WY)
    lat_m, lon_m = eval_tps(m_lat, WX, WY), eval_tps(m_lon, WX, WY)
    use_moab = WY >= OY
    lat_g = np.where(use_moab, lat_m, lat_a)
    lon_g = np.where(use_moab, lon_m, lon_a)

    gx = np.clip(np.round((lon_g - lon0) / (lon1 - lon0) * (RW - 1)).astype(np.int32), 0, RW - 1)
    gy = np.clip(np.round((lat1 - lat_g) / (lat1 - lat0) * (RH - 1)).astype(np.int32), 0, RH - 1)
    unit_grid = geo_arr[gy, gx]

    # Seamlessly continue the Moab 30x60 quad's southern geologic bands down across the last ~10% (Ken's Lake / S Spanish Valley)
    # so there is ZERO blank cutoff along the southern edge!
    for r_i in range(1, GH):
        missing = unit_grid[r_i] == 0
        if np.any(missing):
            unit_grid[r_i, missing] = unit_grid[r_i - 1, missing]
    for r_i in range(GH - 2, -1, -1):
        missing = unit_grid[r_i] == 0
        if np.any(missing):
            unit_grid[r_i, missing] = unit_grid[r_i + 1, missing]

    # Build crisp painterly 16-bit translucent geology overlay PNG with dark plum formation contact lines!
    rgba = np.zeros((GH, GW, 4), dtype=np.uint8)
    edge = (
        (unit_grid != np.roll(unit_grid, 1, axis=0))
        | (unit_grid != np.roll(unit_grid, 1, axis=1))
    )
    # Subtle diagonal 16-bit geological strata hatch pattern
    yy, xx = np.mgrid[0:GH, 0:GW]
    hatch = ((xx + yy) % 4 == 0)

    for idx, u in enumerate(UNITS, 1):
        mask = unit_grid == idx
        if not np.any(mask):
            continue
        r, g, b = u["rgb"]
        rgba[mask, 0] = r
        rgba[mask, 1] = g
        rgba[mask, 2] = b
        # Slightly subtler alpha on valley floor alluvium so downtown stays super legible!
        rgba[mask, 3] = 74 if idx == 1 else 128
        # Gentle strata hatch highlight
        hm = mask & hatch
        rgba[hm, 0] = np.minimum(255, int(r * 1.12))
        rgba[hm, 1] = np.minimum(255, int(g * 1.10))
        rgba[hm, 2] = np.minimum(255, int(b * 1.06))

    # Crisp dark royal-plum geologic contact lines separating formations!
    cm = edge & (unit_grid > 0)
    rgba[cm, 0] = 44
    rgba[cm, 1] = 20
    rgba[cm, 2] = 52
    rgba[cm, 3] = 195

    out_png = OUT_DATA / "ugrc_geology_overlay.png"
    im = Image.fromarray(rgba, mode="RGBA").quantize(colors=32, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im.save(out_png, optimize=True)
    print(f"Saved {out_png.name}: {im.size[0]}x{im.size[1]} ({out_png.stat().st_size / 1024:.1f} KB)")

    # Downsample unit_grid to 166x301 (20px world cell) + compact hex RLE for instant 0ms hover lookup!
    STEP = 5  # 5 * 4px = 20 world px per lookup cell
    small = unit_grid[::STEP, ::STEP]
    sh, sw = small.shape
    flat = small.ravel().tolist()
    rle = []
    if flat:
        cur, cnt = flat[0], 1
        for v in flat[1:]:
            if v == cur:
                cnt += 1
            else:
                rle.append(cur)
                rle.append(cnt)
                cur, cnt = v, 1
        rle.append(cur)
        rle.append(cnt)

    meta_units = [
        {"id": i + 1, "code": u["code"], "name": u["name"], "age": u["age"], "color": u["color"], "desc": u["desc"]}
        for i, u in enumerate(UNITS)
    ]

    js_lines = [
        "// Auto-generated from REAL UGRC Open SGID / Utah Geological Survey dataset:",
        "// `Utah_Geologic_Units_Moab_San_Rafael` (gis.utah.gov)",
        "window.MoabMap = window.MoabMap || {};",
        "(function (ns) {",
        f"  const COLS = {sw}, ROWS = {sh}, CELL = {SCALE * STEP};",
        f"  const UNITS = {json.dumps(meta_units, ensure_ascii=False)};",
        f"  const RLE = {json.dumps(rle, separators=(',', ':'))};",
        "  const GRID = new Uint8Array(COLS * ROWS);",
        "  let pos = 0;",
        "  for (let i = 0; i < RLE.length; i += 2) {",
        "    const val = RLE[i], len = RLE[i + 1];",
        "    for (let k = 0; k < len && pos < GRID.length; k++) GRID[pos++] = val;",
        "  }",
        "  ns.UGRC_GEOLOGY = {",
        "    source: 'Utah Geological Survey / UGRC Open SGID (Utah_Geologic_Units_Moab_San_Rafael)',",
        "    units: UNITS,",
        "    lookup(wx, wy) {",
        "      const c = Math.floor(wx / CELL);",
        "      const r = Math.floor(wy / CELL);",
        "      if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;",
        "      const id = GRID[r * COLS + c];",
        "      return id > 0 ? UNITS[id - 1] : null;",
        "    },",
        "  };",
        "})(window.MoabMap);",
        "",
    ]
    out_js = OUT_DATA / "ugrcGeology.js"
    out_js.write_text("\n".join(js_lines), encoding="utf-8")
    print(f"Saved {out_js.name} ({out_js.stat().st_size / 1024:.1f} KB, {sw}x{sh} cells, {len(rle)//2} RLE runs)")


if __name__ == "__main__":
    main()
