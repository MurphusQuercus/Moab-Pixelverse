#!/usr/bin/env python3
"""
Build HD-2D WebGL Normal Map + Bridge-Masked Water Flow/Depth Mask for Moab Pixelverse!

Generates:
  1. src/data/hd2d_normals.png    (990x1505 RGBA — 1:1 aligned to dem_cliffs_depth.png!)
       - R = Surface Normal X (0..255, +X = East)
       - G = Surface Normal Y (0..255, +Y = South)
       - B = Surface Normal Z (0..255, +Z = Up)
       - A = Relief / Cliff Lighting Weight (255 = sculpted cliff walls & rims, 140 = slopes/mesas, 38 = valley floor)
     Combines REAL USGS 3DEP Bare-Earth DEM topography with Laigter-style multi-scale
     Sobel normals extracted from the 2.5D sculpted sandstone cliff facades!

  2. src/data/hd2d_water_mask.png (990x1505 RGBA — 1:1 aligned to 3960x6020 world!)
       - R = Open-water mask (0 = land or bridge deck, 255 = river/creek/lake water)
       - G = Flow tangent X (0..255 -> -1..+1)
       - B = Flow tangent Y (0..255 -> -1..+1)
       - A = Normalized water channel depth (255 = mid-channel, 96 = bank edge)
"""

import math
import pathlib
import sys
import numpy as np
from PIL import Image, ImageDraw

SCRIPTS_DIR = pathlib.Path(__file__).resolve().parent
REPO_ROOT = SCRIPTS_DIR.parent
OUT_DATA = REPO_ROOT / "src" / "data"
sys.path.insert(0, str(SCRIPTS_DIR))

import build_dem_terrain as dem

OX = dem.OX       # 680
OY = dem.OY       # 1480
WORLD_W = dem.WORLD_W  # 3960
WORLD_H = dem.WORLD_H  # 6020
SCALE = dem.SCALE      # 4
GW = dem.GW            # 990
GH = dem.GH            # 1505


def sobel_xy(field):
    """Crisp 3x3 Sobel gradients (gx, gy) for Laigter-style pixel-art normal extraction."""
    tl = np.roll(np.roll(field, 1, 0), 1, 1)
    tc = np.roll(field, 1, 0)
    tr = np.roll(np.roll(field, 1, 0), -1, 1)
    ml = np.roll(field, 1, 1)
    mr = np.roll(field, -1, 1)
    bl = np.roll(np.roll(field, -1, 0), 1, 1)
    bc = np.roll(field, -1, 0)
    br = np.roll(np.roll(field, -1, 0), -1, 1)
    gx = (tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl)
    gy = (bl + 2.0 * bc + br) - (tl + 2.0 * tc + tr)
    return gx, gy


