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


# =====================================================================
# 7. DOWNTOWN MOAB FLICKERING NEON MARQUEE SIGNS (4 frames x 4 signs @ 48x32)
#    Row 0: MOAB DINER crimson/cream retro rooftop neon
#    Row 1: MOAB BREWERY / ZAX amber-gold & turquoise pub neon
#    Row 2: BLU PIG / SPITFIRE electric-blue & coral BBQ neon
#    Row 3: ROUTE-191 VINTAGE MOTEL / CAFE turquoise arrow neon
# =====================================================================
def build_neon_signs_sheet():
    fw, fh = 48, 32
    cols, rows = 4, 4
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    # Row configs: (frame_bg, tube_main, tube_hi, accent, glow_rgba, label_pattern)
    signs = [
        ('#24182e', '#ff4757', '#fff2cc', '#ffd166', (255, 78, 92, 66), 'diner'),
        ('#1e2436', '#ffb703', '#fff7d6', '#38d9c0', (255, 196, 64, 62), 'brew'),
        ('#1c1e38', '#4cc9f0', '#e8feff', '#ff6b6b', (76, 201, 240, 62), 'bbq'),
        ('#221c33', '#2ec4b6', '#e0fbfc', '#ff9f1c', (46, 196, 182, 60), 'motel'),
    ]

    for r_idx, (bg, main_c, hi_c, acc_c, glow_c, kind) in enumerate(signs):
        for f_idx in range(cols):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            # Soft breathing neon halo
            pulse_pad = 1 if f_idx in (1, 3) else 0
            flicker_off = (f_idx == 2)
            glow_a = glow_c[3] + (14 if f_idx == 1 else (-12 if flicker_off else 0))
            d.rounded_rectangle(
                (3 - pulse_pad, 5 - pulse_pad, 44 + pulse_pad, 25 + pulse_pad),
                radius=5,
                fill=(glow_c[0], glow_c[1], glow_c[2], max(20, glow_a)),
            )

            # Support steel rooftop struts
            box(d, 13, 23, 2, 7, '#3b2e3d')
            box(d, 33, 23, 2, 7, '#3b2e3d')

            # Outer sign marquee housing
            d.rounded_rectangle((6, 7, 41, 23), radius=3, fill=bg, outline=OUTLINE)

            # Chasing border bulbs / neon tube perimeter!
            rim_col = main_c if not flicker_off else '#b83546'
            d.rounded_rectangle((8, 9, 39, 21), radius=2, outline=rim_col)
            # Chasing corner / edge incandescent marquee bulbs
            for bi, (bx, by) in enumerate([
                (7, 8), (15, 7), (23, 7), (31, 7), (40, 8),
                (40, 15), (40, 22), (31, 23), (23, 23), (15, 23), (7, 22), (7, 15),
            ]):
                lit = (bi + f_idx) % 2 == 0
                px(d, bx, by, hi_c if lit else acc_c)

            if kind == 'diner':
                # Crisp 5-letter pixel-neon "DINER" bar + classic flickering 'E' on frame 2!
                letters_x = [11, 17, 22, 28, 34]
                for li, lx in enumerate(letters_x):
                    dim = flicker_off and li == 3
                    lc = '#7d2938' if dim else (hi_c if f_idx in (0, 1) else '#ffe699')
                    sc = '#521a28' if dim else main_c
                    box(d, lx, 12, 3, 6, sc)
                    box(d, lx, 12, 2, 5, lc)
                    if li == 1:  # 'I' slim center
                        box(d, lx, 12, 3, 6, bg)
                        box(d, lx + 1, 12, 1, 6, lc)
                # Little steaming neon coffee cup crest atop marquee!
                box(d, 21, 3, 6, 4, acc_c)
                px(d, 23, 1 + (f_idx % 2), hi_c)
                px(d, 25, 2 - (f_idx % 2), hi_c)
            elif kind == 'brew':
                # Glowing neon foaming pint mug on left + crisp amber neon text bars!
                box(d, 10, 12, 5, 7, main_c)
                box(d, 10, 11, 5, 2, hi_c)
                px(d, 15, 14, main_c)
                px(d, 15, 16, main_c)
                box(d, 18, 12, 18, 2, acc_c if not flicker_off else '#2a7a75')
                box(d, 18, 16, 15, 2, hi_c if f_idx % 2 == 0 else main_c)
            elif kind == 'bbq':
                # Sizzling neon pig/flame emblem + electric cyan underline!
                flame_h = 4 + (f_idx % 2)
                box(d, 11, 18 - flame_h, 4, flame_h, acc_c)
                box(d, 12, 18 - flame_h + 1, 2, max(2, flame_h - 2), '#fff5b8')
                box(d, 18, 12, 18, 2, main_c if not flicker_off else '#2c6c8a')
                box(d, 18, 16, 16, 2, hi_c)
                box(d, 18, 19, 14, 1, acc_c)
            else:
                # Vintage Route-191 neon arrow pointing along Main St!
                box(d, 11, 14, 19, 3, main_c if not flicker_off else '#1c7872')
                d.polygon([(29, 11), (37, 15), (29, 19)], fill=acc_c)
                box(d, 13 + (f_idx * 3) % 12, 15, 4, 1, hi_c)

            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    path = os.path.join(SPRITE_DIR, 'moab_neon_signs.png')
    sheet.save(path)
    print(f"Saved flickering Moab neon signs sheet: {path} ({sheet.size})")


