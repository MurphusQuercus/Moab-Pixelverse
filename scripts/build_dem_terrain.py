#!/usr/bin/env python3
"""
Build 16-bit Stardew-Valley-styled topographic depth & multi-layered terraced cliff art
for Moab Pixelverse directly from real UGRC / USGS 3DEP Bare-Earth DEM data!

Outputs two compact palettized transparent PNGs in src/data/:
  - dem_relief_base.png   (subtle foothill shading, rolling slickrock & Arches plateau depth)
  - dem_cliffs_depth.png  (heroic multi-layered 16-bit terraced cliffs, fins & ray-marched shadows)
"""

import math
import pathlib
import urllib.request
import numpy as np
from PIL import Image, ImageDraw

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DATA = REPO_ROOT / "src" / "data"
CACHE_DIR = pathlib.Path(r"C:\Users\murph\.gemini\antigravity\brain\3141a53a-361a-4b4b-ab9d-42d3ec0568db\scratch")
CACHE_DIR.mkdir(parents=True, exist_ok=True)
OUT_DATA.mkdir(parents=True, exist_ok=True)

OX = 680
OY = 1480
WORLD_W = 2640
WORLD_H = 6020
SCALE = 4  # 1 DEM pixel = 4x4 crisp 16-bit world pixels!
GW = WORLD_W // SCALE  # 660
GH = WORLD_H // SCALE  # 1505


def fetch_or_load_geotiff(name, xmin, ymin, xmax, ymax, w, h):
    tif_path = CACHE_DIR / f"{name}.tif"
    if not tif_path.exists():
        url = (
            "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage"
            f"?bbox={xmin},{ymin},{xmax},{ymax}&bboxSR=4326&size={w},{h}&imageSR=4326"
            "&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image"
        )
        print(f"Fetching UGRC / 3DEP bare-earth DEM: {name} ({w}x{h})...")
        req = urllib.request.Request(url, headers={"User-Agent": "MoabPixelverseDEM/1.0"})
        tif_path.write_bytes(urllib.request.urlopen(req, timeout=45).read())
    im = Image.open(tif_path)
    arr = np.array(im, dtype=np.float32)
    tp = im.tag_v2[33922]
    sc = im.tag_v2[33550]
    return arr, float(tp[3]), float(tp[4]), float(sc[0]), float(sc[1])


def sample_dem_bilinear(tif, lat_grid, lon_grid):
    arr, lon0, lat0, dx, dy = tif
    h, w = arr.shape
    fx = np.clip((lon_grid - lon0) / dx, 0.0, w - 1.001)
    fy = np.clip((lat0 - lat_grid) / dy, 0.0, h - 1.001)
    x0 = np.floor(fx).astype(np.int32)
    y0 = np.floor(fy).astype(np.int32)
    wx = fx - x0
    wy = fy - y0
    return (
        arr[y0, x0] * (1 - wx) * (1 - wy)
        + arr[y0, x0 + 1] * wx * (1 - wy)
        + arr[y0 + 1, x0] * (1 - wx) * wy
        + arr[y0 + 1, x0 + 1] * wx * wy
    )


def fit_tps(src_xy, dst_val, reg=1e-2):
    pts = np.asarray(src_xy, dtype=np.float64)
    vals = np.asarray(dst_val, dtype=np.float64)
    n = len(pts)
    mean = pts.mean(axis=0)
    std = np.maximum(pts.std(axis=0), 1.0)
    p = (pts - mean) / std

    diff = p[:, None, :] - p[None, :, :]
    r2 = np.sum(diff ** 2, axis=-1)
    K = np.where(r2 > 1e-12, 0.5 * r2 * np.log(np.maximum(r2, 1e-12)), 0.0)
    K += np.eye(n) * reg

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