def build_hd2d_normal_map():
    print("Computing aligned USGS 3DEP Bare-Earth DEM elevation grid for HD-2D normals...")
    Z, WX, WY = dem.build_aligned_elevation_grid()
    Z_floor = dem.compute_valley_floor_ref(WX, WY)
    Zs = dem.edge_preserving_smooth(Z, iterations=3, sigma_z=20.0)
    H_rel = Zs - Z_floor
    prot = dem.build_soft_protection_field(WX, WY)

    # 1. Macro topographic normal from real bare-earth USGS DEM (meters per 4-world-px cell ~ 22m)
    dz_dy, dz_dx = np.gradient(Zs, 22.0, 22.0)
    # Surface normal of heightfield z(x, y): (-dz/dx, -dz/dy, 1)
    # Note: screen +Y goes South, so a South-facing drop (Z decreases as Y increases, dz/dy < 0)
    # gives ny = -dz/dy > 0 (pointing South!).
    nx_dem = -dz_dx * 2.6
    ny_dem = -dz_dy * 2.6

    # 2. Sculpted 2.5D Cliff Wall Facet Normals (matches build_dem_terrain.py's exact cliff extrusions!)
    seam_blend = np.clip((WY - (OY - 56.0)) / 112.0, 0.0, 1.0)
    seam_blend = seam_blend * seam_blend * (3.0 - 2.0 * seam_blend)
    base_thresh = 78.0 * (1.0 - seam_blend) + 36.0 * seam_blend
    dyn_thresh = base_thresh + prot * (130.0 * (1.0 - seam_blend) + 185.0 * seam_blend)
    raw_tier = np.where(
        (H_rel > dyn_thresh) & (prot < 0.74),
        1 + np.floor(np.maximum(0.0, H_rel - dyn_thresh) / 64.0).astype(np.int32),
        0,
    )
    tier = dem.majority_clean_tiers(raw_tier, passes=3)
    is_cliff = tier > 0

    # South-facing sheer Wingate cliff wall mask
    tier_below = np.roll(tier, -1, axis=0)
    tier_below[-1, :] = tier[-1, :]
    is_south_rim = is_cliff & (tier > tier_below)
    z_drop_look = np.maximum(0.0, Zs - np.roll(Zs, -4, axis=0))
    wall_h = np.where(
        is_south_rim,
        np.clip(5 + (tier - tier_below) * 3 + np.floor(z_drop_look / 36.0).astype(np.int32), 6, 13),
        0,
    )
    wall_h = np.minimum(wall_h, np.round(11.0 * (1.0 - seam_blend) + 13.0 * seam_blend).astype(np.int32))

    south_wall = np.zeros((GH, GW), dtype=bool)
    for dy in range(1, 14):
        src_wh = np.roll(wall_h, dy, axis=0)
        src_wh[:dy, :] = 0
        src_tier = np.roll(tier, dy, axis=0)
        src_tier[:dy, :] = 0
        south_wall |= (src_wh >= dy) & (tier < src_tier) & (prot < 0.72)

    # East-facing sheer Moab Canyon Wingate wall mask
    tier_e = np.roll(tier, -1, axis=1)
    east_drop = is_cliff & (tier > tier_e)
    east_wall = np.zeros((GH, GW), dtype=bool)
    for dx_e in range(1, 8):
        sh_e = np.roll(east_drop, dx_e, axis=1)
        sh_e[:, :dx_e] = False
        src_t = np.roll(tier, dx_e, axis=1)
        east_wall |= sh_e & (tier < src_t) & (~south_wall) & (prot < 0.80)

    # 3. Laigter-style Sobel micro-detail normals extracted directly from dem_cliffs_depth.png luminance!
    cliffs_path = OUT_DATA / "dem_cliffs_depth.png"
    nx_sob = np.zeros((GH, GW), dtype=np.float32)
    ny_sob = np.zeros((GH, GW), dtype=np.float32)
    cliff_alpha = np.zeros((GH, GW), dtype=np.float32)
    if cliffs_path.exists():
        cim = np.array(Image.open(cliffs_path).convert("RGBA"), dtype=np.float32) / 255.0
        lum = cim[:, :, 0] * 0.34 + cim[:, :, 1] * 0.50 + cim[:, :, 2] * 0.16
        cliff_alpha = cim[:, :, 3]
        gx, gy = sobel_xy(lum * cliff_alpha)
        nx_sob = -gx * 0.55
        ny_sob = -gy * 0.55

    # Combine macro DEM + Laigter cliff Sobel + explicit 2.5D vertical cliff wall orientations!
    # Vertical rock pillar bevel ripple along south walls gives gorgeous Octopath faceted catching of sunset light!
    yy_i, xx_i = np.mgrid[0:GH, 0:GW]
    pillar_wave = np.sin((xx_i + np.floor(Zs / 22.0)) * 1.15).astype(np.float32) * 0.42

    nx = nx_dem * 0.72 + nx_sob * 0.52
    ny = ny_dem * 0.72 + ny_sob * 0.52
    nz = np.ones((GH, GW), dtype=np.float32)

    # South-facing cliff walls face strongly South (+Y) with sculpted pilaster bevel X variation!
    nx = np.where(south_wall, nx * 0.35 + pillar_wave, nx)
    ny = np.where(south_wall, np.maximum(ny, 0.88), ny)
    nz = np.where(south_wall, 0.44, nz)

    # East-facing Moab Canyon walls face strongly East (+X) — catching golden Morning sun & cool Sunset twilight!
    nx = np.where(east_wall, np.maximum(nx, 0.90), nx)
    ny = np.where(east_wall, ny * 0.45 + np.sin(yy_i * 0.9) * 0.22, ny)
    nz = np.where(east_wall, 0.46, nz)

    # Soften valley floor normals inside protected town/roads so Downtown streets stay ultra-crisp!
    valley_damp = 1.0 - prot * 0.78
    nx = np.where(south_wall | east_wall, nx, nx * valley_damp)
    ny = np.where(south_wall | east_wall, ny, ny * valley_damp)

    # Normalize to unit length
    inv_len = 1.0 / np.maximum(1e-5, np.sqrt(nx * nx + ny * ny + nz * nz))
    nx *= inv_len
    ny *= inv_len
    nz *= inv_len

    # Alpha channel: Relief / HD-2D relighting intensity weight
    # Towering cliffs & mesas = strong dynamic sun/moon sculpture (0.85..1.0);
    # Protected Downtown floor = gentle ambient response (0.28) so crisp pixel roads/text stay clean!
    slope = np.hypot(dz_dx, dz_dy)
    relief = np.clip(
        0.26
        + (1.0 - prot) * 0.42
        + np.clip(slope * 1.6, 0.0, 0.35)
        + np.where(is_cliff, 0.28, 0.0)
        + np.where(south_wall | east_wall, 0.42, 0.0)
        + cliff_alpha * 0.16,
        0.22,
        1.0,
    )

    out = np.zeros((GH, GW, 4), dtype=np.uint8)
    # Crisp 5-bit normal quantization (steps of 8 -> 32 steps per axis) cuts PNG size ~4x for instant mobile GitHub Pages loads!
    out[:, :, 0] = (np.clip((nx * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8) & 0xF8)
    out[:, :, 1] = (np.clip((ny * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8) & 0xF8)
    out[:, :, 2] = (np.clip((nz * 0.5 + 0.5) * 255.0, 0, 255).astype(np.uint8) & 0xF8)
    out[:, :, 3] = (np.clip(relief * 255.0, 0, 255).astype(np.uint8) & 0xF0)

    out_path = OUT_DATA / "hd2d_normals.png"
    Image.fromarray(out, mode="RGBA").save(out_path, optimize=True, compress_level=9)
    kb = out_path.stat().st_size / 1024.0
    print(f"Saved HD-2D normal map: {out_path.name} ({GW}x{GH}, {kb:.1f} KB)")


def sample_catmull_rom(pts, steps):
    """Match terrain.js Catmull-Rom spline sampling for pixel-locked water reflection masks."""
    n = len(pts)
    out = []
    for i in range(steps + 1):
        u = i / float(steps)
        s = u * (n - 1)
        seg = min(n - 2, max(0, int(math.floor(s))))
        f = s - seg
        p0 = pts[max(0, seg - 1)]
        p1 = pts[seg]
        p2 = pts[min(n - 1, seg + 1)]
        p3 = pts[min(n - 1, seg + 2)]
        f2 = f * f
        f3 = f2 * f
        x = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * f + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f3)
        y = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * f + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f3)
        tx = 0.5 * ((-p0[0] + p2[0]) + 2 * (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * f + 3 * (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * f2)
        ty = 0.5 * ((-p0[1] + p2[1]) + 2 * (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * f + 3 * (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * f2)
        L = math.hypot(tx, ty) or 1.0
        out.append((x, y, tx / L, ty / L))
    return out


def build_water_reflection_mask():
    """Rasterize exact Moab waterways + Ken's Lake + Wetlands pools & mask out every bridge!"""
    moabW = WORLD_W - OX  # 3280
    # Exact waterway control points copied 1:1 from src/canvas/terrain.js (local Moab coords -> +OX, +OY)
    river_pts = [
        (moabW + 30, 42), (2860, 58), (2220, 74), (1860, 82), (1620, 88),
        (1260, 112), (960, 112), (700, 114), (485, 175), (310, 196),
        (80, 214), (-160, 230), (-380, 268), (-565, 375), (-636, 525),
        (-648, 860), (-652, 1240), (-640, 1620), (-612, 1900), (-660, 2045),
        (-805, 2165), (-980, 2325), (-1125, 2505), (-1225, 2735),
        (-1250, 2895), (-1355, 2965),
    ]
    creek_pts = [
        (4270, 2635), (3310, 2610), (2980, 2548), (2685, 2498), (2485, 2472), (2220, 2486),
        (1940, 2468), (1680, 2425), (1565, 2382), (1436, 2336), (1362, 2264),
        (1285, 2208), (1145, 2108), (1055, 2050), (960, 2010), (790, 2012),
        (605, 2014), (425, 2002), (200, 1988), (0, 1982), (-176, 1978),
        (-380, 1952), (-612, 1900),
    ]
    # Load REAL USGS NHD Pack Creek south leg dynamically from spanishValleyRoads.js!
    sv_pack_south = [
        (3919, 5938), (3605, 5541), (3406, 5184), (3013, 4474), (2894, 3995),
        (2587, 3650), (2399, 3463), (2139, 3193), (1749, 2888), (1125, 2655),
    ]
    sv_js_path = OUT_DATA / "spanishValleyRoads.js"
    sv_data = None
    if sv_js_path.exists():
        import json as _json, re as _re
        _m = _re.search(r"ns\.SPANISH_VALLEY_ROADS = (\{.*\});", sv_js_path.read_text(encoding="utf-8"))
        if _m:
            sv_data = _json.loads(_m.group(1))
            if sv_data.get("packCreekSouth"):
                sv_pack_south = [tuple(p) for p in sv_data["packCreekSouth"]]
    pack_pts = [
        *sv_pack_south,
        (920, 2635), (790, 2492), (690, 2350),
        (572, 2208), (492, 2095), (425, 2002),
    ]
    kane_creek_pts = [
        (-990, 3645), (-1058, 3485), (-1032, 3330), (-1084, 3205),
        (-1064, 3080), (-1108, 2982), (-1185, 2936), (-1248, 2898),
    ]
    grandstaff_pts = [
        (3070, 610), (3008, 542), (2955, 452), (2895, 332),
        (2845, 215), (2808, 112), (2802, 60),
    ]

    mask_arr = np.zeros((GH, GW), dtype=np.float32)
    tx_arr = np.full((GH, GW), 0.5, dtype=np.float32)
    ty_arr = np.full((GH, GW), 0.5, dtype=np.float32)
    depth_arr = np.zeros((GH, GW), dtype=np.float32)

    def paint_stream(pts_local, radius_world, steps):
        samples = sample_catmull_rom(pts_local, steps)
        rad_g = max(1.4, radius_world / float(SCALE))
        r_int = int(math.ceil(rad_g)) + 1
        for lx, ly, tx, ty in samples:
            gx = (lx + OX) / float(SCALE)
            gy = (ly + OY) / float(SCALE)
            x0 = max(0, int(gx) - r_int)
            x1 = min(GW - 1, int(gx) + r_int)
            y0 = max(0, int(gy) - r_int)
            y1 = min(GH - 1, int(gy) + r_int)
            if x0 > x1 or y0 > y1:
                continue
            yy, xx = np.mgrid[y0:y1 + 1, x0:x1 + 1]
            dist = np.hypot(xx - gx, yy - gy)
            inside = dist <= rad_g
            if not np.any(inside):
                continue
            d_val = np.clip(1.0 - (dist / rad_g) * 0.62, 0.36, 1.0)
            m_val = np.clip((rad_g - dist) * 1.4, 0.0, 1.0)
            sub_m = mask_arr[y0:y1 + 1, x0:x1 + 1]
            upd = inside & (d_val >= depth_arr[y0:y1 + 1, x0:x1 + 1])
            mask_arr[y0:y1 + 1, x0:x1 + 1] = np.maximum(sub_m, np.where(inside, m_val, 0.0))
            depth_arr[y0:y1 + 1, x0:x1 + 1] = np.where(upd, d_val, depth_arr[y0:y1 + 1, x0:x1 + 1])
            tx_arr[y0:y1 + 1, x0:x1 + 1] = np.where(upd, tx * 0.5 + 0.5, tx_arr[y0:y1 + 1, x0:x1 + 1])
            ty_arr[y0:y1 + 1, x0:x1 + 1] = np.where(upd, ty * 0.5 + 0.5, ty_arr[y0:y1 + 1, x0:x1 + 1])

    paint_stream(river_pts, 29.0, 560)
    paint_stream(creek_pts, 10.5, 280)
    paint_stream(pack_pts, 7.2, 220)
    paint_stream(kane_creek_pts, 5.5, 130)
    paint_stream(grandstaff_pts, 5.5, 100)

    # Ken's Lake Reservoir (true-GIS local cx=3825, cy=5525, cleanly EAST of US-191!)
    kl_cx = (3825 + OX) / float(SCALE)
    kl_cy = (5525 + OY) / float(SCALE)
    kl_rx = 94.0 / float(SCALE)
    kl_ry = 58.0 / float(SCALE)
    yy, xx = np.mgrid[int(kl_cy - kl_ry - 2):int(kl_cy + kl_ry + 3), int(kl_cx - kl_rx - 2):int(kl_cx + kl_rx + 3)]
    ell = ((xx - kl_cx) / kl_rx) ** 2 + ((yy - kl_cy) / kl_ry) ** 2
    in_lake = ell <= 1.0
    y0, y1 = int(kl_cy - kl_ry - 2), int(kl_cy + kl_ry + 3)
    x0, x1 = int(kl_cx - kl_rx - 2), int(kl_cx + kl_rx + 3)
    mask_arr[y0:y1, x0:x1] = np.where(in_lake, 1.0, mask_arr[y0:y1, x0:x1])
    depth_arr[y0:y1, x0:x1] = np.where(in_lake, np.clip(1.0 - ell * 0.58, 0.40, 1.0), depth_arr[y0:y1, x0:x1])
    tx_arr[y0:y1, x0:x1] = np.where(in_lake, 0.68, tx_arr[y0:y1, x0:x1])
    ty_arr[y0:y1, x0:x1] = np.where(in_lake, 0.56, ty_arr[y0:y1, x0:x1])

    # Matheson Wetlands Slough Ponds (synced with expanded Stewart Ln wetlands!)
    sloughs = [
        (-584, 520, 38, 22), (-582, 668, 36, 26), (-588, 920, 28, 48),
        (-588, 1310, 28, 52), (-578, 1690, 56, 30), (-512, 1758, 62, 26),
    ]
    for sx, sy, sw, sh in sloughs:
        gx0 = max(0, int((sx + OX + 3) / SCALE))
        gy0 = max(0, int((sy + OY + 3) / SCALE))
        gx1 = min(GW, int((sx + OX + sw - 3) / SCALE))
        gy1 = min(GH, int((sy + OY + sh - 3) / SCALE))
        mask_arr[gy0:gy1, gx0:gx1] = 0.85
        depth_arr[gy0:gy1, gx0:gx1] = 0.55

    # Mask OUT EVERY bridge deck so water reflections cleanly flow UNDER all bridges!
    bridges_local = [
        # US-191 Colorado River Bridge (diagonal span!)
        (485, 175, 46, 56),
        # UT-128 Grandstaff Bridge
        (2808, 112, 26, 22),
        # All 7 Mill Creek bridges
        (-176, 1978, 28, 36), (960, 2010, 48, 34), (1285, 2208, 32, 16),
        (1436, 2336, 36, 28), (1680, 2425, 30, 36), (1839, 2471, 30, 34), (2476, 2472, 30, 38),
        # Pack Creek bridges (South Moab + auto-loaded Spanish Valley UGRC bridges!)
        (572, 2208, 34, 26), (790, 2492, 36, 28), (1132, 2658, 52, 42),
        (1384, 2792, 34, 28),
        # Kane Springs Creek King's Bottom crossing (-640px west!)
        (-1108, 2982, 28, 24),
    ]
    sv_js_path = OUT_DATA / "spanishValleyRoads.js"
    if sv_js_path.exists():
        import json as _json, re as _re
        _m = _re.search(r"ns\.SPANISH_VALLEY_ROADS = (\{.*\});", sv_js_path.read_text(encoding="utf-8"))
        if _m:
            for _b in _json.loads(_m.group(1)).get("packBridges", []):
                bridges_local.append((_b["x"], _b["y"], max(28, _b["w"]), max(24, _b["h"])))
    for bx, by, hw, hh in bridges_local:
        gx0 = max(0, int((bx + OX - hw * 0.65) / SCALE))
        gx1 = min(GW, int((bx + OX + hw * 0.65) / SCALE))
        gy0 = max(0, int((by + OY - hh * 0.65) / SCALE))
        gy1 = min(GH, int((by + OY + hh * 0.65) / SCALE))
        mask_arr[gy0:gy1, gx0:gx1] = 0.0
        depth_arr[gy0:gy1, gx0:gx1] = 0.0

    out = np.zeros((GH, GW, 4), dtype=np.uint8)
    out[:, :, 0] = np.clip(mask_arr * 255.0, 0, 255).astype(np.uint8)
    out[:, :, 1] = np.clip(tx_arr * 255.0, 0, 255).astype(np.uint8)
    out[:, :, 2] = np.clip(ty_arr * 255.0, 0, 255).astype(np.uint8)
    out[:, :, 3] = np.clip(depth_arr * 255.0, 0, 255).astype(np.uint8)

    out_path = OUT_DATA / "hd2d_water_mask.png"
    Image.fromarray(out, mode="RGBA").save(out_path, optimize=True)
    kb = out_path.stat().st_size / 1024.0
    print(f"Saved HD-2D water flow/depth mask: {out_path.name} ({GW}x{GH}, {kb:.1f} KB)")


if __name__ == "__main__":
    build_hd2d_normal_map()
    build_water_reflection_mask()
    print("HD-2D WebGL normal map & water mask generated cleanly!")
