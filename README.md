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
| 3D terrain (`/essentials/maps/india/3d`) | Heights: AWS Terrain Tiles. Colour: ESA WorldCover Sentinel-2 composite 2021, CC BY 4.0 | Tiles in `public/data/terrain`, built by `scripts/build-terrain-imagery.py`, with shadows worked out from the heights. No outside borders: lines are the atlas's own |
| Natural regions in the 3D view | Natural Earth (public domain); RESOLVE Ecoregions 2017, CC BY 4.0 | `india/physio_shapes.geojson`, built by `scripts/build-physio-shapes.py`. Approximate, drawn with a soft edge |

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

Guests can open every page and take PYQ tests; their practice answers stay in the current browser.
Signing in saves PYQ practice answers and completed test summaries to the account, so they follow the user
across devices. The **My progress** page shows both. A timed attempt in progress stays in its browser tab.

Accounts run on [Supabase](https://supabase.com): Supabase Auth handles sign-up, passwords, email
verification and password resets; two tables (`practice`, `tests`) hold progress behind row level
security, so each user can read and change only their own rows. There is no server of our own, so the
site deploys on Vercel as a static app. Without the two variables below, the site runs guest-only.

### Setting up Supabase (once)

1. Create a project at https://supabase.com/dashboard (the free plan is enough).
2. **SQL Editor → New query**: paste `supabase/schema.sql` and run it.
3. **Project Settings → API**: copy the *Project URL* and the *anon / publishable* key.
4. Locally: copy `.env.example` to `.env.local` and fill in both values, then restart `npm run dev`.
5. On Vercel: **Project → Settings → Environment Variables**: add `VITE_SUPABASE_URL` and
   `VITE_SUPABASE_ANON_KEY` with the same values, then redeploy.
6. **Authentication → URL Configuration**: set *Site URL* to the live site (e.g. `https://your-site.vercel.app`)
   and add `https://your-site.vercel.app/account` and `http://localhost:5173/account` to *Redirect URLs*.
7. **Authentication → Sign In / Providers → Email**: keep *Confirm email* on, and set the password minimum to 8.
8. **Authentication → Emails → Confirm signup**: to send a code as well as a link, add
   `Your code is {{ .Token }}` to the template. Both the code and the link work.
9. **Email sending**: Supabase's built-in sender only delivers to your own team's addresses and a few
   emails an hour. For real users, set up custom SMTP under **Authentication → Emails → SMTP Settings**
   (for example Resend, Brevo or a Gmail app password).

To see who has signed up: **Authentication → Users**, or in the SQL Editor run
`select * from public.accounts_overview;` (name, attempts, optional subject, verification date).
