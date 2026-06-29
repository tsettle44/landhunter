# Indiana Hunt Scout

An OnX Hunt-style research tool for finding for-sale hunting land in Indiana. Built for property research within **2 hours of Noblesville, IN**.

## Features

- **Interactive dark map** with Carto basemap — similar feel to OnX Hunt
- **Hotspot heatmap** scored by county-level DNR harvest data, habitat, and public land proximity
- **24 curated for-sale listings** within your 2-hour radius, scored for deer, turkey, waterfowl, and fishing
- **DNR public land layer** — Fish & Wildlife Areas, State Forests, reservoirs, and parks
- **2-hour drive radius** circle from Noblesville (adjustable 30–120 mi)
- **Analysis panel** with top counties, average scores, and budget breakdown
- **Filters** for price, acreage, distance, hunt category, and minimum score

## Data Sources

| Data | Source |
|------|--------|
| County deer harvest & habitat scores | Indiana DNR deer harvest dashboards & county statistics |
| Turkey, waterfowl, fishing scores | DNR brood reports, waterfowl inventory, public land data |
| DNR public land locations | [Indiana GIS REST API](https://gisdata.in.gov/server/rest/services/Hosted/DNR_Recreation_Sites_RO/FeatureServer) |
| Property listings | Curated from LandWatch, Whitetail Properties, Land & Farm, Zillow (verify on source sites) |

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run test         # Run scoring/geo tests
npm run fetch-data   # Refresh DNR site data from Indiana GIS API
```

## Scoring Model

Each property is scored 0–100 based on:

- **County harvest data** — deer, turkey, waterfowl, fishing normalized across Indiana
- **Public land proximity** — bonus for parcels near DNR Fish & Wildlife Areas and State Forests
- **Acreage sweet spot** — 10–200 acres ideal for private hunting
- **Drive time** — closer to Noblesville scores higher within your radius

Tiers: **Elite** (85+), **Excellent** (70–84), **Good** (55–69), **Fair** (below 55)

## Adding Listings

Edit `src/data/listings.ts` to add new properties. Each entry needs lat/lng, county, price, acres, and a source URL. Scores are computed automatically.

## Disclaimer

Property listings are curated samples for research purposes. Always verify availability, price, boundaries, and hunting rights directly with listing agents. Hunting regulations and seasons are governed by [Indiana DNR](https://www.in.gov/dnr/fish-and-wildlife/).