# =====================================================================
# 8. ANIMATED DESERT WATERFALLS (6 frames x 2 waterfalls @ 64x64)
#    Row 0: Mill Creek Falls (sculpted 3-tier red-rock amphitheater & turquoise pool)
#    Row 1: Faux Falls (Sheley Tunnel sandstone chute cascade & emerald plunge pool)
# =====================================================================
def build_waterfall_sheet():
    fw, fh = 64, 64
    cols, rows = 6, 2
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    for r_idx, variant in enumerate(('mill_creek', 'faux_falls')):
        for f_idx in range(cols):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            cx = 32

            # Soft royal-plum amphitheater base shadow
            d.ellipse((3, 47, 61, 61), fill=(42, 18, 54, 72))

            if variant == 'mill_creek':
                # Sculpted 3/4 red-rock sandstone amphitheater walls
                d.polygon([(52, 10), (59, 6), (59, 40), (52, 45)], fill='#6e2636', outline=OUTLINE)
                d.polygon([(6, 44), (8, 10), (54, 10), (56, 44)], fill='#c95334', outline=OUTLINE)
                # Glowing sunlit caprock top lip + horizontal Wingate/Kayenta strata ledges
                box(d, 9, 11, 44, 5, '#f7b27a')
                box(d, 10, 11, 42, 2, '#ffebb5')
                box(d, 9, 21, 44, 3, '#7d2838')
                box(d, 9, 32, 44, 2, '#9e3a4e')
                # Sculpted flanking sandstone facets
                box(d, 10, 16, 8, 25, '#df7547')
                box(d, 44, 16, 8, 25, '#8f303d')
                # Deep shaded wet cavern directly behind falling curtain!
                box(d, 20, 14, 24, 29, '#3a1a36')
                # Upper stream crest feeding the falls
                box(d, 23, 9, 18, 5, '#2b88a8')
                box(d, 25, 10, 14, 3, '#82f0eb')
                # Animated 6-frame crystal aqua-mint falling water curtain!
                box(d, 23, 14, 18, 29, '#2fa8bd')
                box(d, 25, 14, 14, 29, '#6ee3e8')
                # Falling animated whitewater vertical foam ribbons (scroll down smoothly across 6 frames!)
                for ri, (rx_off, r_len, spd_off) in enumerate([(-6, 9, 0), (-2, 12, 2), (2, 10, 4), (5, 8, 1)]):
                    drop = ((f_idx * 5 + spd_off * 4) % 28)
                    wy1 = 14 + drop
                    wy2 = min(42, wy1 + r_len)
                    if wy2 > wy1:
                        box(d, cx + rx_off, wy1, 2 if ri in (1, 2) else 1, wy2 - wy1, '#f5feff')
                    # Wrap-around top portion for seamless 6-frame loop
                    if wy1 + r_len > 42:
                        wrap_h = (wy1 + r_len) - 42
                        box(d, cx + rx_off, 14, 2 if ri in (1, 2) else 1, wrap_h, '#e6fcff')

                # Sparkling emerald-turquoise swimming hole pool
                d.rounded_rectangle((6, 40, 58, 56), radius=6, fill='#1d6b8f', outline=OUTLINE)
                d.rounded_rectangle((9, 42, 55, 53), radius=5, fill='#38b2c4')
                d.rounded_rectangle((13, 43, 51, 50), radius=4, fill='#6de0e3')

                # Expanding concentric plunge-pool ripples!
                rip_w = 10 + (f_idx % 3) * 6
                d.arc((cx - rip_w, 43, cx + rip_w, 53), start=0, end=180, fill='#e8feff', width=1)
                rip_w2 = 10 + ((f_idx + 2) % 3) * 6
                d.arc((cx - rip_w2, 44, cx + rip_w2, 52), start=10, end=170, fill='#b8f5ee', width=1)

                # Billowing frothy splash cloud & dancing mist droplets at impact!
                puff = 1 if f_idx % 2 == 0 else -1
                d.ellipse((19 - puff, 38, 33, 46), fill='#f5feff')
                d.ellipse((30, 38, 45 + puff, 46), fill='#f5feff')
                d.ellipse((24, 36 + (f_idx % 2), 40, 45), fill='#ffffff')
                # Airborne water mist droplets
                for k in range(4):
                    mx = 18 + ((k * 9 + f_idx * 3) % 28)
                    my = 35 - ((f_idx + k * 2) % 6)
                    px(d, mx, my, '#f5feff')

                # Lush canyon ferns & emerald moss flanking the pool
                for fx_f, fy_f, col1, col2 in [(7, 36, '#266b46', '#74cf63'), (50, 36, '#1f5944', '#63ba58')]:
                    box(d, fx_f, fy_f, 7, 6, col1)
                    box(d, fx_f + 1, fy_f - 2, 5, 4, col2)
                    px(d, fx_f + 2, fy_f - 2, '#b8eb6c')
            else:
                # Faux Falls — dramatic tall V-notch sandstone cliff chute + roaring plunge pool!
                d.polygon([(8, 45), (10, 6), (26, 6), (27, 22), (37, 22), (38, 6), (54, 6), (56, 45)], fill='#c7533b', outline=OUTLINE)
                box(d, 11, 7, 14, 4, '#ffebb5')
                box(d, 39, 7, 14, 4, '#f2a663')
                box(d, 25, 16, 14, 28, '#3a1a36')
                # Pouring chute curtain
                box(d, 27, 16, 10, 28, '#38b5c9')
                box(d, 29, 16, 6, 28, '#9bf7f2')
                for ri, rx_off in enumerate((-3, 0, 2)):
                    drop = (f_idx * 5 + ri * 7) % 26
                    box(d, cx + rx_off, 16 + drop, 2, min(9, 43 - (16 + drop)), '#ffffff')
                # Emerald plunge pool + animated foam rings
                d.rounded_rectangle((10, 41, 54, 56), radius=6, fill='#1d6b8f', outline=OUTLINE)
                d.rounded_rectangle((13, 43, 51, 53), radius=5, fill='#3fc2cf')
                rip = 8 + (f_idx % 3) * 5
                d.arc((cx - rip, 44, cx + rip, 53), start=0, end=180, fill='#ffffff', width=1)
                d.ellipse((23, 39, 41, 46), fill='#f5feff')
                px(d, 21 + (f_idx % 4) * 5, 36 - (f_idx % 3), '#ffffff')

            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    path = os.path.join(SPRITE_DIR, 'waterfall_cascade.png')
    sheet.save(path)
    print(f"Saved animated waterfall cascade sheet: {path} ({sheet.size})")


