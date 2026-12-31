#!/usr/bin/env python3
"""
Fetch 10 years (2016-2026) of real open-GPS, research-grade Plantae observations
(taxon_id=47126) from iNaturalist API v1 across Arches National Park, West Moab,
Moab Valley, Matheson Wetlands, Moab Rim / Hidden Valley, Spanish Valley, and Ken's Lake.

Classifies each observation into 8 authentic Colorado Plateau botanical guilds
(cottonwood, juniper, cactus, yucca, sagebrush, rabbitbrush, wildflower, wetland, grass),
projects real GPS (lat, lon) onto the exact Moab Pixelverse canvas using our calibrated
Thin-Plate Spline anchors, spatially thins & masks out roads/buildings/open water,
and writes a compact zero-dependency JS dataset at src/data/inatPlants.js!
"""

import collections
import datetime
import json
import math
import pathlib
import re
import time
import urllib.parse
import urllib.request
import numpy as np

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_JS = REPO_ROOT / "src" / "data" / "inatPlants.js"

OX = 1320
OY = 1480
WORLD_W = 5560
WORLD_H = 7760

# Stratified sub-boxes across our entire Moab Pixelverse map so EVERY region
# (Arches NP, West Moab/Potash, Downtown/Wetlands/Mill Creek, Moab Rim/Hidden Valley,
# Sand Flats/Hell's Revenge/Grandstaff, Spanish Valley & Ken's Lake) gets authentic 10-year botanical representation!
QUERY_ZONES = [
    ("Arches North (Devils Garden / Delicate Arch)", 38.710, -109.740, 38.808, -109.435, 2),
    ("Arches South (Windows / Balanced Rock / Park Ave)", 38.608, -109.740, 38.715, -109.435, 2),
    ("West Moab (Potash Rd / Portal / Amasa Back)", 38.535, -109.680, 38.608, -109.575, 2),
    ("Moab Valley & Matheson Wetlands & Slickrock", 38.555, -109.576, 38.610, -109.500, 2),
    ("East Moab (Hell's Revenge / Sand Flats / Grandstaff / Mill Creek)", 38.545, -109.515, 38.622, -109.420, 2),
    ("Moab Rim, Pipe Dream, Hidden Valley & Behind-the-Rocks", 38.495, -109.585, 38.558, -109.490, 2),
    ("South Spanish Valley & Ken's Lake / Faux Falls", 38.458, -109.520, 38.505, -109.380, 2),
]

# Calibrated geodetic anchors matching scripts/build_dem_terrain.py!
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


def eval_tps_pt(model, lat, lon):
    px = (lat - model["mean"][0]) / model["std"][0]
    py = (lon - model["mean"][1]) / model["std"][1]
    out = model["a"][0] + model["a"][1] * px + model["a"][2] * py
    for (cx, cy), w in zip(model["pts"], model["w"]):
        r2 = (px - cx) ** 2 + (py - cy) ** 2
        if r2 > 1e-12:
            out += w * 0.5 * r2 * math.log(r2)
    return float(out)