def build_aligned_elevation_grid():
    moab_tif = fetch_or_load_geotiff("moab_valley_dem_hq", -109.655, 38.445, -109.405, 38.625, 960, 960)
    arches_tif = fetch_or_load_geotiff("arches_np_dem_hq", -109.710, 38.600, -109.475, 38.820, 760, 760)

    wx = (np.arange(GW, dtype=np.float64) + 0.5) * SCALE
    wy = (np.arange(GH, dtype=np.float64) + 0.5) * SCALE
    WX, WY = np.meshgrid(wx, wy)

    # ===== ZONE A: ARCHES NATIONAL PARK & MOAB BRANDS (WY < OY) =====
    arches_anchors = [
        (1126, 1378, 38.6166, -109.6198),  # Arches Visitor Center / US-191 Entrance
        (1570, 1314, 38.6285, -109.5990),  # Park Avenue Trailhead
        (1566, 1228, 38.6410, -109.5950),  # Courthouse Towers
        (1871,  794, 38.7010, -109.5642),  # Balanced Rock
        (2158,  904, 38.6865, -109.5355),  # The Windows / Double Arch
        (2428,  578, 38.7436, -109.4993),  # Delicate Arch Bowl
        (1848,  516, 38.7450, -109.5665),  # Fiery Furnace
        (1626,  258, 38.7825, -109.5950),  # Devils Garden Trailhead
        (1450,  135, 38.7950, -109.6100),  # Landscape Arch / Double O
        ( 860,  220, 38.7850, -109.6620),  # Klondike Bluffs NW
        ( 145,  530, 38.6890, -109.6980),  # US-191 NW / UT-313 / Moab Brands
        ( 450,  960, 38.6520, -109.6720),  # Willow Springs / West US-191
        (2520, 1260, 38.6360, -109.4960),  # Colorado River Canyon SE corner
        (2520,  160, 38.7950, -109.4920),  # Cache Valley NE corner
        (  80, 1360, 38.6150, -109.6950),  # SW corner west of US-191
    ]
    a_xy = [(x, y) for x, y, _, _ in arches_anchors]
    a_lat = fit_tps(a_xy, [la for _, _, la, _ in arches_anchors], reg=0.015)
    a_lon = fit_tps(a_xy, [lo for _, _, _, lo in arches_anchors], reg=0.015)

    # ===== ZONE B: MOAB VALLEY, WEST MOAB, MOAB RIM, HIDDEN VALLEY, BEHIND-THE-ROCKS, SLICKROCK & KEN'S LAKE =====
    moab_anchors = [
        # Northern Colorado River Gorge & UT-128 River Rd
        ( 485 + OX,  175 + OY, 38.6020, -109.5750),  # Colorado River US-191 Bridge
        ( 180 + OX,  210 + OY, 38.5990, -109.5920),  # UT-279 Potash Rd North
        (1260 + OX,  152 + OY, 38.6090, -109.5465),  # UT-128 River Rd Mid
        (1650 + OX,  124 + OY, 38.6150, -109.5150),  # UT-128 River Rd East
        # Charlie Steen Hill (Moab Sunset Grill!) & North Moab residential flatlands!
        ( 880 + OX,  245 + OY, 38.5877, -109.5553),  # Charlie Steen Hill Summit (Moab Sunset Grill!)
        (1180 + OX,  510 + OY, 38.5845, -109.5460),  # North Moab flat residential floor
        (1580 + OX,  540 + OY, 38.5815, -109.5375),  # NE Moab flat residential floor
        # West Moab: Poison Spider Mesa, Colorado River Portal, Potash Rd & Amasa Back
        (-135 + OX,  745 + OY, 38.5795, -109.5985),  # Wall Street Climbing Cliffs / Potash Rd
        (-495 + OX, 1815 + OY, 38.5760, -109.6225),  # Corona Arch / Potash Rd SW
        (-115 + OX, 2350 + OY, 38.5565, -109.5890),  # Kane Creek Mouth / Colorado River Portal
        (-450 + OX, 2995 + OY, 38.5450, -109.6120),  # Kane Creek Canyon / Birthing Rock
        (-540 + OX, 3850 + OY, 38.5220, -109.6200),  # Far SW Behind-the-Rocks / Hurrah Pass
        # Downtown Moab & Matheson Wetlands (flat valley floor!)
        ( 220 + OX,  950 + OY, 38.5795, -109.5705),  # Matheson Wetlands West
        ( 960 + OX, 1565 + OY, 38.5733, -109.5498),  # Main St & Center St
        (1675 + OX, 1565 + OY, 38.5733, -109.5345),  # 400 East (East Moab edge)
        # Eastern Slickrock / Sand Flats & Mill Creek Canyon Rim
        (1906 + OX, 2195 + OY, 38.5785, -109.5175),  # Slickrock Bike Trailhead (Sand Flats!)
        (1845 + OX, 2448 + OY, 38.5570, -109.5155),  # Mill Creek Canyon Mouth
        (1940 + OX,  950 + OY, 38.5900, -109.5080),  # North Sand Flats / Grandstaff Rim
        # South Main, Pipe Dream Trail, Moab Rim, Hidden Valley & Behind-the-Rocks!
        (1125 + OX, 2655 + OY, 38.5625, -109.5468),  # Kane Creek Blvd & S Main
        ( 915 + OX, 2975 + OY, 38.5485, -109.5355),  # Pipe Dream Trail Mid (foot of Moab Rim!)
        ( 725 + OX, 3155 + OY, 38.5345, -109.5315),  # Hidden Valley Hanging Canyon South Floor!
        ( 420 + OX, 2810 + OY, 38.5455, -109.5480),  # Hidden Valley Petroglyphs / North Floor!
        (1068 + OX, 3405 + OY, 38.5318, -109.5173),  # Hidden Valley & Pipe Dream South TH!
        (1445 + OX, 3442 + OY, 38.5325, -109.5065),  # US-191 @ Angel Rock Rd
        ( 380 + OX, 3780 + OY, 38.5130, -109.5460),  # Behind-the-Rocks Sandstone Fins!
        ( 480 + OX, 4320 + OY, 38.4850, -109.5320),  # South Behind-the-Rocks Plateau
        # Spanish Valley, Old Airport Rd, Ken's Lake, Faux Falls & La Sal Foothills
        (1682 + OX, 3395 + OY, 38.5235, -109.4930),  # Spanish Valley Dr & Spanish Trail Rd
        (1930 + OX, 3350 + OY, 38.5260, -109.4680),  # East Spanish Valley / La Sal Foothills Rim
        (1425 + OX, 3960 + OY, 38.4875, -109.4628),  # Old Airport Rd & US-191
        (1665 + OX, 4235 + OY, 38.4750, -109.4570),  # Ken's Lake Reservoir
        (1772 + OX, 4035 + OY, 38.4795, -109.4465),  # Faux Falls / Sheley Tunnel
        (1315 + OX, 4395 + OY, 38.4625, -109.4457),  # Ken's Lake Cutoff & US-191 South
        (1930 + OX, 4380 + OY, 38.4660, -109.4220),  # SE La Sal Foothills behind Ken's Lake
    ]
    m_xy = [(x, y) for x, y, _, _ in moab_anchors]
    m_lat = fit_tps(m_xy, [la for _, _, la, _ in moab_anchors], reg=0.012)
    m_lon = fit_tps(m_xy, [lo for _, _, _, lo in moab_anchors], reg=0.012)

    lat_a = eval_tps(a_lat, WX, WY)
    lon_a = eval_tps(a_lon, WX, WY)
    z_a = sample_dem_bilinear(arches_tif, lat_a, lon_a)

    lat_b = eval_tps(m_lat, WX, WY)
    lon_b = eval_tps(m_lon, WX, WY)
    z_b = sample_dem_bilinear(moab_tif, lat_b, lon_b)

    blend = np.clip((WY - (OY - 56.0)) / 112.0, 0.0, 1.0)
    blend = blend * blend * (3.0 - 2.0 * blend)
    Z = z_a * (1.0 - blend) + z_b * blend
    return Z, WX, WY


