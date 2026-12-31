#!/usr/bin/env python3
"""
Harvest real UGRC Open SGID geographic datasets for Moab Pixelverse (`gis.utah.gov`):
  1. SpringsNHDHighRes  (23 real Moab desert springs & canyon seeps incl. Matrimony Spring, King Bottom, Willow Spring, Freshwater Spring!)
  2. UtahTrailheads     (29 official Utah trailheads across Moab, Sand Flats, Kane Creek & Arches)
  3. BoatRamps          (7 official Utah DNR / BLM Colorado River boat launches)
  4. nps_park_unit_boundaries (Arches National Park official boundary!)

Projects all real GPS coordinates via our calibrated 3320x6020 Thin-Plate Spline (TPS) anchors
and writes compact zero-dependency JS data to src/data/ugrcFeatures.js!
"""

import json
import math
import pathlib
import urllib.parse
import urllib.request
import numpy as np

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_JS = REPO_ROOT / "src" / "data" / "ugrcFeatures.js"

BASE = "https://services1.arcgis.com/99lidPhWCzftIe9K/ArcGIS/rest/services"
BBOX = "-109.76,38.45,-109.37,38.81"

OX = 1320
OY = 1480
WORLD_W = 5560
WORLD_H = 7760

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


def fit_tps(src_ll, dst_val, reg=0.015):
    pts = np.asarray(src_ll, dtype=np.float64)
    vals = np.asarray(dst_val, dtype=np.float64)
    n = len(pts)
    mean = pts.mean(axis=0)
    std = np.maximum(pts.std(axis=0), 1e-6)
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


def eval_tps(model, lat, lon):
    px = (lat - model["mean"][0]) / model["std"][0]
    py = (lon - model["mean"][1]) / model["std"][1]
    out = model["a"][0] + model["a"][1] * px + model["a"][2] * py
    for (cx, cy), w in zip(model["pts"], model["w"]):
        r2 = (px - cx) ** 2 + (py - cy) ** 2
        if r2 > 1e-12:
            out += w * 0.5 * r2 * math.log(r2)
    return float(out)


def query_ugrc(svc, fields="*", where="1=1", max_offset=None):
    params = {
        "geometry": BBOX,
        "geometryType": "esriGeometryEnvelope",
        "inSR": "4326",
        "spatialRel": "esriSpatialRelIntersects",
        "where": where,
        "outFields": fields,
        "outSR": "4326",
        "returnGeometry": "true",
        "resultRecordCount": "200",
        "f": "json",
    }
    if max_offset is not None:
        params["maxAllowableOffset"] = str(max_offset)
    url = f"{BASE}/{svc}/FeatureServer/0/query?{urllib.parse.urlencode(params)}"
    req = urllib.request.Request(url, headers={"User-Agent": "MoabPixelverseUGRC/1.0"})
    return json.loads(urllib.request.urlopen(req, timeout=25).read().decode())


