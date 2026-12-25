# Moab Valley — Interactive 16-Bit Visitor Atlas

An interactive, zero-dependency 16-bit pixel-art visitor map of **Moab, Utah, Arches National Park, West Moab, Spanish Valley & Ken’s Lake** featuring **130 clickable locations**, **UGRC / USGS 3DEP Bare-Earth DEM** multi-layered cliffs, UGRC GIS-verified roads, **160 live iNaturalist bird sightings**, **10-year iNaturalist Moab flora**, animated waterways & townsfolk, 16-bit Web Audio sound effects, shareable deep links, and a built-in Moab Visitor Guide & Trip Planner.

## What's Inside (130 Interactive Spots)
- **50 Restaurants** — Full downtown Main Street, Center Street, North US-191, Mill Creek, and Spanish Valley dining with detailed house menus, dietary tags, and local tips.
- **18 Food Trucks** — All Moab Food Truck Park trucks (`39 W 100 N`) plus standalone trucks around town.
- **39 Trails, Parks & Arches National Park Landmarks** — Delicate Arch, Landscape Arch, Double Arch, The Windows & Turret Arch, Balanced Rock, Fiery Furnace, Devils Garden, Park Avenue, Pipe Dream Trail, Hidden Valley Trail & Petroglyphs, Corona Arch, Grandstaff Canyon, Slickrock Trail, Moab Brands MTB, Matheson Wetlands, Lions Park, Swanny Park, Center St Ballparks, Ken’s Lake, Faux Falls, and more.
- **11 Gear, Markets & Essentials** — City Market Grocery, Moonflower Co-op, Gearheads (Free Filtered Water!), Poison Spider Bicycles, Chile Pepper Bike Shop, Moab Adventure Center, Canyonlands Jeep Rentals, Downtown Free Parking & EV Hub, Moab Arts & Rec Center (MARC), Sun Outdoors Downtown, and Moab Rim Campark.
- **12 Civic & Medical Landmarks** — Moab Regional Hospital (24/7 Level IV Trauma ER + Helipad), Moab Information Center, Moab Museum, Grand County Courthouse, Moab City Hall & Police, Public Library, USPS Post Office, Sheriff, Fire Station 1, County EMS, Rec & Aquatic Center, and Old Spanish Trail Arena.

## Live Ecology & Terrain Layers
- **Real UGRC / 3DEP Bare-Earth DEM Relief**: Multi-tiered 2.5D faceted sandstone cliffs, Behind-the-Rocks fins, Hidden Valley hanging canyon, Moab Fault, and Arches topography rendered in a hue-shifted 16-bit palette (`scripts/build_dem_terrain.py`).
- **Living iNaturalist Bird Sightings**: 160 recent open-GPS observations classified into 8 biological guilds with animated hopping/flying bird sprites, hotspot flocks, and automated weekly GitHub Actions refresh (`scripts/fetch_inat_birds.py`).
- **10-Year iNaturalist Moab Flora**: 370 spatially balanced pixel-art Colorado Plateau plants (Utah junipers, Fremont cottonwoods, Moab yuccas, Mojave Kingcup & pricklypear cacti, golden rabbitbrush, sagebrush, wetland cattails, and desert wildflowers) derived from 2,062 research-grade observations (`scripts/fetch_inat_plants.py`).

## Visitor Features
- **Streamlined Single-Row HUD & Click-to-Open Popovers**: Clean filter controls for spots, cuisines, and bird groups on both desktop and mobile.
- **Slim Non-Blocking Pop-Up Cards**: Browse menus, trail info, quick facts, Moab local tips, Google Maps directions, and one-click **"Nearby on the Map"** jumps while keeping the map live.
- **Shareable Deep Links**: Every spot updates `#spot=<id>` in the URL and includes a one-click copy-link button (`🔗`).
- **Moab Visitor Guide (`🧭 Plan`)**: National Park timed-entry info, desert hydration & safety, free parking & addressing tips, and curated mini-itineraries.
- **Time-of-Day Lighting & 16-Bit SFX**: Switch between Morning, High Noon, Moab Sunset, and Starry Night with glowing lantern pools, string lights, and optional retro sound effects.
- **Keyboard Shortcuts**: `/` focuses search, `+` / `-` zooms, `Esc` closes panels.

## How to Publish Online (Free Static Hosting)
This app requires **no build step or backend server** — it is 100% pure HTML, CSS, and JavaScript.

1. **GitHub Pages**: Push this folder to a GitHub repository, go to **Settings → Pages**, and select your branch root (`/`).
2. **Netlify Drop / Cloudflare Pages / Vercel**: Upload or connect the repository directly with no build command and output directory `.`.

### Run Locally
Open `index.html` directly in any browser, or start a local preview server:
```bash
python -m http.server 8765 --bind 127.0.0.1
```
Then visit `http://127.0.0.1:8765`.
