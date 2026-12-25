# Moab Valley — Interactive 16-Bit Visitor Atlas

An interactive, zero-dependency 16-bit pixel-art visitor atlas of **Moab, Utah, Arches National Park, Hell’s Revenge & Sand Flats, West Moab, Spanish Valley & Ken’s Lake** (`3320 × 6020` world canvas) featuring **141 bespoke 16-bit clickable locations**, **UGRC Open SGID official Utah GIS datasets** (interactive Geology Mode, roads, paved bikeways, boat ramps, trailheads, springs, and Arches National Park boundary), **USGS 3DEP Bare-Earth DEM** multi-layered cliffs, **160 live iNaturalist bird sightings**, **560 10-year iNaturalist Moab flora sprites**, animated campfires & waterfall mist, townsfolk & 4×4 traffic, 16-bit Web Audio SFX, shareable deep links, and a built-in Moab Visitor Guide.

## What's Inside (141 Bespoke 16-Bit Spots — Zero Generic Models)
- **50 Restaurants** — Every downtown Main Street, Center Street, North US-191, Mill Creek, and Spanish Valley restaurant with unique hand-crafted 16-bit architecture, curated house menus, dietary tags, and local tips.
- **18 Food Trucks** — All Moab Food Truck Park trucks (`39 W 100 N`) plus standalone trucks around town, each with distinct awning, signage, and truck styling.
- **48 Trails, Parks, Springs & Arches National Park Monuments** — Delicate Arch, Landscape Arch, Double Arch, The Windows & Turret Arch, Balanced Rock, Fiery Furnace, Devils Garden, Park Avenue, Hell’s Revenge (Lion’s Back, Hell’s Gate, Devil’s Hot Tub, Abyss Overlook), Slickrock Bike Trail, Fins & Things, Porcupine Rim, Grandstaff Canyon & Morning Glory Bridge, Matrimony Spring, Take Out Beach & Big Bend Boat Ramps, Pipe Dream & Hidden Valley Trails, Corona Arch, Amasa Back & Pritchett Canyon, Matheson Wetlands, Lions Park, Swanny Park, Center St Ballparks, Mill Creek Falls, Ken’s Lake, Faux Falls, and more.
- **11 Gear, Markets & Essentials** — City Market Grocery, Moonflower Co-op, Gearheads (Free Filtered Water!), Poison Spider Bicycles, Chile Pepper Bike Shop, Moab Adventure Center, Canyonlands Jeep Rentals, Downtown Free Parking & EV Solar Hub, Moab Arts & Rec Center (MARC), Sun Outdoors Downtown, and Moab Rim Campark.
- **14 Civic & Medical Landmarks** — Moab Regional Hospital (24/7 Level IV Trauma ER + Helipad), Moab Information Center, Moab Museum, Grand County Courthouse, Star Hall, Center St Gym, Moab City Hall & Police, Public Library, USPS Post Office, Grand County Sheriff, Fire Station 1, Grand County EMS (atop its real E 100 N steep foothill climb), Moab Rec & Aquatic Center, and Old Spanish Trail Arena.

## Official UGRC Open SGID GIS & Ecology Layers
- **Interactive UGRC Geology Mode (`🪨`)**: Built from **1,823 real Utah Geological Survey polygons** (`Utah_Geologic_Units_Moab_San_Rafael` via `gis.utah.gov`) with a color-coded geologic legend and live hover formation readout (Navajo Sandstone, Wingate Sandstone, Kayenta, Entrada, Chinle, Paradox Salt, Quaternary Alluvium — `scripts/build_ugrc_geology.py`).
- **UGRC Roads, Paved Bikeways, Boat Ramps, Springs & NPS Boundary**: Real `UtahRoads`, `TrailsAndPathways` (Mill Creek Parkway, Colorado River Parkway, Moab Canyon Pathway), `UtahTrailheads`, `BoatRamps`, `UDOTMap_ScenicByways` shields (`UT-128`, `UT-279`, `US-191`), `SpringsNHDHighRes`, and official `nps_park_unit_boundaries` Arches NP border (`scripts/fetch_ugrc_features.py`).
- **Real USGS 3DEP Bare-Earth DEM Relief**: Multi-tiered 2.5D faceted sandstone cliffs, Behind-the-Rocks fins, Sand Flats domes, Moab Fault, and Arches topography rendered in a rich hue-shifted 16-bit palette (`scripts/build_dem_terrain.py`).
- **Living iNaturalist Bird Sightings**: 160 recent open-GPS observations classified into 8 biological guilds with animated hopping/flying bird sprites, hotspot flocks, and automated weekly GitHub Actions refresh (`scripts/fetch_inat_birds.py`).
- **10-Year iNaturalist Moab Flora**: 560 spatially balanced pixel-art Colorado Plateau plants (Utah junipers, Fremont cottonwoods, Moab yuccas, Mojave Kingcup & pricklypear cacti, golden rabbitbrush, sagebrush, wetland cattails, and desert wildflowers) derived from 2,443 research-grade observations (`scripts/fetch_inat_plants.py`).

## Visitor Features
- **Streamlined Single-Row HUD & 10 Quick-Jump Regions**: Instant camera jumps from Arches NP and Hell’s Revenge to Downtown, West Moab, and Ken’s Lake.
- **Slim Non-Blocking Pop-Up Cards**: Browse menus, trail info, quick facts, Moab local tips, Google Maps directions, and one-click **"Nearby on the Map"** jumps while keeping the map live.
- **Shareable Deep Links**: Every spot updates `#spot=<id>` in the URL and includes a one-click copy-link button (`🔗`).
- **Moab Visitor Guide (`🧭 Plan`)**: National Park timed-entry info, desert hydration & safety, curated itineraries (including *Hell’s Revenge, River & Springs Day*), and full **UGRC & Open Data** source attribution.
- **Living Atmosphere & Time-of-Day Lighting**: Switch between Morning, High Noon, Moab Sunset, and Starry Night with flickering campground fires, rising waterfall/spring mist, glowing lantern pools, string lights, animated Jeeps/rafts/cyclists, and optional 16-bit retro sound effects.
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
