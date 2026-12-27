#!/usr/bin/env python3
"""
Moab Pixelverse — Pixelorama-Compatible Multi-Frame Sprite Sheet & Palette Builder
Generates:
  1. pixelorama/moab_palette.json         (Importable 32-color Octopath/Sea-of-Stars Moab palette for Pixelorama!)
  2. src/assets/sprites/birds_animated.png  (192x160 = 6 frames x 5 guilds @ 32x32)
  3. src/assets/sprites/river_raft.png      (144x108 = 4 frames x 3 colors @ 36x36)
  4. src/assets/sprites/moab_jeep_v.png     ( 96x96  = 4 frames x 4 paints @ 24x24 — vertical Main St cruisers)
  5. src/assets/sprites/moab_jeep_4x4.png   (112x84  = 4 frames x 3 paints @ 28x28 — horizontal/angled 4x4 trail rigs)
  6. src/assets/sprites/arches_shuttle.png  (336x96  = 6 frames x 2 modes  @ 56x48 — smoking & burning shuttles!)
  7. src/assets/sprites/moab_hiker.png      ( 96x144 = 4 frames x 6 outfits @ 24x24 — 4-frame Stardew walk cycle)
  8. src/assets/sprites/moab_cyclist.png    (112x84  = 4 frames x 3 kits    @ 28x28 — 4-frame pedaling MTB rider)

Every PNG sheet is a uniform horizontal strip grid that opens cleanly in Pixelorama
(File -> Open -> Import as Spritesheet with the frameW x frameH from src/data/spriteManifest.js)
and re-exports straight back over src/assets/sprites/ with ZERO build step!
"""

import json
import math
import os
from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SPRITE_DIR = os.path.join(ROOT, 'src', 'assets', 'sprites')
PXO_DIR = os.path.join(ROOT, 'pixelorama')
os.makedirs(SPRITE_DIR, exist_ok=True)
os.makedirs(PXO_DIR, exist_ok=True)

OUTLINE = '#2a1830'  # Selective hue-shifted royal-plum pixel-art outline (Octopath II / Sea of Stars!)

MOAB_PALETTE_32 = [
    '#2a1830', '#45203f', '#6b2945', '#9c383a', '#c7533b', '#df7547', '#f2a663', '#ffebb5',
    '#1f3a52', '#2b6f8f', '#38a3b8', '#6ed3de', '#c4f5f5', '#204a32', '#3d7a47', '#6cb85c',
    '#a3de76', '#4e4856', '#675f6b', '#a89f96', '#e6d8be', '#fff8e8', '#c83e2b', '#e63946',
    '#f0b429', '#ffd966', '#2a9d8f', '#457b9d', '#6a4c93', '#d97b38', '#8c4e38', '#5c311b',
]


def export_pixelorama_palette():
    pal = {
        "name": "Moab Pixelverse 32",
        "comment": "Hue-shifted Octopath II / Sea of Stars Moab desert, sandstone, water & town palette.",
        "width": 8,
        "height": 4,
        "colors": [{"data": c, "index": i} for i, c in enumerate(MOAB_PALETTE_32)],
    }
    path = os.path.join(PXO_DIR, 'moab_palette.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(pal, f, indent=2)
    print(f"Saved Pixelorama palette: {path}")


def px(d, x, y, col):
    d.point((int(x), int(y)), fill=col)


def box(d, x, y, w, h, col):
    if w > 0 and h > 0:
        d.rectangle((int(x), int(y), int(x + w - 1), int(y + h - 1)), fill=col)


def obox(d, x, y, w, h, fill, out=OUTLINE):
    if w > 0 and h > 0:
        d.rectangle((int(x), int(y), int(x + w - 1), int(y + h - 1)), fill=fill, outline=out)


def add_outline(im, outline_col=OUTLINE):
    """Crisp 1px selective 4-neighbor pixel-art outline around non-transparent pixels."""
    w, h = im.size
    src = im.load()
    out = im.copy()
    dst = out.load()
    # Parse hex color
    oc = (int(outline_col[1:3], 16), int(outline_col[3:5], 16), int(outline_col[5:7], 16), 255)
    for y in range(h):
        for x in range(w):
            if src[x, y][3] == 0:
                for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                    nx, ny = x + dx, y + dy
                    if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3] > 200:
                        dst[x, y] = oc
                        break
    return out


