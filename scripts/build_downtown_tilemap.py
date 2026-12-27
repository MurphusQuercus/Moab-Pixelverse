"""
Moab Pixelverse — Tiled 16x16 Downtown Street Grid & Pixel-Art Tileset Builder
Generates:
  1. src/data/moab_downtown_tileset.png   (256x96 crisp 16-bit Moab Street & Town Atlas: 16 cols x 6 rows = 96 tiles)
  2. tiled/moab_downtown_tileset.tsx      (Standard Tiled 1.10 Tileset XML)
  3. tiled/moab_downtown.tmj              (Standard Tiled 1.10 JSON Map: 112x136 tiles @ 16x16px, 4 layers)
  4. src/data/downtownTilemap.js          (Zero-build browser runtime JS module — works on file:// & GitHub Pages!)

Origin in Moab-local coordinates: originX = 88, originY = 424 (112x136 tiles -> x: 88..1880, y: 424..2600)
Every major street aligns within 0-5px of its real UGRC GIS position (Main St = 960.0, 400 N = 560.0 exact!).
"""

import json
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
DATA_DIR = os.path.join(ROOT, 'src', 'data')
TILED_DIR = os.path.join(ROOT, 'tiled')
os.makedirs(DATA_DIR, exist_ok=True)
os.makedirs(TILED_DIR, exist_ok=True)

TILE_SIZE = 16
ATLAS_COLS = 16
ATLAS_ROWS = 6

# Map dimensions (Moab-local coords: x = ORIGIN_X + col * 16, y = ORIGIN_Y + row * 16)
# Expanded +40 cols (+640px) WEST so 100 W (col 57) -> Main St (cols 93..95) -> Crestview Dr (col 177) stay 100% locked!
D = 40
ORIGIN_X = 88 - D * TILE_SIZE   # -552
ORIGIN_Y = 424
MAP_W = 148 + D                 # 188 cols -> local x: -552 .. +2456 (Full West Moab + Downtown + East Moab!)
MAP_H = 136                     # 136 rows -> local y:  424 .. +2600


def h2(x, y):
    n = (x * 374761393 + y * 668265263) & 0xFFFFFFFF
    n = ((n ^ (n >> 13)) * 1274126177) & 0xFFFFFFFF
    return ((n ^ (n >> 16)) & 0xFFFFFFFF) / 4294967296.0


def new_tile():
    return Image.new('RGBA', (16, 16), (0, 0, 0, 0))


# =====================================================================
# 1. HAND-CRAFTED 16x16 MOAB PIXEL-ART TILESET ATLAS (Octopath II / Eastward)
# Tile IDs are 1-based (Tiled GID convention; 0 = empty/transparent).
# =====================================================================
TILES = {}


def reg(tid, img):
    assert 1 <= tid <= ATLAS_COLS * ATLAS_ROWS
    TILES[tid] = img


def mk_asphalt(variant=0):
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#4e4856')
    for y in range(0, 16, 2):
        for x in range(0, 16, 2):
            v = h2(x + variant * 31 + 7, y + variant * 17 + 3)
            if v > 0.84:
                d.rectangle((x, y, x + 1, y + 1), fill='#5d5564')
            elif v < 0.14:
                d.rectangle((x, y, x + 1, y + 1), fill='#423c4a')
            elif 0.48 < v < 0.525:
                d.rectangle((x, y, x + 1, y + 1), fill='#6b5d66')  # subtle Moab red-sand dust
    if variant == 1:
        # Subtle tar-sealed desert heat crack
        for px, py in [(2, 4), (4, 6), (6, 6), (8, 8), (10, 10), (12, 10)]:
            d.rectangle((px, py, px + 1, py + 1), fill='#2c2434')
            d.rectangle((px, py + 2, px + 1, py + 2), fill='#5e5563')
    elif variant == 2:
        # Vertical worn tire track sheen
        d.rectangle((4, 0, 7, 15), fill='#585161')
        d.rectangle((6, 2, 7, 5), fill='#635b6c')
        d.rectangle((6, 10, 7, 13), fill='#635b6c')
    elif variant == 3:
        # Horizontal worn tire track sheen
        d.rectangle((0, 4, 15, 7), fill='#585161')
        d.rectangle((2, 6, 5, 7), fill='#635b6c')
        d.rectangle((10, 6, 13, 7), fill='#635b6c')
    return im


def mk_marking(kind):
    """Transparent overlay markings (drawn on Layer 3: Road_Markings) so asphalt cracks show beneath!"""
    im = new_tile()
    d = ImageDraw.Draw(im)
    if kind == 'v_double_yellow':
        d.rectangle((5, 0, 6, 15), fill='#e8bc4a')
        d.rectangle((9, 0, 10, 15), fill='#e8bc4a')
        d.rectangle((7, 0, 8, 15), fill=(48, 40, 56, 160))
    elif kind == 'v_dash_yellow':
        d.rectangle((7, 2, 8, 11), fill='#ebd06e')
    elif kind == 'h_dash_yellow_bot':
        d.rectangle((2, 14, 11, 15), fill='#ebd06e')
    elif kind == 'h_dash_yellow_mid':
        d.rectangle((2, 7, 11, 8), fill='#ebd06e')
    elif kind == 'v_crosswalk':
        for x in (1, 5, 9, 13):
            d.rectangle((x, 2, x + 2, 13), fill='#f5eed8')
            d.rectangle((x, 12, x + 2, 13), fill='#cbc1aa')
    elif kind == 'h_crosswalk':
        for y in (1, 5, 9, 13):
            d.rectangle((2, y, 13, y + 2), fill='#f5eed8')
            d.rectangle((12, y, 13, y + 2), fill='#cbc1aa')
    elif kind == 'v_stopbar_n':
        d.rectangle((1, 12, 14, 14), fill='#f5eed8')
    elif kind == 'v_stopbar_s':
        d.rectangle((1, 1, 14, 3), fill='#f5eed8')
    elif kind == 'h_stopbar_w':
        d.rectangle((12, 1, 14, 14), fill='#f5eed8')
    elif kind == 'h_stopbar_e':
        d.rectangle((1, 1, 3, 14), fill='#f5eed8')
    elif kind == 'manhole':
        d.rectangle((4, 4, 11, 11), fill='#2c2434')
        d.rectangle((5, 5, 10, 10), fill='#635c6b')
        d.rectangle((6, 6, 7, 7), fill='#898191')
        d.rectangle((8, 8, 9, 9), fill='#3f3747')
    elif kind == 'storm_e':
        d.rectangle((11, 2, 15, 13), fill='#2c2434')
        for y in (4, 7, 10):
            d.rectangle((12, y, 14, y + 1), fill='#7c7482')
    elif kind == 'storm_w':
        d.rectangle((0, 2, 4, 13), fill='#2c2434')
        for y in (4, 7, 10):
            d.rectangle((1, y, 3, y + 1), fill='#7c7482')
    elif kind == 'arrow_n':
        d.rectangle((7, 4, 8, 13), fill=(247, 240, 220, 195))
        d.rectangle((5, 6, 10, 7), fill=(247, 240, 220, 195))
        d.rectangle((6, 4, 9, 5), fill=(247, 240, 220, 195))
    elif kind == 'arrow_s':
        d.rectangle((7, 2, 8, 11), fill=(247, 240, 220, 195))
        d.rectangle((5, 8, 10, 9), fill=(247, 240, 220, 195))
        d.rectangle((6, 10, 9, 11), fill=(247, 240, 220, 195))
    elif kind == 'parking_n':
        d.rectangle((0, 0, 1, 13), fill='#f2ead6')
        d.rectangle((14, 0, 15, 13), fill='#f2ead6')
        d.rectangle((2, 1, 13, 3), fill='#b8afa0')
        d.rectangle((2, 3, 13, 3), fill='#3a2e3d')
    elif kind == 'parking_s':
        d.rectangle((0, 2, 1, 15), fill='#f2ead6')
        d.rectangle((14, 2, 15, 15), fill='#f2ead6')
        d.rectangle((2, 12, 13, 14), fill='#b8afa0')
        d.rectangle((2, 12, 13, 12), fill='#3a2e3d')
    elif kind == 'parking_ev_n':
        d.rectangle((2, 1, 13, 13), fill=(64, 184, 120, 92))
        d.rectangle((0, 0, 1, 13), fill='#f2ead6')
        d.rectangle((14, 0, 15, 13), fill='#f2ead6')
        d.rectangle((2, 1, 13, 3), fill='#b8afa0')
    elif kind == 'parking_ada_n':
        d.rectangle((2, 1, 13, 13), fill=(56, 148, 224, 105))
        d.rectangle((0, 0, 1, 13), fill='#f2ead6')
        d.rectangle((14, 0, 15, 13), fill='#f2ead6')
        d.rectangle((6, 5, 9, 9), fill='#f2ead6')
    elif kind == 'lot_island':
        d.rectangle((1, 3, 14, 12), fill='#543c4a')
        d.rectangle((2, 4, 13, 11), fill='#e3cfa6')
        d.rectangle((3, 5, 12, 10), fill='#52964c')
        d.rectangle((5, 6, 7, 8), fill='#ffd166')
        d.rectangle((9, 7, 11, 9), fill='#ff6b6b')
    return im


def mk_brick_walk(edge='e'):
    """Raised Moab Flagstone + Red-Brick Curb Trim + 2.5D Curb Shadow!"""
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#ebd6b2')
    d.rectangle((0, 0, 15, 1), fill='#fbf0d6')
    d.rectangle((0, 7, 15, 8), fill='#c9ad85')
    d.rectangle((0, 15, 15, 15), fill='#c9ad85')
    d.rectangle((7, 0, 7, 7), fill='#d4b990')
    d.rectangle((3, 8, 3, 15), fill='#d4b990')
    if edge == 'e':
        d.rectangle((10, 0, 13, 15), fill='#b85640')
        for y in (0, 4, 8, 12):
            d.rectangle((10, y, 13, y + 1), fill='#d46d52')
            d.rectangle((10, y + 3, 13, y + 3), fill='#7d302b')
        d.rectangle((14, 0, 15, 15), fill='#2e1c30')
    elif edge == 'w':
        d.rectangle((2, 0, 5, 15), fill='#b85640')
        for y in (0, 4, 8, 12):
            d.rectangle((2, y, 5, y + 1), fill='#d46d52')
            d.rectangle((2, y + 3, 5, y + 3), fill='#7d302b')
        d.rectangle((0, 0, 1, 15), fill='#2e1c30')
    elif edge == 's':
        d.rectangle((0, 10, 15, 13), fill='#b85640')
        for x in (0, 4, 8, 12):
            d.rectangle((x, 10, x + 2, 11), fill='#d46d52')
            d.rectangle((x + 3, 10, x + 3, 13), fill='#7d302b')
        d.rectangle((0, 14, 15, 15), fill='#2e1c30')
    elif edge == 'n':
        d.rectangle((0, 2, 15, 5), fill='#b85640')
        for x in (0, 4, 8, 12):
            d.rectangle((x, 2, x + 2, 3), fill='#d46d52')
            d.rectangle((x + 3, 2, x + 3, 5), fill='#7d302b')
        d.rectangle((0, 0, 15, 1), fill='#2e1c30')
    elif edge == 's_angled_bay':
        # Dual-purpose E Center St North tile: top 7px raised brick walk + bottom 9px recessed angled parking bay!
        d.rectangle((0, 0, 15, 5), fill='#ebd6b2')
        d.rectangle((0, 0, 15, 1), fill='#fbf0d6')
        d.rectangle((0, 4, 15, 5), fill='#b85640')
        d.rectangle((0, 6, 15, 7), fill='#2e1c30')
        d.rectangle((0, 8, 15, 15), fill='#5a5361')
        d.line((3, 15, 8, 8), fill='#f2ead6', width=2)
    return im


