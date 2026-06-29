import { HOME_BASE, TWO_HOUR_DRIVE_MILES } from "../data/sources";
import type { Coordinates, OpportunityListing, RecreationPoint, ScoredOpportunity, SpeciesFocus } from "../types";
import { estimateDriveMiles, milesBetween } from "./geo";

const HABITAT_WEIGHTS: Record<string, number> = {
  wetlands: 8,
  wetland: 8,
  floodplain: 7,
  "river bottom": 7,
  "crop edge": 6,
  "ag edge": 6,
  hardwoods: 6,
  "ridge terrain": 5,
  "public land adjacency": 8,
  "state forest edge": 7,
  reservoir: 6,
  "mixed cover": 5,
  "reclaimed pits": 6,
  waterfowl: 6,
  bowhunting: 4,
  "quick drive": 5
};

export type ScoreContext = {
  home?: Coordinates;
  maxDriveMiles?: number;
  huntingPoints?: RecreationPoint[];
  fishingPoints?: RecreationPoint[];
  speciesFocus?: SpeciesFocus[];
};

export function scoreOpportunities(
  listings: OpportunityListing[],
  context: ScoreContext = {}
): ScoredOpportunity[] {
  return listings
    .map((listing) => scoreOpportunity(listing, context))
    .sort((a, b) => b.score - a.score);
}

export function scoreOpportunity(
  listing: OpportunityListing,
  {
    home = HOME_BASE,
    maxDriveMiles = TWO_HOUR_DRIVE_MILES,
    huntingPoints = [],
    fishingPoints = [],
    speciesFocus = []
  }: ScoreContext = {}
): ScoredOpportunity {
  const directMiles = milesBetween(home, listing.coordinates);
  const driveMiles = estimateDriveMiles(home, listing.coordinates);
  const nearestHuntingMiles = nearestDistance(listing.coordinates, huntingPoints);
  const nearestFishingMiles = nearestDistance(listing.coordinates, fishingPoints);
  const pricePerAcre = listing.price ? listing.price / listing.acres : undefined;

  const reasons: string[] = [];
  let score = 0;

  const driveScore = clamp(1 - driveMiles / maxDriveMiles, -0.35, 1) * 26;
  score += driveScore;
  if (driveMiles <= maxDriveMiles) {
    reasons.push(`Inside the ${maxDriveMiles}-mile two-hour planning radius`);
  } else {
    reasons.push(`Outside the two-hour planning radius by about ${(driveMiles - maxDriveMiles).toFixed(0)} miles`);
  }

  const huntingScore = proximityScore(nearestHuntingMiles, 18, 22);
  score += huntingScore;
  if (nearestHuntingMiles !== undefined && nearestHuntingMiles <= 12) {
    reasons.push(`Near public hunting access (${nearestHuntingMiles.toFixed(1)} miles)`);
  }

  const fishingScore = proximityScore(nearestFishingMiles, 15, 12);
  score += fishingScore;
  if (nearestFishingMiles !== undefined && nearestFishingMiles <= 10) {
    reasons.push(`Near public fishing/water access (${nearestFishingMiles.toFixed(1)} miles)`);
  }

  const acreageScore = acreagePotential(listing.acres);
  score += acreageScore;
  if (listing.acres >= 40) {
    reasons.push(`${listing.acres} acres gives room for huntable layout and pressure control`);
  }

  const habitatScore = listing.habitatTags.reduce((total, tag) => total + (HABITAT_WEIGHTS[tag.toLowerCase()] ?? 2), 0);
  score += Math.min(18, habitatScore);
  if (listing.habitatTags.length > 0) {
    reasons.push(`Habitat signals: ${listing.habitatTags.slice(0, 3).join(", ")}`);
  }

  const matchCount = listing.speciesFocus.filter((species) => speciesFocus.length === 0 || speciesFocus.includes(species)).length;
  score += Math.min(12, matchCount * 4);
  if (speciesFocus.length > 0 && matchCount > 0) {
    reasons.push(`Matches selected focus: ${listing.speciesFocus.filter((species) => speciesFocus.includes(species)).join(", ")}`);
  }

  if (pricePerAcre !== undefined) {
    const valueScore = pricePerAcre <= 6000 ? 10 : pricePerAcre <= 9000 ? 6 : pricePerAcre <= 12000 ? 3 : -2;
    score += valueScore;
    if (valueScore >= 6) {
      reasons.push(`Attractive modeled price/acre (${formatRounded(pricePerAcre)})`);
    }
  }

  if (listing.status === "for-sale") {
    score += 4;
    reasons.push("Imported as an active for-sale listing");
  }

  const normalizedScore = Math.round(clamp(score, 0, 100));

  return {
    ...listing,
    score: normalizedScore,
    grade: gradeFor(normalizedScore),
    distanceFromHomeMiles: directMiles,
    estimatedDriveMiles: driveMiles,
    nearestHuntingMiles,
    nearestFishingMiles,
    pricePerAcre,
    reasons: reasons.slice(0, 5)
  };
}

function nearestDistance(origin: Coordinates, points: RecreationPoint[]): number | undefined {
  if (points.length === 0) {
    return undefined;
  }

  return points.reduce<number | undefined>((closest, point) => {
    const candidate = milesBetween(origin, point.coordinates);
    return closest === undefined || candidate < closest ? candidate : closest;
  }, undefined);
}

function proximityScore(distanceMiles: number | undefined, maxDistance: number, maxScore: number): number {
  if (distanceMiles === undefined) {
    return maxScore * 0.35;
  }

  return clamp(1 - distanceMiles / maxDistance, 0, 1) * maxScore;
}

function acreagePotential(acres: number): number {
  if (acres >= 80) {
    return 14;
  }

  if (acres >= 40) {
    return 11;
  }

  if (acres >= 20) {
    return 7;
  }

  if (acres >= 10) {
    return 4;
  }

  return 1;
}

function gradeFor(score: number): ScoredOpportunity["grade"] {
  if (score >= 82) {
    return "A";
  }

  if (score >= 68) {
    return "B";
  }

  if (score >= 52) {
    return "C";
  }

  return "D";
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function formatRounded(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}