def compute_valley_floor_ref(WX, WY):
    """
    2D smooth reference floor elevation (meters):
      - Low (~1215m) along the Colorado River / Kane Creek gorge on the far west & north,
      - Smoothly rises SE through Spanish Valley up to ~1508m at Ken's Lake,
      - Gentle north-sloping plateau baseline across Arches National Park!
    """
    lx = WX - OX
    ly = WY - OY

    z_arches = 1395.0 - np.clip(WY / OY, 0.0, 1.0) * 110.0

    y_knots = np.array([-100.0, 200.0, 1565.0, 2655.0, 3440.0, 3960.0, 4250.0, 4600.0])
    z_east = np.interp(ly, y_knots, np.array([1218.0, 1218.0, 1230.0, 1248.0, 1385.0, 1455.0, 1508.0, 1535.0]))
    # Far west (Colorado River Portal -> Kane Creek Canyon -> Hurrah Pass) stays much deeper (~1215m -> 1330m)!
    z_west = np.interp(ly, y_knots, np.array([1212.0, 1212.0, 1215.0, 1222.0, 1255.0, 1295.0, 1320.0, 1340.0]))
    # Smoothly transition west -> east across x = -250 .. 850 (local Moab X)
    wx_blend = np.clip((lx - (-220.0)) / 1080.0, 0.0, 1.0)
    wx_blend = wx_blend * wx_blend * (3.0 - 2.0 * wx_blend)
    z_moab = z_west * (1.0 - wx_blend) + z_east * wx_blend

    blend = np.clip((WY - (OY - 56.0)) / 112.0, 0.0, 1.0)
    blend = blend * blend * (3.0 - 2.0 * blend)
    return z_arches * (1.0 - blend) + z_moab * blend


