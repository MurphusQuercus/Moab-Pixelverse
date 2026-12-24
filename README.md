# Moab Valley — Interactive 16-Bit Visitor Atlas

An interactive, zero-dependency 16-bit pixel-art visitor map of **Moab, Utah & Spanish Valley** featuring **100 clickable locations**, UGRC GIS-verified road geometry, 360° sculpted red-rock cliffs, animated waterways & townsfolk, 16-bit Web Audio sound effects, shareable deep links, and a built-in Moab Visitor Guide & Trip Planner.

## What's Inside (100 Interactive Spots)
- **50 Restaurants** — Full downtown Main Street, Center Street, North US-191, Mill Creek, and Spanish Valley dining (with representative house menus, dietary tags, and local tips).
- **16 Food Trucks** — All 11 Moab Food Truck Park trucks (`39 W 100 N`) plus 5 standalone trucks around town.
- **11 Trails, Parks & Recreation** — Arches NP Entrance, Lions Park & Colorado Riverway, Grandstaff Canyon (Morning Glory Arch), Corona Arch & Potash Rd, Scott M. Matheson Wetlands Preserve, Swanny Park, 4-field Center St Ballparks, Slickrock Bike Trail & Sand Flats, Mill Creek Waterfall, Kane Creek / Amasa Back, and Moab Golf Club.
- **11 Gear, Markets & Essentials** — City Market Grocery, Moonflower Co-op, Gearheads (Free Filtered Water!), Poison Spider Bicycles, Chile Pepper Bike Shop, Moab Adventure Center, Canyonlands Jeep Rentals, Downtown Free Parking & EV Hub, Moab Arts & Rec Center (MARC), Sun Outdoors Downtown, and Moab Rim Campark.
- **12 Civic & Medical Landmarks** — Moab Regional Hospital (24/7 Level IV Trauma ER + Helipad), Moab Information Center, Moab Museum, Grand County Courthouse, Moab City Hall & Police, Public Library, USPS Post Office, Sheriff, Fire Station 1, County EMS, Rec & Aquatic Center, and Old Spanish Trail Arena.

## Visitor Features
- **Slim Non-Blocking Pop-Up Cards**: Browse menus, trail info, quick facts, Moab local tips, Google Maps directions, and one-click **"Nearby on the Map"** jumps while keeping the map live.
- **Shareable Deep Links**: Every spot updates `#spot=<id>` in the URL and includes a one-click copy-link button (`🔗`).
- **Moab Visitor Guide (`🧭 Plan`)**: National Park timed-entry info, desert hydration & safety, free parking & addressing tips, and 4 clickable mini-itineraries.
- **Time-of-Day Lighting & 16-Bit SFX**: Switch between Morning, High Noon, Moab Sunset, and Starry Night with streetlamp glow and optional retro sound effects.
- **Keyboard Shortcuts**: `/` focuses search, `+` / `-` zooms, `Esc` closes panels.

## How to Publish Online (Free Static Hosting)
This app requires **no build step or backend server** — it is 100% pure HTML, CSS, and JavaScript.

1. **Netlify Drop (Fastest — 30 seconds)**: Drag and drop the `moab-pixel-map` folder onto [app.netlify.com/drop](https://app.netlify.com/drop).
2. **GitHub Pages**: Push this folder to a GitHub repository, go to **Settings → Pages**, and select your branch root (`/`).
3. **Cloudflare Pages / Vercel**: Connect your repository or upload the folder directly with no build command and output directory `.`.

### Run Locally
Open `index.html` directly in any browser, or start a local preview server:
```bash
python -m http.server 8765 --bind 127.0.0.1
```
Then visit `http://127.0.0.1:8765`.
