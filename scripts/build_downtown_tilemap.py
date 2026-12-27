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
ORIGIN_X = 88
ORIGIN_Y = 424
MAP_W = 148   # x: 88 .. 2456 (Downtown Main..400 E + full UGRC East Moab valley to Crestview Dr & Oak St!)
MAP_H = 136   # y: 424 .. 2600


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

    # 1. Commercial Moab Core Plazas (Main St & Center St commercial blocks!)
    fill_paver_block(45, 9, 63, 120)     # Main Street commercial promenade (400 N -> 300 S)
    fill_paver_block(18, 43, 74, 52)     # W/E 100 North commercial strip
    fill_paver_block(18, 65, 105, 76)    # W/E Center Street & Civic Core promenade
    fill_paver_block(18, 88, 74, 96)     # W/E 100 South commercial strip
    fill_paver_block(19, 73, 45, 91)     # SW Downtown Commercial Block (Free Parking, W Center shops, El Local!)
    fill_paver_block(31, 86, 39, 90, brick_court=True)  # El Local warm brick taco courtyard!
    fill_paver_block(62, 50, 74, 68)     # NE Commercial Block (Moab Garage, Post Office, Shared Lot, Dos Mas!)
    fill_paver_block(62, 73, 74, 91)     # SE Commercial Block (Info Ctr, Sabaku, Singha, 98 Center, Rear Lot!)
    fill_paver_block(62, 28, 74, 46)     # NE 100N-200N Commercial Hotel Block!
    fill_paver_block(29, 102, 46, 109)   # SW Resort Inn Plaza (cleanly south of Mill Creek!)
    fill_paver_block(62, 96, 74, 109)    # SE Moab Courtyard Motel Plaza!

    # 2. Grid-Snapped Residential Blocks (ZERO floating sand gaps, ZERO fence straddling!)
    # North of W 400 N (West & East of H.M.K. Elementary, plus North of E 400 N!)
    fill_residential_block(4, 1, 7, 6, lot_cols=1, lot_rows=1)      # Opal Ave / Topaz Cir west lots
    fill_residential_block(10, 1, 17, 6, lot_cols=2, lot_rows=1)    # Opal Ave east lots
    fill_residential_block(33, 1, 44, 6, lot_cols=2, lot_rows=1)    # Mi Vida Dr east lots
    fill_residential_block(62, 1, 73, 6, lot_cols=2, lot_rows=1)    # North of E 400 N (West)
    fill_residential_block(77, 1, 84, 6, lot_cols=2, lot_rows=1)    # North of E 400 N (100 E-200 E)
    fill_residential_block(88, 1, 91, 6, lot_cols=1, lot_rows=1)    # North of E 400 N (200 E-300 E)
    fill_residential_block(95, 1, 97, 6, lot_cols=1, lot_rows=1)    # North of E 400 N (300 E-400 E)
    fill_residential_block(101, 1, 106, 6, lot_cols=2, lot_rows=1)  # North-East Foothills (east of 400 E)

    # NE Residential Blocks (E 400 N -> E 300 N -> E 200 N, Main -> 500 E — COMPLETELY ORGANIZED!)
    fill_residential_block(64, 10, 73, 12, lot_cols=2, lot_rows=1)  # Between 400N & 300N (Main-100E)
    fill_residential_block(77, 10, 84, 12, lot_cols=2, lot_rows=1)  # Between 400N & 300N (100E-200E)
    fill_residential_block(88, 10, 91, 12, lot_cols=1, lot_rows=1)  # Between 400N & 300N (200E-300E)
    fill_residential_block(95, 10, 97, 12, lot_cols=1, lot_rows=1)  # Between 400N & 300N (300E-400E)
    fill_residential_block(101, 10, 106, 12, lot_cols=2, lot_rows=1)# Between 400N & 300N (400E-500E)
    fill_residential_block(64, 16, 73, 24, lot_cols=2, lot_rows=2)  # Between 300N & 200N (Main-100E)
    fill_residential_block(77, 16, 84, 24, lot_cols=2, lot_rows=2)  # Between 300N & 200N (100E-200E)
    fill_residential_block(88, 16, 91, 24, lot_cols=1, lot_rows=2)  # Between 300N & 200N (200E-300E)
    fill_residential_block(95, 16, 97, 24, lot_cols=1, lot_rows=2)  # Between 300N & 200N (300E-400E)
    fill_residential_block(101, 16, 107, 24, lot_cols=2, lot_rows=2)# Between 300N & 200N (400E-500E)
    fill_residential_block(109, 17, 112, 24, lot_cols=1, lot_rows=1)# East of 500E north of E 200 N

    # West Downtown Residential (100 W -> Main St, 400 N -> 200 N -> 100 N)
    fill_residential_block(19, 10, 44, 24, lot_cols=4, lot_rows=2)  # 400N-200N West
    fill_residential_block(19, 28, 44, 45, lot_cols=4, lot_rows=2)  # 200N-100N West (Hoodoo block)

    # NW Residential (500 W -> 100 W, Park Dr -> Walnut Ln -> Care Campus Dr)
    fill_residential_block(5, 21, 15, 35, lot_cols=2, lot_rows=2)   # Park Dr -> Walnut Ln
    fill_residential_block(5, 39, 15, 49, lot_cols=2, lot_rows=1)   # Walnut Ln -> Care Campus Dr

    # East Side Residential (100 E -> 400 E, 200 N -> 100 N -> Center St)
    fill_residential_block(77, 28, 84, 46, lot_cols=2, lot_rows=2)  # 200N-100N (100E-200E)
    fill_residential_block(88, 28, 91, 46, lot_cols=1, lot_rows=2)  # 200N-100N (200E-300E)
    fill_residential_block(95, 28, 97, 46, lot_cols=1, lot_rows=2)  # 200N-100N (300E-400E)
    fill_residential_block(101, 28, 106, 46, lot_cols=2, lot_rows=2)# 200N-100N (400E-500E)
    fill_residential_block(110, 28, 116, 46, lot_cols=2, lot_rows=2)# 200N-100N (500E-Tusher foothill edge!)
    # 100N -> Center St (leaving Courthouse North Satire Park cols 77..85, rows 58..63 & Grand County Library cols 100..106, rows 63..69 cleanly open!)
    fill_residential_block(77, 50, 84, 56, lot_cols=2, lot_rows=1)
    fill_residential_block(88, 50, 91, 59, lot_cols=1, lot_rows=1)
    fill_residential_block(95, 50, 97, 59, lot_cols=1, lot_rows=1)
    fill_residential_block(101, 50, 106, 56, lot_cols=2, lot_rows=1)# 400E-500E North of Rosetree Ln
    fill_residential_block(101, 60, 106, 62, lot_cols=2, lot_rows=1)# 400E-500E South of Rosetree (north of Library!)
    fill_residential_block(110, 50, 116, 56, lot_cols=2, lot_rows=1)# 500E-Tusher North of Rosetree Ln
    fill_residential_block(110, 60, 116, 68, lot_cols=2, lot_rows=1)# 500E-Tusher Rosetree -> E Center St
    fill_residential_block(120, 60, 123, 68, lot_cols=1, lot_rows=1)# Tusher-Walker north of E Center St

    # South-West Residential (500 W -> 100 W, Center St -> 100 S -> 200 S)
    fill_residential_block(5, 73, 7, 91, lot_cols=1, lot_rows=2)    # West of Orchard Park Ln
    fill_residential_block(10, 73, 15, 91, lot_cols=1, lot_rows=2)  # East of Orchard Park Ln (Spitfire/Bistro!)
    fill_residential_block(5, 95, 15, 109, lot_cols=2, lot_rows=2)  # 100S -> 200S West

    # South-East Residential (100 E -> 400 E, Center St -> 100 S -> 200 S -> 300 S; leaving Ballparks cols 88..98, rows 76..89 clear!)
    fill_residential_block(77, 73, 84, 91, lot_cols=2, lot_rows=2)  # Museum / Sheriff / Fire block
    fill_residential_block(77, 95, 84, 109, lot_cols=2, lot_rows=2) # 100S-200S (100E-200E)
    fill_residential_block(88, 95, 91, 109, lot_cols=1, lot_rows=2) # 100S-200S (200E-300E)
    fill_residential_block(95, 95, 97, 109, lot_cols=1, lot_rows=2) # 100S-200S (300E-400E)
    # NEW EXPANDED EAST MOAB NEIGHBORHOODS (400 E -> 500 E -> Tusher St -> Walker St -> Hillside Dr -> Crestview Dr -> Oak St!)
    fill_residential_block(101, 73, 106, 81, lot_cols=2, lot_rows=1)# 400E-500E Center -> Nichols
    fill_residential_block(110, 72, 116, 81, lot_cols=2, lot_rows=1)# 500E-Tusher Center -> Nichols
    fill_residential_block(120, 72, 123, 81, lot_cols=1, lot_rows=1)# Tusher-Walker Center -> Nichols
    fill_residential_block(101, 85, 106, 99, lot_cols=2, lot_rows=2)# 400E-500E Nichols -> Sundial
    fill_residential_block(110, 85, 116, 99, lot_cols=2, lot_rows=2)# 500E-Tusher Nichols -> Sundial
    fill_residential_block(120, 85, 123, 91, lot_cols=1, lot_rows=1)# Tusher-Walker Nichols -> Arches Dr
    fill_residential_block(120, 95, 123, 99, lot_cols=1, lot_rows=1)# Tusher-Walker Arches -> Sundial
    fill_residential_block(127, 95, 129, 99, lot_cols=1, lot_rows=1)# Walker-Hillside Arches -> Sundial
    fill_residential_block(101, 103, 106, 109, lot_cols=2, lot_rows=1)# 400E-500E Sundial -> Locust
    fill_residential_block(110, 103, 116, 109, lot_cols=2, lot_rows=1)# 500E-Tusher Sundial -> Locust
    fill_residential_block(120, 103, 123, 109, lot_cols=1, lot_rows=1)# Tusher-Walker Sundial -> Locust (LDS Chapel block!)
    fill_residential_block(127, 103, 129, 109, lot_cols=1, lot_rows=1)# Walker-Hillside Sundial -> Locust
    fill_residential_block(133, 103, 135, 109, lot_cols=1, lot_rows=1)# Hillside-Crestview north of Locust Ln
    # Walker Subdivision south of Locust Ln -> Oak St (Tusher -> Walker -> Hillside -> Crestview, cleanly north of Mill Creek!)
    fill_residential_block(120, 113, 123, 120, lot_cols=1, lot_rows=2)# Tusher-Walker Locust -> Oak St
    fill_residential_block(127, 113, 129, 120, lot_cols=1, lot_rows=2)# Walker-Hillside Locust -> Oak St
    fill_residential_block(133, 113, 135, 120, lot_cols=1, lot_rows=2)# Hillside-Crestview Locust -> Oak St

    # -----------------------------------------------------------------
    # B. STREETS, NEW UGRC SIDE STREETS, ALLEYS, PARKING LOTS & CUL-DE-SACS
    # -----------------------------------------------------------------
    # 1. Primary Downtown Arteries & Commercial Collectors (cls = 1 -> brick walks & ADA corners!)
    # Main Street (3 tiles wide: cols 53..55 -> x: 936..984, center 960.0! From 400 N row 8 -> 300 S row 119!)
    paint_road_rect(53, 8, 55, 119, cls=1, orient=1)
    # W/E Center Street (2 tiles wide commercial rows 70..71 from Shields Ln col 8 -> 500 E col 108 past Grand County Library!)
    paint_road_rect(8, 70, 108, 71, cls=1, orient=2)
    # Residential E Center St continuation east of 500 E -> Walker St (row 70, cols 109..125!)
    paint_road_rect(109, 70, 125, 70, cls=2, orient=2)
    # W/E 100 North (1 tile wide: row 48 -> y: 1192..1208, center 1200! Commercial 100 W -> 400 E, then residential east to Tusher St col 118 -> EMS hill!)
    paint_road_rect(17, 48, 99, 48, cls=1, orient=2)
    paint_road_rect(100, 48, 118, 48, cls=2, orient=2)
    # W/E 100 South (1 tile wide: row 93 -> y: 1912..1928, center 1920! From 500 W col 3 -> 400 E col 99!)
    paint_road_rect(3, 93, 99, 93, cls=1, orient=2)
    # N/S 100 West (1 tile wide: col 17 -> x: 360..376, center 368! From row 7 above 400 N -> row 93 100 S!)
    paint_road_rect(17, 7, 17, 93, cls=1, orient=1)

    # 2. Secondary Collectors & REAL UGRC Neighborhood Streets (cls = 2 -> concrete walk + lush grass verge!)
    # W/E 400 North (row 8 -> y: 552..568, center 560.0 exact! Extends east past 400 E to col 106 cul-de-sac!)
    paint_road_rect(3, 8, 106, 8, cls=2, orient=2)
    # NEW UGRC: E 300 North (row 14 -> y: 648..664, center 656! Main St east through NE Moab to col 107 cul-de-sac!)
    paint_road_rect(56, 14, 107, 14, cls=2, orient=2)
    # W/E 200 North (row 26 -> y: 840..856, center 848! From 100 W east past 500 E to col 112 cul-de-sac!)
    paint_road_rect(17, 26, 112, 26, cls=2, orient=2)
    # Park Dr (row 19 -> y: 728..744, 500 W -> 100 W)
    paint_road_rect(3, 19, 17, 19, cls=2, orient=2)
    # NEW UGRC: Walnut Ln (row 37 -> y: 1016..1032, 500 W -> 100 W!)
    paint_road_rect(3, 37, 17, 37, cls=2, orient=2)
    # Care Campus Dr (row 51 -> y: 1240..1256, 500 W -> Hospital entry col 12)
    paint_road_rect(3, 51, 12, 51, cls=2, orient=2)
    # NEW UGRC: Opal Ave (col 8, rows 2..8) & Mi Vida Dr (col 31, rows 1..8) north of W 400 N!
    paint_road_rect(8, 3, 8, 8, cls=2, orient=1)
    paint_road_rect(31, 1, 31, 8, cls=2, orient=1)
    # NEW UGRC: Shields Ln (col 8, rows 59..70) & Orchard Park Ln (col 8, rows 71..93) connecting Williams Way & W Center St!
    paint_road_rect(8, 59, 8, 93, cls=2, orient=1)
    # N/S 500 W (col 3 -> x: 136..152, center 144! Rows 0..111)
    paint_road_rect(3, 0, 3, 111, cls=2, orient=1)
    # N/S 100 E (col 75 -> x: 1288..1304! Extended north to E 400 N row 8, down to Mill Creek row 97, plus South 100 E rows 116..135!)
    paint_road_rect(75, 8, 75, 97, cls=2, orient=1)
    paint_road_rect(75, 116, 75, 135, cls=2, orient=1)
    # NEW UGRC: Robertson Ln (row 38, cols 66..75 branching west off N 100 E!)
    paint_road_rect(66, 38, 75, 38, cls=2, orient=2)
    # N/S 200 E (col 86 -> x: 1464..1480! Extended north to E 400 N row 8, down to 300 S row 119!)
    paint_road_rect(86, 8, 86, 119, cls=2, orient=1)
    # N/S 300 E (col 93 -> x: 1576..1592! Extended north to E 400 N row 8 -> Center St row 70; resumes south of 100 S row 93 -> 300 S row 119!)
    paint_road_rect(93, 8, 93, 70, cls=2, orient=1)
    paint_road_rect(93, 93, 93, 119, cls=2, orient=1)
    # N/S 400 E (col 99 -> x: 1672..1688! Extended north to E 400 N row 8 -> Mill Creek Dr row 124!)
    paint_road_rect(99, 8, 99, 124, cls=2, orient=1)
    # W/E 200 South / FULL UGRC LOCUST LN (row 111 -> y: 2200..2216! West 500 W -> Mill Creek footbridge -> resumes col 76 -> ALL the way east past 400 E, Bowen Cir, Tusher, Walker, Hillside to Crestview Dr col 137!)
    paint_road_rect(3, 111, 73, 111, cls=2, orient=2)
    paint_road_rect(76, 111, 137, 111, cls=2, orient=2)
    # W/E 300 South (row 119 -> y: 2328..2344! Col 41 -> 400 E col 99!)
    paint_road_rect(41, 119, 99, 119, cls=2, orient=2)
    # NEW UGRC: Grand Ave (row 123 -> y: 2392..2408, S 100 E col 75 -> High School Parking col 82!)
    paint_road_rect(75, 123, 82, 123, cls=2, orient=2)
    # Uranium Ave (row 135 -> y: 2584..2600, cleanly meeting east side of diagonal South Main US-191 at col 63 -> S 100 E col 75!)
    paint_road_rect(63, 135, 75, 135, cls=2, orient=2)

    # REAL UGRC EXPANDED EAST MOAB STREET NETWORK (500 E, Rosetree, Nichols, Arches Dr, Sundial, Bowen Cir, Tusher St, Walker St, Hillside Dr, Crestview Dr & Oak St!)
    paint_road_rect(108, 26, 108, 115, cls=2, orient=1)   # 500 East -> Bowen Cir (E 200 N down past Library & Locust Ln!)
    paint_road_rect(118, 48, 118, 122, cls=2, orient=1)   # Tusher St (E 100 N down to Oak St!)
    paint_road_rect(125, 70, 125, 122, cls=2, orient=1)   # Walker St (E Center St down to Oak St!)
    paint_road_rect(131, 93, 131, 122, cls=2, orient=1)   # Hillside Dr (Arches Dr south to Oak St!)
    paint_road_rect(137, 101, 137, 122, cls=2, orient=1)  # Crestview Dr (Eastern valley foothill street!)
    paint_road_rect(99, 58, 118, 58, cls=2, orient=2)     # Rosetree Ln (400 E -> 500 E -> Tusher St!)
    paint_road_rect(99, 83, 125, 83, cls=2, orient=2)     # Nichols Ln (400 E -> 500 E -> Tusher -> Walker St!)
    paint_road_rect(118, 93, 131, 93, cls=2, orient=2)    # Arches Dr (Tusher -> Walker -> Hillside Dr!)
    paint_road_rect(99, 101, 137, 101, cls=2, orient=2)   # Sundial Dr (400 E -> 500 E -> Tusher -> Walker -> Hillside -> Crestview!)
    paint_road_rect(118, 122, 141, 122, cls=2, orient=2)  # Oak St (Tusher -> Walker -> Hillside -> Crestview -> Mill Creek Dr / Sand Flats Rd!)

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
            if 88 <= c <= 98 and 76 <= r <= 89:
                continue
            if 6 <= c <= 16 and 9 <= r <= 18:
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
                        set_c(c, r, 63 if (c == 52 and r in (20, 32, 42, 57, 63, 77, 87, 108)) else 17)
                    elif w_r:
                        set_c(c, r, 64 if (c == 56 and r in (20, 32, 42, 57, 63, 77, 87, 108)) else 18)
                    elif s_r:
                        # E Center St north edge (east of Main St -> 200 E) gets dual-purpose raised brick walk + recessed angled bay!
                        if r == 69 and (58 <= c <= 73 or 77 <= c <= 84):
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

    # 2. Stamp 7 Seamless Symmetric Open-Throat Landscaped Cul-de-Sacs (dead-centered on incoming East Moab foothills street ends!)
    east_culdesacs = [
        (107, 8),   # E 400 North foothill cul-de-sac!
        (108, 14),  # E 300 North foothill cul-de-sac!
        (113, 26),  # E 200 North foothill cul-de-sac!
        (126, 70),  # E Center St east rim cul-de-sac!
        (132, 93),  # Arches Dr foothill cul-de-sac!
        (138, 111), # Locust Ln / Crestview Dr foothill cul-de-sac!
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

    # Topaz Cir North cul-de-sac dead-centered on Opal Ave (col 8, rows 1..2, open south throat into row 3!)
    for dr in (0, 1):
        for dc in (-1, 0, 1):
            if in_bounds(8 + dc, 1 + dr) and curbs[1 + dr][8 + dc] in (33, 34, 35, 36, 37, 38, 39, 40):
                curbs[1 + dr][8 + dc] = 0
    ntids = [87, 88, 89, 90, 91, 92]
    k = 0
    for dr in (0, 1):
        for dc in (-1, 0, 1):
            set_s(8 + dc, 1 + dr, ntids[k])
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
                if c == 54 and r in (26, 48, 70, 93, 111):
                    set_m(c, r, 16)
                continue
            # Main St double-yellow center + turn arrows + storm grates
            if c == 54 and 9 <= r <= 118:
                set_m(c, r, 6)
            elif c == 53 and r in (45, 67, 90):
                set_m(c, r, 47)  # southbound white lane arrow
            elif c == 55 and r in (51, 74, 96):
                set_m(c, r, 32)  # northbound white lane arrow
            elif c == 53 and r in (22, 38, 60, 82, 104):
                set_m(c, r, 31)  # west gutter storm grate
            elif c == 55 and r in (22, 38, 60, 82, 104):
                set_m(c, r, 30)  # east gutter storm grate
            # Center St horizontal dashed yellow centerline (2-tile bottom edge up to 500 E col 108, 1-tile centered east of 500 E!)
            elif r == 70 and dmask == 2 and c <= 108 and c % 2 == 0:
                set_m(c, r, 8)
            elif r == 70 and dmask == 2 and c > 108 and c % 2 == 0:
                set_m(c, r, 9)
            # Single-tile collector center dashes
            elif dmask == 2 and r in (8, 14, 26, 48, 58, 83, 93, 101, 111, 119, 122) and c % 2 == 0:
                set_m(c, r, 9)
            elif dmask == 1 and c in (3, 17, 75, 86, 93, 99, 108, 118, 125, 131, 137) and r % 2 == 0:
                set_m(c, r, 7)

    # 4-Way White Zebra Crosswalks & Stop Bars at ALL Main St & Downtown Core Intersections!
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
        stamp_crosswalk_box(53, my, 55, my, add_stopbars=(my in (48, 93)))
    stamp_crosswalk_box(53, 70, 55, 71, add_stopbars=True)  # Main & Center flagship 4-way crosswalk!
    for cx in (17, 75, 86, 93, 99):
        for cy in (48, 93):
            if cx == 93 and cy == 93:
                continue
            stamp_crosswalk_box(cx, cy, cx, cy, add_stopbars=False)
        stamp_crosswalk_box(cx, 70, cx, 71, add_stopbars=False)

    # -----------------------------------------------------------------
    # D. REAL UGRC TERRACOTTA BRICK ALLEYS & CIVIC SERVICE DRIVES + CURB-CUT APRONS!
    # -----------------------------------------------------------------
    # 1. MAIN STREET ALLEYWAY (N-S brick alley behind East Main St: col 71, rows 50..68 + curb cuts at E 100 N & E Center St!)
    for r in range(50, 69):
        set_s(71, r, 49)
        set_c(71, r, 0)
    set_c(71, 49, 27)  # lowered curb cut into E 100 N!
    set_c(71, 69, 26)  # lowered curb cut into E Center St!

    # 2. COUNTY SEAT & CITY CENTER Civic Service Drive (E-W brick service alley behind Gym & City Hall: row 61, cols 88..97!)
    for c in range(88, 98):
        if c == 93:
            continue
        set_s(c, 61, 50)
        set_c(c, 61, 0)
    set_c(87, 61, 29)  # curb cut into N 200 E
    set_c(92, 61, 28)  # curb cut into N 300 E
    set_c(94, 61, 29)
    set_c(98, 61, 28)  # curb cut into N 400 E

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

    # 3a. MUNICIPAL PARKING — Downtown Free Parking & EV Hub (cols 20..32, rows 77..84) + Curb Cuts to W Center St & N 100 W!
    paint_parking_lot(20, 77, 32, 84, has_ev=True, has_island=True)
    # North entrance apron up to W Center St (col 28, rows 72..76) — clear of Free Parking building (x=458 -> col 23)!
    set_c(28, 72, 27)  # lowered curb-cut apron at W Center St south curb!
    for r in range(73, 77):
        set_s(28, r, 3)
    # West entrance apron to N 100 W (row 80, cols 18..19)!
    set_c(18, 80, 29)
    set_s(19, 80, 4)

    # 3b. Shared NE Commercial Rear Lot (cols 63..70, rows 55..61) + direct link into Main Street Alleyway (col 71)!
    paint_parking_lot(63, 55, 70, 61, has_ev=False, has_island=False)
    set_s(71, 58, 4)  # smooth driveway entry right off Main Street Alleyway!

    # 3c. SE Center St Rear Parking Court (cols 63..73, rows 79..83) + Curb Cut directly into S 100 E (col 74)!
    paint_parking_lot(63, 79, 73, 83, has_ev=False, has_island=True)
    set_c(74, 81, 28)  # lowered curb cut directly into S 100 E!
    # Also brick rear service alley connecting SE lot south to E 100 S (col 65, rows 84..91 + curb cut at row 92!)
    for r in range(84, 92):
        set_s(65, r, 49)
        set_c(65, r, 0)
    set_c(65, 92, 26)

    # 3d. NE 100 N-200 N Hotel Parking Lot (cols 63..73, rows 29..33) + Curb Cut into N 100 E (col 74)!
    paint_parking_lot(63, 29, 73, 33, has_ev=False, has_island=False)
    set_c(74, 31, 28)

    # 3e. SW Resort Inn Guest Lot (cols 38..45, rows 103..107) cleanly south of Mill Creek!
    paint_parking_lot(38, 103, 45, 107, has_ev=False, has_island=False)

    # -----------------------------------------------------------------
    # E. RESIDENTIAL HOME DRIVEWAY APRONS (Connecting neighborhood homes directly to streets!)
    # -----------------------------------------------------------------
    # Pairs of (col, curb_row, home_row, dir) where residential driveways cut cleanly through the sidewalk+verge!
    home_driveways = [
        # NE Moab along E 400 N (row 9 south curb) & E 300 N (row 13 north curb, row 15 south curb) & E 200 N (row 25 north curb)
        (66, 9, 10, 'n'), (71, 9, 10, 'n'), (79, 9, 10, 'n'), (82, 9, 10, 'n'), (89, 9, 10, 'n'), (96, 9, 10, 'n'),
        (66, 15, 16, 'n'), (71, 15, 16, 'n'), (79, 15, 16, 'n'), (82, 15, 16, 'n'), (89, 15, 16, 'n'), (96, 15, 16, 'n'),
        (66, 25, 24, 's'), (71, 25, 24, 's'), (79, 25, 24, 's'), (82, 25, 24, 's'), (89, 25, 24, 's'), (96, 25, 24, 's'),
        # North of E 400 N (row 7 north curb)
        (65, 7, 6, 's'), (70, 7, 6, 's'), (79, 7, 6, 's'), (83, 7, 6, 's'), (89, 7, 6, 's'), (96, 7, 6, 's'), (103, 7, 6, 's'),
        # West Downtown along W 400 N & W 200 N
        (24, 9, 10, 'n'), (31, 9, 10, 'n'), (38, 9, 10, 'n'),
        (24, 25, 24, 's'), (31, 25, 24, 's'), (38, 25, 24, 's'),
        (24, 27, 28, 'n'), (31, 27, 28, 'n'), (38, 27, 28, 'n'),
        # NW Moab along Park Dr & Walnut Ln
        (7, 20, 21, 'n'), (12, 20, 21, 'n'), (7, 36, 35, 's'), (12, 36, 35, 's'), (7, 38, 39, 'n'), (12, 38, 39, 'n'),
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
        (960, 2010), (790, 2012), (605, 2014), (425, 2002), (280, 1988),
        (144, 1978), (66, 1966),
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
    # 1. North US-191 diagonal flowing seamlessly into Main St & W/E 400 N (clear row 7 curb bar across cols 51..56!)
    for c in range(51, 57):
        set_c(c, 7, 0)
        set_c(c, 6, 0)
    # 2. South US-191 diagonal flowing seamlessly out of Main St south of 300 S (clear row 120 curb bar across cols 52..56!)
    for c in range(52, 57):
        set_c(c, 120, 0)
    # 3. Uranium Ave west mouth meeting diagonal US-191 South cleanly (no west overhang!)
    for c in range(61, 64):
        for r in range(134, 137):
            set_c(c, r, 0)
    # 4. Shields Ln north mouth meeting curved Williams Way cleanly
    for c in range(7, 10):
        set_c(c, 58, 0)
    # 5. S 400 E south exit rolling cleanly onto Mill Creek wooden bridge into S Mill Creek Dr
    for c in range(98, 101):
        set_c(c, 125, 0)
    # 6. W 400 N west exit toward Matheson Wetlands & S 500 W south exit toward Kane Creek Blvd
    for r in range(7, 10):
        set_c(2, r, 0)
    for c in range(2, 5):
        set_c(c, 112, 0)
    # 7. E 200 S footbridge bank edges (cols 74..75, row 111) — keep creek meadow crisp!
    set_c(74, 111, 0)
    set_c(75, 111, 0)
    # 8. Expanded East Moab outer transition mouths: E 100 N east into steep EMS Hill Spur (col 119) & Oak St east into S Mill Creek Dr / Sand Flats Rd!
    for r in range(47, 50):
        set_c(119, r, 0)
    for c in range(139, 145):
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