def compute_raymarched_shadows(Z, sun_dx=-1.0, sun_dy=-0.78, sun_tan_alt=0.58, max_steps=38):
    h, w = Z.shape
    shadow = np.zeros((h, w), dtype=np.float32)
    m_per_px = 24.0
    step_len = math.hypot(sun_dx, sun_dy)
    ux = sun_dx / step_len
    uy = sun_dy / step_len

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    for step in range(1, max_steps + 1):
        sx = np.clip(np.round(xx + ux * step).astype(np.int32), 0, w - 1)
        sy = np.clip(np.round(yy + uy * step).astype(np.int32), 0, h - 1)
        ray_h = Z + step * m_per_px * sun_tan_alt
        diff = Z[sy, sx] - ray_h
        hit = np.clip(diff / 22.0, 0.0, 1.0)
        fade = 1.0 - (step / (max_steps + 6.0)) * 0.45
        shadow = np.maximum(shadow, hit * fade)
    return shadow


def build_soft_protection_field(WX, WY):
    """
    Instead of harsh straight cookie-cutter walls, returns a heavily feathered [0..1]
    protection weight used to smoothly RAISE the cliff threshold along Downtown Moab,
    parks, rivers, and major roads so real cliffs organically step back without artificial cuts!
    """
    img = Image.new("L", (GW, GH), 0)
    draw = ImageDraw.Draw(img)

    def poly_clear(pts_local, radius_world, offset_y=OY, offset_x=OX, val=255):
        pts = [((x + offset_x) / SCALE, (y + offset_y) / SCALE) for x, y in pts_local]
        r = max(2, int(round(radius_world / SCALE)))
        draw.line(pts, fill=val, width=r * 2, joint="curve")
        for px, py in pts:
            draw.ellipse((px - r, py - r, px + r, py + r), fill=val)

    # Organic Downtown + North Moab + Spanish Valley habitable basin
    valley_poly = [
        ( 350,  195), ( 680,  235), ( 745,  395), ( 995,  375),
        (1065,  225), (1735,  215), (1750, 2240), (1735, 2650),
        (1685, 2860), (1780, 3450), (1750, 3980), (1775, 4340),
        (1305, 4440), (1240, 3950), (1120, 3480), (1025, 3150),
        ( 870, 2790), ( 650, 2520), ( 450, 2320), (  85, 2180),
        (  55, 1280), (  75,  440),
    ]
    draw.polygon([((x + OX) / SCALE, (y + OY) / SCALE) for x, y in valley_poly], fill=245)

    # Keep Sunset Grill promontory (Charlie Steen Hill) open for real DEM depth!
    draw.ellipse(((745 + OX) / SCALE, (185 + OY) / SCALE, (995 + OX) / SCALE, (365 + OY) / SCALE), fill=0)

    # Rivers & Canyon Road corridors (softly weighted so canyon walls still frame them tightly!)
    poly_clear([(-710, 2315), (-495, 1815), (-295, 1165), (-135, 745), (40, 335), (175, 204), (434, 96)], 36, val=230)
    poly_clear([(430, 80), (485, 175), (520, 230), (855, 185), (1260, 152), (1650, 124), (1985, 102)], 38, val=230)
    poly_clear([(515, 2340), (265, 2245), (10, 2270), (-115, 2350), (-255, 2535), (-365, 2770), (-450, 2995), (-515, 3255)], 34, val=220)
    poly_clear([(1755, 2418), (1888, 2406), (1912, 2324), (1912, 2210), (1965, 2170)], 30, val=210)
    poly_clear([(1445, 3442), (1175, 3448), (1068, 3405)], 36, val=240)
    poly_clear([(1068, 3405), (995, 3205), (915, 2975), (805, 2755), (665, 2545), (515, 2365)], 20, val=200)
    poly_clear([(1665, 4235), (1665, 4236)], 125, val=250)
    poly_clear([(1772, 4035), (1742, 4088), (1568, 4130), (1515, 4325), (1315, 4395)], 36, val=230)

    # Arches NP: VERY GENTLE soft corridor only along paved Scenic Drive & US-191 NW (never slices hard walls!)
    poly_clear([(432, 1480), (446, 1378), (225, 1140), (-75, 875), (-395, 635), (-710, 395)], 34, offset_y=0, val=145)
    poly_clear([(446, 1378), (705, 1365), (890, 1314), (886, 1228), (1035, 965), (1191, 794), (1416, 614), (1168, 516), (1055, 455), (946, 258)], 26, offset_y=0, val=130)
    poly_clear([(1210, 778), (1388, 816), (1478, 904)], 22, offset_y=0, val=120)
    poly_clear([(1416, 614), (1582, 564), (1748, 578)], 22, offset_y=0, val=120)

    # Heavy organic feathering (9 passes) so protection field smoothly follows natural topography!
    m = np.array(img, dtype=np.float32) / 255.0
    for _ in range(9):
        m = (
            m * 0.28
            + (np.roll(m, 1, 0) + np.roll(m, -1, 0) + np.roll(m, 1, 1) + np.roll(m, -1, 1)) * 0.14
            + (np.roll(np.roll(m, 1, 0), 1, 1) + np.roll(np.roll(m, 1, 0), -1, 1)
               + np.roll(np.roll(m, -1, 0), 1, 1) + np.roll(np.roll(m, -1, 0), -1, 1)) * 0.04
        )
    return np.clip(m, 0.0, 1.0)


