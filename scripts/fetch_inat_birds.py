#!/usr/bin/env python3
"""
Fetch recent open-GPS bird observations (Aves, taxon_id=3) from iNaturalist API v1
across Arches National Park, Moab Valley, and Spanish Valley, classify each bird
by taxonomic guild, project GPS -> Moab Pixelverse canvas coordinates, and write
a compact static JSON cache at src/data/inatBirds.json.

Zero external dependencies (Python 3 stdlib only) for fast, free GitHub Actions runs!
"""

import collections
import datetime
import json
import math
import pathlib
import sys
import urllib.parse
import urllib.request

REPO_ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_PATH = REPO_ROOT / "src" / "data" / "inatBirds.json"

MOAB_OFFSET_X = 1320
MOAB_OFFSET_Y = 1480
WORLD_W = 4600
WORLD_H = 6020
WINDOW_DAYS = 90
MAX_OBSERVATIONS = 180

# Arches + West Moab (Potash Rd / Amasa Back) + Moab Valley + East Moab / Hell's Revenge + Spanish Valley -> Ken's Lake
BBOX = {
    "swlat": 38.464,
    "swlng": -109.740,
    "nelat": 38.808,
    "nelng": -109.375,
}

# 8-group biological taxonomy classifier using iNaturalist ancestor_ids
GUILD_META = {
    "raptor": {"label": "Birds of Prey", "short": "Prey", "color": "#c95e27"},
    "owl": {"label": "Owls", "short": "Owls", "color": "#6d4c8c"},
    "waterbird": {"label": "Waterbirds", "short": "Water", "color": "#28869c"},
    "corvid": {"label": "Corvids", "short": "Corvids", "color": "#364978"},
    "woodpecker": {"label": "Woodpeckers", "short": "Woodpeckers", "color": "#b83b32"},
    "hummingbird": {"label": "Hummingbirds", "short": "Hummers", "color": "#2c9c6b"},
    "upland": {"label": "Upland & Doves", "short": "Upland", "color": "#b57b3c"},
    "songbird": {"label": "Songbirds", "short": "Songbirds", "color": "#3a84bd"},
}

# Authoritative iNaturalist Taxon Ancestor IDs
RAPTOR_IDS = {71261, 67570, 559244}          # Accipitriformes, Falconiformes, Cathartiformes (Vultures)
OWL_IDS = {19350}                            # Strigiformes
WATERBIRD_IDS = {6888, 67566, 67561, 67564, 4, 5, 4265, 2114}  # Ducks/Geese, Herons/Ibises, Shorebirds, Grebes/Rails/Kingfishers/Pelicans
CORVID_IDS = {7823}                          # Corvidae (Ravens, Crows, Jays, Magpies)
WOODPECKER_IDS = {17550}                     # Piciformes
HUMMINGBIRD_IDS = {5562, 67572, 47126}       # Apodiformes / Trochilidae / Swifts
UPLAND_IDS = {2708, 573, 67562}              # Columbiformes (Doves/Pigeons), Galliformes (Quail/Turkey), Cuculiformes (Roadrunner)
SONGBIRD_IDS = {7251}                        # Passeriformes (excluding Corvidae)


def classify_guild(taxon):
    anc = set(taxon.get("ancestor_ids") or [])
    name_low = (taxon.get("preferred_common_name") or taxon.get("name") or "").lower()

    if anc & OWL_IDS or "owl" in name_low:
        return "owl"
    if anc & RAPTOR_IDS or any(k in name_low for k in ("hawk", "eagle", "falcon", "kestrel", "merlin", "vulture", "osprey", "harrier")):
        return "raptor"
    if anc & WATERBIRD_IDS or any(k in name_low for k in ("duck", "mallard", "merganser", "goose", "heron", "egret", "teal", "shoveler", "grebe", "coot", "killdeer", "sandpiper", "ibis", "kingfisher", "gull")):
        return "waterbird"
    if anc & CORVID_IDS or any(k in name_low for k in ("raven", "crow", "jay", "magpie", "nutcracker")):
        return "corvid"
    if anc & WOODPECKER_IDS or any(k in name_low for k in ("woodpecker", "flicker", "sapsucker")):
        return "woodpecker"
    if anc & HUMMINGBIRD_IDS or any(k in name_low for k in ("hummingbird", "swift")):
        return "hummingbird"
    if anc & UPLAND_IDS or any(k in name_low for k in ("dove", "pigeon", "quail", "chukar", "roadrunner", "turkey", "grouse")):
        return "upland"
    if anc & SONGBIRD_IDS:
        return "songbird"
    return "songbird"


