#!/usr/bin/env python3
"""
Build 16-bit Pixel-Art Topographic Depth & Multi-Layered Sculpted Cliffs for Moab Pixelverse
directly from real UGRC / USGS 3DEP Bare-Earth DEM data, crafted in the pixel-art tradition of
*Octopath Traveler II*, *Sea of Stars*, and *Eastward*!

Key Pixel-Art Techniques Applied to Real UGRC DEM Data:
  1. Dramatic Hue-Shifted Moab Palette:
       - Deep Canyon Shadows & Crevices -> Cool Royal Plum / Violet-Burgundy (#2f1633, #4a2042, #6b2945)
       - Sheer Rock Midtones            -> Rich Moab Vermilion & Baked Sienna (#9c383a, #c7533b, #df7547)
       - Sunlit Caprock & Rim Bevels    -> Warm Apricot, Golden Amber & Sunlit Cream (#f2a663, #fbd089, #ffebb5)
  2. Clean, Painterly Plateau Silhouettes:
       - Edge-preserving smoothing + morphological cleanup eliminates 1px GIS contour static so
         high mesa tops read as clean, broad, sunlit pixel-art surfaces with crisp slickrock grain.
  3. True Height-Proportional 2.5D Vertical Faceted Cliff Walls:
       - Every real elevation tier drop extrudes a tall vertical cliff wall (12..44 world px!)
         with chunky faceted sandstone columns, horizontal Kayenta/Wingate strata ledges,
         cool plum crevice flutes, warm sunlit facets, and a glowing top rim bevel!
  4. Selective Colored Outlines & Atmospheric Canyon Ambient Occlusion:
       - Zero noisy black outlines on plateau interiors; soft cool violet-plum AO pools at cliff
         bases and deep Behind-the-Rocks / Hidden Valley / Mill Creek canyons so upper mesas POP!
"""

import math
import pathlib
import tempfile
import urllib.request
import numpy as np
from PIL import Image, ImageDraw

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DATA = REPO_ROOT / "src" / "data"
CACHE_DIR = pathlib.Path(tempfile.gettempdir()) / "moab_pixelverse_dem_cache"
CACHE_DIR.mkdir(parents=True, exist_ok=True)
OUT_DATA.mkdir(parents=True, exist_ok=True)

OX = 1320
OY = 1480
WORLD_W = 5560
WORLD_H = 7760
SCALE = 4  # 1 DEM pixel = crisp 4x4 16-bit pixel block!
GW = WORLD_W // SCALE  # 1390
GH = WORLD_H // SCALE  # 1940


def fetch_or_load_geotiff(name, xmin, ymin, xmax, ymax, w, h):
    tif_path = CACHE_DIR / f"{name}.tif"
    if not tif_path.exists():
        url = (
            "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage"
            f"?bbox={xmin},{ymin},{xmax},{ymax}&bboxSR=4326&size={w},{h}&imageSR=4326"
            "&format=tiff&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image"
        )
        print(f"Fetching UGRC / 3DEP bare-earth DEM: {name} ({w}x{h})...")
        req = urllib.request.Request(url, headers={"User-Agent": "MoabPixelverseDEM/2.0"})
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


