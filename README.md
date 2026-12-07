# UPSCAtlas

Dark-themed prep workspace for UPSC aspirants, organised as **Prelims → Mains → Essentials**.
The first live module is the **Atlas** (Essentials → Maps), with India and World views.

## Run

```powershell
npm install
npm run dev
```

Open http://localhost:5173.

## Data and accuracy

Every map feature carries a `src` field that the UI shows as a badge, so you always know how
reliable a boundary or position is.

| Layer | Source | Notes |
|---|---|---|
| India outline | DataMeet `india-soi.geojson` (Survey of India) | Official Indian boundary incl. J&K, Ladakh, Aksai Chin, Arunachal |
| States / UTs | DataMeet `States/Admin2` | 28 states + 8 UTs (post-2019 J&K/Ladakh, merged DNH & DD) |
| World countries | Natural Earth 1:10m **India point-of-view** edition | Borders shown as India claims them |
| Ramsar sites | Ramsar Sites Information Service (RSIS) WFS | Official boundaries; older sites without an RSIS polygon fall back to OSM, else the official centroid |
| National Parks | OpenStreetMap | WDPA's India NP records are forest compartments and unusable |
| Tiger Reserves | OpenStreetMap + curated NTCA list | If the reserve isn't mapped, its core NP/WLS is shown and labelled "Core area only" |
| Biosphere Reserves | OpenStreetMap + curated list of 18 | Most BR boundaries are not published as open data; shown as approximate points |
| Rivers, lakes | OpenStreetMap relations / water polygons | Matched by name + location against a curated UPSC list |
| Passes, dams, peaks | OpenStreetMap nodes, matched to curated lists | Unmatched entries are flagged "Approximate location" |
| Ranges, plateaus, coasts | Curated label positions | Regions without fixed boundaries, so these are labels only |
| World physical | Natural Earth 1:10m | Rivers, lakes, regions, seas/straits, peaks |
| Relief shading | AWS Terrain Tiles (Mapzen terrarium) | Contains no borders |

Licences: OSM data © OpenStreetMap contributors (ODbL). Natural Earth is public domain. RSIS data
© Ramsar Convention Secretariat. DataMeet state boundaries are CC BY 4.0, and `india-soi.geojson` is
CC BY-SA 2.5 / ODbL.

## Rebuilding the data

```powershell
# Geofabrik India OSM extract (1.7 GB), kept in a local cache outside OneDrive:
#   https://download.geofabrik.de/asia/india/india-latest.osm.pbf -> %LOCALAPPDATA%/upsc-atlas-cache/
python scripts/extract_pbf.py         # protected areas, named lakes, river lines -> data/raw/pbf_*.geojson (~13 min)
python scripts/build_data.py          # -> public/data/**, plus data/coverage.json
```

The raw Natural Earth / DataMeet / RSIS downloads are listed in `scripts/build_data.py`.
The Overpass scripts (`fetch_osm*.py`) remain as a fallback. Protected areas also use the EJAtlas
"Protected Area in India" layer (WII notified areas). Wildlife sanctuaries are not a map layer; they are only
used to build tiger- and biosphere-reserve cores.

`data/coverage.json` reports, item by item, which features got a real boundary and which fell back
to a point. Check it after every rebuild.

Curated reference lists (tiger reserves, biosphere reserves, rivers, lakes, passes, dams, peaks,
physiographic labels) live in `scripts/curated.py`. Their coordinates are only fallbacks: the build
replaces them with OSM positions when a name match is found nearby.

## Prelims PYQs (`/prelims/pyq`)

- **GS Paper I 2011–2026** (1,600 questions) and **CSAT 2011–2026** (1,280 questions, with passages and figures).

- Answers follow UPSC's final answer keys: checked 100/100 against the official 2020 GS key, and 961 of 970 matching
  questions agree with the user's topic-wise compilation (`data/pyq/verification.json` lists the rest).
  The 2026 papers use provisional keys. CSAT 2012 has no answer key.


CSAT 2026 uses a digital transcription of the English Set A booklet and the matching Series A provisional answer key. Source links appear with the paper in the app.

## Optional UPSCAtlas accounts

Guests can open every page and take PYQ tests. Guest practice answers stay
in the current browser. Signing in uses a separate account for saved PYQ
practice answers and completed test summaries. The **My progress** page
shows both. A timed attempt in progress stays in its current browser tab.

Use Node.js 22.13 or newer. `npm run dev` includes the accounts API.
For deployment, run `npm run build`, then `npm start`. The Node server
serves both the app and its API on the same origin (port 3000 by default).
A static-only deployment supports guest browsing.

Set `PREPVERSE_DB` to a SQLite path on a persistent volume in production.
The local default is `.prepverse/accounts.sqlite`. Serve the app over HTTPS
and set `PREPVERSE_SECURE_COOKIES=1` for an HTTPS deployment.

Set `PREPVERSE_SMTP_URL` to the SMTP connection string from your email
provider and `PREPVERSE_SMTP_FROM` to a sender address verified by that
provider. For example, the connection string format for implicit TLS is
`smtps://USERNAME:PASSWORD@SMTP_HOST:465`. For STARTTLS on port 587, use
`smtp://USERNAME:PASSWORD@SMTP_HOST:587?requireTLS=true`. URL-encode special
characters in the credentials. Store these values in the host's server
secrets and restart the service.

Sign-up requires a name and email verification. The app sends a six-digit
code that expires after 10 minutes. Existing accounts verify their email
and add a name on their next sign-in. UPSC attempts and optional subject
are optional profile fields. Password recovery is outside this version.

Run `npm run accounts:list` from the server's project directory to see
registered emails, names, UPSC attempts, optional subjects, and verification
status. Use the same `PREPVERSE_DB` setting as the running app. The list is
available to operators with server access.

## Vercel deployment

The Vercel configuration builds the Vite app and serves client-side routes.
This deployment supports guest use. Account sign-in and cross-device progress
require the Express account service on a host with persistent storage, with
Vercel routing `/api/` requests to that service.