def _interp_piecewise(val, knots):
    """Piecewise linear interpolation over sorted (x, y) knots."""
    if val <= knots[0][0]:
        x0, y0 = knots[0]
        x1, y1 = knots[1]
        return y0 + (val - x0) * (y1 - y0) / (x1 - x0)
    if val >= knots[-1][0]:
        x0, y0 = knots[-2]
        x1, y1 = knots[-1]
        return y0 + (val - x0) * (y1 - y0) / (x1 - x0)
    for i in range(len(knots) - 1):
        x0, y0 = knots[i]
        x1, y1 = knots[i + 1]
        if x0 <= val <= x1:
            t = (val - x0) / (x1 - x0)
            return y0 + t * (y1 - y0)
    return knots[0][1]


# Real GPS latitude -> Moab local Y (0..4540) calibrated from Arches Portal all the way south to Ken's Lake!
MOAB_LAT_TO_Y = [
    (38.4625, 4395.0),  # Ken's Lake Cutoff / US-191 South
    (38.4750, 4235.0),  # Ken's Lake Reservoir & Faux Falls
    (38.4875, 3960.0),  # Old Airport Rd / South Spanish Valley
    (38.5235, 3465.0),  # Old Spanish Trail Arena
    (38.5520, 2940.0),  # South Moab / Mill Creek Dr
    (38.5625, 2655.0),  # Kane Creek Blvd & S Main
    (38.5733, 1565.0),  # Main St & Center St (Downtown heart)
    (38.5845,  560.0),  # W 400 N / Matheson Wetlands NW
    (38.6020,  175.0),  # Colorado River US-191 Bridge
    (38.6080,   45.0),  # North canyon portal
]

# Real GPS latitude -> US-191 centerline lon & pixel X on Moab map (local Moab coords before +MOAB_OFFSET_X)
MOAB_LAT_TO_MAIN_LON = [
    (38.4625, -109.4457),
    (38.4750, -109.4570),
    (38.4875, -109.4628),
    (38.5235, -109.5230),
    (38.5625, -109.5468),
    (38.5733, -109.5498),
    (38.5845, -109.5515),
    (38.6020, -109.5750),
    (38.6080, -109.5800),
]

MOAB_LAT_TO_MAIN_X = [
    (38.4625, 1315.0),
    (38.4750, 1365.0),
    (38.4875, 1425.0),
    (38.5235, 1445.0),
    (38.5625, 1125.0),
    (38.5733,  960.0),
    (38.5845,  955.0),
    (38.6020,  485.0),
    (38.6080,  428.0),
]