# =====================================================================
# 1. ANIMATED MOAB BIRDS (6 frames x 5 guilds @ 32x32)
#    Row 0: Raptor (Red-tailed Hawk / Eagle)
#    Row 1: Waterbird (Great Blue Heron / Egret)
#    Row 2: Corvid (Common Raven / Scrub-Jay)
#    Row 3: Owl (Canyon / Great Horned Owl)
#    Row 4: Songbird (Western Bluebird / Desert Finch)
# =====================================================================
def build_birds_sheet():
    fw, fh = 32, 32
    cols, rows = 6, 5
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    # 6-frame smooth wingbeat heights (inner wing dy, mid wing dy, wingtip dy, body bob)
    cycle_raptor = [(-2, -5, -7, 1), (-1, -3, -4, 0), (0, 0, -1, 0), (1, 3, 5, -1), (1, 4, 6, -1), (0, 1, 1, 0)]
    cycle_heron  = [(-2, -5, -6, 1), (-1, -2, -3, 0), (0, 1, 2, 0),  (1, 4, 6, -1), (1, 3, 4, -1), (0, -1, -2, 0)]
    cycle_corvid = [(-2, -4, -6, 1), (0, -1, -2, 0),  (1, 3, 5, -1), (1, 4, 5, -1), (0, 1, 1, 0),  (-1, -3, -4, 0)]
    cycle_owl    = [(-1, -4, -5, 1), (-1, -2, -2, 0), (0, 0, 1, 0),  (1, 3, 4, -1), (1, 2, 3, 0),  (0, -1, -2, 0)]
    cycle_song   = [(-2, -4, -5, 1), (0, 0, 1, 0),    (1, 3, 4, -1), (0, -1, -2, 0),(-2, -4, -5, 1),(1, 2, 3, -1)]

    specs = [
        # (cycle, body, wing_hi, wing_mid, wing_tip, tail, beak, span, style)
        (cycle_raptor, '#6e341f', '#b86234', '#8f4424', '#3c1e16', '#d95d32', '#ffd166', 12, 'raptor'),
        (cycle_heron,  '#dce6f2', '#ffffff', '#8fa8c2', '#496480', '#7089a3', '#f0a63a', 12, 'waterbird'),
        (cycle_corvid, '#1f253b', '#4d6eb5', '#2e3c66', '#161929', '#1b2033', '#3d455e', 11, 'corvid'),
        (cycle_owl,    '#8a6646', '#e6cfad', '#b8946e', '#593e29', '#a6825c', '#ffd166', 11, 'owl'),
        (cycle_song,   '#3b82c4', '#72b5eb', '#2a5f96', '#1f3b5c', '#21456e', '#f5b841',  8, 'songbird'),
    ]

    for row_idx, (cyc, body, whi, wmid, wtip, tail, beak, span, style) in enumerate(specs):
        for f_idx, (dy1, dy2, dy3, bob) in enumerate(cyc):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            cx, cy = 16, 16 + bob

            # Tail feathers (facing right -> tail left!)
            if style == 'raptor':
                # Fanned russet red-tailed hawk tail!
                box(d, cx - 8, cy - 1, 4, 4, tail)
                px(d, cx - 9, cy - 1, whi)
                px(d, cx - 9, cy + 2, whi)
                box(d, cx - 8, cy, 2, 2, '#b84222')
            elif style == 'waterbird':
                # Long trailing heron legs!
                box(d, cx - 10, cy + 1, 6, 1, '#5a4a38')
                box(d, cx - 7, cy, 3, 2, tail)
            elif style == 'corvid':
                # Wedge raven tail
                box(d, cx - 8, cy, 4, 3, tail)
                px(d, cx - 9, cy + 1, wtip)
            elif style == 'owl':
                box(d, cx - 7, cy, 3, 3, tail)
            else:
                # Forked desert songbird tail
                px(d, cx - 6, cy - 1, tail)
                px(d, cx - 7, cy - 1, tail)
                px(d, cx - 6, cy + 1, tail)
                px(d, cx - 7, cy + 1, tail)

            # Back wing (upper/farther perspective wing)
            if style == 'songbird':
                box(d, cx - 3, cy - 2 + dy1, 5, 2, wmid)
                box(d, cx - 5, cy - 2 + dy2, 4, 2, whi)
                px(d, cx - 6, cy - 2 + dy3, wtip)
            else:
                # Sweeping back wing curving upward-left
                box(d, cx - 3, cy - 2 + dy1, 6, 3, wmid)
                box(d, cx - 7, cy - 2 + dy2, 5, 3, whi)
                box(d, cx - 10, cy - 2 + dy3, 4, 2, wtip)
                if style == 'raptor':
                    # Fingered primary feathers at soaring wingtip!
                    px(d, cx - 11, cy - 2 + dy3, wtip)
                    px(d, cx - 10, cy - 3 + dy3, wtip)

            # Torso + shaded belly + sunlit back
            if style == 'songbird':
                box(d, cx - 4, cy - 1, 7, 4, body)
                box(d, cx - 3, cy - 1, 5, 1, whi)
                box(d, cx - 2, cy + 2, 4, 1, '#e89548')  # Western Bluebird rust breast!
                box(d, cx + 2, cy - 2, 3, 3, body)
                box(d, cx + 5, cy - 1, 2, 1, beak)
                px(d, cx + 3, cy - 1, '#fff8e8')
            elif style == 'waterbird':
                box(d, cx - 5, cy - 1, 9, 4, body)
                box(d, cx - 4, cy - 1, 7, 1, whi)
                # Graceful S-curved heron neck + crest + long bill
                box(d, cx + 3, cy - 2, 3, 3, body)
                box(d, cx + 5, cy - 3, 3, 2, whi)
                px(d, cx + 4, cy - 4, wtip)  # plume
                box(d, cx + 8, cy - 3, 4, 1, beak)
                px(d, cx + 6, cy - 3, '#2a1830')
            elif style == 'owl':
                box(d, cx - 4, cy - 2, 8, 5, body)
                box(d, cx - 3, cy - 2, 6, 2, whi)
                box(d, cx + 3, cy - 3, 4, 4, whi)  # facial disc
                px(d, cx + 3, cy - 4, body)        # ear tuft
                px(d, cx + 5, cy - 2, '#ffd166')   # bright golden owl eye
                px(d, cx + 7, cy - 1, beak)
            else:
                box(d, cx - 5, cy - 1, 10, 4, body)
                box(d, cx - 4, cy - 1, 8, 1, whi)
                box(d, cx + 4, cy - 2, 4, 3, body)
                box(d, cx + 8, cy - 1, 2, 2, beak)
                px(d, cx + 6, cy - 1, '#fff8e8')

            # Front wing (nearer wing with crisp feather banding & sunlit leading edge)
            if style == 'songbird':
                box(d, cx - 2, cy + dy1, 5, 2, whi)
                box(d, cx - 1, cy + dy2, 5, 2, wmid)
                box(d, cx + 2, cy + dy3, 3, 1, wtip)
            else:
                box(d, cx - 2, cy + dy1, 6, 3, whi)
                box(d, cx + 1, cy + dy2, 6, 3, wmid)
                box(d, cx + 5, cy + dy3, 5, 2, wtip)
                if style == 'raptor':
                    px(d, cx + 10, cy + dy3, wtip)
                    px(d, cx + 9, cy + 1 + dy3, wtip)

            tile = add_outline(tile, OUTLINE)
            sheet.paste(tile, (f_idx * fw, row_idx * fh))

    path = os.path.join(SPRITE_DIR, 'birds_animated.png')
    sheet.save(path)
    print(f"Saved animated birds sheet: {path} ({sheet.size})")