def classify_plant(taxon):
    sci = (taxon.get("name") or "").lower()
    com = (taxon.get("preferred_common_name") or "").lower()
    s = f"{sci} {com}"

    # 1. Cacti & Yuccas / Agaves
    if any(k in s for k in ("opuntia", "echinocereus", "sclerocactus", "cylindropuntia", "cactus", "pricklypear", "prickly pear", "claret cup", "cholla", "hedgehog")):
        return "cactus", 0
    if any(k in s for k in ("yucca", "agave", "datil", "soapweed", "banana yucca")):
        return "yucca", 0

    # 2. Pinyon-Juniper Conifers
    if any(k in s for k in ("juniperus", "pinus", "ephedra", "juniper", "pinyon", "piñon", "pine", "mormon tea", "jointfir")):
        if "ephedra" in s or "mormon tea" in s or "jointfir" in s:
            return "sagebrush", 1
        return "juniper", 0

    # 3. Riparian Trees (Cottonwood, Willow, Boxelder, Russian Olive, Tamarisk)
    if any(k in s for k in ("populus", "salix", "acer negundo", "elaeagnus", "cottonwood", "willow", "boxelder", "russian olive", "hackberry", "celtis", "quercus", "oak", "gambel")):
        return "cottonwood", 0
    if any(k in s for k in ("tamarix", "tamarisk", "saltcedar", "typha", "cattail", "scirpus", "schoenoplectus", "phragmites", "bulrush", "reed", "equisetum", "horsetail", "juncus", "rush", "carex", "sedge")):
        return "wetland", 0

    # 4. Golden Flowering Shrubs (Rabbitbrush, Cliffrose, Snakeweed, Fourwing, Apache Plume)
    if any(k in s for k in ("ericameria", "chrysothamnus", "gutierrezia", "purshia", "fallugia", "rabbitbrush", "snakeweed", "cliffrose", "apache plume", "goldenbush", "yellow", "sunflower", "helianthus", "stanleya", "prince's plume", "prince’s plume", "baileya", "marigold", "hymenoxys", "tetraneuris")):
        if any(k in s for k in ("rabbitbrush", "snakeweed", "ericameria", "chrysothamnus", "gutierrezia", "cliffrose", "purshia", "goldenbush")):
            return "rabbitbrush", 0
        return "wildflower", 1  # golden wildflower!

    # 5. Desert Scrub (Sagebrush, Blackbrush, Saltbush, Greasewood, Buckwheat, Serviceberry, Buffaloberry, Single-leaf Ash)
    if any(k in s for k in ("artemisia", "coleogyne", "atriplex", "sarcobatus", "krascheninnikovia", "shepherdia", "amelanchier", "rhus", "fraxinus", "sagebrush", "blackbrush", "saltbush", "shadscale", "greasewood", "winterfat", "skunkbush", "sumac", "serviceberry", "singleleaf ash", "single-leaf ash", "fremont's mahonia", "barberry", "mahonia", "berberis")):
        return "sagebrush", 0

    # 6. Desert Grasses
    if any(k in s for k in ("achnatherum", "eriocoma", "pleuraphis", "bromus", "sporobolus", "stipa", "aristida", "bouteloua", "hilaria", "grass", "ricegrass", "galleta", "dropseed", "grama", "threeawn", "foxtail")):
        return "grass", 0

    # 7. Desert Wildflowers — color-coded by real Moab blossom hue!
    # 0 = coral-orange (Globemallow), 1 = butter-gold (Prince's Plume/Evening Primrose/Sunflower),
    # 2 = crimson-magenta (Indian Paintbrush/Penstemon/Four O'Clock), 3 = crisp white-lavender (Sacred Datura/Sand Verbena/Lupine/Aster)
    if any(k in s for k in ("sphaeralcea", "globemallow", "mallow", "asclepias", "milkweed", "scarlet")):
        return "wildflower", 0
    if any(k in s for k in ("castilleja", "paintbrush", "penstemon", "mirabilis", "abronia", "verbena", "phlox", "gilia", "ipomopsis", "amaranth", "rose", "rosa")):
        return "wildflower", 2
    if any(k in s for k in ("datura", "oenothera", "primrose", "mentzelia", "lupinus", "lupine", "aster", "erigeron", "fleabane", "phacelia", "delphinium", "larkspur", "allium", "onion", "sego", "calochortus", "eriogonum", "buckwheat", "cryptantha", "yarrow", "achillea", "cirsium", "thistle", "cleome", "beeplant")):
        return "wildflower", 3
    if any(k in s for k in ("senecio", "packera", "solidago", "goldenrod", "chaenactis", "dyssodia", "grindelia", "gumweed", "psilostrophe", "paperflower")):
        return "wildflower", 1

    # Default remaining flowering forbs/shrubs -> sagebrush or wildflower
    return "wildflower", 0