# =====================================================================
# 9. COURTHOUSE TAXPAYER MONEY PIT (6 frames x 1 row @ 56x56)
#    Excavated crater + half-sunk Arches Shuttle + roaring flames + flying $ bills!
# =====================================================================
def build_moneypit_sheet():
    fw, fh = 56, 56
    cols = 6
    sheet = Image.new('RGBA', (fw * cols, fh), (0, 0, 0, 0))

    for f_idx in range(cols):
        tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        d = ImageDraw.Draw(tile)
        cx, cy = 28, 36

        # Excavated red-earth crater berm & dark pit interior
        d.ellipse((cx - 21, cy - 9, cx + 21, cy + 11), fill='#a8693c', outline=OUTLINE)
        d.ellipse((cx - 19, cy - 8, cx + 19, cy + 7), fill='#c9844e')
        d.ellipse((cx - 15, cy - 6, cx + 15, cy + 7), fill='#381e15', outline=OUTLINE)
        d.ellipse((cx - 12, cy - 4, cx + 12, cy + 5), fill='#1f100d')

        # Piles of green pixel cash burning inside the pit
        box(d, cx - 12, cy - 1, 6, 3, '#44b857')
        box(d, cx - 11, cy - 1, 4, 1, '#9bf5a2')
        box(d, cx + 5, cy, 7, 3, '#3ca34d')
        box(d, cx + 6, cy, 4, 1, '#78e382')
        box(d, cx - 5, cy + 1, 6, 3, '#4ec961')

        # Half-sunk miniature Arches Shuttle bus nose poking out of the cash pit!
        obox(d, cx - 5, cy - 5, 11, 7, '#f5f2e9', OUTLINE)
        box(d, cx - 4, cy - 4, 9, 2, '#ff9f43' if f_idx % 2 == 0 else '#8ad2eb')
        box(d, cx - 4, cy - 1, 9, 2, '#2a8c8f')
        box(d, cx - 4, cy - 2, 2, 1, '#fff399')
        box(d, cx + 3, cy - 2, 2, 1, '#fff399')

        # 6-frame multi-layered roaring flames licking upward!
        flames = [
            (cx - 8, 12, 0),
            (cx - 2, 17, 2),
            (cx + 5, 14, 4),
            (cx + 10, 10, 1),
        ]
        for fx_p, base_h, ph in flames:
            sway = int(math.sin((f_idx + ph) * 1.05) * 2.5)
            h_cur = base_h + ((f_idx + ph) % 3) * 2
            d.polygon([(fx_p - 4, cy + 1), (fx_p + sway, cy - h_cur), (fx_p + 4, cy + 1)], fill='#d93848')
            d.polygon([(fx_p - 3, cy + 1), (fx_p + sway // 2, cy - int(h_cur * 0.72)), (fx_p + 3, cy + 1)], fill='#ff8c24')
            d.polygon([(fx_p - 2, cy + 1), (fx_p, cy - int(h_cur * 0.44)), (fx_p + 2, cy + 1)], fill='#fff4a8')

        # Fluttering burning green dollar bills ($) swirling upward out of the pit!
        for bi in range(3):
            prog = ((f_idx + bi * 2) % 6) / 5.0
            bx = int(cx - 8 + bi * 8 + math.sin(prog * 6.28 + bi) * 5)
            by = int(cy - 10 - prog * 21)
            if by >= 3:
                obox(d, bx - 3, by - 2, 7, 4, '#56d168', '#1d4d2c')
                px(d, bx, by, '#e8ffe6')
                # Burning orange tip on highest bill!
                if prog > 0.65:
                    px(d, bx + 2, by - 1, '#ff9f1c')
        # Floating hot sparks
        px(d, cx - 10 + (f_idx * 4) % 20, cy - 16 - (f_idx % 3) * 3, '#fff5b8')
        px(d, cx + 8 - (f_idx * 3) % 16, cy - 13 - ((f_idx + 1) % 3) * 3, '#ff9f1c')

        sheet.paste(tile, (f_idx * fw, 0))

    path = os.path.join(SPRITE_DIR, 'courthouse_moneypit.png')
    sheet.save(path)
    print(f"Saved Courthouse Money Pit sheet: {path} ({sheet.size})")


# =====================================================================
# 10. WIND-SWAYING FREMONT COTTONWOOD TREES (4 frames x 2 morphs @ 64x64)
#     GUARANTEED ZERO HOLE between trunk & canopy! Broad billowing 8-lobe crown!
# =====================================================================
def build_cottonwood_sheet():
    fw, fh = 64, 64
    cols, rows = 4, 2
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    # Row 0: Lush emerald Moab cottonwood | Row 1: Sun-kissed golden-green cottonwood
    palettes = [
        ('#1e524a', '#357a4c', '#63b34f', '#a6de64', '#e0f598'),
        ('#245448', '#468548', '#89ba4d', '#d6cf5c', '#fff0a3'),
    ]
    sway_offsets = [-1, 0, 1, 0]

    for r_idx, (c_deep, c_mid, c_lit, c_hi, c_spark) in enumerate(palettes):
        for f_idx, sw in enumerate(sway_offsets):
            tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            d = ImageDraw.Draw(tile)
            cx, by = 32, 50  # anchor ground center (32, 50)

            # 1. Soft dappled royal-plum ground shadow
            d.ellipse((cx - 21 + sw, by + 2, cx + 21 + sw, by + 11), fill=(42, 18, 54, 72))

            # 2. Gnarled pale silver-gray Fremont cottonwood trunk extending SOLIDLY up into canopy (ZERO holes!)
            box(d, cx - 8, by + 1, 4, 4, '#24192b')
            box(d, cx + 4, by + 1, 4, 4, '#24192b')
            box(d, cx - 5, by - 18, 10, 23, '#24192b')  # extends high inside canopy!
            box(d, cx - 10, by - 18, 6, 6, '#24192b')   # solid left V-bough
            box(d, cx + 4, by - 18, 6, 6, '#24192b')    # solid right V-bough
            # Bark shading
            box(d, cx - 7, by + 2, 4, 2, '#9c9186')
            box(d, cx + 4, by + 2, 3, 2, '#635558')
            box(d, cx - 4, by - 17, 8, 21, '#7a6f68')
            box(d, cx - 4, by - 17, 3, 20, '#bfb4a6')   # sunlit silver-gray bark ridge
            box(d, cx - 1, by - 14, 1, 16, '#4a3b44')   # bark furrow
            box(d, cx + 2, by - 16, 2, 19, '#59484f')
            # Connected forked bough fills
            box(d, cx - 9, by - 17, 6, 4, '#9c9186')
            box(d, cx - 8, by - 15, 5, 2, '#6b5f5c')
            box(d, cx + 3, by - 17, 6, 4, '#59484f')
            box(d, cx + 3, by - 15, 5, 2, '#4a3b44')

            # 3. Broad billowing 8-lobe umbrella crown (lower lobes stay anchored over trunk fork, upper sway cleanly!)
            s_low = 0 if sw == 0 else (1 if sw > 0 else -1)
            s_top = sw * 2 if abs(sw) == 1 else 0
            # Build canopy on separate layer for crisp unified royal-plum outline around silhouette!
            canopy = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
            dc = ImageDraw.Draw(canopy)

            # Deep shaded continuous under-canopy bridging SOLIDLY over trunk & boughs (y = by-26..by-11!)
            dc.ellipse((cx - 24 + s_low, by - 27, cx - 4 + s_low, by - 11), fill=c_deep)
            dc.ellipse((cx + 4 + s_low, by - 26, cx + 24 + s_low, by - 11), fill=c_deep)
            dc.ellipse((cx - 16, by - 25, cx + 16, by - 11), fill=c_deep)  # LOCKED solid bridge over trunk fork!
            dc.ellipse((cx - 20 + sw, by - 35, cx + 20 + sw, by - 16), fill=c_deep)

            # Rich mid-canopy foliage clusters
            dc.ellipse((cx - 22 + s_low, by - 28, cx - 4 + s_low, by - 15), fill=c_mid)
            dc.ellipse((cx + 5 + s_low, by - 27, cx + 22 + s_low, by - 15), fill=c_mid)
            dc.ellipse((cx - 15 + sw, by - 26, cx + 15 + sw, by - 15), fill=c_mid)
            dc.ellipse((cx - 19 + sw, by - 36, cx + 3 + sw, by - 20), fill=c_mid)
            dc.ellipse((cx - 2 + sw, by - 35, cx + 19 + sw, by - 20), fill=c_mid)
            dc.ellipse((cx - 13 + s_top, by - 42, cx + 13 + s_top, by - 26), fill=c_mid)

            # Sunlit upper-left billowing leaf domes (*Sea of Stars* layered foliage clusters!)
            dc.ellipse((cx - 20 + sw, by - 34, cx - 2 + sw, by - 22), fill=c_lit)
            dc.ellipse((cx - 10 + s_top, by - 41, cx + 10 + s_top, by - 28), fill=c_lit)
            dc.ellipse((cx + 2 + sw, by - 33, cx + 16 + sw, by - 23), fill=c_lit)
            dc.ellipse((cx - 18 + s_low, by - 26, cx - 7 + s_low, by - 18), fill=c_lit)

            # Bright sunlit chartreuse-gold leaf highlights & twinkling breeze speckles!
            dc.ellipse((cx - 16 + sw, by - 33, cx - 5 + sw, by - 26), fill=c_hi)
            dc.ellipse((cx - 8 + s_top, by - 40, cx + 6 + s_top, by - 32), fill=c_hi)
            dc.ellipse((cx + 4 + sw, by - 31, cx + 12 + sw, by - 26), fill=c_hi)

            # Shimmering individual cottonwood leaf sparkles shifting gently in the wind
            for sx_l, sy_l in [(-13, -31), (-4, -38), (2, -36), (-15, -23), (7, -29)]:
                px(dc, cx + sx_l + s_top, by + sy_l + (f_idx % 2), c_spark)

            canopy = add_outline(canopy, '#24192b')
            tile.alpha_composite(canopy)

            # Crisp under-canopy cast shadow band right across the top of the trunk!
            d2 = ImageDraw.Draw(tile)
            box(d2, cx - 4, by - 11, 8, 2, '#382a38')

            sheet.paste(tile, (f_idx * fw, r_idx * fh))

    path = os.path.join(SPRITE_DIR, 'cottonwood_sway.png')
    sheet.save(path)
    print(f"Saved animated Fremont Cottonwood sheet: {path} ({sheet.size})")


# =====================================================================
# 11. COZY MOAB DESERT CAMPFIRE (6 frames x 1 row @ 32x32)
#     Sandstone fire ring, split juniper logs, dancing flames & rising sparks!
# =====================================================================
def build_campfire_sheet():
    fw, fh = 32, 32
    cols = 6
    sheet = Image.new('RGBA', (fw * cols, fh), (0, 0, 0, 0))

    for f_idx in range(cols):
        tile = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        d = ImageDraw.Draw(tile)
        cx, cy = 16, 23

        # Soft ground ash ring
        d.ellipse((cx - 10, cy - 3, cx + 10, cy + 5), fill=(42, 18, 54, 80))
        # Red sandstone fire-ring cobbles!
        stones = [(-8, 1), (-5, 3), (0, 4), (5, 3), (8, 1), (-7, -2), (7, -2)]
        for sx, sy in stones:
            obox(d, cx + sx - 2, cy + sy - 1, 4, 3, '#c96f4b' if sx < 0 else '#8f3f3a', OUTLINE)
        # Glowing ember bed + crossed split juniper logs
        d.ellipse((cx - 6, cy - 2, cx + 6, cy + 3), fill='#4a1c1a')
        d.line((cx - 6, cy + 2, cx + 6, cy - 1), fill='#6b3b24', width=2)
        d.line((cx - 6, cy - 1, cx + 6, cy + 2), fill='#8c5030', width=2)
        px(d, cx - 2, cy + 1, '#ff6b2b')
        px(d, cx + 2, cy + 1, '#ffb703')

        # 6-frame lively dancing campfire flames!
        sway = int(math.sin(f_idx * 1.05) * 2.2)
        fh_cur = 9 + (f_idx % 3) * 2
        d.polygon([(cx - 5, cy + 1), (cx + sway, cy - fh_cur), (cx + 5, cy + 1)], fill='#e0422f')
        d.polygon([(cx - 4, cy + 1), (cx - 2 + sway // 2, cy - fh_cur + 2), (cx + 1, cy + 1)], fill='#ff7b29')
        d.polygon([(cx - 3, cy + 1), (cx + sway // 2, cy - int(fh_cur * 0.72)), (cx + 3, cy + 1)], fill='#ffad2e')
        d.polygon([(cx - 2, cy + 1), (cx, cy - int(fh_cur * 0.45)), (cx + 2, cy + 1)], fill='#fff7bf')

        # Rising golden spark embers!
        ey1 = cy - 9 - ((f_idx * 2) % 10)
        ex1 = cx + int(math.sin(f_idx * 1.4) * 3)
        ey2 = cy - 7 - (((f_idx + 3) * 2) % 10)
        ex2 = cx - int(math.cos(f_idx * 1.2) * 4)
        px(d, ex1, max(2, ey1), '#fff5b8')
        px(d, ex2, max(2, ey2), '#ff9f1c')

        sheet.paste(tile, (f_idx * fw, 0))

    path = os.path.join(SPRITE_DIR, 'desert_campfire.png')
    sheet.save(path)
    print(f"Saved animated desert campfire sheet: {path} ({sheet.size})")


# =====================================================================
# 12. ICONIC ARCHES NATIONAL PARK HERO LANDMARKS (3 frames x 3 landmarks @ 128x112)
#     Row 0: Delicate Arch (iconic freestanding asymmetrical arch + slickrock bowl)
#     Row 1: Balanced Rock (128-ft stratified boulder on pinched mudstone neck)
#     Row 2: Landscape Arch (306-ft ultra-slender soaring sandstone ribbon span)
# =====================================================================
def build_arches_hero_sheet():
    fw, fh = 128, 112
    cols, rows = 3, 3
    sheet = Image.new('RGBA', (fw * cols, fh * rows), (0, 0, 0, 0))

    def draw_delicate_arch(tile, f_idx):
        d = ImageDraw.Draw(tile)
        cx, by = 64, 80

        # Sloping sculpted Entrada slickrock amphitheater bowl
        d.polygon([(14, by + 16), (34, by + 3), (98, by + 4), (114, by + 16), (22, by + 21)], fill='#c9623b', outline=OUTLINE)
        d.polygon([(22, by + 14), (40, by + 5), (90, by + 6), (104, by + 14), (30, by + 17)], fill='#eb955d')
        d.polygon([(32, by + 11), (46, by + 6), (82, by + 7), (90, by + 12), (38, by + 14)], fill='#ffdfa3')

        # Dramatic angled royal-plum arch cast shadow stretching across slickrock bowl!
        d.polygon([(40, by + 13), (56, by + 6), (86, by + 7), (102, by + 14), (82, by + 14), (72, by + 10), (54, by + 11)], fill=(54, 22, 62, 118))

        # Sculpt the unmistakable asymmetrical freestanding Delicate Arch silhouette!
        # Back 3/4 shaded depth plane (shifted +7, -4)
        outer_back = [
            (cx - 27, by + 10), (cx - 29, by - 12), (cx - 25, by - 36), (cx - 12, by - 55),
            (cx + 8, by - 58), (cx + 26, by - 46), (cx + 35, by - 22), (cx + 36, by + 8),
            (cx + 24, by + 8), (cx + 21, by - 22), (cx + 12, by - 39), (cx - 3, by - 41),
            (cx - 13, by - 28), (cx - 13, by + 10),
        ]
        d.polygon(outer_back, fill='#6e233b', outline=OUTLINE)

        # Front sunlit Entrada sandstone arch body (iconic bowed left leg, flared foot, slender curved right buttress!)
        outer_front = [
            (cx - 38, by + 12), (cx - 35, by - 8), (cx - 31, by - 34), (cx - 19, by - 53),
            (cx + 1, by - 57), (cx + 18, by - 46), (cx + 27, by - 22), (cx + 29, by + 10),
            (cx + 18, by + 10), (cx + 16, by - 21), (cx + 7, by - 39), (cx - 6, by - 41),
            (cx - 15, by - 25), (cx - 18, by + 12),
        ]
        # Draw arch onto temporary alpha mask so bedding planes & sunlit rim stay cleanly clipped!
        arch_im = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        da = ImageDraw.Draw(arch_im)
        da.polygon(outer_front, fill='#df6b3b')
        # Warm backlit golden-apricot highlight along upper-left curve & crown!
        da.polygon([
            (cx - 35, by + 8), (cx - 34, by - 12), (cx - 30, by - 36), (cx - 17, by - 54),
            (cx + 3, by - 56), (cx + 16, by - 47), (cx + 8, by - 43), (cx - 10, by - 45),
            (cx - 21, by - 32), (cx - 24, by - 8), (cx - 26, by + 10),
        ], fill='#f7ad6e')
        # Luminous sunlit butter-cream top rim bevel!
        da.line([(cx - 30, by - 35), (cx - 17, by - 53), (cx + 3, by - 55), (cx + 17, by - 46)], fill='#ffe9b5', width=3)
        # Shaded cool-sienna lower-right face & inner arch overhang shade!
        da.polygon([
            (cx + 8, by - 37), (cx + 21, by - 44), (cx + 29, by - 20), (cx + 30, by + 10),
            (cx + 19, by + 10), (cx + 17, by - 20),
        ], fill='#b84434')
        # Characteristic horizontal Entrada sandstone bedding strata lines!
        src_a = arch_im.load()
        for sy in (by - 46, by - 34, by - 22, by - 10, by + 2):
            for sx in range(cx - 36, cx + 32):
                if 0 <= sx < fw and 0 <= sy < fh and src_a[sx, sy][3] > 200:
                    r, g, b, a = src_a[sx, sy]
                    src_a[sx, sy] = (max(0, r - 34), max(0, g - 24), max(0, b - 10), a)
        # Characteristic flared left sandstone pedestal foot!
        da.polygon([(cx - 41, by + 13), (cx - 35, by + 1), (cx - 22, by + 3), (cx - 18, by + 14)], fill='#d15c34')
        da.polygon([(cx - 37, by + 10), (cx - 33, by + 3), (cx - 27, by + 4), (cx - 29, by + 11)], fill='#ffd494')

        arch_im = add_outline(arch_im, OUTLINE)
        tile.alpha_composite(arch_im)

        # 3-frame sunlit golden glint & tiny hikers admiring the arch from the slickrock bowl!
        d2 = ImageDraw.Draw(tile)
        glint_pts = [(cx - 16, by - 52), (cx + 1, by - 55), (cx - 28, by - 33)]
        gx, gy = glint_pts[f_idx]
        box(d2, gx - 2, gy, 5, 1, '#fffef0')
        box(d2, gx, gy - 2, 1, 5, '#fffef0')
        # Two tiny silhouetted hikers for breathtaking scale (subtle arm wave on frame 1!)
        box(d2, cx - 5, by + 7, 2, 5, '#2a1830')
        box(d2, cx - 5, by + 5, 2, 2, '#ffd166')
        if f_idx == 1:
            px(d2, cx - 3, by + 6, '#f5d0a9')  # taking photo / waving!
        box(d2, cx + 3, by + 8, 2, 4, '#2a1830')
        box(d2, cx + 3, by + 6, 2, 2, '#38b5c9')

    def draw_balanced_rock(tile, f_idx):
        d = ImageDraw.Draw(tile)
        cx, by = 64, 82

        # Ground cast shadow
        d.ellipse((cx - 38, by + 6, cx + 44, by + 20), fill=(52, 20, 60, 108))

        rock_im = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        dr = ImageDraw.Draw(rock_im)

        # Eroded ribbed red-ochre Dewey Bridge conical talus pedestal
        dr.polygon([(cx - 42, by + 14), (cx - 19, by - 6), (cx + 19, by - 6), (cx + 42, by + 14)], fill='#b8482e')
        dr.polygon([(cx - 35, by + 12), (cx - 15, by - 4), (cx + 4, by - 4), (cx + 12, by + 12)], fill='#df7343')
        dr.polygon([(cx + 6, by - 5), (cx + 19, by - 6), (cx + 42, by + 14), (cx + 14, by + 14)], fill='#7d2b3c')
        # Vertical erosion scree ribs on talus cone
        for rx_s in (-26, -14, -2, 10, 22):
            dr.line([(cx + rx_s, by + 12), (cx + int(rx_s * 0.45), by - 3)], fill='#5c1e34', width=1)

        # Dramatically NARROW pinched Dewey Bridge mudstone neck!
        dr.polygon([(cx - 11, by - 4), (cx - 8, by - 22), (cx + 8, by - 22), (cx + 11, by - 4)], fill='#c7533b')
        dr.polygon([(cx - 9, by - 5), (cx - 7, by - 21), (cx - 1, by - 21), (cx - 2, by - 5)], fill='#f2a366')
        dr.polygon([(cx + 2, by - 21), (cx + 8, by - 21), (cx + 10, by - 5), (cx + 3, by - 5)], fill='#75263a')

        # Monumental overhanging 3,600-ton Slick Rock cap boulder (organic weathered red-sandstone silhouette!)
        boulder = [
            (cx - 14, by - 20), (cx - 24, by - 23), (cx - 32, by - 31), (cx - 34, by - 42),
            (cx - 30, by - 54), (cx - 20, by - 63), (cx - 6, by - 67), (cx + 10, by - 65),
            (cx + 24, by - 58), (cx + 31, by - 47), (cx + 32, by - 34), (cx + 26, by - 24),
            (cx + 15, by - 19), (cx + 9, by - 20),
        ]
        dr.polygon(boulder, fill='#db6738')
        # Sunlit golden-apricot NW cap + luminous cream rim!
        dr.polygon([
            (cx - 29, by - 29), (cx - 33, by - 40), (cx - 27, by - 56), (cx - 10, by - 65),
            (cx + 13, by - 63), (cx + 16, by - 52), (cx - 6, by - 48), (cx - 22, by - 37),
        ], fill='#f7b274')
        dr.line([(cx - 27, by - 55), (cx - 10, by - 64), (cx + 13, by - 62)], fill='#ffebb5', width=3)
        # Deep cool-plum SE shadow & overhang shadow directly under boulder belly!
        dr.polygon([
            (cx + 12, by - 61), (cx + 29, by - 51), (cx + 32, by - 34), (cx + 23, by - 21),
            (cx + 8, by - 20), (cx + 6, by - 42),
        ], fill='#80283d')
        dr.polygon([(cx - 26, by - 26), (cx + 24, by - 23), (cx + 18, by - 19), (cx - 18, by - 19)], fill='#4d1a36')
        # Crisp cross-bedded Navajo/Entrada sandstone strata bands across the boulder!
        src_r = rock_im.load()
        for sy in (by - 52, by - 42, by - 32):
            for sx in range(cx - 34, cx + 34):
                if 0 <= sx < fw and 0 <= sy < fh and src_r[sx, sy][3] > 200:
                    r, g, b, a = src_r[sx, sy]
                    src_r[sx, sy] = (max(0, r - 36), max(0, g - 24), max(0, b - 10), a)

        rock_im = add_outline(rock_im, OUTLINE)
        tile.alpha_composite(rock_im)

        # Tiny loop-trail hikers + subtle sunlight sparkle on boulder crest!
        d2 = ImageDraw.Draw(tile)
        glint_x = cx - 12 + f_idx * 10
        box(d2, glint_x - 2, by - 63, 5, 1, '#fffef0')
        box(d2, glint_x, by - 65, 1, 5, '#fffef0')
        hx = cx - 24 + f_idx * 2
        box(d2, hx, by + 11, 2, 5, '#2a1830')
        box(d2, hx, by + 9, 2, 2, '#e63946')
        box(d2, cx + 22, by + 12, 2, 4, '#2a1830')
        box(d2, cx + 22, by + 10, 2, 2, '#ffd166')

    def draw_landscape_arch(tile, f_idx):
        d = ImageDraw.Draw(tile)
        cx, by = 64, 80

        # Long slender curved cast shadow across Devils Garden desert floor
        d.ellipse((cx - 48, by + 6, cx + 52, by + 18), fill=(52, 20, 60, 88))
        # Open sunlit light patch right through the arch center shadow!
        d.ellipse((cx - 26, by + 8, cx + 26, by + 15), fill=(235, 185, 126, 75))

        arch_im = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        da = ImageDraw.Draw(arch_im)

        # Back 3/4 shaded depth plane of the colossal 306-ft ultra-slender Landscape Arch ribbon!
        back_span = [
            (cx - 57, by + 10), (cx - 55, by - 22), (cx - 42, by - 34), (cx - 18, by - 41),
            (cx + 16, by - 41), (cx + 42, by - 34), (cx + 56, by - 20), (cx + 59, by + 10),
            (cx + 41, by + 10), (cx + 39, by - 20), (cx + 26, by - 31), (cx + 8, by - 35),
            (cx - 16, by - 35), (cx - 35, by - 26), (cx - 39, by + 10),
        ]
        da.polygon(back_span, fill='#6e233b')

        # Front monumental abutments & breathtakingly SLENDER gravity-defying 306-ft sandstone ribbon!
        front_span = [
            (cx - 61, by + 12), (cx - 59, by - 20), (cx - 44, by - 33), (cx - 20, by - 40),
            (cx + 14, by - 40), (cx + 39, by - 32), (cx + 53, by - 18), (cx + 56, by + 12),
            (cx + 38, by + 12), (cx + 37, by - 19), (cx + 24, by - 30), (cx + 8, by - 35),
            (cx - 18, by - 35), (cx - 35, by - 25), (cx - 41, by + 12),
        ]
        da.polygon(front_span, fill='#df6e3e')

        # Warm sunlit Navajo apricot top edge along entire 306-ft ribbon!
        da.line([(cx - 57, by - 20), (cx - 43, by - 32), (cx - 20, by - 39), (cx + 14, by - 39), (cx + 38, by - 31), (cx + 52, by - 18)], fill='#f7b578', width=3)
        da.line([(cx - 41, by - 33), (cx - 20, by - 40), (cx + 14, by - 40), (cx + 36, by - 32)], fill='#ffebb5', width=2)
        # Shaded right abutment & sculpted vertical sandstone fin flutes
        da.polygon([(cx + 37, by - 19), (cx + 53, by - 18), (cx + 56, by + 12), (cx + 38, by + 12)], fill='#9c3442')
        da.polygon([(cx - 60, by + 10), (cx - 58, by - 18), (cx - 49, by - 26), (cx - 47, by + 10)], fill='#f09c60')
        # Subtle natural horizontal fracture seams in abutments
        for sy in (by - 12, by - 2, by + 5):
            da.line([(cx - 58, sy), (cx - 42, sy)], fill='#7d2838', width=1)
            da.line([(cx + 38, sy), (cx + 54, sy)], fill='#5c1c30', width=1)

        arch_im = add_outline(arch_im, OUTLINE)
        tile.alpha_composite(arch_im)

        # Desert sagebrush tufts & tiny Devils Garden trail hikers far below the soaring ribbon!
        d2 = ImageDraw.Draw(tile)
        sw = 1 if f_idx == 1 else 0
        box(d2, cx - 22 + sw, by + 8, 8, 4, '#3d7d4d')
        box(d2, cx - 20 + sw, by + 6, 5, 2, '#88cf59')
        box(d2, cx + 14 - sw, by + 9, 7, 4, '#3d7d4d')
        box(d2, cx + 15 - sw, by + 7, 4, 2, '#88cf59')
        # Tiny awestruck hiker & glint across the paper-thin ribbon center!
        box(d2, cx - 2, by + 7, 2, 5, '#2a1830')
        box(d2, cx - 2, by + 5, 2, 2, '#38b5c9')
        glx = cx - 14 + f_idx * 14
        box(d2, glx - 2, by - 40, 5, 1, '#fffef0')
        box(d2, glx, by - 42, 1, 5, '#fffef0')

    for f_idx in range(cols):
        t0 = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        draw_delicate_arch(t0, f_idx)
        sheet.paste(t0, (f_idx * fw, 0 * fh))

        t1 = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        draw_balanced_rock(t1, f_idx)
        sheet.paste(t1, (f_idx * fw, 1 * fh))

        t2 = Image.new('RGBA', (fw, fh), (0, 0, 0, 0))
        draw_landscape_arch(t2, f_idx)
        sheet.paste(t2, (f_idx * fw, 2 * fh))

    path = os.path.join(SPRITE_DIR, 'arches_hero_landmarks.png')
    sheet.save(path)
    print(f"Saved Arches hero landmarks sheet: {path} ({sheet.size})")


if __name__ == '__main__':
    export_pixelorama_palette()
    build_birds_sheet()
    build_raft_sheet()
    build_jeep_sheets()
    build_shuttle_sheet()
    build_hiker_sheet()
    build_cyclist_sheet()
    build_neon_signs_sheet()
    build_waterfall_sheet()
    build_moneypit_sheet()
    build_cottonwood_sheet()
    build_campfire_sheet()
    build_arches_hero_sheet()
    print("ALL 13 Pixelorama sprite sheets & Moab palette built cleanly!")