def project_gps_to_canvas(lat, lon):
    """Project real GPS (lat, lon) onto the expanded 2-zone Moab Pixelverse canvas (3960 x 6020)."""
    if lat >= 38.6075:
        # Zone A: Arches National Park & West US-191 NW / Moab Brands Plateau (extended east to -109.375!)
        lon_min, lon_max = -109.685, -109.495
        lat_min, lat_max = 38.610, 38.806
        x = MOAB_OFFSET_X + 140.0 + ((lon - lon_min) / (lon_max - lon_min)) * 1670.0
        y = 1410.0 - ((lat - lat_min) / (lat_max - lat_min)) * 1320.0
        if x < 55 or x > WORLD_W - 55 or y < 65 or y > MOAB_OFFSET_Y - 35:
            return None
        return (round(x), round(y))

    # Zone B: West Moab, Downtown + Expanded East Moab, Sand Flats/Hell's Revenge, Spanish Valley & Ken's Lake
    if lat < 38.464:
        return None
    local_y = _interp_piecewise(lat, MOAB_LAT_TO_Y)
    ref_lon = _interp_piecewise(lat, MOAB_LAT_TO_MAIN_LON)
    ref_x = _interp_piecewise(lat, MOAB_LAT_TO_MAIN_X) + MOAB_OFFSET_X
    dlon = lon - ref_lon
    if dlon >= 0:
        avail = max(90.0, (WORLD_W - 68.0) - ref_x)
        # Matches true expanded East Moab scale (Main St -109.5498 -> 400 E -109.5416 = ~720px -> ~87,800 px/deg!)
        core_span = min(avail * 0.62, 1180.0)
        core_deg = core_span / 76000.0
        if dlon <= core_deg:
            dx = dlon * 76000.0
        else:
            extra = dlon - core_deg
            rem = avail - core_span
            dx = core_span + rem * (extra / (extra + 0.055))
    else:
        avail = max(120.0, ref_x - 68.0)
        # Mirrors expanded West Moab scale (Main St -> 500 W -> Stewart Ln Wetlands -> Potash/Kane Creek!)
        core_span = min(avail * 0.62, 1140.0)
        core_deg = core_span / 76000.0
        if abs(dlon) <= core_deg:
            dx = dlon * 76000.0
        else:
            extra = abs(dlon) - core_deg
            rem = avail - core_span
            dx = -(core_span + rem * (extra / (extra + 0.048)))
    x = ref_x + dx
    y = local_y + MOAB_OFFSET_Y

    if y < MOAB_OFFSET_Y + 35 or y > WORLD_H - 55:
        return None
    x = max(58.0, min(WORLD_W - 58.0, x))
    return (round(x), round(y))


def describe_zone(x, y):
    lx = x - MOAB_OFFSET_X
    if y < MOAB_OFFSET_Y:
        if lx < 0:
            return "West US-191 & Moab Brands"
        if y < 380 and lx > 560:
            return "Arches — Devils Garden"
        if lx < 560 and y < 520:
            return "Arches — Klondike Bluffs"
        if lx > 1440 and y < 700:
            return "Arches — Delicate Arch"
        if lx > 1140 and 680 <= y <= 1040:
            return "Arches — Balanced Rock & Windows"
        if y > 1140:
            return "Arches — Park Ave & Entrance"
        return "Arches National Park"

    ly = y - MOAB_OFFSET_Y
    if ly >= 4080:
        return "Ken’s Lake & Faux Falls"
    if lx < -600 and ly >= 2150:
        return "Kane Creek & Amasa Back"
    if lx < -600:
        return "Potash Rd & Colorado Portal"
    if lx > 2560 and ly < 780:
        return "Grandstaff Canyon & UT-128 East"
    if lx > 2420 and 780 <= ly <= 2380:
        return "Hell’s Revenge & Sand Flats"
    if ly < 320:
        return "Colorado River & Lions Park"
    if lx < -420 and 260 <= ly <= 1880:
        return "Matheson Wetlands Preserve"
    if lx < 368 and 260 <= ly <= 2280:
        return "West Moab"
    if ly > 2820:
        return "Spanish Valley"
    if lx > 1680 and ly <= 2680:
        return "East Moab & Mill Creek"
    if 650 <= ly <= 2280 and 340 <= lx <= 1680:
        return "Downtown Moab"
    if ly < 900:
        return "North Moab"
    return "South Moab"


def fetch_observations():
    today = datetime.date.today()
    d1 = (today - datetime.timedelta(days=WINDOW_DAYS)).isoformat()
    params = {
        "taxon_id": 3,
        "swlat": BBOX["swlat"],
        "swlng": BBOX["swlng"],
        "nelat": BBOX["nelat"],
        "nelng": BBOX["nelng"],
        "d1": d1,
        "photos": "true",
        "geoprivacy": "open",
        "quality_grade": "research,needs_id",
        "order_by": "observed_on",
        "order": "desc",
        "per_page": 200,
    }
    url = "https://api.inaturalist.org/v1/observations?" + urllib.parse.urlencode(params)
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "MoabPixelverseVisitorAtlas/1.0 (https://github.com/MoabPixelverse)",
            "Accept": "application/json",
        },
    )
    with urllib.request.urlopen(req, timeout=25) as resp:
        return json.loads(resp.read().decode("utf-8"))


