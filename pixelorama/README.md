# Pixelorama Sprite & Animation Workflow — Moab Pixelverse

This project uses a **zero-build Hybrid Pixelorama Sprite-Sheet Pipeline** that runs cleanly on GitHub Pages, local HTTP, and `file://`.

## Quick Start in Pixelorama
1. **Load our Moab Color Palette**:
   - In Pixelorama, open the **Palettes** panel → **Import Palette** → select `pixelorama/moab_palette.json` (our 32-color hue-shifted *Octopath II / Sea of Stars* palette).
2. **Edit any existing animated sprite sheet**:
   - Open any PNG inside `src/assets/sprites/` in Pixelorama (`File → Open`, choose **Import as Spritesheet**, and enter the exact `cols × rows` from `src/data/spriteManifest.js`):
     - `birds_animated.png` — `6 cols × 5 rows` (`32×32` per frame: Raptor, Waterbird, Corvid, Owl, Songbird)
     - `river_raft.png` — `4 cols × 3 rows` (`36×36` per frame: Gold, Crimson, Cerulean)
     - `moab_jeep_v.png` — `4 cols × 4 rows` (`24×24` per frame: Main St Cruisers)
     - `moab_jeep_4x4.png` — `4 cols × 3 rows` (`28×28` per frame: Hell's Revenge / Arches 4×4 Rigs)
     - `arches_shuttle.png` — `6 cols × 2 rows` (`56×48` per frame: Smoking Hood, On Fire)
     - `moab_hiker.png` — `4 cols × 6 rows` (`24×24` per frame: 4-frame Stardew walk cycles)
     - `moab_cyclist.png` — `4 cols × 3 rows` (`28×28` per frame: 4-frame pedaling MTB riders)
3. **Export straight back to the live map**:
   - Choose `File → Export → Spritesheet` (Grid / Horizontal Rows matching the original `cols × rows`) and save over the PNG in `src/assets/sprites/`.
   - Refresh the browser — your updated animation plays immediately with crisp `imageSmoothingEnabled = false` pixel snapping!