def load_spot_positions():
    """Extract all 130 interactive spot (x, y) coords from our data JS files so plants never cover doors/buildings."""
    pts = []
    data_dir = REPO_ROOT / "src" / "data"
    for fname in ["restaurants.js", "moreRestaurants.js", "foodTrucks.js", "civicBuildings.js", "trailsAndParks.js", "archesPark.js", "visitorEssentials.js"]:
        txt = (data_dir / fname).read_text(encoding="utf-8")
        is_arches = fname == "archesPark.js"
        for m in re.finditer(r"x:\s*(-?\d+(?:\.\d+)?)\s*,\s*y:\s*(-?\d+(?:\.\d+)?)", txt):
            x = float(m.group(1)) + OX
            y = float(m.group(2)) + (0 if is_arches else OY)
            pts.append((x, y))
    return pts


def fetch_zone_observations(name, swlat, swlng, nelat, nelng, pages, d1):
    out = []
    for page in range(1, pages + 1):
        params = {
            "taxon_id": 47126,  # Plantae
            "swlat": swlat,
            "swlng": swlng,
            "nelat": nelat,
            "nelng": nelng,
            "d1": d1,
            "quality_grade": "research",
            "geoprivacy": "open",
            "order_by": "observed_on",
            "order": "desc",
            "per_page": 200,
            "page": page,
        }
        url = "https://api.inaturalist.org/v1/observations?" + urllib.parse.urlencode(params)
        req = urllib.request.Request(
            url,
            headers={
                "User-Agent": "MoabPixelverseFlora/1.0 (https://github.com/MoabPixelverse)",
                "Accept": "application/json",
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=25) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            results = data.get("results") or []
            out.extend(results)
            if len(results) < 200:
                break
        except Exception as exc:
            print(f"  WARN {name} p{page}: {exc}")
            break
        time.sleep(0.35)
    print(f"  {name}: fetched {len(out)} research-grade observations")
    return out


def dist_point_to_seg(px, py, x1, y1, x2, y2):
    dx, dy = x2 - x1, y2 - y1
    l2 = dx * dx + dy * dy
    if l2 == 0:
        return math.hypot(px - x1, py - y1)
    t = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / l2))
    return math.hypot(px - (x1 + t * dx), py - (y1 + t * dy))


def near_road_or_water(wx, wy):
    """Avoid stamping plants right on top of US-191 asphalt, downtown street grid, or open river/lake water."""
    lx, ly = wx - OX, wy - OY
    # Ken's Lake open water
    if math.hypot((lx - 1665) / 108.0, (ly - 4235) / 72.0) < 1.0:
        return True
    # Main highways & key road polylines
    road_lines = [
        # US-191 through Moab & Spanish Valley
        ([(430, 80), (485, 175), (520, 230), (960, 560), (960, 2335), (1265, 2960), (1445, 3442), (1425, 3960), (1315, 4395)], 34, OY),
        # UT-128 & UT-279 & Kane Creek Blvd & Sand Flats Rd
        ([(522, 238), (855, 185), (1260, 152), (1850, 124), (2450, 112), (3310, 84)], 24, OY),
        ([(434, 96), (255, 146), (20, 170), (-240, 186), (-465, 224), (-620, 335), (-775, 745), (-1035, 1465), (-1245, 2110), (-1350, 2315)], 24, OY),
        ([(1125, 2655), (760, 2475), (515, 2340), (265, 2245), (-176, 2240), (-630, 2270), (-755, 2350), (-995, 2750), (-1108, 2982), (-1164, 3215), (-1212, 3640)], 22, OY),
        ([(1845, 2448), (2245, 2436), (2528, 2406), (2585, 2215), (2755, 2114), (3105, 2112), (3310, 2092)], 22, OY),
        # Colorado River, Mill Creek, Grandstaff Creek, Pack Creek & Kane Creek open water channels (keep flora on lush banks, never in water!)
        ([(3310, 42), (2860, 58), (2220, 74), (1620, 88), (960, 112), (485, 175), (80, 214), (-380, 268), (-598, 525), (-618, 1240), (-584, 1900), (-805, 2165), (-1125, 2505), (-1250, 2895), (-1355, 2965)], 58, OY),
        ([(3310, 2610), (2685, 2498), (2220, 2486), (1680, 2425), (1285, 2208), (960, 2010), (425, 2002), (-176, 1978), (-584, 1900)], 24, OY),
        ([(3070, 610), (3008, 542), (2895, 332), (2802, 60)], 16, OY),
        ([(1855, 3895), (1655, 3560), (1515, 3130), (1350, 2745), (1125, 2655), (790, 2492), (572, 2208), (425, 2002)], 20, OY),
        # Arches Scenic Drive & US-191 NW + UT-313
        ([(414, 1468), (405, 1378), (210, 1135), (-75, 875), (-395, 635), (-710, 395), (-1245, -15)], 30, 0),
        ([(-535, 530), (-780, 572), (-1060, 594), (-1350, 615)], 24, 0),
        ([(405, 1378), (718, 1372), (890, 1314), (886, 1228), (1035, 965), (1191, 794), (1416, 614), (1168, 516), (1055, 455), (946, 258)], 22, 0),
        ([(1210, 778), (1388, 816), (1478, 904)], 18, 0),
        ([(1416, 614), (1582, 564), (1748, 578)], 18, 0),
    ]
    for pts, rad, oy in road_lines:
        for i in range(len(pts) - 1):
            d = dist_point_to_seg(wx, wy, pts[i][0] + OX, pts[i][1] + oy, pts[i + 1][0] + OX, pts[i + 1][1] + oy)
            if d < rad:
                return True
    # Expanded West + Downtown + East Moab street grid corridors (keep streets crisp!)
    if 280 <= ly <= 2420 and -560 <= lx <= 2380:
        for sx in (-528, -432, -352, -272, -176, -80, 16, 32, 112, 192, 272, 368, 960, 1296, 1472, 1584, 1680, 1824, 1984, 2096, 2192, 2288):
            if abs(lx - sx) < 18:
                return True
        for sy in (296, 362, 386, 464, 560, 656, 736, 848, 864, 976, 1024, 1088, 1200, 1248, 1368, 1560, 1920, 2208, 2336, 2384):
            if abs(ly - sy) < 18:
                return True
        # Food Truck Park plaza & Swanny / Ballparks interior
        if 470 <= lx <= 845 and 1215 <= ly <= 1525:
            return True
    return False


