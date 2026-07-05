import type { Listing, ScoredListing } from "../types";
import { refFor } from "../data/reference";

const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

/**
 * Anchor price = expected market price for each model at the reference point of
 * model year 2020, ~45,000 miles, mid trim, 4WD. Depreciation and mileage are
 * applied from there. Tuned to 2026 regional pricing.
 */
const PRICE_ANCHOR: Record<string, number> = {
  "Toyota Tundra": 37500,
  "Chevrolet Silverado 1500": 33000,
  "GMC Sierra 1500": 34500,
  "Ford F-150": 33500,
  "Ram 1500": 33500,
  "Nissan Titan": 30000,
};

const TRIM_MULTIPLIER: Record<string, number> = {
  WT: 0.9, XL: 0.9, Tradesman: 0.9, SR: 0.92, Custom: 0.95,
  SR5: 1.0, LT: 1.0, SLE: 1.0, XLT: 1.0, SV: 1.0, "Big Horn": 1.02,
  STX: 0.98, Elevation: 1.02, RST: 1.05, "SR5 TRD": 1.05, "LT Trail Boss": 1.08,
  Lariat: 1.12, SLT: 1.1, SL: 1.08, Laramie: 1.14, Limited: 1.16,
  "PRO-4X": 1.08, Platinum: 1.2, Rebel: 1.12, LTZ: 1.12,
};

const REF_YEAR = 2020;
const REF_MILES = 45000;
const YEAR_STEP = 2300; // $/model-year of depreciation
const MILE_RATE = 0.13; // $/mile

export function fairPriceFor(l: Listing): number {
  const anchor = PRICE_ANCHOR[`${l.brand} ${l.model}`] ?? 32000;
  const trim = TRIM_MULTIPLIER[l.trim] ?? 1.0;
  let price = anchor * trim;
  price += (l.year - REF_YEAR) * YEAR_STEP;
  price += (REF_MILES - l.mileage) * MILE_RATE;
  if (l.drivetrain === "2WD") price -= 1800;
  if (l.engine === "Turbo V6") price -= 400; // EcoBoost softer resale vs V8
  if (l.engine === "V6") price -= 1500;
  if (l.engine === "Diesel") price += 2500;
  return Math.round(price / 10) * 10;
}

export function scoreListing(l: Listing): ScoredListing {
  const ref = refFor(l.brand, l.model);
  const reliability = ref?.reliability ?? 7.5;
  const lifespan = ref?.lifespanMiles ?? 185000;
  const odds200k = ref?.odds200k ?? 25;

  const fairPrice = fairPriceFor(l);
  const priceDelta = l.price - fairPrice;
  const priceDeltaPct = priceDelta / fairPrice;

  const remainingMiles = Math.max(lifespan - l.mileage, 10000);
  const costPerRemainingMile = l.price / remainingMiles;

  // --- component scores (0-100) ---
  const dealScore = clamp(50 - priceDeltaPct * 300);
  const cprmScore = clamp(((0.34 - costPerRemainingMile) / (0.34 - 0.14)) * 100);
  const reliabilityScore = clamp((reliability / 10) * 100);
  const oddsScore = clamp(((odds200k - 18) / (40 - 18)) * 100);
  const freshnessScore = clamp(((70000 - l.mileage) / (70000 - 25000)) * 100);

  const valueScore = Math.round(
    dealScore * 0.28 +
      cprmScore * 0.3 +
      reliabilityScore * 0.2 +
      oddsScore * 0.1 +
      freshnessScore * 0.12
  );

  const reasons: string[] = [];
  if (priceDeltaPct <= -0.08)
    reasons.push(`Priced ~${Math.round(-priceDeltaPct * 100)}% below regional market`);
  else if (priceDeltaPct >= 0.06)
    reasons.push(`Priced ~${Math.round(priceDeltaPct * 100)}% above market — negotiate`);
  else reasons.push("Priced in line with the local market");

  if (reliability >= 8.8) reasons.push("Top-tier dependability rating");
  if (odds200k >= 32) reasons.push(`~${odds200k}% odds of reaching 200k miles`);
  if (l.mileage <= 45000) reasons.push("Low miles — lots of life left");
  if (costPerRemainingMile <= 0.2)
    reasons.push(`Excellent $${costPerRemainingMile.toFixed(2)}/remaining-mile value`);
  if (l.drivetrain === "2WD") reasons.push("2WD — cheaper, less winter grip");
  if (ref && (l.engine === "Turbo V6") && l.brand === "Ford")
    reasons.push("EcoBoost — prefer 5.0L V8 for long-haul simplicity");

  return {
    ...l,
    valueScore,
    fairPrice,
    priceDelta,
    priceDeltaPct,
    remainingMiles,
    reliability,
    odds200k,
    costPerRemainingMile,
    grade: gradeFor(valueScore),
    reasons,
  };
}

export function gradeFor(score: number): string {
  if (score >= 86) return "A+";
  if (score >= 82) return "A";
  if (score >= 78) return "A-";
  if (score >= 74) return "B+";
  if (score >= 69) return "B";
  if (score >= 64) return "B-";
  if (score >= 58) return "C+";
  return "C";
}

export function scoreAll(listings: Listing[]): ScoredListing[] {
  return listings.map(scoreListing).sort((a, b) => b.valueScore - a.valueScore);
}