# =====================================================================
# 2. COLORADO RIVER WHITEWATER RAFT (4 frames x 3 colors @ 36x36)
#    Oriented facing LEFT->RIGHT (mapEngine rotates to river tangent!)
# =====================================================================
def build_raft_sheet():
    fw, fh = 36, 36
    cols, rows = 4, 3
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))
    palettes = [
        ('#f4b429', '#ffe07d', '#b87616'),  # Moab Gold Expedition Raft
        ('#e63946', '#ff7b82', '#9e1c28'),  # Canyon Crimson Raft
        ('#38a3d4', '#8ce0ff', '#1d688f'),  # Turquoise River Raft
    ]
    # 4-frame oar sweep angles & splash positions
    oar_dx = [-3, 0, 3, 1]
    oar_len = [7, 8, 7, 5]

    for r_idx, (base, hi, sh) in enumerate(palettes):
        for f_idx in range(cols):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            cx, cy = 17, 18
            odx = oar_dx[f_idx]
            olen = oar_len[f_idx]
            bob = 1 if f_idx in (1, 2) else 0

            # Trailing frothy whitewater V-wake (animated pulsing!)
            wake_off = f_idx % 2
            box(d, cx + 11, cy - 4 + bob, 4 + wake_off, 2, (235, 253, 255, 190))
            box(d, cx + 11, cy + 2 + bob, 4 + wake_off, 2, (235, 253, 255, 190))
            box(d, cx + 15, cy - 1 + bob, 3, 2, (210, 248, 255, 150))

            # Rounded inflatable raft pontoon body (no boxy rectangle!)
            d.rounded_rectangle((cx - 12, cy - 7 + bob, cx + 11, cy + 6 + bob), radius=5, fill=base)
            # Inner shadow floor
            d.rounded_rectangle((cx - 8, cy - 4 + bob, cx + 7, cy + 3 + bob), radius=2, fill='#2d4a66')
            # Cross thwarts
            box(d, cx - 4, cy - 3 + bob, 2, 6, sh)
            box(d, cx + 2, cy - 3 + bob, 2, 6, sh)
            # Sunlit inflatable tube highlight & bottom shade
            box(d, cx - 9, cy - 6 + bob, 18, 2, hi)
            box(d, cx - 9, cy + 4 + bob, 18, 2, sh)
            # Perimeter grab-line dots
            for gx in (-7, -1, 5):
                px(d, cx + gx, cy - 5 + bob, '#fff4d6')
                px(d, cx + gx, cy + 4 + bob, '#fff4d6')

            # 3 Crew members with helmets & PFDs!
            # Front paddlers (top & bottom tubes)
            box(d, cx - 6, cy - 5 + bob, 4, 4, '#d93848')
            box(d, cx - 5, cy - 5 + bob, 2, 2, '#ffd966')  # helmet
            box(d, cx - 6, cy + 1 + bob, 4, 4, '#2a9d8f')
            box(d, cx - 5, cy + 2 + bob, 2, 2, '#fff4d6')  # helmet
            # Rear stern guide
            box(d, cx + 3, cy - 2 + bob, 4, 4, '#f0b429')
            box(d, cx + 4, cy - 1 + bob, 2, 2, '#e63946')

            # Animated sweeping oars + aqua splash droplets!
            # Top oar
            d.line((cx - 4, cy - 4 + bob, cx - 4 + odx, cy - 4 - olen + bob), fill='#f5deb3', width=2)
            box(d, cx - 5 + odx, cy - 5 - olen + bob, 4, 2, '#2a9d8f')
            # Bottom oar
            d.line((cx - 4, cy + 3 + bob, cx - 4 + odx, cy + 3 + olen + bob), fill='#f5deb3', width=2)
            box(d, cx - 5 + odx, cy + 2 + olen + bob, 4, 2, '#2a9d8f')

            tile = add_outline(tile, OUTLINE)
            d2 = ImageDraw.Draw(tile)
            # Crisp splash droplets on power-stroke frames (1 & 2)
            if f_idx in (1, 2):
                px(d2, cx - 6 + odx, cy - 6 - olen + bob, '#e8feff')
                px(d2, cx - 2 + odx, cy - 5 - olen + bob, '#99f7f2')
                px(d2, cx - 6 + odx, cy + 5 + olen + bob, '#e8feff')
                px(d2, cx - 2 + odx, cy + 4 + olen + bob, '#99f7f2')

            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    path = os.path.join(SPRITE_DIR, 'river_raft.png')
    sheet.save(path)
    print(f"Saved animated raft sheet: {path} ({sheet.size})")