def main():
    today = datetime.date.today()
    ten_years_ago = datetime.date(today.year - 10, today.month, min(today.day, 28)).isoformat()
    print(f"Querying 10-year iNaturalist Plantae observations (since {ten_years_ago})...")

    # Fit forward TPS models (lat, lon) -> (worldX, worldY) for Zone A (Arches) & Zone B (Moab Valley)
    a_ll = [(la, lo) for _, _, la, lo in ARCHES_ANCHORS]
    a_x_m = fit_tps(a_ll, [x for x, _, _, _ in ARCHES_ANCHORS], reg=0.02)
    a_y_m = fit_tps(a_ll, [y for _, y, _, _ in ARCHES_ANCHORS], reg=0.02)

    m_ll = [(la, lo) for _, _, la, lo in MOAB_ANCHORS]
    m_x_m = fit_tps(m_ll, [x for x, _, _, _ in MOAB_ANCHORS], reg=0.018)
    m_y_m = fit_tps(m_ll, [y for _, y, _, _ in MOAB_ANCHORS], reg=0.018)

    raw_by_id = {}
    for zname, swlat, swlng, nelat, nelng, pages in QUERY_ZONES:
        for obs in fetch_zone_observations(zname, swlat, swlng, nelat, nelng, pages, ten_years_ago):
            oid = obs.get("id")
            if oid and oid not in raw_by_id:
                raw_by_id[oid] = obs

    print(f"\nTotal unique 10-year research-grade plant observations fetched: {len(raw_by_id)}")

    spot_pts = load_spot_positions()
    candidates = []
    species_counts = collections.Counter()

    for obs in raw_by_id.values():
        geojson = obs.get("geojson") or {}
        coords = geojson.get("coordinates")
        if not coords or len(coords) < 2:
            continue
        lon, lat = float(coords[0]), float(coords[1])
        taxon = obs.get("taxon") or {}
        if not taxon.get("name"):
            continue

        if lat >= 38.6075:
            wx = eval_tps_pt(a_x_m, lat, lon)
            wy = eval_tps_pt(a_y_m, lat, lon)
            if not (45 <= wx <= WORLD_W - 45 and 60 <= wy <= OY - 24):
                continue
        else:
            wx = eval_tps_pt(m_x_m, lat, lon)
            wy = eval_tps_pt(m_y_m, lat, lon)
            if not (45 <= wx <= WORLD_W - 45 and OY + 28 <= wy <= WORLD_H - 45):
                continue

        if near_road_or_water(wx, wy):
            continue
        if any(math.hypot(wx - sx, wy - sy) < 42.0 for sx, sy in spot_pts):
            continue

        guild, variant = classify_plant(taxon)
        # Keep large cottonwoods out of arid high cliffs (only near riparian/town/wetlands/lake!)
        if guild == "cottonwood" and wy < OY and wx > 600:
            guild = "juniper"
        species_name = taxon.get("preferred_common_name") or taxon.get("name")
        species_counts[species_name] += 1
        candidates.append({
            "x": int(round(wx)),
            "y": int(round(wy)),
            "g": guild,
            "v": variant,
            "n": species_name,
        })

    # Smart ecological thinning: prioritize woody structure (junipers, cottonwoods, yuccas, wetlands,
    # rabbitbrush, sagebrush) first so every real Moab biome reads clearly, then fill in cacti & wildflowers!
    priority = {
        "juniper": 0, "cottonwood": 1, "wetland": 2, "yucca": 3,
        "rabbitbrush": 4, "sagebrush": 5, "cactus": 6, "grass": 7, "wildflower": 8,
    }
    candidates.sort(key=lambda c: (priority.get(c["g"], 9), (c["x"] * 73 + c["y"] * 137) % 997))

    min_dist_same = {
        "cottonwood": 52, "juniper": 30, "cactus": 28, "yucca": 32,
        "rabbitbrush": 26, "sagebrush": 24, "wildflower": 26, "wetland": 22, "grass": 24,
    }
    selected = []
    for cand in candidates:
        cx, cy, cg = cand["x"], cand["y"], cand["g"]
        too_close = False
        for ex in selected:
            d = math.hypot(cx - ex["x"], cy - ex["y"])
            req = min_dist_same.get(cg, 26) if ex["g"] == cg else 19
            if d < req:
                too_close = True
                break
        if not too_close:
            selected.append(cand)
        if len(selected) >= 560:
            break

    # Sort back-to-front by Y so tall trees/cacti layer properly in 2.5D perspective!
    selected.sort(key=lambda p: (p["y"], p["x"]))

    guild_counts = collections.Counter(p["g"] for p in selected)
    print(f"Selected {len(selected)} spatially balanced 10-year iNaturalist plants:")
    for g, cnt in guild_counts.most_common():
        print(f"  {g:12s}: {cnt}")
    print("Top observed real Moab plant species (last 10 years):")
    for sp, cnt in species_counts.most_common(12):
        print(f"  {sp:36s}: {cnt}")

    # Compact payload: [x, y, guildCode, variant] so JS bundle stays super tiny (~14 KB!)
    guild_code = {
        "cottonwood": "cw", "juniper": "ju", "cactus": "ca", "yucca": "yu",
        "sagebrush": "sa", "rabbitbrush": "rb", "wildflower": "wf", "wetland": "wl", "grass": "gr",
    }
    compact_plants = [[p["x"], p["y"], guild_code[p["g"]], p["v"]] for p in selected]

    payload = {
        "updatedAt": today.isoformat(),
        "since": ten_years_ago,
        "rawCount": len(raw_by_id),
        "count": len(compact_plants),
        "guildCounts": dict(guild_counts),
        "topSpecies": [sp for sp, _ in species_counts.most_common(12)],
        "plants": compact_plants,
    }

    js_text = (
        "// Auto-generated from 10 years of real research-grade iNaturalist Plantae observations (scripts/fetch_inat_plants.py)\n"
        "window.MoabMap = window.MoabMap || {};\n"
        "window.MoabMap.INAT_PLANTS = "
        + json.dumps(payload, separators=(",", ":"))
        + ";\n"
    )
    OUT_JS.write_text(js_text, encoding="utf-8")
    print(f"\nWrote {OUT_JS} ({OUT_JS.stat().st_size / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