def morph_clean(mask):
    """Remove isolated 1px speckles while preserving all crisp real sandstone fins & ledges."""
    nb = (
        np.roll(mask, 1, 0).astype(np.int32)
        + np.roll(mask, -1, 0).astype(np.int32)
        + np.roll(mask, 1, 1).astype(np.int32)
        + np.roll(mask, -1, 1).astype(np.int32)
    )
    cleaned = mask & (nb >= 2)
    # Fill tiny 1px pinholes inside solid mesas
    nb2 = (
        np.roll(cleaned, 1, 0).astype(np.int32)
        + np.roll(cleaned, -1, 0).astype(np.int32)
        + np.roll(cleaned, 1, 1).astype(np.int32)
        + np.roll(cleaned, -1, 1).astype(np.int32)
    )
    return cleaned | (nb2 >= 4)


def render_16bit_dem_layers(Z, WX, WY):
    Z_floor = compute_valley_floor_ref(WX, WY)
    H_rel = Z - Z_floor

    # Gentle 1-pass smoothing so ridges stay sharp while removing micro-jitter
    Zs = (
        Z * 0.52
        + (np.roll(Z, 1, 0) + np.roll(Z, -1, 0) + np.roll(Z, 1, 1) + np.roll(Z, -1, 1)) * 0.12
    )
    dz_dy, dz_dx = np.gradient(Zs, 24.0, 24.0)
    slope = np.hypot(dz_dx, dz_dy)

    def hillshade(az_deg, alt_deg):
        az = math.radians(az_deg)
        alt = math.radians(alt_deg)
        sl = np.arctan(slope * 2.15)
        asp = np.arctan2(-dz_dx, dz_dy)
        return np.clip(np.sin(alt) * np.cos(sl) + np.cos(alt) * np.sin(sl) * np.cos(az - asp), 0.0, 1.0)

    hs = hillshade(315.0, 36.0) * 0.78 + hillshade(265.0, 44.0) * 0.22
    shadows = compute_raymarched_shadows(Zs)
    prot = build_soft_protection_field(WX, WY)

    bayer4 = (np.array([
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
    ], dtype=np.float32) / 16.0) - 0.5
    DITHER = np.tile(bayer4, (GH // 4 + 1, GW // 4 + 1))[:GH, :GW]

    is_arches = WY < OY

    # =========================================================================
    # LAYER 1: dem_relief_base.png (Continuous 16-Bit Foothill, Slickrock & Arches Relief)
    # Drawn OVER desert base & UNDER roads, rivers, parks, trails & buildings!
    # =========================================================================
    base_rgba = np.zeros((GH, GW, 4), dtype=np.uint8)

    # Organic gentle shading across ALL foothills, canyons, washes & Arches slickrock!
    relief_strength = np.where(
        is_arches,
        np.clip((slope - 0.035) * 4.2 + np.clip((H_rel + 40.0) / 240.0, 0.0, 0.52), 0.0, 1.0),
        np.clip((H_rel - 12.0) / 60.0 + (slope - 0.065) * 2.8, 0.0, 1.0) * (1.0 - prot * 0.85),
    )

    lit_val = hs * (1.0 - shadows * 0.48) + np.clip(H_rel / 400.0, -0.08, 0.14) + DITHER * 0.08
    relief_pal = np.array([
        [124,  48,  30],  # deep canyon shade
        [164,  72,  40],  # shadowed slope
        [194,  98,  54],  # Chinle terracotta slope
        [218, 134,  80],  # Kayenta bench
        [236, 168, 110],  # golden Navajo slickrock
        [248, 202, 144],  # sunlit rim highlight
    ], dtype=np.uint8)
    q_idx = np.clip(np.floor(lit_val * len(relief_pal)).astype(np.int32), 0, len(relief_pal) - 1)
    base_rgba[:, :, :3] = relief_pal[q_idx]

    # Subtle 32m (~105ft) geological strata contour lines inside sloped areas
    t_id = np.floor(Zs / 32.0)
    contour = (t_id != np.roll(t_id, 1, 0)) | (t_id != np.roll(t_id, 1, 1))
    contour_mask = contour & (relief_strength > 0.30) & (prot < 0.55)
    base_rgba[contour_mask, 0] = np.clip(base_rgba[contour_mask, 0].astype(np.int32) - 36, 46, 255)
    base_rgba[contour_mask, 1] = np.clip(base_rgba[contour_mask, 1].astype(np.int32) - 28, 22, 255)
    base_rgba[contour_mask, 2] = np.clip(base_rgba[contour_mask, 2].astype(np.int32) - 20, 16, 255)

    alpha_base = np.where(is_arches, relief_strength * 145.0, relief_strength * 155.0)
    alpha_base = np.where(alpha_base < 18.0, 0.0, np.clip(alpha_base, 0.0, 175.0))
    base_rgba[:, :, 3] = alpha_base.astype(np.uint8)

    # =========================================================================
    # LAYER 2: dem_cliffs_depth.png (HEROIC 16-BIT TERRACED CLIFFS, FINS & CAST SHADOWS!)
    # Uses organic elevation-threshold modulation (ZERO straight cookie-cutter trenches!)
    # =========================================================================
    cliff_rgba = np.zeros((GH, GW, 4), dtype=np.uint8)

    # Instead of hard-masking cliffs with straight lines, smoothly raise the elevation threshold
    # inside protected valley/road areas so cliffs follow REAL topographic contours!
    base_thresh = np.where(is_arches, 82.0, 34.0)
    dyn_thresh = base_thresh + prot * np.where(is_arches, 130.0, 175.0)
    dyn_slope = np.where(is_arches, 0.44, 0.30) + prot * 0.42
    raw_cliff = ((H_rel > dyn_thresh) | (slope > dyn_slope)) & (prot < 0.78)
    is_cliff_zone = morph_clean(raw_cliff)

    # Quantize elevation into distinct 40m (~130ft) geological plateau tiers!
    tier_m = 40.0
    tier_num = np.floor(np.maximum(0.0, H_rel - 20.0) / tier_m).astype(np.int32)
    tier_pal = np.array([
        [192,  86,  48],  # Tier 0: Lower Wingate caprock
        [208,  98,  54],  # Tier 1: Mid Wingate bench
        [222, 114,  62],  # Tier 2: Kayenta terrace
        [232, 132,  74],  # Tier 3: Upper Kayenta / Lower Navajo
        [240, 150,  88],  # Tier 4: Navajo sandstone domes & fins
        [246, 168, 106],  # Tier 5: High Behind-the-Rocks / La Sal skyline!
        [250, 184, 124],  # Tier 6: Highest peaks
    ], dtype=np.uint8)
    t_clamped = np.clip(tier_num, 0, len(tier_pal) - 1)

    # 1) Paint deep ray-marched NW cast canyon shadows onto valley & canyon floors!
    shad_mask = (shadows > 0.16) & (prot < 0.68)
    shad_alpha = np.clip((shadows - 0.14) * 145.0 * (1.0 - prot * 0.8), 0.0, 105.0).astype(np.uint8)
    cliff_rgba[shad_mask, 0] = 52
    cliff_rgba[shad_mask, 1] = 16
    cliff_rgba[shad_mask, 2] = 12
    cliff_rgba[shad_mask, 3] = shad_alpha[shad_mask]

    # 2) Paint stepped plateau caprock with NW-lit directional shading & slickrock striations!
    cap_rgb = tier_pal[t_clamped].astype(np.float32)
    shade_mod = 0.64 + 0.54 * hs - 0.30 * shadows + DITHER * 0.055
    cap_rgb = np.clip(cap_rgb * shade_mod[:, :, None], 38, 255).astype(np.uint8)
    slick = ((np.floor((Zs + np.sin(WX * 0.015) * 6.0) / 14.0).astype(np.int32) % 3) == 0) & (hs > 0.58)
    cap_rgb[slick] = np.clip(cap_rgb[slick].astype(np.int32) + np.array([14, 10, 6]), 0, 255).astype(np.uint8)

    # Arches mesas are slightly warmer/softer alpha so Arches roads & arches pop brilliantly;
    # Moab Rim / Behind-the-Rocks / Poison Spider / Slickrock are rich, deep, solid 16-bit cliffs!
    cliff_alpha = np.where(is_arches, 218, 245).astype(np.uint8)
    cliff_rgba[is_cliff_zone, :3] = cap_rgb[is_cliff_zone]
    cliff_rgba[is_cliff_zone, 3] = cliff_alpha[is_cliff_zone]

    # 3) Sheer striated Wingate / Navajo sandstone cliff faces on real steep DEM escarpments!
    drop_s = (Zs - np.roll(Zs, -1, 0)) > 6.5
    tier_step_s = (tier_num > np.roll(tier_num, -1, 0)) & is_cliff_zone
    steep_face = (slope > 0.34) & is_cliff_zone

    face_lit = dz_dx < 0
    face_dark = np.array([112, 34, 22], dtype=np.uint8)
    face_mid  = np.array([154, 52, 28], dtype=np.uint8)
    face_warm = np.array([190, 76, 40], dtype=np.uint8)
    face_band = np.array([86, 26, 18], dtype=np.uint8)

    yy_i, xx_i = np.mgrid[0:GH, 0:GW]
    varnish = (((xx_i * 7 + yy_i * 3) % 11) == 0) & (slope > 0.46)
    strata = ((np.floor(Zs / 18.0).astype(np.int32) % 2) == 0)

    face_col = np.where(
        (hs[:, :, None] > 0.55) & face_lit[:, :, None],
        face_warm,
        np.where(hs[:, :, None] > 0.36, face_mid, face_dark),
    )
    face_col = np.where(strata[:, :, None], np.clip(face_col.astype(np.int32) - 18, 42, 255).astype(np.uint8), face_col)
    face_col = np.where(varnish[:, :, None], face_band, face_col)

    cliff_rgba[steep_face, :3] = face_col[steep_face]
    cliff_rgba[steep_face, 3] = np.where(is_arches[steep_face], 230, 250)

    # 4) Extrude crisp 2.5D vertical cliff walls downward wherever a plateau tier drops southward!
    rim_edges = (tier_step_s | (drop_s & is_cliff_zone & (slope > 0.40)))
    for dy_ext in range(1, 5):
        shifted = np.roll(rim_edges, dy_ext, axis=0)
        shifted[:dy_ext, :] = False
        lower_ok = shifted & (prot < 0.65) & (np.roll(Zs, dy_ext, axis=0) > Zs + 3.0)
        if dy_ext == 1:
            col = np.array([92, 28, 20], dtype=np.uint8)
        elif dy_ext == 2:
            col = np.array([162, 58, 32], dtype=np.uint8)
        elif dy_ext == 3:
            col = np.array([124, 38, 22], dtype=np.uint8)
        else:
            col = np.array([62, 24, 16], dtype=np.uint8)
        cliff_rgba[lower_ok, :3] = col
        cliff_rgba[lower_ok, 3] = np.where(is_arches[lower_ok], 228, 252)

    # 5) Sunlit NW golden caprock rim highlight along every real plateau crest & canyon lip!
    rim_highlight = (
        rim_edges
        | ((tier_num > np.roll(tier_num, -1, 1)) & is_cliff_zone)
        | ((tier_num > np.roll(tier_num, 1, 1)) & is_cliff_zone)
    )
    cliff_rgba[rim_highlight, :3] = np.array([247, 178, 126], dtype=np.uint8)
    cliff_rgba[rim_highlight, 3] = np.where(is_arches[rim_highlight], 225, 252)

    # Crisp dark Stardew pixel rim outline around outer edges of cliffs (softer in Arches, bold on Moab canyon walls!)
    outer_edge = is_cliff_zone & (
        (~np.roll(is_cliff_zone, 1, 0)) | (~np.roll(is_cliff_zone, -1, 0))
        | (~np.roll(is_cliff_zone, 1, 1)) | (~np.roll(is_cliff_zone, -1, 1))
    )
    cliff_rgba[outer_edge & (~is_arches), :3] = np.array([62, 30, 18], dtype=np.uint8)
    cliff_rgba[outer_edge & (~is_arches), 3] = 228
    cliff_rgba[outer_edge & is_arches, :3] = np.array([104, 46, 26], dtype=np.uint8)
    cliff_rgba[outer_edge & is_arches, 3] = 190

    return base_rgba, cliff_rgba, H_rel, slope, hs, shadows, prot


def save_compact_rgba_png(arr_rgba, out_path):
    im = Image.fromarray(arr_rgba, mode="RGBA")
    im_q = im.quantize(colors=64, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im_q.save(out_path, optimize=True)
    kb = out_path.stat().st_size / 1024.0
    print(f"Saved {out_path.name}: {im.size[0]}x{im.size[1]} ({kb:.1f} KB)")


def save_alignment_diagnostic(base_rgba, cliff_rgba):
    bg = np.zeros((GH, GW, 4), dtype=np.uint8)
    bg[:, :, 0] = 232
    bg[:, :, 1] = 201
    bg[:, :, 2] = 150
    bg[:, :, 3] = 255
    comp = Image.fromarray(bg, mode="RGBA")
    comp = Image.alpha_composite(comp, Image.fromarray(base_rgba, mode="RGBA"))
    comp = Image.alpha_composite(comp, Image.fromarray(cliff_rgba, mode="RGBA"))

    draw = ImageDraw.Draw(comp)
    def dline(pts, col, w=2, oy=OY):
        draw.line([((x + OX) / SCALE, (y + oy) / SCALE) for x, y in pts], fill=col, width=w)

    dline([(430, 80), (485, 175), (520, 230), (960, 560), (960, 2335), (1265, 2960), (1445, 3442), (1425, 3960), (1315, 4395)], (0, 230, 255, 255), 3)
    dline([(1068, 3405), (995, 3205), (915, 2975), (805, 2755), (665, 2545), (515, 2365)], (80, 255, 100, 255), 2)
    dline([(1068, 3405), (932, 3338), (805, 3212), (725, 3155), (485, 2915), (305, 2705)], (255, 255, 255, 255), 2)
    dline([(1445, 3442), (1068, 3405)], (255, 220, 0, 255), 2)
    sx, sy = (880 + OX) / SCALE, (245 + OY) / SCALE
    draw.ellipse((sx - 5, sy - 5, sx + 5, sy + 5), fill=(255, 0, 220, 255))
    kx, ky = (1665 + OX) / SCALE, (4235 + OY) / SCALE
    draw.ellipse((kx - 14, ky - 10, kx + 14, ky + 10), fill=(40, 170, 255, 255))

    comp.crop((0, int((OY + 2150) / SCALE), GW, int((OY + 4500) / SCALE))).save(CACHE_DIR / "dem_v2_west_south.png")
    comp.crop((0, 0, GW, int((OY + 1100) / SCALE))).save(CACHE_DIR / "dem_v2_arches_north.png")
    print("Saved v2 alignment diagnostics!")


def main():
    Z, WX, WY = build_aligned_elevation_grid()
    base_rgba, cliff_rgba, H_rel, slope, hs, shadows, prot = render_16bit_dem_layers(Z, WX, WY)
    save_compact_rgba_png(base_rgba, OUT_DATA / "dem_relief_base.png")
    save_compact_rgba_png(cliff_rgba, OUT_DATA / "dem_cliffs_depth.png")
    save_alignment_diagnostic(base_rgba, cliff_rgba)


if __name__ == "__main__":
    main()
