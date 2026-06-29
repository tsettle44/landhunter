# LandHunter Indiana

LandHunter is a browser-based hunting property research map for Indiana. It is built around a Noblesville home base and helps rank for-sale or watchlist land opportunities against public hunting, fishing, waterfowl, and recreation evidence.

The app is intentionally honest about data ownership:

- Public hunting/fishing/recreation layers come from live Indiana DNR and IndianaMap ArcGIS services.
- Private "for-sale" listings are imported from JSON that you control or from a licensed listing/parcel API export.
- It does not scrape Zillow, Realtor, LandWatch, LandSearch, OnX, Acres, or MLS pages.

## What it does

- Shows an OnX-style Indiana map with:
  - DNR hunting area boundaries and access points.
  - Managed lands marked as open to hunting.
  - Public fishing access sites.
  - Waterfowl zones.
  - Deer reduction zone boundaries.
  - A Noblesville-based two-hour planning radius.
  - Curated Indiana hunting-property hotspot markers.
- Scores imported and sample opportunities by:
  - Estimated drive distance from Noblesville.
  - Nearby public hunting evidence.
  - Nearby public fishing/water access.
  - Acreage.
  - Price per acre when available.
  - Habitat tags such as wetlands, hardwoods, crop edge, river bottom, public land adjacency, and reservoir.
  - Species focus: deer, turkey, waterfowl, fishing, and recreation.
- Lets you import real listing JSON in the browser.

## Data sources researched

The current app consumes or documents these public and licensed-source paths:

| Need | Source | App status |
| --- | --- | --- |
| Public hunting areas | Indiana DNR `Hunting_Areas_RO` FeatureServer | Live layer |
| Managed lands open to hunting | Indiana Natural Heritage `ManagedLandsAll_Live_HUNT` FeatureServer | Live layer |
| Fishing access | Indiana DNR `Fish_Access_RO` FeatureServer | Live layer |
| Waterfowl zones | Indiana DNR `Hunting_Areas_Waterfowl_Zones` FeatureServer | Live layer |
| Deer reduction zones | Indiana DNR `DRZ_RO` FeatureServer | Optional live layer |
| Parcel boundaries/ownership | County GIS, AribaTax Indiana Property Data API, or other licensed parcel source | Documented integration path |
| Active for-sale land listings | MLS/IDX, LandSearch/LandWatch export, broker feed, or manual JSON | Import interface |

## Getting started

```bash
npm install
npm run dev
```

Open the local Vite URL shown in the terminal.

Build and test:

```bash
npm test
npm run build
```

## Importing real listings

Use the file picker in the sidebar and import a JSON array or an object with a `listings` array. See `public/example-listings.json`.

```json
{
  "listings": [
    {
      "id": "watch-wabash-001",
      "title": "Wabash reservoir tract",
      "county": "Wabash",
      "coordinates": {
        "lat": 40.7285,
        "lng": -85.9223
      },
      "acres": 48,
      "price": 329000,
      "url": "https://example.com/replace-with-real-listing",
      "status": "for-sale",
      "source": "Manual research export",
      "speciesFocus": ["deer", "turkey", "fishing"],
      "habitatTags": ["reservoir", "mixed cover", "crop edge"],
      "notes": "Replace this with a real listing record."
    }
  ]
}
```

Allowed `speciesFocus` values:

- `deer`
- `turkey`
- `waterfowl`
- `fishing`
- `recreation`

Allowed `status` values:

- `for-sale`
- `watchlist`
- `sample`

## Practical listing-feed options

For a production-grade "all available for-sale lots" layer, use one of these legal data paths:

1. MLS/IDX feed through a broker relationship.
2. Land broker export that allows reuse in your private research app.
3. LandSearch, LandWatch, Acres, or similar provider API/export if licensed.
4. AribaTax or county GIS for parcel geometry plus a separate licensed listing feed for sale status.
5. Manual watchlist JSON for candidate parcels found during research.

The map and scoring engine are already designed so a backend feed can output the same listing schema.

## Current scoring model

Scores are deterministic and designed for triage, not final buying decisions. High-ranking parcels generally combine:

- A realistic Noblesville drive.
- Nearby public hunting or managed-land evidence.
- Water, reservoir, wetland, or fishing access proximity.
- Enough acreage for pressure control.
- Habitat tags that imply deer/turkey/waterfowl utility.
- Reasonable price per acre when price is supplied.

Always verify access, current hunting regulations, zoning, floodplain, easements, neighbors, timber quality, trail-camera evidence, and exact boundaries before acting on any listing.
