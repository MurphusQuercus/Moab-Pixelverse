# Pixelorama Animated Sprite Pipeline — Moab Pixelverse

All 13 animated sprite sheets in `src/assets/sprites/` are **zero-build Pixelorama-compatible PNG grids** using the 32-color hue-shifted Octopath II / Sea of Stars palette in `pixelorama/moab_palette.json`.

## How to Edit Any Sprite in Pixelorama
1. Import `pixelorama/moab_palette.json` via **Palettes → Import Palette**.
2. Open any PNG below via **File → Open → Import as Spritesheet** using the exact `Frame Size` and `Grid (Cols × Rows)` listed in the table.
3. Paint or animate frames, then **File → Export → Spritesheet** straight back over the PNG in `src/assets/sprites/` — refresh the browser and your edits appear live with **zero build step**!

| File | Frame Size | Grid (Cols × Rows) | Contents |
| :--- | :---: | :---: | :--- |
| `birds_animated.png` | `32×32` | `6×5` | Raptor, Waterbird, Corvid, Owl, Songbird wingbeats |
| `river_raft.png` | `36×36` | `4×3` | Gold, Crimson & Turquoise Colorado River whitewater rafts |
| `moab_jeep_v.png` | `24×24` | `4×4` | Main St cruising Moab Jeeps (vertical) |
| `moab_jeep_4x4.png` | `28×28` | `4×3` | Hell's Revenge & Fins & Things lifted 4×4 rigs |
| `arches_shuttle.png` | `56×48` | `6×2` | Smoking hood & engulfed-in-flames Arches Shuttle buses |
| `moab_hiker.png` | `24×24` | `4×6` | 4-frame Stardew walk cycle (6 Moab outfits) |
| `moab_cyclist.png` | `28×28` | `4×3` | 4-frame pedaling Moab mountain bikers |
| `moab_neon_signs.png` | `48×32` | `4×4` | Flickering Moab Diner, Brewery/Zax, Blu Pig/BBQ & Route-191 neon marquees |
| `waterfall_cascade.png` | `64×64` | `6×2` | 6-frame Mill Creek Falls & Faux Falls rushing cascades + plunge pools |
| `courthouse_moneypit.png` | `56×56` | `6×1` | 6-frame roaring Courthouse Money Pit with sunk shuttle & flying `$` bills |
| `cottonwood_sway.png` | `64×64` | `4×2` | 4-frame wind-swaying Fremont Cottonwoods (emerald & golden-tip morphs) |
| `desert_campfire.png` | `32×32` | `6×1` | 6-frame sandstone-ring Moab desert campfires & rising sparks |
| `arches_hero_landmarks.png` | `128×112` | `3×3` | High-craft Delicate Arch, Balanced Rock & Landscape Arch hero sprites |

To regenerate all sheets procedurally from Python:
```bash
python scripts/build_pixelorama_sprites.py
```