# =====================================================================
# 3. CRUISING MOAB JEEPS (Vertical Main St 24x24 & 4x4 Horizontal 28x28)
# =====================================================================
def build_jeep_sheets():
    # 3A: Vertical Main St Cruisers (4 frames x 4 paints @ 24x24, facing SOUTH -> flipY for NORTH!)
    fw, fh = 24, 24
    paints = [
        ('#d9483b', '#ff8575', '#8c231c'),  # Crimson Rubicon
        ('#f0b429', '#ffe27a', '#a87014'),  # Mustard Overland
        ('#3b9ab0', '#8adbf0', '#1d5d70'),  # Moab Turquoise
        ('#58a346', '#9ae084', '#2e6325'),  # Sage Wrangler
    ]
    sheet = Image.new('RGBA', (fw * 4, fh * len(paints)), (0, 0, 0, 0))
    for r_idx, (base, hi, sh) in enumerate(paints):
        for f_idx in range(4):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            bob = 1 if f_idx in (1, 3) else 0
            # Knobby 4x4 tires (animated tread shimmer!)
            tread = '#4e4856' if f_idx % 2 == 0 else '#362e3d'
            for wy in (4, 14):
                box(d, 4, wy, 3, 5, '#241b29')
                px(d, 5, wy + (f_idx % 3), tread)
                box(d, 17, wy, 3, 5, '#241b29')
                px(d, 18, wy + ((f_idx + 1) % 3), tread)
            # Jeep chassis & hood (facing South)
            box(d, 6, 3 + bob, 12, 16, base)
            box(d, 7, 3 + bob, 10, 2, hi)
            box(d, 6, 17 + bob, 12, 2, sh)
            # Rear spare tire mounted on tailgate (top edge)
            box(d, 9, 1 + bob, 6, 3, '#2d2433')
            box(d, 10, 2 + bob, 4, 1, '#5d5564')
            # Cab roof & roof-rack gear (roll cage + surf/recovery boards)
            box(d, 7, 5 + bob, 10, 7, sh)
            box(d, 8, 6 + bob, 8, 5, '#3b2e3d')
            box(d, 8, 6 + bob, 3, 4, '#e06a41')  # orange Maxtrax recovery boards!
            # Slanted windshield with desert sky reflection
            box(d, 7, 12 + bob, 10, 3, '#6ed3de')
            box(d, 8, 12 + bob, 4, 1, '#e8feff')
            # Hood & headlights (bottom edge facing South)
            box(d, 7, 15 + bob, 10, 3, hi)
            box(d, 7, 18 + bob, 2, 2, '#fff5b8')
            box(d, 15, 18 + bob, 2, 2, '#fff5b8')
            tile = add_outline(tile, OUTLINE)
            # Subtle exhaust / dust puff behind Jeep (top)
            d2 = ImageDraw.Draw(tile)
            if f_idx in (0, 2):
                px(d2, 14, 0, (230, 200, 168, 140))
            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    p1 = os.path.join(SPRITE_DIR, 'moab_jeep_v.png')
    sheet.save(p1)
    print(f"Saved vertical Jeep sheet: {p1} ({sheet.size})")

    # 3B: Side/3-Quarter 4x4 Trail Crawlers (4 frames x 3 paints @ 28x28 — facing RIGHT, flipX for LEFT!)
    fw2, fh2 = 28, 28
    paints4 = [
        ('#e63946', '#ff808a', '#961c28'),  # Hell's Revenge Red Wrangler
        ('#f0b429', '#ffe078', '#a67014'),  # Gold Overland 4x4
        ('#2a9d8f', '#72decb', '#196158'),  # Teal Desert UTV/Jeep
    ]
    sheet2 = Image.new('RGBA', (fw2 * 4, fh2 * len(paints4)), (0, 0, 0, 0))
    for r_idx, (base, hi, sh) in enumerate(paints4):
        for f_idx in range(4):
            tile = Image.new('RGBA', (fw2, fh2), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            bob = -1 if f_idx in (1, 3) else 0
            # Rear red-rock dust kick-up
            dust_x = 1 + (f_idx % 2)
            box(d, dust_x, 19, 3, 2, (230, 175, 128, 170))
            if f_idx in (1, 2):
                box(d, dust_x - 1, 17, 2, 2, (245, 200, 158, 130))
            # Lifted 4x4 body
            box(d, 6, 13 + bob, 16, 6, base)
            box(d, 7, 13 + bob, 14, 2, hi)
            box(d, 6, 17 + bob, 16, 2, sh)
            # Open roll cage & windshield
            box(d, 7, 8 + bob, 9, 5, '#3a2d40')
            box(d, 8, 9 + bob, 7, 4, '#6ed3de')
            box(d, 9, 9 + bob, 2, 2, '#e8feff')
            box(d, 7, 7 + bob, 10, 2, '#2a1830')  # roof bar
            box(d, 15, 7 + bob, 2, 2, '#fff5b8')  # LED light bar!
            # Rear spare tire
            box(d, 4, 12 + bob, 3, 6, '#2e2636')
            # Headlight & bumper
            box(d, 21, 14 + bob, 2, 2, '#fff5b8')
            box(d, 21, 17 + bob, 3, 2, '#5d5564')
            # Chunky oversized 37-inch mud tires with spinning rim glints!
            for wx in (8, 17):
                d.ellipse((wx, 17, wx + 6, 23), fill='#221a29')
                d.ellipse((wx + 2, 19, wx + 4, 21), fill='#a89f96')
                # Rotating hub pixel
                hx = wx + 2 + (1 if f_idx in (1, 2) else 0)
                hy = 19 + (1 if f_idx in (2, 3) else 0)
                px(d, hx, hy, '#fff4d6')
            tile = add_outline(tile, OUTLINE)
            sheet2.paste(tile, (f_idx * fw2, r_idx * fh2))

    p2 = os.path.join(SPRITE_DIR, 'moab_jeep_4x4.png')
    sheet2.save(p2)
    print(f"Saved 4x4 trail Jeep sheet: {p2} ({sheet2.size})")


# =====================================================================
# 4. SATIRICAL ARCHES SHUTTLE BUSES (6 frames x 2 modes @ 56x48!)
#    Row 0: Smoking broken-down hood + sputtering engine + hazard blink
#    Row 1: Engulfed in 6-frame roaring pixel flames + billowing smoke!
# =====================================================================
def build_shuttle_sheet():
    fw, fh = 56, 48
    cols, rows = 6, 2
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    for mode_idx, mode in enumerate(('smoking-hood', 'on-fire')):
        for f_idx in range(cols):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            jolt = 1 if (mode == 'smoking-hood' and f_idx in (1, 4)) else 0
            bx, by = 8, 25 + jolt

            # Ground shadow
            d.ellipse((bx - 2, 41, bx + 42, 47), fill=(42, 18, 54, 95))

            # Bus body (Moab cream & turquoise transit livery!)
            box(d, bx, by, 38, 16, '#f2e8cf')
            box(d, bx, by, 38, 3, '#fff9eb')        # roof highlight
            box(d, bx, by + 9, 38, 4, '#2a9d8f')    # transit teal stripe
            box(d, bx, by + 13, 38, 3, '#c85232')   # Moab sandstone skirt
            # Windows along bus side
            for wx in (bx + 4, bx + 11, bx + 18, bx + 25):
                box(d, wx, by + 3, 5, 5, '#4c7ea8' if mode == 'smoking-hood' else '#ff9f43')
                px(d, wx + 1, by + 4, '#c4f5f5' if mode == 'smoking-hood' else '#fff5b8')
            # Front cab windshield (right side)
            box(d, bx + 32, by + 3, 5, 6, '#6ed3de' if mode == 'smoking-hood' else '#ffd166')
            # Roof AC unit
            box(d, bx + 12, by - 3, 12, 3, '#c9c2b8')
            # Wheels
            for wx in (bx + 6, bx + 27):
                d.ellipse((wx, by + 13, wx + 7, by + 20), fill='#241b29')
                d.ellipse((wx + 2, by + 15, wx + 5, by + 18), fill='#a89f96')
            # Blinking amber hazard lights (alternating frames!)
            if f_idx % 2 == 0:
                box(d, bx - 1, by + 11, 2, 3, '#ffd166')
                box(d, bx + 37, by + 11, 2, 3, '#ffd166')

            if mode == 'smoking-hood':
                # Popped open engine hood on right nose!
                d.polygon([(bx + 35, by + 6), (bx + 43, by + 1), (bx + 45, by + 3), (bx + 37, by + 9)], fill='#df7547')
                box(d, bx + 36, by + 8, 6, 6, '#3b2e3d')  # exposed steaming radiator
                # 6-frame billowing steam & dark smoke puffs curling upward!
                for k in range(3):
                    prog = ((f_idx + k * 2) % 6) / 5.0
                    sx = int(bx + 40 + math.sin(prog * 4 + k) * 3 - prog * 4)
                    sy = int(by + 4 - prog * 18)
                    rad = 3 + int(prog * 3.5)
                    col = '#d6d2cc' if k != 1 else '#8d8694'
                    d.ellipse((sx - rad, sy - rad, sx + rad, sy + rad), fill=col)
                    if rad >= 4:
                        d.ellipse((sx - rad + 1, sy - rad + 1, sx + rad - 2, sy + rad - 2), fill='#f2efe9')
            else:
                # 6-frame ROARING multi-layer fire + dark rising smoke rings!
                # Charcoal smoke column rising top-left (kept comfortably inside y>=3!)
                for k in range(4):
                    prog = ((f_idx + k * 1.5) % 6) / 5.0
                    sx = int(bx + 24 - prog * 12 + math.sin(prog * 5 + k) * 2)
                    sy = int(by - 2 - prog * 13)
                    rad = 3 + int(prog * 3.5)
                    d.ellipse((sx - rad, sy - rad, sx + rad, sy + rad), fill='#473d4d' if k % 2 == 0 else '#6e6475')
                # Outer crimson-vermilion flames licking above bus roof & hood
                flame_spots = [(bx + 12, 10), (bx + 20, 14), (bx + 29, 13), (bx + 36, 11)]
                for fi, (fx, fh_base) in enumerate(flame_spots):
                    sway = int(math.sin((f_idx + fi * 1.3) * 1.05) * 2.5)
                    fh_cur = fh_base + ((f_idx + fi) % 3) * 2
                    d.polygon([(fx - 5, by + 2), (fx + sway, by - fh_cur), (fx + 5, by + 2)], fill='#d93848')
                    d.polygon([(fx - 3, by + 2), (fx + sway // 2, by - int(fh_cur * 0.72)), (fx + 3, by + 2)], fill='#ff9f1c')
                    d.polygon([(fx - 2, by + 2), (fx, by - int(fh_cur * 0.42)), (fx + 2, by + 2)], fill='#fff5b8')
                # Flying bright ember sparks!
                ex1 = bx + 16 + ((f_idx * 5) % 22)
                ey1 = by - 12 - (f_idx % 4) * 2
                px(d, ex1, ey1, '#fff5b8')
                px(d, ex1 - 7, ey1 + 4, '#ff9f1c')

            tile = add_outline(tile, OUTLINE)
            sheet.paste(tile, (f_idx * fw, mode_idx * fh))

    path = os.path.join(SPRITE_DIR, 'arches_shuttle.png')
    sheet.save(path)
    print(f"Saved animated Arches shuttle sheet: {path} ({sheet.size})")


# =====================================================================
# 5. LIVING MOAB HIKERS & TOWNSFOLK (4-frame walk cycle x 6 outfits @ 24x24)
# =====================================================================
def build_hiker_sheet():
    fw, fh = 24, 24
    outfits = [
        ('#e06a41', '#f5d0a9', '#d9b478', '#4d8a4b', '#3a4f6b'),  # Terracotta desert hiker w/ sunhat & green pack
        ('#2f8f9d', '#f0c4a0', '#3b2416', '#c85232', '#473c4f'),  # Teal Moab local w/ brown hair & canyon pack
        ('#f0b429', '#f5d0a9', '#b84222', '#3b6ea5', '#3d4f5c'),  # Gold visor tourist w/ blue daypack
        ('#6a4c93', '#e8ba96', '#6b3e26', '#d49a62', '#384259'),  # Violet stroller w/ tan pack
        ('#4d8a4b', '#f2cca8', '#f2e0c4', '#8c4e38', '#4a3d34'),  # Ranger green hiker w/ straw hat
        ('#d9483b', '#f0c4a0', '#2e1c14', '#f0b429', '#2f3d4c'),  # Crimson trail runner
    ]
    sheet = Image.new('RGBA', (fw * 4, fh * len(outfits)), (0, 0, 0, 0))
    # 4-frame Stardew walk cycle (boots lift cleanly off ground shadow — zero stray pixel below!)
    walk = [(-1, 0, 1, -1, 0), (0, 0, 0, 0, -1), (0, -1, -1, 1, 0), (0, 0, 0, 0, -1)]

    for r_idx, (shirt, skin, hat, pack, pants) in enumerate(outfits):
        for f_idx, (ll, rl, la, ra, bob) in enumerate(walk):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            cx, by = 12, 19 + bob

            # Backpack peeking cleanly behind shoulders
            box(d, cx - 5, by - 9, 10, 6, pack)
            # Striding legs & boots!
            box(d, cx - 3, by - 3 + ll, 2, 4, pants)
            box(d, cx - 3, by + ll, 2, 2, '#5c311b')
            box(d, cx + 1, by - 3 + rl, 2, 4, pants)
            box(d, cx + 1, by + rl, 2, 2, '#5c311b')
            # Torso shirt + sunlit shoulder highlight
            box(d, cx - 3, by - 9, 6, 6, shirt)
            box(d, cx - 2, by - 9, 4, 2, '#fff4d6' if r_idx == 2 else shirt)
            # Swinging arms
            box(d, cx - 5, by - 8 + la, 2, 4, shirt)
            px(d, cx - 5, by - 4 + la, skin)
            box(d, cx + 3, by - 8 + ra, 2, 4, shirt)
            px(d, cx + 4, by - 4 + ra, skin)
            # Head + face
            box(d, cx - 3, by - 14, 6, 5, skin)
            px(d, cx - 1, by - 11, '#2a1830')
            px(d, cx + 1, by - 11, '#2a1830')
            # Sunhat / cap / hair
            box(d, cx - 4, by - 15, 8, 2, hat)
            box(d, cx - 3, by - 16, 6, 2, hat)

            tile = add_outline(tile, OUTLINE)
            # Soft contact shadow under boots
            d2 = ImageDraw.Draw(tile)
            d2.ellipse((cx - 5, 20, cx + 5, 23), fill=(42, 18, 54, 75))
            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    path = os.path.join(SPRITE_DIR, 'moab_hiker.png')
    sheet.save(path)
    print(f"Saved animated hiker sheet: {path} ({sheet.size})")


# =====================================================================
# 6. PEDALING MOAB MOUNTAIN BIKER (4 frames x 3 kits @ 28x28 — facing RIGHT!)
# =====================================================================
def build_cyclist_sheet():
    fw, fh = 28, 28
    kits = [
        ('#e63946', '#ffd166', '#f0b429'),  # Red jersey, yellow helmet, gold MTB
        ('#2a9d8f', '#fffaf0', '#e76f51'),  # Teal jersey, white helmet, orange MTB
        ('#3b6ea5', '#f0b429', '#4cc9f0'),  # Blue jersey, gold helmet, cyan MTB
    ]
    sheet = Image.new('RGBA', (fw * 4, fh * len(kits)), (0, 0, 0, 0))
    pedal_y = [0, 2, 0, -2]

    for r_idx, (jersey, helmet, frame_col) in enumerate(kits):
        for f_idx in range(4):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            bob = -1 if f_idx in (1, 3) else 0
            py = pedal_y[f_idx]

            # Spoked knobby MTB wheels (spinning spokes!)
            for wx in (6, 17):
                d.ellipse((wx, 16, wx + 7, 23), outline='#221a29', width=2)
                if f_idx % 2 == 0:
                    d.line((wx + 3, 17, wx + 3, 22), fill='#c9c2b8')
                    d.line((wx + 1, 19, wx + 6, 19), fill='#c9c2b8')
                else:
                    d.line((wx + 2, 18, wx + 5, 21), fill='#c9c2b8')
                    d.line((wx + 5, 18, wx + 2, 21), fill='#c9c2b8')
                px(d, wx + 3, 19, '#ffd166')
            # Full-suspension mountain bike diamond frame + handlebars!
            d.line((9, 19, 14, 19), fill=frame_col, width=2)
            d.line((9, 19, 12, 13), fill=frame_col, width=2)
            d.line((12, 13, 18, 13), fill=frame_col, width=2)
            d.line((14, 19, 18, 13), fill=frame_col, width=2)
            d.line((18, 11, 20, 19), fill='#a89f96', width=2)  # front fork
            box(d, 17, 10, 4, 2, '#3a2d40')  # handlebars
            # Pedaling leg!
            d.line((12, 13 + bob, 14, 17 + py // 2), fill='#3a4f6b', width=2)
            box(d, 13, 18 + py // 2, 3, 2, '#5c311b')
            # Leaning rider torso, arm & helmet!
            d.polygon([(10, 13 + bob), (15, 8 + bob), (18, 10 + bob), (13, 14 + bob)], fill=jersey)
            d.line((15, 10 + bob, 18, 11), fill='#f0c4a0', width=2)
            # Rider head + aero MTB helmet w/ visor
            box(d, 15, 5 + bob, 4, 4, '#f0c4a0')
            box(d, 14, 4 + bob, 6, 3, helmet)
            box(d, 19, 6 + bob, 2, 1, '#2a1830')  # visor

            tile = add_outline(tile, OUTLINE)
            # Tiny red-dirt tire puff
            d2 = ImageDraw.Draw(tile)
            if f_idx in (0, 2):
                box(d2, 2, 21, 2, 2, (226, 168, 118, 160))
            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    path = os.path.join(SPRITE_DIR, 'moab_cyclist.png')
    sheet.save(path)
    print(f"Saved animated cyclist sheet: {path} ({sheet.size})")


if __name__ == '__main__':
    export_pixelorama_palette()
    build_birds_sheet()
    build_raft_sheet()
    build_jeep_sheets()
    build_shuttle_sheet()
    build_hiker_sheet()
    build_cyclist_sheet()
    print("ALL Pixelorama sprite sheets & Moab palette built cleanly!")