def main():
    print(f"Querying iNaturalist bird observations (last {WINDOW_DAYS} days)...")
    data = fetch_observations()
    raw_results = data.get("results") or []
    print(f"Fetched {len(raw_results)} raw observations (total in bbox window: {data.get('total_results')})")

    observations = []
    used_coords = []
    guild_counts = collections.Counter()

    for obs in raw_results:
        if len(observations) >= MAX_OBSERVATIONS:
            break
        if obs.get("obscured") or obs.get("geoprivacy") in ("obscured", "private"):
            continue
        loc = obs.get("location")
        if not loc or "," not in str(loc):
            continue
        try:
            lat_s, lon_s = str(loc).split(",", 1)
            lat, lon = float(lat_s), float(lon_s)
        except ValueError:
            continue

        proj = project_gps_to_canvas(lat, lon)
        if not proj:
            continue
        px, py = proj

        # Subtle deterministic spiral offset only if two sightings share virtually identical pixels
        attempt = 0
        while any(math.hypot(px - ux, py - uy) < 16 for ux, uy in used_coords) and attempt < 18:
            attempt += 1
            angle = attempt * 2.39996  # golden angle
            radius = 12 + attempt * 2.4
            px = max(56, min(WORLD_W - 56, round(proj[0] + math.cos(angle) * radius)))
            py = max(70, min(WORLD_H - 60, round(proj[1] + math.sin(angle) * radius)))
        used_coords.append((px, py))

        taxon = obs.get("taxon") or {}
        common_name = (taxon.get("preferred_common_name") or taxon.get("name") or "Wild Bird").strip()
        sci_name = (taxon.get("name") or "").strip()
        guild = classify_guild(taxon)
        guild_counts[guild] += 1

        photos = obs.get("photos") or []
        photo_url = ""
        thumb_url = ""
        photo_attr = ""
        if photos:
            raw_url = photos[0].get("url") or ""
            thumb_url = raw_url
            photo_url = raw_url.replace("square.", "medium.") if "square." in raw_url else raw_url
            photo_attr = (photos[0].get("attribution") or "").strip()

        user = obs.get("user") or {}
        observer = user.get("login") or user.get("name") or "iNaturalist observer"
        obs_id = obs.get("id")
        observed_on = obs.get("observed_on") or (obs.get("time_observed_at") or "")[:10]

        observations.append(
            {
                "id": obs_id,
                "commonName": common_name,
                "scientificName": sci_name,
                "guild": guild,
                "guildLabel": GUILD_META[guild]["label"],
                "observedOn": observed_on,
                "qualityGrade": obs.get("quality_grade") or "needs_id",
                "x": px,
                "y": py,
                "lat": round(lat, 5),
                "lon": round(lon, 5),
                "zone": describe_zone(px, py),
                "observer": observer,
                "photoUrl": photo_url,
                "thumbUrl": thumb_url,
                "photoAttribution": photo_attr,
                "inatUrl": obs.get("uri") or f"https://www.inaturalist.org/observations/{obs_id}",
            }
        )

    payload = {
        "source": "iNaturalist API v1 (taxon_id=3, Aves)",
        "updatedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "windowDays": WINDOW_DAYS,
        "totalCount": len(observations),
        "guildCounts": dict(guild_counts),
        "observations": observations,
    }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    OUT_PATH.write_text(json.dumps(payload, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote {len(observations)} bird observations to {OUT_PATH}")
    print("Guild breakdown:", dict(guild_counts))


if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"Error fetching iNaturalist birds: {exc}", file=sys.stderr)
        sys.exit(1)