def build_aligned_elevation_grid():
    moab_tif = fetch_or_load_geotiff("moab_valley_dem_west2_hq", -109.695, 38.445, -109.365, 38.628, 1280, 960)
    arches_tif = fetch_or_load_geotiff("arches_np_dem_west2_hq", -109.760, 38.600, -109.375, 38.820, 960, 620)

    wx = (np.arange(GW, dtype=np.float64) + 0.5) * SCALE
    wy = (np.arange(GH, dtype=np.float64) + 0.5) * SCALE
    WX, WY = np.meshgrid(wx, wy)

    # Shifted +640 (via +OX) so Arches NP stays 100% locked to drawArchesNationalPark's ctx.translate(OX, 0)!
    arches_anchors = [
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
        # Far-west Arches / UT-313 / US-191 NW continuation anchors!
        (-960 + OX,  205, 38.7450, -109.7380),
        (-1180 + OX, 580, 38.6850, -109.7480),
        (-1240 + OX, 1340, 38.6140, -109.7480),
    ]
    a_xy = [(x, y) for x, y, _, _ in arches_anchors]
    a_lat = fit_tps(a_xy, [la for _, _, la, _ in arches_anchors], reg=0.015)
    a_lon = fit_tps(a_xy, [lo for _, _, _, lo in arches_anchors], reg=0.015)

    moab_anchors = [
        ( 485 + OX,  175 + OY, 38.6020, -109.5750),
        (-176 + OX,  230 + OY, 38.5960, -109.5820),
        (-535 + OX,  365 + OY, 38.5930, -109.5930),
        (1260 + OX,  152 + OY, 38.6090, -109.5465),
        (2290 + OX,  124 + OY, 38.6150, -109.5150),
        ( 880 + OX,  245 + OY, 38.5877, -109.5553),
        (1180 + OX,  510 + OY, 38.5845, -109.5460),
        (1980 + OX,  540 + OY, 38.5815, -109.5365),
        # Shifted -640px West Frontier anchors (Potash Rd, Moab Portal, Moonflower, Echo Canyon, King's Bottom, Kane Springs!)
        (-775 + OX,  745 + OY, 38.5795, -109.5985),
        (-1135 + OX, 1815 + OY, 38.5760, -109.6225),
        (-660 + OX, 2045 + OY, 38.5675, -109.5785),  # Moab Portal Colorado River entrance
        (-855 + OX, 2475 + OY, 38.5547, -109.5867),  # Moonflower Canyon real mouth
        (-1125 + OX, 2505 + OY, 38.5555, -109.5935), # Colorado River west of Moonflower/Echo Canyon
        (-1245 + OX, 2895 + OY, 38.5325, -109.5968), # King's Bottom Colorado River bend & Kane Springs Creek mouth!
        (-1000 + OX, 2905 + OY, 38.5335, -109.5885), # Behind-the-Rocks cliff wall east of King's Bottom
        (-1085 + OX, 3210 + OY, 38.5238, -109.5985), # Birthing Rock / Kane Springs Creek canyon floor
        (-1180 + OX, 3620 + OY, 38.5125, -109.5960), # Pritchett Canyon / Hurrah Pass
        (-740 + OX, 3050 + OY, 38.5380, -109.5740),  # Behind-the-Rocks grooved parallel sandstone fins!
        # Expanded West Moab Valley true longitudes (500 W = -109.5612, Stewart Ln / Wetlands = -109.5705!)
        (-528 + OX, 1020 + OY, 38.5775, -109.5705),
        (-176 + OX,  950 + OY, 38.5785, -109.5612),
        ( 960 + OX, 1560 + OY, 38.5733, -109.5498),
        # Fixed true 400 E longitude (-109.5416) + Expanded East Moab residential valley + shifted +640px Sand Flats/Lionsback plateau!
        (1680 + OX, 1560 + OY, 38.5733, -109.5416),
        (2048 + OX, 1880 + OY, 38.5695, -109.5372),
        (2288 + OX, 1980 + OY, 38.5685, -109.5338),
        (2546 + OX, 2195 + OY, 38.5785, -109.5175),
        (2485 + OX, 2448 + OY, 38.5570, -109.5155),
        (2580 + OX,  950 + OY, 38.5900, -109.5080),
        # TRUE 1:1 ISOTROPIC GIS SPANISH VALLEY ANCHORS (33,000 px/deg from Kane Creek Blvd 1125,2655 -> Ken's Lake Cutoff 3758,5912!)
        (1125 + OX, 2655 + OY, 38.5625, -109.5489),  # US-191 & Kane Creek Blvd
        (1573 + OX, 2952 + OY, 38.5535, -109.5315),  # US-191 & S Mill Creek Dr
        (1150 + OX, 3150 + OY, 38.5475, -109.5479),  # Hidden Valley hanging canyon
        ( 700 + OX, 2850 + OY, 38.5566, -109.5653),  # Moab Rim west
        (1931 + OX, 3708 + OY, 38.5306, -109.5177),  # Hidden Valley / Pipe Dream South TH (Rimrock Rd)
        (2370 + OX, 3853 + OY, 38.5262, -109.5007),  # US-191 & Spanish Trail Rd / Arena
        (2736 + OX, 3645 + OY, 38.5325, -109.4865),  # Moab Golf Club (East Bench Rd)
        (2568 + OX, 3315 + OY, 38.5425, -109.4930),  # Old City Park Rd
        (2628 + OX, 4269 + OY, 38.5136, -109.4907),  # US-191 & Sunny Acres Ln
        (1600 + OX, 4350 + OY, 38.5110, -109.5305),  # Behind-the-Rocks West Rim mid
        (2100 + OX, 5350 + OY, 38.4810, -109.5110),  # Behind-the-Rocks West Rim south
        (3347 + OX, 5140 + OY, 38.4872, -109.4628),  # US-191 & Old Airport Rd
        (3511 + OX, 5542 + OY, 38.4750, -109.4565),  # Ken's Lake Reservoir
        (3769 + OX, 5394 + OY, 38.4795, -109.4465),  # Faux Falls
        (3758 + OX, 5912 + OY, 38.4638, -109.4469),  # US-191 & Ken's Lake Cutoff
        (4160 + OX, 5950 + OY, 38.4625, -109.4310),  # La Sal Loop Rd SE foothills
        (2950 + OX, 6150 + OY, 38.4565, -109.4780),  # South US-191 west cliffs
        # Eastern Sand Flats, Hell's Revenge, Grandstaff Canyon, Mill Creek Canyon & La Sal Foothills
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
    m_xy = [(x, y) for x, y, _, _ in moab_anchors]
    m_lat = fit_tps(m_xy, [la for _, _, la, _ in moab_anchors], reg=0.012)
    m_lon = fit_tps(m_xy, [lo for _, _, _, lo in moab_anchors], reg=0.012)

    z_a = sample_dem_bilinear(arches_tif, eval_tps(a_lat, WX, WY), eval_tps(a_lon, WX, WY))
    z_b = sample_dem_bilinear(moab_tif, eval_tps(m_lat, WX, WY), eval_tps(m_lon, WX, WY))

    blend = np.clip((WY - (OY - 56.0)) / 112.0, 0.0, 1.0)
    blend = blend * blend * (3.0 - 2.0 * blend)
    return z_a * (1.0 - blend) + z_b * blend, WX, WY


def compute_valley_floor_ref(WX, WY):
    lx = WX - OX
    ly = WY - OY
    z_arches = 1395.0 - np.clip(WY / OY, 0.0, 1.0) * 110.0

    y_knots = np.array([-100.0, 200.0, 1565.0, 2655.0, 3850.0, 5140.0, 5542.0, 6340.0])
    z_east = np.interp(ly, y_knots, np.array([1218.0, 1218.0, 1230.0, 1248.0, 1385.0, 1465.0, 1515.0, 1555.0]))
    z_west = np.interp(ly, y_knots, np.array([1212.0, 1212.0, 1215.0, 1222.0, 1275.0, 1335.0, 1365.0, 1390.0]))
    wx_blend = np.clip((lx - (-220.0)) / 1080.0, 0.0, 1.0)
    wx_blend = wx_blend * wx_blend * (3.0 - 2.0 * wx_blend)
    z_moab = z_west * (1.0 - wx_blend) + z_east * wx_blend

    blend = np.clip((WY - (OY - 56.0)) / 112.0, 0.0, 1.0)
    blend = blend * blend * (3.0 - 2.0 * blend)
    return z_arches * (1.0 - blend) + z_moab * blend


def edge_preserving_smooth(Z, iterations=3, sigma_z=22.0):
    """
    Fast bilateral-style edge-preserving filter!
    Smooths tiny noisy 1px bumps on plateau tops into clean, broad *Sea of Stars* / *Eastward*
    caprock planes while keeping real sheer Moab Rim & Behind-the-Rocks cliff edges RAZOR SHARP!
    """
    out = Z.copy()
    for _ in range(iterations):
        acc = out * 1.0
        wsum = np.ones_like(out)
        for dy, dx, spatial_w in [
            (-1, 0, 0.7), (1, 0, 0.7), (0, -1, 0.7), (0, 1, 0.7),
            (-1, -1, 0.45), (-1, 1, 0.45), (1, -1, 0.45), (1, 1, 0.45),
        ]:
            nb = np.roll(np.roll(out, dy, axis=0), dx, axis=1)
            diff = nb - out
            w = spatial_w * np.exp(-(diff * diff) / (2.0 * sigma_z * sigma_z))
            acc += nb * w
            wsum += w
        out = acc / wsum
    return out


def compute_raymarched_shadows(Z, sun_dx=-1.0, sun_dy=-0.76, sun_tan_alt=0.52, max_steps=42):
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
        hit = np.clip(diff / 24.0, 0.0, 1.0)
        fade = 1.0 - (step / (max_steps + 8.0)) * 0.48
        shadow = np.maximum(shadow, hit * fade)
    return shadow


def compute_ambient_occlusion(Z):
    """
    *Octopath Traveler II* / *Sea of Stars* multi-radius canyon ambient occlusion!
    Measures how deeply recessed a point is inside a canyon or at the foot of a towering rim wall.
    Returns AO darkness in [0, 1] (0 = open hilltop, 1 = deep recessed canyon floor / cliff foot).
    """
    ao = np.zeros_like(Z, dtype=np.float32)
    dirs = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
    for radius, wt in [(2, 0.45), (5, 0.35), (10, 0.20)]:
        higher = np.zeros_like(Z, dtype=np.float32)
        for dy, dx in dirs:
            nb = np.roll(np.roll(Z, dy * radius, axis=0), dx * radius, axis=1)
            higher += np.clip((nb - Z) / (radius * 11.0), 0.0, 1.0)
        ao += (higher / len(dirs)) * wt
    return np.clip(ao * 1.45, 0.0, 1.0)


def build_soft_protection_field(WX, WY):
    img = Image.new("L", (GW, GH), 0)
    draw = ImageDraw.Draw(img)

    def poly_clear(pts_local, radius_world, offset_y=OY, offset_x=OX, val=255):
        pts = [((x + offset_x) / SCALE, (y + offset_y) / SCALE) for x, y in pts_local]
        r = max(2, int(round(radius_world / SCALE)))
        draw.line(pts, fill=val, width=r * 2, joint="curve")
        for px, py in pts:
            draw.ellipse((px - r, py - r, px + r, py + r), fill=val)

    # Organic wavy North Moab -> Expanded East Moab Valley -> TRUE-SCALE DIAGONAL SPANISH VALLEY -> Ken's Lake!
    valley_poly = [
        ( 350,  195), ( 680,  235), ( 745,  395), ( 995,  375),
        (1065,  245), (1220,  218), (1560,  208), (1860,  235),
        (1940,  580), (2060, 1060), (2180, 1480), (2290, 1860),
        (2345, 2240), (2315, 2540), (2380, 2760), (2720, 3150),
        (3080, 3550), (3180, 4150), (3620, 4700), (3920, 5200),
        (3980, 5780), (3760, 6080), (3240, 5820), (2880, 5250),
        (2420, 4450), (1920, 3820), (1540, 3360), (1080, 2945),
        ( 815, 2850), ( 625, 2655), ( 425, 2460), ( 260, 2275),
        (-360, 2395), (-445, 2265), (-615, 1940), (-625, 1180),
        (-615,  480), (-490,  310), (-260,  235), (  80,  215),
    ]
    draw.polygon([((x + OX) / SCALE, (y + OY) / SCALE) for x, y in valley_poly], fill=245)
    draw.ellipse(((745 + OX) / SCALE, (185 + OY) / SCALE, (995 + OX) / SCALE, (365 + OY) / SCALE), fill=0)

    poly_clear([(-1350, 2315), (-1135, 1815), (-935, 1165), (-775, 745), (-620, 335), (-465, 224), (-240, 186), (20, 170), (255, 146), (434, 96)], 36, val=230)
    poly_clear([(430, 80), (485, 175), (520, 230), (855, 185), (1260, 152), (1850, 124), (2540, 112), (3310, 84)], 38, val=235)
    # Seamless wide north bridge valley exit connecting Colorado River Bridge into the Arches Visitor Center Basin!
    poly_clear([(485, 175), (454, 122), (424, 24), (418, -24)], 52, val=248)
    poly_clear([(2805, 112), (2875, 290), (2960, 480), (3015, 595)], 24, val=205)  # Grandstaff Canyon floor (+640px east!)
    # Colorado River Moab Portal -> King's Bottom westward bend around Amasa Back (-640px west!)
    poly_clear([(-584, 1900), (-660, 2045), (-805, 2165), (-980, 2325), (-1125, 2505), (-1225, 2735), (-1250, 2895), (-1355, 2965)], 52, val=245)
    # Full Echo Canyon / King's Bottom riverfront floodplain bench (-640px west!)
    echo_bench = [(-1000, 2410), (-1130, 2515), (-1230, 2740), (-1245, 2880), (-1068, 2912), (-1000, 2760), (-895, 2525)]
    draw.polygon([((x + OX) / SCALE, (y + OY) / SCALE) for x, y in echo_bench], fill=248)
    # Real carved SE-trending Moonflower Box Canyon (-640px west!)
    poly_clear([(-824, 2492), (-780, 2520), (-736, 2552), (-698, 2586)], 19, val=236)
    # Paved Kane Creek Blvd across expanded West Moab -> King's Bottom!
    poly_clear([(515, 2340), (265, 2245), (-176, 2240), (-630, 2270), (-755, 2350), (-895, 2535), (-995, 2750), (-1058, 2908), (-1108, 2982)], 26, val=230)
    # Real meandering southern Kane Springs Creek canyon floor & graded dirt Kane Springs Rd (-640px west!)
    poly_clear([(-1240, 2900), (-1125, 2978), (-1068, 3075), (-1088, 3205), (-1032, 3330), (-1058, 3485), (-990, 3645)], 28, val=224)
    poly_clear([(-1108, 2982), (-1132, 3095), (-1164, 3215), (-1114, 3335), (-1168, 3455), (-1212, 3640)], 24, val=218)
    poly_clear([(2395, 2418), (2528, 2406), (2552, 2324), (2585, 2220), (2705, 2110), (2960, 2115), (4260, 2120)], 30, val=195)
    poly_clear([(2485, 2472), (2685, 2498), (2980, 2545), (4260, 2625)], 26, val=210)  # Mill Creek Canyon floor
    poly_clear([(2370, 3853), (2060, 3780), (1931, 3708)], 40, val=240)
    poly_clear([(1931, 3708), (1560, 3360), (1180, 3020), (760, 2760), (525, 2565), (340, 2345), (265, 2268)], 24, val=205)
    poly_clear([(3511, 5542), (3511, 5543)], 135, val=250)
    poly_clear([(3769, 5394), (3710, 5450), (3560, 5485), (3450, 5780), (3758, 5912), (4260, 5980)], 40, val=230)

    # PHOTO-FAITHFUL MOAB CANYON VALLEY FLOOR (US-191 N) & WIDE OPEN ARCHES VISITOR CENTER BASIN!
    poly_clear([(418, 1488), (405, 1378), (330, 1265), (210, 1135), (70, 1005)], 66, offset_y=0, val=250)
    poly_clear([(70, 1005), (-75, 875), (-245, 745), (-395, 635), (-535, 530), (-710, 395), (-960, 205), (-1245, -15)], 84, offset_y=0, val=250)
    poly_clear([(-535, 530), (-780, 572), (-1060, 594), (-1350, 615)], 36, offset_y=0, val=195)
    # Open Arches Visitor Center Valley Basin (Photo 3): removes mesa between US-191 & Visitor Center; stops right at Moab Fault wall!
    vc_basin = [
        (375, 1475), (735, 1472), (752, 1412), (734, 1344), (585, 1330), (420, 1326), (360, 1385),
    ]
    draw.polygon([((x + OX) / SCALE, y / SCALE) for x, y in vc_basin], fill=250)
    # Arches Scenic Drive upper climbing corridor (narrower protection so cliffs hug the switchbacks & plateau!)
    poly_clear([(745, 1365), (890, 1314), (886, 1228), (1035, 965), (1191, 794), (1416, 614), (1168, 516), (1055, 455), (946, 258)], 26, offset_y=0, val=130)
    poly_clear([(1210, 778), (1388, 816), (1478, 904)], 22, offset_y=0, val=120)
    poly_clear([(1416, 614), (1582, 564), (1748, 578)], 22, offset_y=0, val=120)

    # Heavy organic feathering + gentle fractal wobble so transitions follow real jagged geology!
    m = np.array(img, dtype=np.float32) / 255.0
    for _ in range(11):
        m = (
            m * 0.28
            + (np.roll(m, 1, 0) + np.roll(m, -1, 0) + np.roll(m, 1, 1) + np.roll(m, -1, 1)) * 0.14
            + (np.roll(np.roll(m, 1, 0), 1, 1) + np.roll(np.roll(m, 1, 0), -1, 1)
               + np.roll(np.roll(m, -1, 0), 1, 1) + np.roll(np.roll(m, -1, 0), -1, 1)) * 0.04
        )
    wobble = (np.sin(WX * 0.017 + WY * 0.011) * 0.06 + np.cos(WX * 0.031 - WY * 0.023) * 0.04)
    return np.clip(m + np.where((m > 0.08) & (m < 0.92), wobble, 0.0), 0.0, 1.0)


def majority_clean_tiers(tier_grid, passes=2):
    """
    Chunky pixel-art silhouette cleanup (3x3 neighborhood majority smoothing on integer elevation tiers):
    eliminates 1px GIS static speckles so plateaus & Behind-the-Rocks fins look hand-pixelated
    like *Sea of Stars* & *Eastward* while preserving every real cliff edge & canyon!
    """
    out = tier_grid.copy()
    for _ in range(passes):
        # Fast median of 3x3 window via sorting 9 shifted arrays
        stack = np.stack([
            out,
            np.roll(out, 1, 0), np.roll(out, -1, 0),
            np.roll(out, 1, 1), np.roll(out, -1, 1),
            np.roll(np.roll(out, 1, 0), 1, 1), np.roll(np.roll(out, 1, 0), -1, 1),
            np.roll(np.roll(out, -1, 0), 1, 1), np.roll(np.roll(out, -1, 0), -1, 1),
        ], axis=0)
        out = np.median(stack, axis=0).astype(np.int32)
    return out


def render_painterly_16bit_dem(Z, WX, WY):
    Z_floor = compute_valley_floor_ref(WX, WY)
    # Bilateral edge-preserving smoothing -> broad clean caprock tops + razor-sharp cliff drop-offs!
    Zs = edge_preserving_smooth(Z, iterations=3, sigma_z=20.0)
    H_rel = Zs - Z_floor

    dz_dy, dz_dx = np.gradient(Zs, 24.0, 24.0)
    slope = np.hypot(dz_dx, dz_dy)

    def hillshade(az_deg, alt_deg, gain=1.9):
        az = math.radians(az_deg)
        alt = math.radians(alt_deg)
        sl = np.arctan(slope * gain)
        asp = np.arctan2(-dz_dx, dz_dy)
        return np.clip(np.sin(alt) * np.cos(sl) + np.cos(alt) * np.sin(sl) * np.cos(az - asp), 0.0, 1.0)

    hs = hillshade(312.0, 38.0, 1.85) * 0.78 + hillshade(255.0, 48.0, 1.5) * 0.22
    shadows = compute_raymarched_shadows(Zs)
    ao = compute_ambient_occlusion(Zs)
    prot = build_soft_protection_field(WX, WY)

    # Bayer 4x4 ordered dithering ONLY for soft atmospheric transitions (never noisy static!)
    bayer4 = (np.array([
        [0, 8, 2, 10],
        [12, 4, 14, 6],
        [3, 11, 1, 9],
        [15, 7, 13, 5],
    ], dtype=np.float32) / 16.0) - 0.5
    DITHER = np.tile(bayer4, (GH // 4 + 1, GW // 4 + 1))[:GH, :GW]
    is_arches = WY < OY
    yy_i, xx_i = np.mgrid[0:GH, 0:GW]

    # =========================================================================
    # LAYER 1: dem_relief_base.png (Warm Painterly Foothills, Slickrock & Cool Plum Valley AO)
    # Drawn OVER desert sand & UNDER roads, rivers, parks, trails & buildings!
    # =========================================================================
    base_rgba = np.zeros((GH, GW, 4), dtype=np.uint8)

    relief_strength = np.where(
        is_arches,
        np.clip((slope - 0.03) * 3.6 + np.clip((H_rel + 35.0) / 240.0, 0.0, 0.48), 0.0, 1.0),
        np.clip((H_rel - 10.0) / 62.0 + (slope - 0.06) * 2.4, 0.0, 1.0) * (1.0 - prot * 0.86),
    )

    # Hue-shifted *Sea of Stars* / *Octopath II* desert sandstone ramp:
    # Cool plum-sienna shade -> warm terracotta -> golden apricot -> butter sunlit sand!
    base_pal = np.array([
        [ 96,  44,  66],  # 0: cool plum-violet canyon shade
        [140,  62,  62],  # 1: dusty rose-sienna mid-shadow
        [184,  88,  58],  # 2: warm Chinle terracotta
        [214, 126,  76],  # 3: baked Kayenta orange
        [236, 168, 108],  # 4: golden Navajo apricot
        [250, 208, 152],  # 5: sunlit cream-gold highlight
    ], dtype=np.uint8)

    lit = hs * (1.0 - shadows * 0.45) * (1.0 - ao * 0.34) + np.clip(H_rel / 420.0, -0.06, 0.14) + DITHER * 0.055
    q = np.clip(np.floor(lit * len(base_pal)).astype(np.int32), 0, len(base_pal) - 1)
    base_rgba[:, :, :3] = base_pal[q]

    alpha_base = np.where(is_arches, relief_strength * 138.0, relief_strength * 142.0)
    alpha_base = np.where(alpha_base < 16.0, 0.0, np.clip(alpha_base, 0.0, 165.0))
    base_rgba[:, :, 3] = alpha_base.astype(np.uint8)

    # =========================================================================
    # LAYER 2: dem_cliffs_depth.png (*OCTOPATH TRAVELER II* / *SEA OF STARS* / *EASTWARD* CLIFFS!)
    #   - Broad, clean sunlit terraced plateau tops (zero noisy static!)
    #   - Tall, height-proportional 2.5D faceted vertical sandstone walls (up to 40 world px!)
    #   - Hue-shifted cool royal-plum/violet shadows & warm golden-cream sunlit rim bevels!
    # =========================================================================
    cliff_rgba = np.zeros((GH, GW, 4), dtype=np.uint8)

    # Step A: Define BOLD, MONUMENTAL geological plateau tiers (*Sea of Stars* / *Octopath II* scale!)
    # Every 64m (~210ft) = 3 to 5 grand sculpted sandstone cliff terraces instead of skinny contour pancakes!
    # Smoothly blend Arches/Moab thresholds across the y=OY seam (112px hermite transition -> ZERO horizontal seam line!)
    seam_blend = np.clip((WY - (OY - 56.0)) / 112.0, 0.0, 1.0)
    seam_blend = seam_blend * seam_blend * (3.0 - 2.0 * seam_blend)
    base_thresh = 78.0 * (1.0 - seam_blend) + 36.0 * seam_blend
    dyn_thresh = base_thresh + prot * (130.0 * (1.0 - seam_blend) + 185.0 * seam_blend)
    raw_tier = np.where(
        (H_rel > dyn_thresh) & (prot < 0.74),
        1 + np.floor(np.maximum(0.0, H_rel - dyn_thresh) / 64.0).astype(np.int32),
        0,
    )
    # 3 passes of 3x3 median cleanup -> ultra-clean, chunky, hand-pixelated *Sea of Stars* & *Eastward* plateaus!
    tier = majority_clean_tiers(raw_tier, passes=3)
    is_cliff = tier > 0

    # Step B: Soft Cool Royal-Plum Cast Canyon Shadows & Ambient Occlusion (let towering canyon walls cast shade into Moab Canyon!)
    shadow_fade = np.where(is_arches, 1.0 - prot * 0.42, 1.0 - prot * 0.82)
    shadow_strength = np.clip(shadows * 0.78 + ao * 0.60 - 0.14, 0.0, 1.0) * shadow_fade
    shad_mask = shadow_strength > 0.06
    cliff_rgba[shad_mask, 0] = 46   # cool violet-plum shadow (NOT muddy brown!)
    cliff_rgba[shad_mask, 1] = 20
    cliff_rgba[shad_mask, 2] = 56
    cliff_rgba[shad_mask, 3] = np.clip(shadow_strength[shad_mask] * 154.0, 0, 118).astype(np.uint8)

    # Step C: Clean, Broad, Luminous Sunlit Caprock Plateau Tops!
    # Atmospheric hue-shifted Moab ramp: warm Wingate coral -> Kayenta sunset apricot -> glowing Navajo peach-gold!
    cap_pal = np.array([
        [204,  98,  66],  # Tier 1: Lower Wingate bench
        [222, 120,  76],  # Tier 2: Mid Kayenta terrace
        [236, 144,  88],  # Tier 3: Upper Kayenta / Navajo shelf
        [246, 168, 106],  # Tier 4: High Behind-the-Rocks / Navajo domes
        [252, 190, 128],  # Tier 5: Sunlit rim skyline!
        [255, 210, 152],  # Tier 6: Highest sunlit peaks
    ], dtype=np.uint8)

    t_idx = np.clip(tier - 1, 0, len(cap_pal) - 1)
    cap_col = cap_pal[t_idx].astype(np.float32)

    # Clean 3-band cel-shaded plateau lighting (*Sea of Stars* / *Eastward* style: cool plum shade / warm mid / golden sunlit!)
    top_light = hs - shadows * 0.44 - ao * 0.26 + DITHER * 0.032
    cool_tint = np.array([124, 52, 82], dtype=np.float32)
    warm_lift = np.array([255, 228, 174], dtype=np.float32)

    cap_final = np.where(
        top_light[:, :, None] < 0.35,
        cap_col * 0.60 + cool_tint * 0.40,
        np.where(
            top_light[:, :, None] > 0.66,
            cap_col * 0.78 + warm_lift * 0.22,
            cap_col,
        ),
    )

    # Hand-crafted *Eastward* / *Sea of Stars* subtle horizontal slickrock ledge glints & tiny rock fractures!
    tex_hash = ((xx_i * 374761393 + yy_i * 668265263) ^ ((xx_i * 1274126177) >> 4)) & 255
    slick_hi = is_cliff & (top_light > 0.54) & ((xx_i % 8 < 4) & (yy_i % 6 == 0)) & (tex_hash > 170)
    slick_crk = is_cliff & (top_light > 0.36) & ((xx_i % 9 < 2) & (yy_i % 7 == 3)) & (tex_hash < 42)
    cap_final[slick_hi] = np.clip(cap_final[slick_hi] + np.array([22, 18, 12]), 0, 255)
    cap_final[slick_crk] = np.clip(cap_final[slick_crk] * 0.80 + np.array([20, 8, 22]), 0, 255)

    cap_alpha = np.round(228.0 * (1.0 - seam_blend) + 250.0 * seam_blend).astype(np.uint8)
    cliff_rgba[is_cliff, :3] = np.clip(cap_final[is_cliff], 0, 255).astype(np.uint8)
    cliff_rgba[is_cliff, 3] = cap_alpha[is_cliff]

    # Step D: MONUMENTAL HEIGHT-PROPORTIONAL 2.5D FACETED VERTICAL CLIFF WALLS!
    # True *Sea of Stars* / *Octopath Traveler II* sculpted sandstone walls (24..52 world px tall!)
    # featuring chunky vertical pilasters, diagonal rock cleavage facets, warm bounce-lit Kayenta strata,
    # cool royal-plum crevice flutes, and deep overhang shadows directly beneath glowing golden rims!
    tier_below = np.roll(tier, -1, axis=0)
    tier_below[-1, :] = tier[-1, :]
    is_south_rim = is_cliff & (tier > tier_below)

    z_drop_look = np.maximum(0.0, Zs - np.roll(Zs, -4, axis=0))
    wall_h = np.where(
        is_south_rim,
        np.clip(
            5 + (tier - tier_below) * 3 + np.floor(z_drop_look / 36.0).astype(np.int32),
            6,
            13,  # up to 52 world px sheer sculpted Wingate cliff wall!!
        ),
        0,
    )
    wall_h = np.minimum(wall_h, np.round(11.0 * (1.0 - seam_blend) + 13.0 * seam_blend).astype(np.int32))

    # Chunky sculpted rock pilasters (3..4px wide alternating sunlit vertical columns & recessed cool plum flutes!)
    # Add gentle height-dependent offset so adjacent cliff terraces feel hand-sculpted, never wallpaper-tiled!
    pillar_id = (xx_i + np.floor(Zs / 22.0).astype(np.int32))
    pillar_phase = (pillar_id // 2) % 5  # 0=bright facet, 1=mid-warm, 2=mid-cool, 3=deep shade, 4=crevice flute!
    face_sun = (dz_dx < 0.05)

    # Hue-shifted *Sea of Stars* / *Octopath II* vertical cliff wall palette:
    col_under_lip_lit  = np.array([120,  40,  58], dtype=np.uint8)  # crisp burgundy-plum under-rim overhang!
    col_under_lip_dark = np.array([ 72,  26,  54], dtype=np.uint8)  # deep royal-plum overhang shadow
    col_pillar_bright  = np.array([218, 102,  64], dtype=np.uint8)  # sunlit warm vermilion pillar face
    col_pillar_warm    = np.array([186,  76,  56], dtype=np.uint8)  # rich baked Moab terracotta
    col_pillar_mid     = np.array([148,  54,  58], dtype=np.uint8)  # rose-sienna shaded rock face
    col_pillar_shade   = np.array([104,  38,  62], dtype=np.uint8)  # cool plum-burgundy vertical plane
    col_crevice        = np.array([ 58,  22,  48], dtype=np.uint8)  # deep violet-plum rock crack / flute
    col_strata_lit     = np.array([238, 138,  86], dtype=np.uint8)  # warm sunlit Kayenta sandstone strata ledge!
    col_strata_shade   = np.array([154,  62,  66], dtype=np.uint8)  # muted rose strata band in shadow
    col_bounce_warm    = np.array([164,  72,  62], dtype=np.uint8)  # subtle warm desert-sand bounce light near cliff foot!
    col_base_ao        = np.array([ 48,  20,  44], dtype=np.uint8)  # grounded royal-plum cliff base line

    wall_mask_all = np.zeros((GH, GW), dtype=bool)
    wall_base_mask = np.zeros((GH, GW), dtype=bool)

    for dy in range(1, 14):
        src_wh = np.roll(wall_h, dy, axis=0)
        src_wh[:dy, :] = 0
        src_tier = np.roll(tier, dy, axis=0)
        src_tier[:dy, :] = 0
        src_lit = np.roll(face_sun, dy, axis=0)
        # Subtle diagonal rock cleavage shift as you go down the cliff face (breaks vertical stiffness!)
        cleave_shift = (dy // 4) % 2
        src_pil = np.roll(pillar_phase, dy, axis=0)
        src_pil = (src_pil + cleave_shift) % 5
        src_shad = np.roll(shadows, dy, axis=0)

        active = (src_wh >= dy) & (tier < src_tier) & (prot < 0.72)
        if not np.any(active):
            continue

        is_bottom = active & (dy == src_wh)
        is_near_bot = active & (dy == src_wh - 1) & (src_wh >= 6)
        is_top_lip = active & (dy == 1)
        is_strata = active & ((dy == 4) | (dy == 8)) & (~is_bottom) & (~is_near_bot)

        in_shadow = (~src_lit) | (src_shad > 0.45)
        wcol = np.zeros((GH, GW, 3), dtype=np.uint8)

        # Angular sculpted pillar facets!
        wcol[:] = col_pillar_warm
        wcol[in_shadow] = col_pillar_shade
        wcol[(src_pil == 0) & (~in_shadow)] = col_pillar_bright
        wcol[(src_pil == 0) & in_shadow] = col_pillar_mid
        wcol[(src_pil == 2) & (~in_shadow)] = col_pillar_mid
        wcol[(src_pil == 3) & (~in_shadow)] = col_pillar_shade
        wcol[(src_pil == 3) & in_shadow] = col_crevice
        wcol[src_pil == 4] = col_crevice

        # Horizontal Kayenta geological strata shelves catching warm light across the vertical rock pillars!
        wcol[is_strata & (~in_shadow)] = col_strata_lit
        wcol[is_strata & in_shadow] = col_strata_shade

        # Subtle warm desert floor bounce-light just above the dark base outline (*Octopath II* GI trick!)
        wcol[is_near_bot & (~in_shadow) & (src_pil != 4)] = col_bounce_warm

        # Row 1: deep crisp overhang shadow directly beneath the sunlit cream-gold caprock lip!
        wcol[is_top_lip & (~in_shadow)] = col_under_lip_lit
        wcol[is_top_lip & in_shadow] = col_under_lip_dark

        # Bottom row: grounded cool royal-plum cliff base outline!
        wcol[is_bottom] = col_base_ao

        cliff_rgba[active, :3] = wcol[active]
        cliff_rgba[active, 3] = np.where(is_arches[active], 242, 255)
        wall_mask_all |= active
        wall_base_mask |= is_bottom

    # Step E: Grounded Soft Royal-Plum Ambient Occlusion Shadow Pooling 1-3px Beneath Every Cliff Base!
    for ao_dy, ao_a in [(1, 122), (2, 78), (3, 40)]:
        b_shift = np.roll(wall_base_mask, ao_dy, axis=0)
        b_shift[:ao_dy, :] = False
        ao_ok = b_shift & (~is_cliff) & (~wall_mask_all) & (prot < 0.78)
        cliff_rgba[ao_ok, 0] = 44
        cliff_rgba[ao_ok, 1] = 18
        cliff_rgba[ao_ok, 2] = 52
        cliff_rgba[ao_ok, 3] = np.maximum(cliff_rgba[ao_ok, 3], ao_a)

    # Step F: MONUMENTAL EAST-FACING WINGATE CANYON WALLS (The Towering Purple-Shadowed West Wall of Moab Canyon — Photos 1, 2 & 3!)
    tier_e = np.roll(tier, -1, axis=1)
    tier_w = np.roll(tier, 1, axis=1)
    east_drop = is_cliff & (tier > tier_e)
    west_drop = is_cliff & (tier > tier_w)
    east_wall_mask = np.zeros((GH, GW), dtype=bool)
    east_base_mask = np.zeros((GH, GW), dtype=bool)
    east_layers = [
        (1, np.array([168,  66,  68], dtype=np.uint8), 248),  # upper sunlit/rose Wingate lip
        (2, np.array([138,  48,  66], dtype=np.uint8), 246),  # sculpted vertical Wingate shaft
        (3, np.array([112,  38,  64], dtype=np.uint8), 242),  # deep rose-plum fluted wall
        (4, np.array([154,  62,  66], dtype=np.uint8), 238),  # Kayenta sandstone horizontal shelf!
        (5, np.array([ 88,  30,  58], dtype=np.uint8), 234),  # lower shadowed Wingate column
        (6, np.array([ 66,  24,  52], dtype=np.uint8), 226),  # dark purple-plum cliff base
        (7, np.array([ 48,  18,  44], dtype=np.uint8), 208),  # grounded royal-plum base edge
    ]
    for dx_e, col_e, alp_e in east_layers:
        sh_e = np.roll(east_drop, dx_e, axis=1)
        sh_e[:, :dx_e] = False
        src_t = np.roll(tier, dx_e, axis=1)
        ok_e = sh_e & (tier < src_t) & (~wall_mask_all) & (prot < 0.80)
        if not np.any(ok_e):
            continue
        # Subtle vertical rock fluting along east-facing canyon walls (matches Photo 2's dramatic ribbed sheer face!)
        flute = ((yy_i + (dx_e // 2)) % 4 == 0)
        c_mod = np.where(flute[:, :, None], np.clip(col_e.astype(np.int32) - 18, 0, 255).astype(np.uint8), col_e)
        cliff_rgba[ok_e, :3] = c_mod[ok_e]
        cliff_rgba[ok_e, 3] = np.where(is_arches[ok_e], alp_e, min(252, alp_e + 6))
        east_wall_mask |= ok_e
        if dx_e == 7:
            east_base_mask |= ok_e

    # Step E2: SWEEPING RIBBED CHINLE TALUS APRONS (Photos 1, 2 & 3!)
    # Sloping red-ochre/terracotta talus skirts speckled with scree ribs descending from BOTH south & east cliff bases into valley floors!
    talus_pal = [
        (1, np.array([176,  86,  64], dtype=np.uint8), 182),
        (2, np.array([186,  98,  68], dtype=np.uint8), 162),
        (3, np.array([196, 112,  74], dtype=np.uint8), 140),
        (4, np.array([204, 124,  82], dtype=np.uint8), 116),
        (5, np.array([210, 138,  92], dtype=np.uint8),  92),
        (6, np.array([214, 150, 102], dtype=np.uint8),  68),
        (7, np.array([218, 162, 114], dtype=np.uint8),  46),
    ]
    all_walls = is_cliff | wall_mask_all | east_wall_mask
    for dist_t, tcol, talp in talus_pal:
        # South-sloping Chinle talus apron below south-facing cliffs (Moab Fault behind Visitor Center, Behind the Rocks!)
        s_sh = np.roll(wall_base_mask, dist_t, axis=0)
        s_sh[:dist_t, :] = False
        s_ok = s_sh & (~all_walls) & (prot < 0.84)
        # East-sloping Chinle talus apron below east-facing cliffs (West Wall of Moab Canyon & Moab Rim!)
        e_sh = np.roll(east_base_mask, dist_t, axis=1)
        e_sh[:, :dist_t] = False
        e_ok = e_sh & (~all_walls) & (prot < 0.84)
        t_ok = s_ok | e_ok
        if not np.any(t_ok):
            continue
        # Diagonal talus scree ribs + cool purple canyon shadow modulation + desert scree speckles!
        rib = ((xx_i + yy_i * 2) % 5 == 0)
        in_canyon_sh = (shadows > 0.36) | e_ok
        tc = np.where(
            in_canyon_sh[:, :, None],
            (tcol.astype(np.float32) * 0.72 + np.array([76, 34, 62], dtype=np.float32) * 0.28).astype(np.uint8),
            tcol,
        )
        tc = np.where(rib[:, :, None], np.clip(tc.astype(np.int32) - 18, 0, 255).astype(np.uint8), tc)
        # Blend only where pixel isn't already opaque cliff/shadow
        write_mask = t_ok & (cliff_rgba[:, :, 3] < talp)
        cliff_rgba[write_mask, :3] = tc[write_mask]
        cliff_rgba[write_mask, 3] = talp

    # Step G: GLOWING SUNLIT GOLDEN-CREAM RIM BEVELS (*Sea of Stars* / *Octopath II* Signature!)
    rim_top = is_south_rim | west_drop
    rim_bright = rim_top & (shadows < 0.44)
    rim_soft = rim_top & (shadows >= 0.44)

    # 1px warm apricot inner bevel directly behind the glowing southern rim crest!
    inner_bevel = np.roll(is_south_rim, -1, axis=0) & is_cliff & (shadows < 0.46)
    cliff_rgba[inner_bevel, :3] = np.array([250, 194, 130], dtype=np.uint8)
    cliff_rgba[inner_bevel, 3] = np.where(is_arches[inner_bevel], 234, 254)

    cliff_rgba[rim_bright, :3] = np.array([255, 232, 178], dtype=np.uint8)  # luminous sunlit butter-cream rim!
    cliff_rgba[rim_bright, 3] = np.where(is_arches[rim_bright], 240, 255)
    cliff_rgba[rim_soft, :3] = np.array([204, 118, 102], dtype=np.uint8)    # soft shaded rose-ochre rim
    cliff_rgba[rim_soft, 3] = np.where(is_arches[rim_soft], 222, 248)

    # Selective colored north back-edge outline (soft warm plum-russet, never harsh black!)
    north_lip = is_cliff & (tier > np.roll(tier, 1, axis=0)) & (~is_south_rim)
    cliff_rgba[north_lip, :3] = np.array([116, 48, 60], dtype=np.uint8)
    cliff_rgba[north_lip, 3] = np.where(is_arches[north_lip], 188, 228)

    return base_rgba, cliff_rgba


def save_compact_rgba_png(arr_rgba, out_path):
    im = Image.fromarray(arr_rgba, mode="RGBA")
    # 96 crisp colors preserves the full hue-shifted plum -> vermilion -> golden-cream ramp cleanly!
    im_q = im.quantize(colors=96, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    im_q.save(out_path, optimize=True)
    kb = out_path.stat().st_size / 1024.0
    print(f"Saved {out_path.name}: {im.size[0]}x{im.size[1]} ({kb:.1f} KB)")


def save_diagnostics(base_rgba, cliff_rgba):
    bg = np.zeros((GH, GW, 4), dtype=np.uint8)
    bg[:, :, 0] = 232
    bg[:, :, 1] = 201
    bg[:, :, 2] = 150
    bg[:, :, 3] = 255
    comp = Image.fromarray(bg, mode="RGBA")
    comp = Image.alpha_composite(comp, Image.fromarray(base_rgba, mode="RGBA"))
    comp = Image.alpha_composite(comp, Image.fromarray(cliff_rgba, mode="RGBA"))

    comp.crop((0, int((OY + 2300) / SCALE), GW, int((OY + 4480) / SCALE))).save(CACHE_DIR / "dem_v3_painterly_west.png")
    comp.crop((0, 0, GW, int((OY + 650) / SCALE))).save(CACHE_DIR / "dem_v3_painterly_arches.png")
    print("Saved v3 painterly diagnostics!")


def main():
    Z, WX, WY = build_aligned_elevation_grid()
    base_rgba, cliff_rgba = render_painterly_16bit_dem(Z, WX, WY)
    save_compact_rgba_png(base_rgba, OUT_DATA / "dem_relief_base.png")
    save_compact_rgba_png(cliff_rgba, OUT_DATA / "dem_cliffs_depth.png")
    save_diagnostics(base_rgba, cliff_rgba)


if __name__ == "__main__":
    main()