def mk_round_curb(corner='nw', brick=True, ada=True):
    """True 16-bit rounded curb fillet (transparent outside curve -> overlays seamlessly on asphalt!)."""
    curb_col = '#b85640' if brick else '#d4bd96'
    hi_col = '#d97658' if brick else '#f7e9c8'
    walk_col = '#ebd6b2' if brick else '#ece0c6'
    base = new_tile()
    bd = ImageDraw.Draw(base)
    for y in range(16):
        for x in range(16):
            dist = math.hypot(x, y)
            if dist <= 11.4:
                bd.point((x, y), fill=walk_col)
            elif dist <= 13.8:
                bd.point((x, y), fill=curb_col if (x + y) % 4 != 0 else hi_col)
            elif dist <= 15.1:
                bd.point((x, y), fill='#2e1c30')
    bd.line((0, 6, 9, 6), fill='#c9ad85')
    bd.line((6, 0, 6, 9), fill='#c9ad85')
    if ada:
        bd.rectangle((5, 5, 10, 10), fill='#e8b838')
        for ay in (6, 8):
            for ax in (6, 8):
                bd.point((ax, ay), fill='#fff099')
    if corner == 'nw':
        return base
    if corner == 'ne':
        return base.transpose(Image.FLIP_LEFT_RIGHT)
    if corner == 'sw':
        return base.transpose(Image.FLIP_TOP_BOTTOM)
    return base.transpose(Image.FLIP_LEFT_RIGHT).transpose(Image.FLIP_TOP_BOTTOM)


def mk_res_walk_verge(side='n'):
    """Small-town Moab neighborhood concrete sidewalk + lush green grass parkway verge!"""
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 7), fill='#ece0c6')
    d.rectangle((0, 0, 15, 1), fill='#fbf3de')
    d.rectangle((7, 0, 7, 7), fill='#c9b796')
    d.rectangle((0, 7, 15, 7), fill='#b59f7e')
    d.rectangle((0, 8, 15, 13), fill='#5ea34a')
    d.rectangle((2, 9, 6, 11), fill='#7ec458')
    d.rectangle((10, 10, 13, 12), fill='#3e7d47')
    d.rectangle((0, 14, 15, 14), fill='#e8d9ba')
    d.rectangle((0, 15, 15, 15), fill='#36283b')
    if side == 's':
        return im.transpose(Image.FLIP_TOP_BOTTOM)
    if side == 'e':
        return im.transpose(Image.ROTATE_90)
    if side == 'w':
        return im.transpose(Image.ROTATE_270)
    return im


def mk_driveway_apron(dir_='s'):
    """Lowered concrete curb-cut apron linking parking lots & home driveways directly to the street!"""
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#d9c4a0')
    d.rectangle((2, 0, 13, 15), fill='#c4b49a')
    d.rectangle((0, 0, 1, 15), fill='#8c745c')
    d.rectangle((14, 0, 15, 15), fill='#8c745c')
    d.rectangle((2, 11, 13, 13), fill='#a6967f')
    d.rectangle((2, 14, 13, 15), fill='#36283b')
    d.rectangle((7, 2, 8, 12), fill='#b5a48b')
    if dir_ == 'n':
        return im.transpose(Image.FLIP_TOP_BOTTOM)
    if dir_ == 'e':
        return im.transpose(Image.ROTATE_270)
    if dir_ == 'w':
        return im.transpose(Image.ROTATE_90)
    return im


def mk_brick_alley(vertical=True):
    """Authentic Moab terracotta cobble commercial alleyway with sandy wheel ruts!"""
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#b87858')
    for row in range(0, 16, 4):
        off = 0 if (row // 4) % 2 == 0 else 4
        for col in range(-4, 16, 8):
            x0 = max(0, col + off)
            x1 = min(15, col + off + 6)
            if x1 > x0:
                v = h2(col + row * 7, row)
                c = '#c98863' if v > 0.55 else ('#a66549' if v < 0.28 else '#bd7b58')
                d.rectangle((x0, row, x1, row + 2), fill=c)
                d.rectangle((x0, row, x1, row), fill='#dba17b')
                d.rectangle((x0, row + 3, x1, row + 3), fill='#78423c')
    if vertical:
        d.rectangle((0, 0, 1, 15), fill='#4a2a36')
        d.rectangle((14, 0, 15, 15), fill='#4a2a36')
        d.rectangle((4, 0, 5, 15), fill='#d9b28a')
        d.rectangle((10, 0, 11, 15), fill='#d9b28a')
    else:
        d.rectangle((0, 0, 15, 1), fill='#4a2a36')
        d.rectangle((0, 14, 15, 15), fill='#4a2a36')
        d.rectangle((0, 4, 15, 5), fill='#d9b28a')
        d.rectangle((0, 10, 15, 11), fill='#d9b28a')
    return im


def mk_paver(variant=0):
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#e5ca9e')
    d.rectangle((0, 7, 15, 7), fill='#cca87a')
    d.rectangle((0, 15, 15, 15), fill='#cca87a')
    d.rectangle((7, 0, 7, 7), fill='#cca87a')
    d.rectangle((15, 8, 15, 15), fill='#cca87a')
    if variant == 0:
        d.rectangle((1, 1, 6, 5), fill='#f3dfbc')
    elif variant == 1:
        d.rectangle((9, 9, 14, 13), fill='#f3dfbc')
    else:
        # Warm terracotta brick courtyard variant
        d.rectangle((0, 0, 15, 15), fill='#d9ae84')
        d.rectangle((0, 7, 15, 7), fill='#ad7b58')
        d.rectangle((0, 15, 15, 15), fill='#ad7b58')
        d.rectangle((7, 0, 7, 7), fill='#ad7b58')
        d.rectangle((1, 1, 6, 5), fill='#e8c49c')
    return im


def mk_lawn(variant=0):
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#72b550')
    d.rectangle((0, 4, 15, 7), fill='#84c95a')
    d.rectangle((0, 12, 15, 15), fill='#84c95a')
    if variant == 1:
        d.rectangle((4, 3, 5, 5), fill='#478548')
        d.rectangle((11, 10, 12, 11), fill='#ffe066')
    elif variant == 2:
        d.rectangle((3, 9, 4, 10), fill='#b8eb6c')
        d.rectangle((10, 3, 11, 4), fill='#ff7b8a')
    return im


def mk_xeriscape(variant=0):
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#e3be8a')
    for y in range(1, 15, 4):
        for x in range(1, 15, 4):
            v = h2(x + variant * 13, y + variant * 19)
            if v > 0.7:
                d.rectangle((x, y, x + 1, y + 1), fill='#f2d7aa')
            elif v < 0.22:
                d.rectangle((x, y, x + 1, y + 1), fill='#bd8b64')
    if variant == 1:
        # Stepping stone slab
        d.rectangle((4, 5, 11, 10), fill='#cfa07a')
        d.rectangle((5, 5, 10, 6), fill='#f5e0ba')
    return im


def mk_fence_edge(mask):
    """Cedar yard fence overlay (bitmask: 1=N, 2=E, 4=S, 8=W) snapped cleanly to 16x16 lot boundaries!"""
    im = new_tile()
    d = ImageDraw.Draw(im)
    col = '#8c4e38'
    hi = '#b36b49'
    sh = (42, 18, 54, 70)
    if mask & 1:  # North fence
        d.rectangle((0, 0, 15, 1), fill=col)
        d.rectangle((0, 0, 15, 0), fill=hi)
        d.rectangle((0, 2, 15, 2), fill=sh)
    if mask & 4:  # South fence
        d.rectangle((0, 14, 15, 15), fill=col)
        d.rectangle((0, 14, 15, 14), fill=hi)
    if mask & 8:  # West fence
        d.rectangle((0, 0, 1, 15), fill=col)
        d.rectangle((0, 0, 0, 15), fill=hi)
    if mask & 2:  # East fence
        d.rectangle((14, 0, 15, 15), fill=col)
        d.rectangle((14, 0, 14, 15), fill=hi)
    return im


def mk_home_driveway(vertical=True):
    im = new_tile()
    d = ImageDraw.Draw(im)
    if vertical:
        d.rectangle((2, 0, 13, 15), fill='#c7b69b')
        d.rectangle((2, 0, 2, 15), fill='#8c745c')
        d.rectangle((13, 0, 13, 15), fill='#8c745c')
        d.rectangle((7, 2, 8, 13), fill='#b8a78d')
    else:
        d.rectangle((0, 2, 15, 13), fill='#c7b69b')
        d.rectangle((0, 2, 15, 2), fill='#8c745c')
        d.rectangle((0, 13, 15, 13), fill='#8c745c')
        d.rectangle((2, 7, 13, 8), fill='#b8a78d')
    return im


def mk_culdesac_east_grid():
    """Seamless 2-col x 3-row (32x48px) East-pointing rounded cul-de-sac dead-centered on the middle row (y=16..31) with OPEN west asphalt throat!"""
    full = Image.new('RGBA', (32, 48), (0, 0, 0, 0))
    d = ImageDraw.Draw(full)
    # 1. Outer raised concrete curb bulb + flaring throat collar
    d.ellipse((2, 8, 30, 39), fill='#ece0c6', outline='#36283b', width=1)
    # Incoming street concrete curbs flaring cleanly into the bulb (top & bottom of row 1)
    d.rectangle((0, 14, 10, 16), fill='#ece0c6')
    d.rectangle((0, 31, 10, 33), fill='#ece0c6')
    d.line((0, 14, 7, 14), fill='#36283b')
    d.line((0, 33, 7, 33), fill='#36283b')
    # 2. Inner weathered asphalt bulb + seamless OPEN west throat (x=0..16, y=16..31)
    d.ellipse((5, 11, 27, 36), fill='#4e4856', outline='#2e1c30', width=1)
    d.rectangle((0, 16, 15, 31), fill='#4e4856')
    d.line((0, 16, 8, 16), fill='#2e1c30')
    d.line((0, 31, 8, 31), fill='#2e1c30')
    # Subtle asphalt aggregate speckle
    for y in range(13, 35, 2):
        for x in range(2, 26, 2):
            if (x < 12 and 17 <= y <= 30) or math.hypot(x - 16.0, y - 23.5) < 10.5:
                if h2(x + 17, y + 29) > 0.78:
                    d.rectangle((x, y, x + 1, y + 1), fill='#5d5564')
    # 3. Centered lush desert sagebrush / cottonwood landscaped island
    d.ellipse((12, 19, 21, 28), fill='#5ea34a', outline='#d4bd96', width=1)
    d.rectangle((15, 22, 18, 25), fill='#8cd662')
    d.point((16, 21), fill='#f2c86b')
    # Slice into 6 tiles: (r0c0, r0c1, r1c0, r1c1, r2c0, r2c1)
    return [full.crop((c * 16, r * 16, (c + 1) * 16, (r + 1) * 16)) for r in range(3) for c in range(2)]


def mk_culdesac_north_grid():
    """Seamless 3-col x 2-row (48x32px) North-pointing rounded cul-de-sac dead-centered on col 1 (x=16..31) with OPEN south asphalt throat!"""
    full = Image.new('RGBA', (48, 32), (0, 0, 0, 0))
    d = ImageDraw.Draw(full)
    d.ellipse((8, 2, 39, 30), fill='#ece0c6', outline='#36283b', width=1)
    d.rectangle((14, 22, 16, 31), fill='#ece0c6')
    d.rectangle((31, 22, 33, 31), fill='#ece0c6')
    d.line((14, 24, 14, 31), fill='#36283b')
    d.line((33, 24, 33, 31), fill='#36283b')
    d.ellipse((11, 5, 36, 27), fill='#4e4856', outline='#2e1c30', width=1)
    d.rectangle((16, 17, 31, 31), fill='#4e4856')
    d.line((16, 24, 16, 31), fill='#2e1c30')
    d.line((31, 24, 31, 31), fill='#2e1c30')
    for y in range(7, 30, 2):
        for x in range(13, 35, 2):
            if (y > 20 and 17 <= x <= 30) or math.hypot(x - 23.5, y - 16.0) < 10.5:
                if h2(x + 31, y + 11) > 0.78:
                    d.rectangle((x, y, x + 1, y + 1), fill='#5d5564')
    d.ellipse((19, 11, 28, 20), fill='#5ea34a', outline='#d4bd96', width=1)
    d.rectangle((22, 14, 25, 17), fill='#8cd662')
    return [full.crop((c * 16, r * 16, (c + 1) * 16, (r + 1) * 16)) for r in range(2) for c in range(3)]


def mk_parking_asphalt():
    im = new_tile()
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 15, 15), fill='#675f6b')
    for y in range(0, 16, 2):
        for x in range(0, 16, 2):
            v = h2(x + 91, y + 43)
            if v > 0.80:
                d.rectangle((x, y, x + 1, y + 1), fill='#78707d')
            elif v < 0.14:
                d.rectangle((x, y, x + 1, y + 1), fill='#58505c')
    return im


