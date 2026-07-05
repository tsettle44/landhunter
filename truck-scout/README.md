# Truck Scout — Full-Size Used Truck Value Finder (Noblesville, IN)

A single-page web app that searches, scores, and analyzes **full-size half-ton
pickup trucks for sale within ~100 miles of Noblesville, Indiana**, tuned to a
specific buyer profile:

- **Budget:** ≤ $35,000
- **Mileage target:** ≤ 60,000 miles
- **All brands** compared head-to-head (Toyota, Ford, Chevrolet, GMC, Ram, Nissan)

It answers the questions: _what's the best value truck right now, which holds up
longest, which is most reliable, and what year/make/model/mileage is the sweet
spot?_

## What it does

- **Ranks every listing** with a 0–100 **value score** and a letter grade.
- **Top Picks** view surfaces the single best-value truck right now plus runners-up.
- **All Listings** view is fully filterable (price, mileage, distance, brand, 4WD, sort).
- **Brand & Model Analysis** view charts value/reliability/price and gives a
  model-by-model buyer's guide with the **sweet-spot years** and **watch-outs**
  for each truck line.

## How the value score works

Each listing is scored on five weighted components:

| Component | Weight | What it measures |
| --- | ---: | --- |
| Cost per remaining mile | 30% | Price ÷ estimated miles of life left — the truest "value" metric |
| Deal vs. market | 28% | How far below/above the estimated fair market price it is |
| Reliability | 20% | Model dependability rating (0–10) |
| 200k-mile odds | 10% | Probability the model reaches 200,000 miles |
| Low-mileage freshness | 12% | Rewards lower odometer relative to the 60k goal |

Fair market price is estimated from a per-model price anchor with depreciation
(~$2,300/model-year) and mileage ($0.13/mi) adjustments, plus trim, drivetrain
and engine modifiers. See `src/lib/scoring.ts`.

## Current findings (default filters: ≤$35k, ≤60k mi, ≤100 mi)

**Best value right now:** a **2019 Toyota Tundra SR5 TRD** — Toyota's longevity
(≈256k-mile lifespan, ~36% odds of 200k) at a price that finally lines up under
$35k, giving the lowest cost-per-remaining-mile in the set.

**Best-value brands (tie):** **Toyota Tundra, Chevrolet Silverado 1500, and GMC
Sierra 1500** lead on average value. The Silverado/Sierra are the practical
**sweet spot** — near-Toyota reliability at meaningfully lower prices and far
wider local inventory.

- **Best longevity:** Toyota Tundra (5.7L V8, routinely 250k+ miles).
- **Best reliability:** Tundra, then Silverado/Sierra 1500.
- **Best availability + value:** Chevrolet Silverado 1500 (2016–2018 last-gen,
  or 2020–2021), and the widely-available Ford F-150 (prefer the 5.0L V8).
- **Dark-horse value:** Nissan Titan (5.6L V8) — cheapest per truck because it
  depreciates hard; great if you plan to keep it.
- **Buy carefully:** Ram 1500 rides best but costs the most to keep long-term —
  buy the plain HEMI, skip eTorque and air suspension.

> The sweet spot for this buyer: a **2019–2021 Chevrolet Silverado / GMC Sierra
> 1500 4x4 Crew Cab with the 5.3L V8 and 40k–55k miles around $32k–$35k**, with
> the Tundra as the longevity play and the F-150 5.0L V8 as the high-availability
> alternative.

## Data & sources

Reliability, longevity and resale figures are distilled from public 2025–2026
research: **iSeeCars** reliability/best-value studies, **J.D. Power** predicted
reliability, **Consumer Reports** grades, **CarComplaints** recall/complaint
counts, and TopSpeed/MotorBiscuit longevity write-ups. See `src/data/reference.ts`.

Listings in `src/data/listings.ts` are a **representative regional snapshot**
modeled on real 2026 pricing/mileage/trim mix for the Indianapolis metro — they
are illustrative examples for analysis, **not live ads**. To go real-time, replace
that file with a fetch from a live inventory API (Marketcheck, Auto.dev, or
Cars.com) keeping the same `Listing` shape; everything else works unchanged.

## Run it

```bash
cd truck-scout
npm install
npm run dev      # http://localhost:5173
```

Other scripts:

```bash
npm run build    # type-check + production build to dist/
npm run preview  # serve the production build
```

## Tech

React 18 · TypeScript · Vite · Tailwind CSS · Recharts.

Always verify VIN, service history, and condition (and get a pre-purchase
inspection) before buying — this tool ranks value, it doesn't inspect the truck.