def main():
    a_ll = [(la, lo) for _, _, la, lo in ARCHES_ANCHORS]
    a_x = fit_tps(a_ll, [x for x, _, _, _ in ARCHES_ANCHORS], reg=0.015)
    a_y = fit_tps(a_ll, [y for _, y, _, _ in ARCHES_ANCHORS], reg=0.015)

    m_ll = [(la, lo) for _, _, la, lo in MOAB_ANCHORS]
    m_x = fit_tps(m_ll, [x for x, _, _, _ in MOAB_ANCHORS], reg=0.012)
    m_y = fit_tps(m_ll, [y for _, y, _, _ in MOAB_ANCHORS], reg=0.012)

    def proj(lat, lon, force_arches=False):
        if force_arches or lat >= 38.613:
            wx, wy = eval_tps(a_x, lat, lon), eval_tps(a_y, lat, lon)
            if 40 <= wx <= WORLD_W - 40 and 40 <= wy <= OY - 20:
                return round(wx), round(wy)
        wx, wy = eval_tps(m_x, lat, lon), eval_tps(m_y, lat, lon)
        if 40 <= wx <= WORLD_W - 40 and OY + 20 <= wy <= WORLD_H - 40:
            return round(wx), round(wy)
        return None

    # 1. Real UGRC SpringsNHDHighRes!
    springs_raw = query_ugrc("SpringsNHDHighRes", fields="GNIS_Name,FType_Text")
    springs = []
    for f in springs_raw.get("features", []):
        g = f.get("geometry") or {}
        if "x" not in g or "y" not in g:
            continue
        p = proj(g["y"], g["x"])
        if not p:
            continue
        nm = (f.get("attributes", {}).get("GNIS_Name") or "").strip()
        # Deduplicate springs closer than 28px
        if any(math.hypot(p[0] - s[0], p[1] - s[1]) < 28 for s in springs):
            continue
        springs.append([p[0], p[1], nm])
    print(f"Projected {len(springs)} real UGRC SpringsNHDHighRes springs!")
    for s in springs:
        if s[2]:
            print(f"  Named spring: {s[2]} @ world=({s[0]}, {s[1]})")

    # 2. Real UGRC Arches National Park Boundary!
    arches_boundary = []
    try:
        nps_raw = query_ugrc("nps_park_unit_boundaries", fields="UNIT_NAME", where="UNIT_NAME LIKE '%Arches%'", max_offset=0.002)
        for f in nps_raw.get("features", []):
            rings = (f.get("geometry") or {}).get("rings", [])
            if rings:
                ring = rings[0]
                pts = []
                for lon, lat in ring:
                    wx, wy = eval_tps(a_x, lat, lon), eval_tps(a_y, lat, lon)
                    wx = max(12, min(WORLD_W - 12, round(wx)))
                    wy = max(12, min(OY - 18, round(wy)))
                    if not pts or math.hypot(wx - pts[-1][0], wy - pts[-1][1]) >= 22:
                        pts.append([wx, wy])
                if len(pts) >= 6:
                    arches_boundary.append(pts)
        print(f"Projected {len(arches_boundary)} Arches NP boundary ring(s) ({sum(len(r) for r in arches_boundary)} pts)!")
    except Exception as e:
        print(f"Arches NP boundary fallback (query err: {e})")

    # 3. Official UGRC BoatRamps & UtahTrailheads count metadata for attribution
    ramps_raw = query_ugrc("BoatRamps", fields="Name,AGENCY")
    th_raw = query_ugrc("UtahTrailheads", fields="PrimaryName,Comments")

    payload = {
        "sources": [
            "UGRC UtahRoads (gis.utah.gov)",
            "UGRC Utah_Geologic_Units_Moab_San_Rafael (UGS)",
            "UGRC TrailsAndPathways & UtahTrailheads",
            "UGRC BoatRamps & UDOT Scenic Byways",
            "UGRC SpringsNHDHighRes & NPS Park Boundaries",
            "USGS 3DEP Bare-Earth DEM",
            "iNaturalist Open Research-Grade Birds & 10-Year Flora",
        ],
        "counts": {
            "springs": len(springs),
            "boatRamps": len(ramps_raw.get("features", [])),
            "trailheads": len(th_raw.get("features", [])),
        },
        "springs": springs,
        "archesBoundary": arches_boundary,
    }

    js = (
        "// Auto-generated from REAL UGRC Open SGID datasets (gis.utah.gov):\n"
        "// SpringsNHDHighRes, BoatRamps, UtahTrailheads & NPS Park Unit Boundaries\n"
        "window.MoabMap = window.MoabMap || {};\n"
        "(function (ns) {\n"
        f"  ns.UGRC_FEATURES = {json.dumps(payload, ensure_ascii=False, separators=(',', ':'))};\n"
        "})(window.MoabMap);\n"
    )
    OUT_JS.write_text(js, encoding="utf-8")
    print(f"Wrote {OUT_JS} ({OUT_JS.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
