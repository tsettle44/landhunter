# Noblesville Full-Size Truck Finder

A lightweight static app for comparing used full-size trucks around Noblesville, Indiana within a
100-mile search radius. The default screen matches a $35,000 budget and a preferred mileage cap of
60,000 miles.

## Run locally

From the repository root:

```bash
python3 -m http.server 4173 --directory apps/truck-finder
```

Then open <http://localhost:4173>.

The app has no build step and no package dependencies.

## What it evaluates

- Ford F-150
- Chevrolet Silverado 1500
- GMC Sierra 1500
- Ram 1500
- Toyota Tundra
- Nissan Titan

Each listing is scored for:

- Budget fit
- Mileage fit
- Estimated value per remaining mile
- Brand/model reliability
- Brand/model longevity
- Distance from Noblesville
- Model year

## Current market takeaway

The researched snapshot shows the strongest exact matches under $35k and near/under 60k miles are
2020-2021 Ford F-150, 2020 Chevrolet Silverado 1500, and 2020 GMC Sierra 1500 examples. Toyota
Tundra remains the longevity leader, but low-mile Tundras are hard to find locally under this
budget. Ram 1500 and Nissan Titan can be good value stretches when condition and service history are
excellent, but the local examples found were generally over the preferred mileage target.

## Refreshing listings

Update `src/data.js`:

1. Replace or add objects in `LISTINGS`.
2. Keep `price`, `mileage`, `distanceMiles`, `sourceName`, and `sourceUrl` populated.
3. Update `MARKET_CONTEXT.searchedAt`.
4. Open the app and adjust the filters to confirm rankings still make sense.

The app intentionally avoids scraping marketplace pages at runtime because inventory sites often
block automated access and listings change quickly. Source links are included for human verification.