def build_tileset_atlas():
    # Row 0 (1..16): Asphalt & Road Markings
    reg(1, mk_asphalt(0))
    reg(2, mk_asphalt(1))
    reg(3, mk_asphalt(2))
    reg(4, mk_asphalt(3))
    reg(5, mk_parking_asphalt())
    reg(6, mk_marking('v_double_yellow'))
    reg(7, mk_marking('v_dash_yellow'))
    reg(8, mk_marking('h_dash_yellow_bot'))
    reg(9, mk_marking('h_dash_yellow_mid'))
    reg(10, mk_marking('v_crosswalk'))
    reg(11, mk_marking('h_crosswalk'))
    reg(12, mk_marking('v_stopbar_n'))
    reg(13, mk_marking('v_stopbar_s'))
    reg(14, mk_marking('h_stopbar_w'))
    reg(15, mk_marking('h_stopbar_e'))
    reg(16, mk_marking('manhole'))

    # Row 1 (17..32): Brick Commercial Sidewalks, Rounded ADA Corners & Driveway Aprons
    reg(17, mk_brick_walk('e'))
    reg(18, mk_brick_walk('w'))
    reg(19, mk_brick_walk('s'))
    reg(20, mk_brick_walk('n'))
    reg(21, mk_brick_walk('s_angled_bay'))
    reg(22, mk_round_curb('nw', brick=True, ada=True))
    reg(23, mk_round_curb('ne', brick=True, ada=True))
    reg(24, mk_round_curb('sw', brick=True, ada=True))
    reg(25, mk_round_curb('se', brick=True, ada=True))
    reg(26, mk_driveway_apron('s'))
    reg(27, mk_driveway_apron('n'))
    reg(28, mk_driveway_apron('e'))
    reg(29, mk_driveway_apron('w'))
    reg(30, mk_marking('storm_e'))
    reg(31, mk_marking('storm_w'))
    reg(32, mk_marking('arrow_n'))

    # Row 2 (33..48): Residential Sidewalks + Grass Verges, Rounded Concrete Corners & Cul-de-Sacs
    reg(33, mk_res_walk_verge('n'))
    reg(34, mk_res_walk_verge('s'))
    reg(35, mk_res_walk_verge('e'))
    reg(36, mk_res_walk_verge('w'))
    reg(37, mk_round_curb('nw', brick=False, ada=False))
    reg(38, mk_round_curb('ne', brick=False, ada=False))
    reg(39, mk_round_curb('sw', brick=False, ada=False))
    reg(40, mk_round_curb('se', brick=False, ada=False))
    reg(41, mk_asphalt(0))
    reg(42, mk_asphalt(1))
    reg(43, mk_asphalt(2))
    reg(44, mk_asphalt(3))
    reg(45, mk_home_driveway(vertical=True))
    reg(46, mk_home_driveway(vertical=False))
    reg(47, mk_marking('arrow_s'))
    reg(48, mk_marking('lot_island'))

    # Row 3 (49..64): Brick Alleys, Parking Stalls, Plazas & Yards
    reg(49, mk_brick_alley(vertical=True))
    reg(50, mk_brick_alley(vertical=False))
    reg(51, mk_marking('parking_n'))
    reg(52, mk_marking('parking_s'))
    reg(53, mk_marking('parking_ev_n'))
    reg(54, mk_marking('parking_ada_n'))
    reg(55, mk_paver(0))
    reg(56, mk_paver(1))
    reg(57, mk_paver(2))
    reg(58, mk_lawn(0))
    reg(59, mk_lawn(1))
    reg(60, mk_lawn(2))
    reg(61, mk_xeriscape(0))
    reg(62, mk_xeriscape(1))
    # Tree grate cutout tile on brick walk (E & W)
    tg_e = mk_brick_walk('e')
    td = ImageDraw.Draw(tg_e)
    td.rectangle((2, 3, 9, 12), fill='#3a2636')
    td.rectangle((3, 4, 8, 11), fill='#784838')
    reg(63, tg_e)
    tg_w = mk_brick_walk('w')
    td2 = ImageDraw.Draw(tg_w)
    td2.rectangle((6, 3, 13, 12), fill='#3a2636')
    td2.rectangle((7, 4, 12, 11), fill='#784838')
    reg(64, tg_w)

    # Row 4 (65..80): Cedar Fence Overlay Bitmasks (1..15) so EVERY residential lot snaps cleanly!
    for mask in range(1, 16):
        reg(64 + mask, mk_fence_edge(mask))

    # Row 5 (81..92): Seamless Symmetric Open-Throat Cul-de-Sacs (6 East-bulb tiles 81..86 + 6 North-bulb tiles 87..92)!
    for idx, tile_im in enumerate(mk_culdesac_east_grid()):
        reg(81 + idx, tile_im)
    for idx, tile_im in enumerate(mk_culdesac_north_grid()):
        reg(87 + idx, tile_im)

    # Stitch full atlas PNG (256 x 96)
    atlas = Image.new('RGBA', (ATLAS_COLS * TILE_SIZE, ATLAS_ROWS * TILE_SIZE), (0, 0, 0, 0))
    for tid, img in TILES.items():
        idx = tid - 1
        cx = (idx % ATLAS_COLS) * TILE_SIZE
        cy = (idx // ATLAS_COLS) * TILE_SIZE
        atlas.paste(img, (cx, cy))

    atlas_path = os.path.join(DATA_DIR, 'moab_downtown_tileset.png')
    atlas.save(atlas_path)
    print(f'Saved tileset atlas: {atlas_path} ({atlas.size}, {len(TILES)} crisp 16x16 tiles)')
    return atlas_path


# =====================================================================
# 2. BUILD DOWNTOWN MOAB 112x136 TILED GRID (4 LAYERS!)
# =====================================================================
def make_grid():
    return [[0] * MAP_W for _ in range(MAP_H)]


def in_bounds(c, r):
    return 0 <= c < MAP_W and 0 <= r < MAP_H


def build_downtown_layers():
    ground = make_grid()    # Layer 0: Ground_Blocks (plazas, lawns, fences, xeriscape, parking lot bases)
    streets = make_grid()   # Layer 1: Streets_Asphalt (textured asphalt, brick alleys, cul-de-sacs)
    curbs = make_grid()     # Layer 2: Sidewalks_Curbs (brick walks, res walks+verges, rounded corners, aprons, fences)
    marks = make_grid()     # Layer 3: Road_Markings (double-yellow, dashes, crosswalks, stop bars, parking stalls)

    # Semantic road-class tracker for auto-tiling intersections, sidewalks & rounded corners!
    # 0=none, 1=commercial_artery(brick walk), 2=residential_street(verge walk), 3=brick_alley, 4=parking_lot
    road_cls = make_grid()
    # Road orientation tracker: bit 1=N-S, bit 2=E-W
    road_dir = make_grid()

    def set_g(c, r, tid):
        if in_bounds(c, r):
            ground[r][c] = tid

    def set_s(c, r, tid):
        if in_bounds(c, r):
            streets[r][c] = tid

    def set_c(c, r, tid):
        if in_bounds(c, r):
            curbs[r][c] = tid

    def set_m(c, r, tid):
        if in_bounds(c, r):
            marks[r][c] = tid

    def paint_road_rect(c0, r0, c1, r1, cls, orient):
        for r in range(r0, r1 + 1):
            for c in range(c0, c1 + 1):
                if not in_bounds(c, r):
                    continue
                # Pick weathered asphalt variant deterministically
                v = h2(c * 7 + 3, r * 11 + 5)
                if v < 0.13:
                    tid = 2  # subtle tar heat crack
                elif orient == 1 and v > 0.55:
                    tid = 3  # vertical tire sheen
                elif orient == 2 and v > 0.55:
                    tid = 4  # horizontal tire sheen
                else:
                    tid = 1
                streets[r][c] = tid
                road_cls[r][c] = max(road_cls[r][c], cls) if road_cls[r][c] in (0, 2) else road_cls[r][c]
                if cls == 1:
                    road_cls[r][c] = 1
                road_dir[r][c] |= orient

    # -----------------------------------------------------------------
    # A. GROUND BLOCKS (Commercial Sandstone Plazas, Residential Fenced Lots & Parking Lots)
    # Drawn BEFORE Mill Creek & Pack Creek in terrain.js so waterways carve cleanly through!
    # -----------------------------------------------------------------
    def fill_paver_block(c0, r0, c1, r1, brick_court=False):
        for r in range(r0, r1 + 1):
            for c in range(c0, c1 + 1):
                if in_bounds(c, r):
                    set_g(c, r, 57 if brick_court else (55 if (r + c) % 2 == 0 else 56))

    def fill_residential_block(c0, r0, c1, r1, lot_cols=2, lot_rows=1, xeri_prob=0.22):
        w = c1 - c0 + 1
        h = r1 - r0 + 1
        cw = max(3, w // lot_cols)
        rh = max(3, h // lot_rows)
        for lr in range(lot_rows):
            ry0 = r0 + lr * rh
            ry1 = r1 if lr == lot_rows - 1 else (ry0 + rh - 1)
            for lc in range(lot_cols):
                cx0 = c0 + lc * cw
                cx1 = c1 if lc == lot_cols - 1 else (cx0 + cw - 1)
                is_xeri = h2(cx0 + 19, ry0 + 37) < xeri_prob
                for r in range(ry0, ry1 + 1):
                    for c in range(cx0, cx1 + 1):
                        if not in_bounds(c, r):
                            continue
                        if is_xeri:
                            set_g(c, r, 62 if (r == (ry0 + ry1) // 2 and c % 2 == 0) else 61)
                        else:
                            hv = h2(c * 3, r * 5)
                            set_g(c, r, 59 if hv > 0.80 else (60 if hv < 0.14 else 58))
                        # Snap crisp cedar picket fence strictly to lot perimeter!
                        mask = 0
                        if r == ry0:
                            mask |= 1
                        if c == cx1:
                            mask |= 2
                        if r == ry1:
                            mask |= 4
                        if c == cx0:
                            mask |= 8
                        if mask:
                            set_c(c, r, 64 + mask)

    # 1. Commercial Moab Core Plazas (Main St & Center St commercial blocks — all shifted by +D so local X is 100% locked!)
    fill_paver_block(45 + D, 9, 63 + D, 120)     # Main Street commercial promenade (400 N -> 300 S)
    fill_paver_block(18 + D, 43, 74 + D, 52)     # W/E 100 North commercial strip
    fill_paver_block(18 + D, 65, 105 + D, 76)    # W/E Center Street & Civic Core promenade
    fill_paver_block(42, 65, 56, 76)             # W Center St commercial extension west of 100 W (Moab Kitchen / Spitfire!)
    fill_paver_block(18 + D, 88, 74 + D, 96)     # W/E 100 South commercial strip
    fill_paver_block(19 + D, 73, 45 + D, 91)     # SW Downtown Commercial Block (Free Parking, W Center shops, El Local!)
    fill_paver_block(31 + D, 86, 39 + D, 90, brick_court=True)  # El Local warm brick taco courtyard!
    fill_paver_block(62 + D, 50, 74 + D, 68)     # NE Commercial Block (Moab Garage, Post Office, Shared Lot, Dos Mas!)
    fill_paver_block(62 + D, 73, 74 + D, 91)     # SE Commercial Block (Info Ctr, Sabaku, Singha, 98 Center, Rear Lot!)
    fill_paver_block(62 + D, 28, 74 + D, 46)     # NE 100N-200N Commercial Hotel Block!
    fill_paver_block(29 + D, 102, 46 + D, 109)   # SW Resort Inn Plaza (cleanly south of Mill Creek!)
    fill_paver_block(62 + D, 96, 74 + D, 109)    # SE Moab Courtyard Motel Plaza!

    # 2. Grid-Snapped Residential Blocks (ZERO floating sand gaps, ZERO fence straddling!)
    # --- BRAND-NEW EXPANDED WEST MOAB RESIDENTIAL BLOCKS (Stewart Ln col 1 -> 500 W col 23 -> 100 W col 57!) ---
    # 2a. NW Moab Bench (North of W 400 N, between 470 N / Wingate / Maxine row 2 and W 400 N row 8!)
    fill_residential_block(9, 4, 10, 6, lot_cols=1, lot_rows=1)     # River Sands -> 650 W (south of 470 N)
    fill_residential_block(14, 4, 15, 6, lot_cols=1, lot_rows=1)    # 650 W -> 600 W (south of 470 N)
    fill_residential_block(19, 4, 21, 6, lot_cols=1, lot_rows=1)    # 600 W -> 500 W (south of Hale Ave)
    fill_residential_block(25, 4, 27, 6, lot_cols=1, lot_rows=1)    # 500 W -> Taylor Ave (south of Wingate)
    fill_residential_block(31, 4, 33, 6, lot_cols=1, lot_rows=1)    # Taylor Ave -> McCormick Blvd
    fill_residential_block(37, 4, 39, 6, lot_cols=1, lot_rows=1)    # McCormick Blvd -> Cliffview Dr
    fill_residential_block(43, 4, 44, 6, lot_cols=1, lot_rows=1)    # Cliffview Dr -> Mi Vida Dr
    fill_residential_block(48, 4, 49, 6, lot_cols=1, lot_rows=1)    # Mi Vida Dr -> Emma Blvd (south of Maxine)
    fill_residential_block(53, 4, 55, 6, lot_cols=1, lot_rows=1)    # Emma Blvd -> N 100 W

    # 2b. West-of-500W District (Stewart Ln col 1 -> Portal Vista col 7 -> Holiday Dr col 12 -> Holiday Ter col 17 -> 500 W col 23!)
    fill_residential_block(3, 10, 5, 17, lot_cols=1, lot_rows=2)    # Stewart Ln -> Portal Vista (north)
    fill_residential_block(3, 21, 5, 32, lot_cols=1, lot_rows=2)    # Stewart Ln -> Carmichael Loop (mid)
    fill_residential_block(3, 36, 5, 49, lot_cols=1, lot_rows=2)    # Stewart Ln (south wetlands bench cottages)
    fill_residential_block(9, 10, 15, 17, lot_cols=2, lot_rows=2)   # Portal Vista -> Holiday Ter (W 400 N -> Holiday Trl)
    fill_residential_block(19, 10, 21, 17, lot_cols=1, lot_rows=2)  # Holiday Ter -> 500 W (W 400 N -> Holiday Trl)
    fill_residential_block(9, 21, 10, 25, lot_cols=1, lot_rows=1)   # Portal Vista -> Holiday Dr (Holiday Trl -> Pkwy)
    fill_residential_block(14, 21, 15, 25, lot_cols=1, lot_rows=1)  # Holiday Dr -> Holiday Ter (Holiday Trl -> Pkwy)
    fill_residential_block(19, 21, 21, 25, lot_cols=1, lot_rows=1)  # Holiday Ter -> 500 W (Holiday Trl -> Pkwy)
    fill_residential_block(9, 29, 10, 32, lot_cols=1, lot_rows=1)   # Portal Vista -> Holiday Dr (Holiday Pkwy -> Ln)
    fill_residential_block(14, 29, 21, 32, lot_cols=2, lot_rows=1)  # Holiday Dr -> 500 W (Holiday Pkwy -> Ln)
    fill_residential_block(14, 36, 21, 39, lot_cols=2, lot_rows=1)  # Holiday Dr -> 500 W (Holiday Ln -> Holiday Pl)
    fill_residential_block(9, 43, 21, 49, lot_cols=3, lot_rows=1)   # Holiday Pl -> Bartlett St (cozy West Moab lots!)
    fill_residential_block(14, 53, 15, 56, lot_cols=1, lot_rows=1)  # Inside Bartlett Cir loop
    fill_residential_block(19, 53, 21, 68, lot_cols=1, lot_rows=2)  # Bartlett Cir E -> 500 W (west of Hospital!)
    fill_residential_block(9, 60, 15, 68, lot_cols=2, lot_rows=1)   # South of Bartlett Cir (quiet West meadows)

    # 2c. Core West Moab Decompressed Blocks (500 W col 23 -> Opal col 29 -> Park Rd col 36 -> Park Ln col 41 -> Park Ave col 46 -> 100 W col 57!)
    # W 400 N -> Park Dr (leaving Swanny City Park cols 47..56, rows 9..18 cleanly open!)
    fill_residential_block(25, 10, 27, 17, lot_cols=1, lot_rows=2)  # 500 W -> Opal Ave
    fill_residential_block(31, 10, 34, 11, lot_cols=1, lot_rows=1)  # Opal Ave -> Park Rd (north of Topaz Cir)
    fill_residential_block(31, 15, 34, 17, lot_cols=1, lot_rows=1)  # Opal Ave -> Park Rd (south of Topaz Cir)
    fill_residential_block(38, 10, 39, 17, lot_cols=1, lot_rows=2)  # Park Rd -> Park Ln
    fill_residential_block(43, 10, 44, 17, lot_cols=1, lot_rows=2)  # Park Ln -> Park Ave (west of Swanny Park!)
    # Park Dr -> Walnut Ln (rows 21..35)
    fill_residential_block(25, 21, 39, 35, lot_cols=3, lot_rows=2)  # 500 W -> Park Ln (spacious Park Dr cottages!)
    fill_residential_block(43, 21, 44, 35, lot_cols=1, lot_rows=2)  # Park Ln -> Park Ave
    fill_residential_block(48, 21, 55, 24, lot_cols=2, lot_rows=1)  # Park Ave -> 100 W (Park Dr -> W 200 N)
    fill_residential_block(48, 28, 55, 35, lot_cols=2, lot_rows=1)  # Park Ave -> 100 W (W 200 N -> Walnut Ln)
    # Walnut Ln -> Care Campus Dr / Williams Way (leaving Moab Regional Hospital Campus cols 24..34, rows 52..59 open!)
    fill_residential_block(25, 39, 33, 49, lot_cols=2, lot_rows=2)  # 500 W -> Orchard Park Ln (north of Hospital!)
    fill_residential_block(37, 39, 55, 55, lot_cols=4, lot_rows=2)  # Orchard Park Ln -> 100 W (Josie Wyatt's / Hoodoo block!)
    # Williams Way -> W Center St -> W 100 S -> W 200 S
    fill_residential_block(25, 62, 33, 68, lot_cols=2, lot_rows=1)  # 500 W -> Orchard Park (south of Williams Way)
    fill_residential_block(37, 62, 39, 68, lot_cols=1, lot_rows=1)  # Orchard Park -> Shields Ln (south of Williams Way)
    fill_residential_block(43, 62, 55, 64, lot_cols=3, lot_rows=1)  # Shields -> 100 W (north of W Center commercial strip)
    fill_residential_block(25, 72, 33, 91, lot_cols=2, lot_rows=3)  # 500 W -> Orchard Park (W Center Ln -> W 100 S)
    fill_residential_block(37, 72, 39, 91, lot_cols=1, lot_rows=3)  # Orchard Park -> Shields Ln (W Center Ln -> W 100 S)
    fill_residential_block(43, 73, 55, 91, lot_cols=3, lot_rows=2)  # Shields -> 100 W (Spitfire / Desert Bistro / west yards!)
    fill_residential_block(25, 95, 39, 109, lot_cols=3, lot_rows=2) # 500 W -> Shields (W 100 S -> W 200 S, north/south of Mill Creek)
    fill_residential_block(42, 95, 55, 109, lot_cols=3, lot_rows=2) # Shields -> 100 W (W 100 S -> W 200 S)

    # --- LOCKED DOWNTOWN & EAST MOAB RESIDENTIAL BLOCKS (col + D -> 100% IDENTICAL LOCAL X!) ---
    # North of W/E 400 N (east of H.M.K. Elementary & North of E 400 N!)
    fill_residential_block(33 + D, 1, 44 + D, 6, lot_cols=2, lot_rows=1)    # North School Dr east lots
    fill_residential_block(62 + D, 1, 73 + D, 6, lot_cols=2, lot_rows=1)    # North of E 400 N (West)
    fill_residential_block(77 + D, 1, 84 + D, 6, lot_cols=2, lot_rows=1)    # North of E 400 N (100 E-200 E)
    fill_residential_block(88 + D, 1, 91 + D, 6, lot_cols=1, lot_rows=1)    # North of E 400 N (200 E-300 E)
    fill_residential_block(95 + D, 1, 97 + D, 6, lot_cols=1, lot_rows=1)    # North of E 400 N (300 E-400 E)
    fill_residential_block(101 + D, 1, 106 + D, 6, lot_cols=2, lot_rows=1)  # North-East Foothills (east of 400 E)

    # NE Residential Blocks (E 400 N -> E 300 N -> E 200 N, Main -> 500 E)
    fill_residential_block(64 + D, 10, 73 + D, 12, lot_cols=2, lot_rows=1)
    fill_residential_block(77 + D, 10, 84 + D, 12, lot_cols=2, lot_rows=1)
    fill_residential_block(88 + D, 10, 91 + D, 12, lot_cols=1, lot_rows=1)
    fill_residential_block(95 + D, 10, 97 + D, 12, lot_cols=1, lot_rows=1)
    fill_residential_block(101 + D, 10, 106 + D, 12, lot_cols=2, lot_rows=1)
    fill_residential_block(64 + D, 16, 73 + D, 24, lot_cols=2, lot_rows=2)
    fill_residential_block(77 + D, 16, 84 + D, 24, lot_cols=2, lot_rows=2)
    fill_residential_block(88 + D, 16, 91 + D, 24, lot_cols=1, lot_rows=2)
    fill_residential_block(95 + D, 16, 97 + D, 24, lot_cols=1, lot_rows=2)
    fill_residential_block(101 + D, 16, 107 + D, 24, lot_cols=2, lot_rows=2)
    fill_residential_block(109 + D, 17, 112 + D, 24, lot_cols=1, lot_rows=1)

    # West Downtown Residential (100 W -> Main St, 400 N -> 200 N -> 100 N)
    fill_residential_block(19 + D, 10, 44 + D, 24, lot_cols=4, lot_rows=2)  # 400N-200N West
    fill_residential_block(19 + D, 28, 44 + D, 45, lot_cols=4, lot_rows=2)  # 200N-100N West (Hoodoo/Thai Bella block)

    # East Side Residential (100 E -> 400 E -> Tusher, 200 N -> 100 N -> Center St)
    fill_residential_block(77 + D, 28, 84 + D, 46, lot_cols=2, lot_rows=2)
    fill_residential_block(88 + D, 28, 91 + D, 46, lot_cols=1, lot_rows=2)
    fill_residential_block(95 + D, 28, 97 + D, 46, lot_cols=1, lot_rows=2)
    fill_residential_block(101 + D, 28, 106 + D, 46, lot_cols=2, lot_rows=2)
    fill_residential_block(110 + D, 28, 116 + D, 46, lot_cols=2, lot_rows=2)
    fill_residential_block(77 + D, 50, 84 + D, 56, lot_cols=2, lot_rows=1)
    fill_residential_block(88 + D, 50, 91 + D, 59, lot_cols=1, lot_rows=1)
    fill_residential_block(95 + D, 50, 97 + D, 59, lot_cols=1, lot_rows=1)
    fill_residential_block(101 + D, 50, 106 + D, 56, lot_cols=2, lot_rows=1)
    fill_residential_block(101 + D, 60, 106 + D, 62, lot_cols=2, lot_rows=1)
    fill_residential_block(110 + D, 50, 116 + D, 56, lot_cols=2, lot_rows=1)
    fill_residential_block(110 + D, 60, 116 + D, 68, lot_cols=2, lot_rows=1)
    fill_residential_block(120 + D, 60, 123 + D, 68, lot_cols=1, lot_rows=1)

    # South-East Residential (100 E -> Crestview Dr, Center St -> Oak St)
    fill_residential_block(77 + D, 73, 84 + D, 91, lot_cols=2, lot_rows=2)
    fill_residential_block(77 + D, 95, 84 + D, 109, lot_cols=2, lot_rows=2)
    fill_residential_block(88 + D, 95, 91 + D, 109, lot_cols=1, lot_rows=2)
    fill_residential_block(95 + D, 95, 97 + D, 109, lot_cols=1, lot_rows=2)
    fill_residential_block(101 + D, 73, 106 + D, 81, lot_cols=2, lot_rows=1)
    fill_residential_block(110 + D, 72, 116 + D, 81, lot_cols=2, lot_rows=1)
    fill_residential_block(120 + D, 72, 123 + D, 81, lot_cols=1, lot_rows=1)
    fill_residential_block(101 + D, 85, 106 + D, 99, lot_cols=2, lot_rows=2)
    fill_residential_block(110 + D, 85, 116 + D, 99, lot_cols=2, lot_rows=2)
    fill_residential_block(120 + D, 85, 123 + D, 91, lot_cols=1, lot_rows=1)
    fill_residential_block(120 + D, 95, 123 + D, 99, lot_cols=1, lot_rows=1)
    fill_residential_block(127 + D, 95, 129 + D, 99, lot_cols=1, lot_rows=1)
    fill_residential_block(101 + D, 103, 106 + D, 109, lot_cols=2, lot_rows=1)
    fill_residential_block(110 + D, 103, 116 + D, 109, lot_cols=2, lot_rows=1)
    fill_residential_block(120 + D, 103, 123 + D, 109, lot_cols=1, lot_rows=1)
    fill_residential_block(127 + D, 103, 129 + D, 109, lot_cols=1, lot_rows=1)
    fill_residential_block(133 + D, 103, 135 + D, 109, lot_cols=1, lot_rows=1)
    fill_residential_block(120 + D, 113, 123 + D, 120, lot_cols=1, lot_rows=2)
    fill_residential_block(127 + D, 113, 129 + D, 120, lot_cols=1, lot_rows=2)
    fill_residential_block(133 + D, 113, 135 + D, 120, lot_cols=1, lot_rows=2)

    # -----------------------------------------------------------------
    # B. STREETS, FULL UGRC WEST & EAST MOAB SIDE STREETS, ALLEYS, PARKING LOTS & CUL-DE-SACS
    # -----------------------------------------------------------------
    # 1. Primary Downtown Arteries & Commercial Collectors (cls = 1 -> brick walks & ADA corners!)
    # Main Street (3 tiles wide: cols 93..95 -> x: 936..984, center 960.0! From 400 N row 8 -> 300 S row 119!)
    paint_road_rect(53 + D, 8, 55 + D, 119, cls=1, orient=1)
    # W/E Center Street (2 tiles wide commercial rows 70..71 from Shields Ln col 41 -> 500 E col 148 past Grand County Library!)
    paint_road_rect(41, 70, 108 + D, 71, cls=1, orient=2)
    # Quiet residential W Center Ln continuation west of Shields Ln -> 500 W (row 70, cols 23..40) & E Center east of 500 E -> Walker St!
    paint_road_rect(23, 70, 40, 70, cls=2, orient=2)
    paint_road_rect(109 + D, 70, 125 + D, 70, cls=2, orient=2)
    # W/E 100 North (row 48 -> y: 1192..1208, center 1200! Commercial 100 W -> 400 E, residential east to Tusher St!)
    paint_road_rect(17 + D, 48, 99 + D, 48, cls=1, orient=2)
    paint_road_rect(100 + D, 48, 118 + D, 48, cls=2, orient=2)
    # W/E 100 South (row 93 -> y: 1912..1928, center 1920! From 500 W col 23 -> 400 E col 139!)
    paint_road_rect(23, 93, 99 + D, 93, cls=1, orient=2)
    # N/S 100 West (col 57 -> x: 360..376, center 368! From row 7 above 400 N -> row 93 100 S!)
    paint_road_rect(17 + D, 7, 17 + D, 93, cls=1, orient=1)

    # 2. Secondary Collectors & REAL UGRC WEST + EAST MOAB Neighborhood Streets (cls = 2 -> concrete walk + lush grass verge!)
    # W/E 400 North (row 8 -> y: 552..568, center 560.0 exact! Extended ALL the way west to Stewart Ln col 1 & Matheson Wetlands!)
    paint_road_rect(1, 8, 106 + D, 8, cls=2, orient=2)
    # E 300 North (row 14 -> y: 648..664, center 656! Main St east through NE Moab to cul-de-sac!)
    paint_road_rect(56 + D, 14, 107 + D, 14, cls=2, orient=2)
    # W/E 200 North (row 26 -> y: 840..856, center 848! Extended west to Park Ave col 46 per UGRC, east past 500 E!)
    paint_road_rect(46, 26, 112 + D, 26, cls=2, orient=2)

    # --- REAL UGRC EXPANDED WEST MOAB STREET NETWORK (Stewart Ln col 1 -> 500 W col 23 -> 100 W col 57!) ---
    # Major N-S 500 West (col 23 -> x: -184..-168, center -176! Rows 0..111 from NW Bench down to Kane Creek Blvd!)
    paint_road_rect(23, 0, 23, 111, cls=2, orient=1)
    # District C (West of 500 W): Stewart Ln, Portal Vista / River Sands, Holiday Dr/Ter/Trl/Pkwy/Ln/Pl, Bartlett St & Bartlett Cir!
    paint_road_rect(1, 8, 1, 74, cls=2, orient=1)      # Stewart Ln (W 400 N south past Matheson Wetlands to Old Tram Entrance!)
    paint_road_rect(7, 0, 7, 34, cls=2, orient=1)      # River Sands Rd (north of 400 N) + Portal Vista / Carmichael Loop (south!)
    paint_road_rect(12, 2, 12, 8, cls=2, orient=1)     # 650 W (NW Bench)
    paint_road_rect(12, 19, 12, 41, cls=2, orient=1)   # Holiday Dr / Holiday Way (Holiday Trl -> Holiday Pl!)
    paint_road_rect(12, 51, 12, 58, cls=2, orient=1)   # Bartlett Cir (West leg)
    paint_road_rect(17, 2, 17, 8, cls=2, orient=1)     # 600 W (NW Bench)
    paint_road_rect(17, 8, 17, 27, cls=2, orient=1)    # Holiday Ter (W 400 N -> Holiday Pkwy)
    paint_road_rect(17, 51, 17, 58, cls=2, orient=1)   # Bartlett Cir (East leg)
    paint_road_rect(7, 2, 23, 2, cls=2, orient=2)      # 470 N / Hale Ave (River Sands -> 650 W -> 600 W -> 500 W!)
    paint_road_rect(7, 19, 23, 19, cls=2, orient=2)    # Holiday Trl / Holiday Rd (Portal Vista -> 500 W!)
    paint_road_rect(7, 27, 23, 27, cls=2, orient=2)    # Holiday Pkwy (Portal Vista -> 500 W!)
    paint_road_rect(7, 34, 23, 34, cls=2, orient=2)    # Holiday Ln / Carmichael Loop South (Portal Vista -> 500 W!)
    paint_road_rect(12, 41, 23, 41, cls=2, orient=2)   # Holiday Pl (Holiday Dr -> 500 W!)
    paint_road_rect(12, 51, 23, 51, cls=2, orient=2)   # Bartlett St (Bartlett Cir -> 500 W west of Hospital!)
    paint_road_rect(12, 58, 17, 58, cls=2, orient=2)   # Bartlett Cir (South loop!)

    # District B (NW Moab Bench North of W 400 N, 500 W -> 100 W): Taylor, McCormick, Cliffview, Mi Vida, Emma, Wingate & Maxine!
    paint_road_rect(29, 0, 29, 8, cls=2, orient=1)     # Taylor Ave (connects north to Moenkopi/McGill!)
    paint_road_rect(35, 0, 35, 8, cls=2, orient=1)     # McCormick Blvd (connects north to McGill/Hobbs!)
    paint_road_rect(41, 0, 41, 8, cls=2, orient=1)     # Cliffview Dr (connects north to Chinle/McGill!)
    paint_road_rect(46, 0, 46, 8, cls=2, orient=1)     # Mi Vida Dr (connects north to North Mi Vida Dr!)
    paint_road_rect(51, 0, 51, 8, cls=2, orient=1)     # Emma Blvd (connects north to Rosalie Ct!)
    paint_road_rect(29, 2, 46, 2, cls=2, orient=2)     # Wingate Ave (Taylor -> McCormick -> Cliffview -> Mi Vida!)
    paint_road_rect(46, 2, 51, 2, cls=2, orient=2)     # Maxine Ave (Mi Vida -> Emma Blvd!)
    paint_road_rect(31 + D, 1, 31 + D, 8, cls=2, orient=1)  # North School Dr / Stewart Canyon (east of H.M.K. Elementary!)

    # District A (Core West Moab 500 W -> 100 W): Park Dr, Opal, Topaz Cir, Park Rd, Park Ln, Park Ave, Walnut Ln, Care Campus, Orchard Park, Shields!
    paint_road_rect(23, 19, 57, 19, cls=2, orient=2)   # Park Dr (500 W -> 100 W south of Swanny Park!)
    paint_road_rect(29, 8, 29, 19, cls=2, orient=1)    # Opal Ave (W 400 N -> Park Dr)
    paint_road_rect(29, 13, 31, 13, cls=2, orient=2)   # Topaz Cir spur east off Opal Ave (capped by landscaped cul-de-sac!)
    paint_road_rect(36, 8, 36, 19, cls=2, orient=1)    # Park Rd (W 400 N -> Park Dr)
    paint_road_rect(41, 8, 41, 37, cls=2, orient=1)    # Park Ln (W 400 N -> Park Dr -> Walnut Ln!)
    paint_road_rect(46, 8, 46, 37, cls=2, orient=1)    # Park Ave (West border of Swanny Park -> W 200 N -> Walnut Ln!)
    paint_road_rect(23, 37, 57, 37, cls=2, orient=2)   # Walnut Ln (500 W -> Orchard Park -> Park Ln -> Park Ave -> 100 W!)
    paint_road_rect(23, 51, 35, 51, cls=2, orient=2)   # Care Campus Dr (500 W -> Orchard Park Ln north of Hospital!)
    paint_road_rect(23, 59, 57, 59, cls=2, orient=2)   # Williams Way (500 W -> Orchard Park -> Shields -> 100 W, seamless intersections!)
    paint_road_rect(35, 37, 35, 59, cls=2, orient=1)   # Orchard Park Ln (Walnut Ln -> Care Campus Dr -> Williams Way!)
    paint_road_rect(35, 70, 35, 93, cls=2, orient=1)   # Orchard Park South (W Center Ln -> W 100 S!)
    paint_road_rect(41, 59, 41, 93, cls=2, orient=1)   # Shields Ln (Williams Way -> W Center St -> W 100 S!)

    # --- LOCKED DOWNTOWN & EAST MOAB STREETS (col + D -> 100% IDENTICAL LOCAL X!) ---
    paint_road_rect(75 + D, 8, 75 + D, 97, cls=2, orient=1)
    paint_road_rect(75 + D, 116, 75 + D, 135, cls=2, orient=1)
    paint_road_rect(66 + D, 38, 75 + D, 38, cls=2, orient=2)
    paint_road_rect(86 + D, 8, 86 + D, 119, cls=2, orient=1)
    paint_road_rect(93 + D, 8, 93 + D, 70, cls=2, orient=1)
    paint_road_rect(93 + D, 93, 93 + D, 119, cls=2, orient=1)
    paint_road_rect(99 + D, 8, 99 + D, 124, cls=2, orient=1)
    # W/E 200 South / FULL UGRC LOCUST LN (row 111 -> 500 W col 23 -> Mill Creek footbridge -> Crestview Dr col 177!)
    paint_road_rect(23, 111, 73 + D, 111, cls=2, orient=2)
    paint_road_rect(76 + D, 111, 137 + D, 111, cls=2, orient=2)
    # W/E 300 South (row 119 -> y: 2328..2344! Col 81 -> 400 E col 139!)
    paint_road_rect(41 + D, 119, 99 + D, 119, cls=2, orient=2)
    paint_road_rect(75 + D, 123, 82 + D, 123, cls=2, orient=2)
    paint_road_rect(63 + D, 135, 75 + D, 135, cls=2, orient=2)

    # REAL UGRC EXPANDED EAST MOAB STREET NETWORK (100% locked!)
    paint_road_rect(108 + D, 26, 108 + D, 115, cls=2, orient=1)   # 500 East -> Bowen Cir
    paint_road_rect(118 + D, 48, 118 + D, 122, cls=2, orient=1)   # Tusher St
    paint_road_rect(125 + D, 70, 125 + D, 122, cls=2, orient=1)   # Walker St
    paint_road_rect(131 + D, 93, 131 + D, 122, cls=2, orient=1)   # Hillside Dr
    paint_road_rect(137 + D, 101, 137 + D, 122, cls=2, orient=1)  # Crestview Dr
    paint_road_rect(99 + D, 58, 118 + D, 58, cls=2, orient=2)     # Rosetree Ln
    paint_road_rect(99 + D, 83, 125 + D, 83, cls=2, orient=2)     # Nichols Ln
    paint_road_rect(118 + D, 93, 131 + D, 93, cls=2, orient=2)    # Arches Dr
    paint_road_rect(99 + D, 101, 137 + D, 101, cls=2, orient=2)   # Sundial Dr
    paint_road_rect(118 + D, 122, 141 + D, 122, cls=2, orient=2)  # Oak St

    # -----------------------------------------------------------------
    # C. AUTO-TILING: SIDEWALKS, GRASS VERGES, ROUNDED CURBS, CROSSWALKS & STOP BARS!
    # -----------------------------------------------------------------
    def is_road(c, r):
        return in_bounds(c, r) and road_cls[r][c] in (1, 2)

    # 1. Place raised Brick Sidewalks (commercial cls=1) & Concrete+Verge Walks (residential cls=2)
    for r in range(MAP_H):
        for c in range(MAP_W):
            if is_road(c, r):
                continue
            # Check 4-neighbors to determine sidewalk orientation & whether commercial brick or residential verge
            n_r = is_road(c, r - 1)
            s_r = is_road(c, r + 1)
            w_r = is_road(c - 1, r)
            e_r = is_road(c + 1, r)
            cnt = int(n_r) + int(s_r) + int(w_r) + int(e_r)
            if cnt == 0:
                continue

            # Determine brick vs residential style from adjacent road class
            adj_cls = []
            if n_r: adj_cls.append(road_cls[r - 1][c])
            if s_r: adj_cls.append(road_cls[r + 1][c])
            if w_r: adj_cls.append(road_cls[r][c - 1])
            if e_r: adj_cls.append(road_cls[r][c + 1])
            is_brick = (1 in adj_cls)

            # Skip sidewalks inside Ballparks turf / Swanny Park / Mill Creek channel!
            if (88 + D) <= c <= (98 + D) and 76 <= r <= 89:
                continue
            if 47 <= c <= 56 and 9 <= r <= 18:
                continue

            if cnt == 2:
                # Inner 90-degree intersection corner -> TRUE ROUNDED CURB FILLET (+ yellow ADA ramp on commercial corners!)
                if s_r and e_r:
                    set_c(c, r, 22 if is_brick else 37)  # NW corner (walk top-left, road SE)
                elif s_r and w_r:
                    set_c(c, r, 23 if is_brick else 38)  # NE corner
                elif n_r and e_r:
                    set_c(c, r, 24 if is_brick else 39)  # SW corner
                elif n_r and w_r:
                    set_c(c, r, 25 if is_brick else 40)  # SE corner
                # Paint asphalt underneath rounded corner so the rounded cutout reveals crisp asphalt!
                set_s(c, r, 1)
            elif cnt == 1:
                if is_brick:
                    if e_r:
                        set_c(c, r, 63 if (c == 52 + D and r in (20, 32, 42, 57, 63, 77, 87, 108)) else 17)
                    elif w_r:
                        set_c(c, r, 64 if (c == 56 + D and r in (20, 32, 42, 57, 63, 77, 87, 108)) else 18)
                    elif s_r:
                        # E Center St north edge (east of Main St -> 200 E) gets dual-purpose raised brick walk + recessed angled bay!
                        if r == 69 and ((58 + D) <= c <= (73 + D) or (77 + D) <= c <= (84 + D)):
                            set_c(c, r, 21)
                        else:
                            set_c(c, r, 19)
                    elif n_r:
                        set_c(c, r, 20)
                else:
                    if s_r:
                        set_c(c, r, 33)  # North side of street (verge on bottom facing road)
                    elif n_r:
                        set_c(c, r, 34)  # South side of street
                    elif e_r:
                        set_c(c, r, 36)  # West side of street (verge on right facing road)
                    elif w_r:
                        set_c(c, r, 35)  # East side of street

    # 2. Stamp Seamless Symmetric Open-Throat Landscaped Cul-de-Sacs (East Moab foothills + Topaz Cir West Moab!)
    east_culdesacs = [
        (32, 13),       # Topaz Cir landscaped cul-de-sac east of Opal Ave!
        (107 + D, 8),   # E 400 North foothill cul-de-sac!
        (108 + D, 14),  # E 300 North foothill cul-de-sac!
        (113 + D, 26),  # E 200 North foothill cul-de-sac!
        (126 + D, 70),  # E Center St east rim cul-de-sac!
        (132 + D, 93),  # Arches Dr foothill cul-de-sac!
        (138 + D, 111), # Locust Ln / Crestview Dr foothill cul-de-sac!
    ]
    for cx, cy in east_culdesacs:
        # Clear colliding verge curbs across the 2x3 bulb footprint
        for dr in (-1, 0, 1):
            for dc in (0, 1):
                if in_bounds(cx + dc, cy + dr) and curbs[cy + dr][cx + dc] in (33, 34, 35, 36, 37, 38, 39, 40):
                    curbs[cy + dr][cx + dc] = 0
        # Stamp 2x3 tiles (81..86) on Streets_Asphalt (middle row cy has seamless open west asphalt throat!)
        tids = [81, 82, 83, 84, 85, 86]
        k = 0
        for dr in (-1, 0, 1):
            for dc in (0, 1):
                set_s(cx + dc, cy + dr, tids[k])
                k += 1

    # 3. Road Markings: Double-Yellow on Main St, Center Dashes, 4-Way Crosswalks, Stop Bars, Manholes & Storm Grates!
    for r in range(MAP_H):
        for c in range(MAP_W):
            if not is_road(c, r):
                continue
            dmask = road_dir[r][c]
            is_inter = (dmask == 3)
            if is_inter:
                # Cast-iron manhole at center of major intersections
                if c == 54 + D and r in (26, 48, 70, 93, 111):
                    set_m(c, r, 16)
                continue
            # Main St double-yellow center + turn arrows + storm grates
            if c == 54 + D and 9 <= r <= 118:
                set_m(c, r, 6)
            elif c == 53 + D and r in (45, 67, 90):
                set_m(c, r, 47)  # southbound white lane arrow
            elif c == 55 + D and r in (51, 74, 96):
                set_m(c, r, 32)  # northbound white lane arrow
            elif c == 53 + D and r in (22, 38, 60, 82, 104):
                set_m(c, r, 31)  # west gutter storm grate
            elif c == 55 + D and r in (22, 38, 60, 82, 104):
                set_m(c, r, 30)  # east gutter storm grate
            # Center St horizontal dashed yellow centerline (2-tile bottom edge Shields col 41 -> 500 E col 148, 1-tile centered elsewhere!)
            elif r == 70 and dmask == 2 and 41 <= c <= 108 + D and c % 2 == 0:
                set_m(c, r, 8)
            elif r == 70 and dmask == 2 and (c < 41 or c > 108 + D) and c % 2 == 0:
                set_m(c, r, 9)
            # Single-tile collector center dashes
            elif dmask == 2 and r in (2, 8, 14, 19, 26, 27, 37, 48, 51, 58, 83, 93, 101, 111, 119, 122) and c % 2 == 0:
                set_m(c, r, 9)
            elif dmask == 1 and c in (1, 7, 12, 17, 23, 29, 35, 36, 41, 46, 51, 17 + D, 75 + D, 86 + D, 93 + D, 99 + D, 108 + D, 118 + D, 125 + D, 131 + D, 137 + D) and r % 2 == 0:
                set_m(c, r, 7)

    # 4-Way White Zebra Crosswalks & Stop Bars at ALL Main St, Downtown Core & West 500 W Intersections!
    def stamp_crosswalk_box(c0, r0, c1, r1, add_stopbars=True):
        # North & South crosswalks across vertical road
        for c in range(c0, c1 + 1):
            if is_road(c, r0 - 1):
                set_m(c, r0 - 1, 10)
                if add_stopbars and is_road(c, r0 - 2) and c == c0:
                    set_m(c, r0 - 2, 12)
            if is_road(c, r1 + 1):
                set_m(c, r1 + 1, 10)
                if add_stopbars and is_road(c, r1 + 2) and c == c1:
                    set_m(c, r1 + 2, 13)
        # West & East crosswalks across horizontal road
        for r in range(r0, r1 + 1):
            if is_road(c0 - 1, r):
                set_m(c0 - 1, r, 11)
                if add_stopbars and is_road(c0 - 2, r) and r == r1:
                    set_m(c0 - 2, r, 14)
            if is_road(c1 + 1, r):
                set_m(c1 + 1, r, 11)
                if add_stopbars and is_road(c1 + 2, r) and r == r0:
                    set_m(c1 + 2, r, 15)

    for my in (8, 14, 26, 48, 93, 111, 119):
        stamp_crosswalk_box(53 + D, my, 55 + D, my, add_stopbars=(my in (48, 93)))
    stamp_crosswalk_box(53 + D, 70, 55 + D, 71, add_stopbars=True)  # Main & Center flagship 4-way crosswalk!
    for cx in (23, 41, 46):
        stamp_crosswalk_box(cx, 8, cx, 8, add_stopbars=False)  # 500 W / Park Ln / Park Ave @ W 400 N!
    stamp_crosswalk_box(23, 51, 23, 51, add_stopbars=False)    # 500 W @ Care Campus Dr (Hospital Crossing)!
    for cx in (17 + D, 75 + D, 86 + D, 93 + D, 99 + D):
        for cy in (48, 93):
            if cx == 93 + D and cy == 93:
                continue
            stamp_crosswalk_box(cx, cy, cx, cy, add_stopbars=False)
        stamp_crosswalk_box(cx, 70, cx, 71, add_stopbars=False)

    # -----------------------------------------------------------------
    # D. REAL UGRC TERRACOTTA BRICK ALLEYS & CIVIC SERVICE DRIVES + CURB-CUT APRONS!
    # -----------------------------------------------------------------
    # 1. MAIN STREET ALLEYWAY (N-S brick alley behind East Main St: col 111, rows 50..68 + curb cuts at E 100 N & E Center St!)
    for r in range(50, 69):
        set_s(71 + D, r, 49)
        set_c(71 + D, r, 0)
    set_c(71 + D, 49, 27)  # lowered curb cut into E 100 N!
    set_c(71 + D, 69, 26)  # lowered curb cut into E Center St!

    # 2. COUNTY SEAT & CITY CENTER Civic Service Drive (E-W brick service alley behind Gym & City Hall: row 61!)
    for c in range(88 + D, 98 + D):
        if c == 93 + D:
            continue
        set_s(c, 61, 50)
        set_c(c, 61, 0)
    set_c(87 + D, 61, 29)  # curb cut into N 200 E
    set_c(92 + D, 61, 28)  # curb cut into N 300 E
    set_c(94 + D, 61, 29)
    set_c(98 + D, 61, 28)  # curb cut into N 400 E

    # 3. SATELLITE-TRUE DOWNTOWN PARKING LOTS WITH LOWERED CURB-CUT DRIVEWAY APRONS!
    def paint_parking_lot(c0, r0, c1, r1, has_ev=False, has_island=False):
        for r in range(r0, r1 + 1):
            for c in range(c0, c1 + 1):
                set_s(c, r, 5)
                set_c(c, r, 0)
                if r == r0 and c0 < c < c1:
                    if has_ev and c in (c0 + 1, c0 + 2):
                        set_m(c, r, 53)
                    elif has_ev and c == c0 + 3:
                        set_m(c, r, 54)
                    else:
                        set_m(c, r, 51)
                elif r == r1 and c0 < c < c1 and (r1 - r0) >= 3:
                    set_m(c, r, 52)
        if has_island and (c1 - c0) >= 6 and (r1 - r0) >= 4:
            mc = (c0 + c1) // 2
            mr = (r0 + r1) // 2
            for ic in (mc - 1, mc, mc + 1):
                set_m(ic, mr, 48)

    # 3a. MUNICIPAL PARKING — Downtown Free Parking & EV Hub + Curb Cuts to W Center St & N 100 W!
    paint_parking_lot(20 + D, 77, 32 + D, 84, has_ev=True, has_island=True)
    set_c(28 + D, 72, 27)
    for r in range(73, 77):
        set_s(28 + D, r, 3)
    set_c(18 + D, 80, 29)
    set_s(19 + D, 80, 4)

    # 3b. Shared NE Commercial Rear Lot + direct link into Main Street Alleyway!
    paint_parking_lot(63 + D, 55, 70 + D, 61, has_ev=False, has_island=False)
    set_s(71 + D, 58, 4)

    # 3c. SE Center St Rear Parking Court + Curb Cut directly into S 100 E!
    paint_parking_lot(63 + D, 79, 73 + D, 83, has_ev=False, has_island=True)
    set_c(74 + D, 81, 28)
    for r in range(84, 92):
        set_s(65 + D, r, 49)
        set_c(65 + D, r, 0)
    set_c(65 + D, 92, 26)

    # 3d. NE 100 N-200 N Hotel Parking Lot + Curb Cut into N 100 E!
    paint_parking_lot(63 + D, 29, 73 + D, 33, has_ev=False, has_island=False)
    set_c(74 + D, 31, 28)

    # 3e. SW Resort Inn Guest Lot cleanly south of Mill Creek!
    paint_parking_lot(38 + D, 103, 45 + D, 107, has_ev=False, has_island=False)

    # -----------------------------------------------------------------
    # E. RESIDENTIAL HOME DRIVEWAY APRONS (Connecting neighborhood homes directly to streets!)
    # -----------------------------------------------------------------
    # West Moab driveways (raw cols in 0..56)
    west_home_driveways = [
        # NW Bench south of 470 N / Wingate / Maxine (row 7 north curb of W 400 N!)
        (9, 7, 6, 's'), (14, 7, 6, 's'), (20, 7, 6, 's'), (26, 7, 6, 's'),
        (32, 7, 6, 's'), (38, 7, 6, 's'), (43, 7, 6, 's'), (48, 7, 6, 's'), (54, 7, 6, 's'),
        # West of 500 W (Holiday District + Bartlett + Portal Vista!)
        (4, 9, 10, 'n'), (10, 9, 10, 'n'), (14, 9, 10, 'n'), (20, 9, 10, 'n'),
        (10, 18, 17, 's'), (14, 18, 17, 's'), (20, 18, 17, 's'),
        (9, 20, 21, 'n'), (14, 20, 21, 'n'), (20, 20, 21, 'n'),
        (9, 26, 25, 's'), (14, 26, 25, 's'), (20, 26, 25, 's'),
        (9, 28, 29, 'n'), (15, 28, 29, 'n'), (20, 28, 29, 'n'),
        (15, 35, 36, 'n'), (20, 35, 36, 'n'),
        (10, 42, 43, 'n'), (15, 42, 43, 'n'), (20, 42, 43, 'n'),
        (15, 50, 49, 's'), (20, 50, 49, 's'),
        (14, 52, 53, 'n'), (10, 59, 60, 'n'), (14, 59, 60, 'n'),
        # Core West Moab (500 W -> Opal -> Park Rd -> Park Ln -> Park Ave -> 100 W!)
        (26, 9, 10, 'n'), (32, 9, 10, 'n'), (38, 9, 10, 'n'), (43, 9, 10, 'n'),
        (26, 18, 17, 's'), (32, 18, 17, 's'), (38, 18, 17, 's'), (43, 18, 17, 's'),
        (27, 20, 21, 'n'), (32, 20, 21, 'n'), (37, 20, 21, 'n'), (43, 20, 21, 'n'), (50, 20, 21, 'n'), (54, 20, 21, 'n'),
        (50, 25, 24, 's'), (54, 25, 24, 's'), (50, 27, 28, 'n'), (54, 27, 28, 'n'),
        (27, 36, 35, 's'), (32, 36, 35, 's'), (37, 36, 35, 's'), (43, 36, 35, 's'), (50, 36, 35, 's'), (54, 36, 35, 's'),
        (27, 38, 39, 'n'), (32, 38, 39, 'n'), (39, 38, 39, 'n'), (46, 38, 39, 'n'), (52, 38, 39, 'n'),
        (27, 50, 49, 's'), (32, 50, 49, 's'),
        (27, 69, 68, 's'), (32, 69, 68, 's'), (38, 69, 68, 's'),
        (27, 71, 72, 'n'), (32, 71, 72, 'n'), (38, 71, 72, 'n'),
        (27, 92, 91, 's'), (32, 92, 91, 's'), (38, 92, 91, 's'), (46, 92, 91, 's'), (52, 92, 91, 's'),
        (27, 110, 109, 's'), (32, 110, 109, 's'), (37, 110, 109, 's'), (45, 110, 109, 's'), (52, 110, 109, 's'),
    ]
    # Existing Downtown & East Moab driveways (shifted cleanly by +D!)
    east_home_driveways = [
        # NE Moab along E 400 N, E 300 N & E 200 N
        (66, 9, 10, 'n'), (71, 9, 10, 'n'), (79, 9, 10, 'n'), (82, 9, 10, 'n'), (89, 9, 10, 'n'), (96, 9, 10, 'n'),
        (66, 15, 16, 'n'), (71, 15, 16, 'n'), (79, 15, 16, 'n'), (82, 15, 16, 'n'), (89, 15, 16, 'n'), (96, 15, 16, 'n'),
        (66, 25, 24, 's'), (71, 25, 24, 's'), (79, 25, 24, 's'), (82, 25, 24, 's'), (89, 25, 24, 's'), (96, 25, 24, 's'),
        # North of E 400 N (row 7 north curb)
        (65, 7, 6, 's'), (70, 7, 6, 's'), (79, 7, 6, 's'), (83, 7, 6, 's'), (89, 7, 6, 's'), (96, 7, 6, 's'), (103, 7, 6, 's'),
        # West Downtown (100 W -> Main St) along W 400 N & W 200 N
        (24, 9, 10, 'n'), (31, 9, 10, 'n'), (38, 9, 10, 'n'),
        (24, 25, 24, 's'), (31, 25, 24, 's'), (38, 25, 24, 's'),
        (24, 27, 28, 'n'), (31, 27, 28, 'n'), (38, 27, 28, 'n'),
        # East Side along E 200 N, E 100 N, E 100 S, E 200 S
        (79, 27, 28, 'n'), (89, 27, 28, 'n'), (96, 27, 28, 'n'),
        (79, 47, 46, 's'), (89, 47, 46, 's'), (96, 47, 46, 's'),
        (79, 94, 95, 'n'), (89, 94, 95, 'n'), (96, 94, 95, 'n'),
        (79, 110, 109, 's'), (89, 110, 109, 's'), (96, 110, 109, 's'),
        # Expanded East Moab Residential Driveways (400 E -> 500 E -> Tusher -> Walker -> Hillside -> Crestview -> Oak St!)
        (103, 9, 10, 'n'), (103, 15, 16, 'n'), (103, 25, 24, 's'), (110, 25, 24, 's'),
        (103, 27, 28, 'n'), (112, 27, 28, 'n'), (103, 47, 46, 's'), (112, 47, 46, 's'),
        (103, 57, 56, 's'), (112, 57, 56, 's'), (112, 59, 60, 'n'), (121, 69, 68, 's'),
        (103, 82, 81, 's'), (112, 82, 81, 's'), (121, 82, 81, 's'),
        (103, 84, 85, 'n'), (112, 84, 85, 'n'), (121, 84, 85, 'n'),
        (103, 100, 99, 's'), (112, 100, 99, 's'), (121, 100, 99, 's'), (128, 100, 99, 's'),
        (103, 102, 103, 'n'), (112, 102, 103, 'n'), (121, 102, 103, 'n'), (128, 102, 103, 'n'), (134, 102, 103, 'n'),
        (121, 110, 109, 's'), (128, 110, 109, 's'), (134, 110, 109, 's'),
        (121, 112, 113, 'n'), (128, 112, 113, 'n'), (134, 112, 113, 'n'),
        (121, 121, 120, 's'), (128, 121, 120, 's'), (134, 121, 120, 's'),
    ]
    home_driveways = west_home_driveways + [(dc + D, cr, hr, ddir) for dc, cr, hr, ddir in east_home_driveways]
    for dc, cr, hr, ddir in home_driveways:
        if in_bounds(dc, cr) and not is_road(dc, cr):
            set_c(dc, cr, 27 if ddir == 'n' else 26)
        if in_bounds(dc, hr) and not is_road(dc, hr):
            set_s(dc, hr, 45)
            # Clear south/north fence line right at the driveway gate!
            curbs[hr][dc] = 0

    # -----------------------------------------------------------------
    # F. MILL CREEK & PACK CREEK CHANNEL CUTOUTS
    # Keep ground blocks & residential sidewalks cleanly clipped out of Mill Creek & Pack Creek water
    # so creeks flow seamlessly underneath wooden bridges!
    # -----------------------------------------------------------------
    creek_pts = [
        (2485, 2472), (2220, 2486), (1940, 2468), (1680, 2425), (1565, 2382),
        (1436, 2336), (1362, 2264), (1285, 2208), (1145, 2108), (1055, 2050),
        (960, 2010), (790, 2012), (605, 2014), (425, 2002), (200, 1988),
        (0, 1982), (-176, 1978), (-380, 1952), (-584, 1900),
    ]
    pack_pts = [
        (790, 2492), (690, 2350), (572, 2208), (492, 2095), (425, 2002),
    ]

    def dist_poly(px, py, pts):
        best = 1e9
        for i in range(len(pts) - 1):
            x1, y1 = pts[i]
            x2, y2 = pts[i + 1]
            dx, dy = x2 - x1, y2 - y1
            l2 = dx * dx + dy * dy or 1.0
            u = max(0.0, min(1.0, ((px - x1) * dx + (py - y1) * dy) / l2))
            d = math.hypot(px - (x1 + u * dx), py - (y1 + u * dy))
            if d < best:
                best = d
        return best

    for r in range(MAP_H):
        wy = ORIGIN_Y + r * TILE_SIZE + 8
        for c in range(MAP_W):
            wx = ORIGIN_X + c * TILE_SIZE + 8
            dc_m = dist_poly(wx, wy, creek_pts)
            dc_p = dist_poly(wx, wy, pack_pts)
            # Clear ground blocks & curbs near creek meadows so lush riparian banks show cleanly!
            if dc_m < 38 or dc_p < 28:
                ground[r][c] = 0
                if not is_road(c, r):
                    curbs[r][c] = 0
            # Keep road cleanly approaching wooden bridges while clearing lane paint directly over creek channels
            if (dc_m < 20 or dc_p < 14) and is_road(c, r):
                marks[r][c] = 0

    # -----------------------------------------------------------------
    # G. OUTER HIGHWAY & CURVED ROAD SEAM OPENINGS (ZERO CURB WALLS BLOCKING THROUGH-ROADS!)
    # -----------------------------------------------------------------
    # 1. North US-191 diagonal flowing seamlessly into Main St & W/E 400 N
    for c in range(51 + D, 57 + D):
        set_c(c, 7, 0)
        set_c(c, 6, 0)
    # 2. South US-191 diagonal flowing seamlessly out of Main St south of 300 S
    for c in range(52 + D, 57 + D):
        set_c(c, 120, 0)
    # 3. Uranium Ave west mouth meeting diagonal US-191 South cleanly
    for c in range(61 + D, 64 + D):
        for r in range(134, 137):
            set_c(c, r, 0)
    # 4. Shields Ln north mouth & Orchard Park Ln south mouth meeting curved Williams Way cleanly!
    for c in range(40, 43):
        set_c(c, 58, 0)
    for c in range(34, 37):
        set_c(c, 60, 0)
    # 5. S 400 E south exit rolling cleanly onto Mill Creek wooden bridge into S Mill Creek Dr
    for c in range(98 + D, 101 + D):
        set_c(c, 125, 0)
    # 6. W 400 N west exit to Matheson Wetlands, Stewart Ln south exit to Old Tram, S 500 W south exit to Kane Creek Blvd!
    for r in range(7, 10):
        set_c(0, r, 0)
    for c in range(0, 3):
        set_c(c, 75, 0)
    for c in range(22, 25):
        set_c(c, 112, 0)
    # 7. NW Bench north exits (row 0) flowing cleanly into curved NW Bench roads in terrain.js!
    for nc in (7, 23, 29, 35, 41, 46, 51):
        set_c(nc - 1, 0, 0)
        set_c(nc + 1, 0, 0)
    # 8. E 200 S footbridge bank edges
    set_c(74 + D, 111, 0)
    set_c(75 + D, 111, 0)
    # 9. Expanded East Moab outer transition mouths: E 100 N -> EMS Hill Spur & Oak St -> S Mill Creek Dr!
    for r in range(47, 50):
        set_c(119 + D, r, 0)
    for c in range(139 + D, 145 + D):
        for r in range(121, 124):
            set_c(c, r, 0)

    return {
        'Ground_Blocks': ground,
        'Streets_Asphalt': streets,
        'Sidewalks_Curbs': curbs,
        'Road_Markings': marks,
    }


def rle_encode(flat):
    """Compact zero-build RLE encoding: [gid, count, gid, count, ...] (~8x smaller JS file!)."""
    out = []
    if not flat:
        return out
    cur = flat[0]
    cnt = 1
    for v in flat[1:]:
        if v == cur:
            cnt += 1
        else:
            out.append(cur)
            out.append(cnt)
            cur = v
            cnt = 1
    out.append(cur)
    out.append(cnt)
    return out


def export_tiled_and_js(layers):
    # 1. Standard Tiled 1.10 Tileset XML (.tsx)
    tsx = f'''<?xml version="1.0" encoding="UTF-8"?>
<tileset version="1.10" tiledversion="1.11.0" name="moab_downtown_tileset" tilewidth="{TILE_SIZE}" tileheight="{TILE_SIZE}" tilecount="{ATLAS_COLS * ATLAS_ROWS}" columns="{ATLAS_COLS}">
 <image source="../src/data/moab_downtown_tileset.png" width="{ATLAS_COLS * TILE_SIZE}" height="{ATLAS_ROWS * TILE_SIZE}"/>
</tileset>
'''
    tsx_path = os.path.join(TILED_DIR, 'moab_downtown_tileset.tsx')
    with open(tsx_path, 'w', encoding='utf-8') as f:
        f.write(tsx)

    # 2. Standard Tiled 1.10 JSON Map (.tmj)
    tmj_layers = []
    js_layers = {}
    for idx, (name, grid) in enumerate(layers.items(), start=1):
        flat = [gid for row in grid for gid in row]
        # Verify every GID is valid (0 or in TILES)
        bad = [g for g in flat if g != 0 and g not in TILES]
        assert not bad, f'Invalid GIDs in {name}: {set(bad)}'
        tmj_layers.append({
            'id': idx,
            'name': name,
            'type': 'tilelayer',
            'visible': True,
            'opacity': 1,
            'x': 0,
            'y': 0,
            'width': MAP_W,
            'height': MAP_H,
            'data': flat,
        })
        js_layers[name] = rle_encode(flat)

    tmj = {
        'compressionlevel': -1,
        'height': MAP_H,
        'infinite': False,
        'layers': tmj_layers,
        'nextlayerid': len(tmj_layers) + 1,
        'nextobjectid': 1,
        'orientation': 'orthogonal',
        'renderorder': 'right-down',
        'tiledversion': '1.11.0',
        'tileheight': TILE_SIZE,
        'tilesets': [
            {'firstgid': 1, 'source': 'moab_downtown_tileset.tsx'}
        ],
        'tilewidth': TILE_SIZE,
        'type': 'map',
        'version': '1.10',
        'width': MAP_W,
    }
    tmj_path = os.path.join(TILED_DIR, 'moab_downtown.tmj')
    with open(tmj_path, 'w', encoding='utf-8') as f:
        json.dump(tmj, f, separators=(',', ':'))

    # 3. Zero-Build Runtime JS Module (src/data/downtownTilemap.js)
    payload = {
        'originX': ORIGIN_X,
        'originY': ORIGIN_Y,
        'width': MAP_W,
        'height': MAP_H,
        'tileSize': TILE_SIZE,
        'atlasCols': ATLAS_COLS,
        'layers': js_layers,
    }
    js_content = (
        '// Auto-generated from tiled/moab_downtown.tmj by scripts/build_downtown_tilemap.py\n'
        '// Works zero-build on GitHub Pages, local HTTP & file://!\n'
        'window.MoabMap = window.MoabMap || {};\n'
        'window.MoabMap.DOWNTOWN_TILEMAP = ' + json.dumps(payload, separators=(',', ':')) + ';\n'
    )
    js_path = os.path.join(DATA_DIR, 'downtownTilemap.js')
    with open(js_path, 'w', encoding='utf-8') as f:
        f.write(js_content)

    print(f'Saved Tiled project: {tmj_path} ({os.path.getsize(tmj_path)/1024:.1f} KB) + {tsx_path}')
    print(f'Saved zero-build JS: {js_path} ({os.path.getsize(js_path)/1024:.1f} KB)')
    for name, rle in js_layers.items():
        non_zero = sum(rle[i + 1] for i in range(0, len(rle), 2) if rle[i] != 0)
        print(f'  Layer {name:16s}: {non_zero:5d} non-empty tiles ({len(rle)//2:4d} RLE runs)')


if __name__ == '__main__':
    build_tileset_atlas()
    layers = build_downtown_layers()
    export_tiled_and_js(layers)
