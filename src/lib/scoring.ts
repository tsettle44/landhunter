import type { CountyStats, DnrSite, HuntCategory, HuntingProperty, PropertyTier } from "./types";
import { distanceFromHomeMi, estimateDriveTimeMin, scoreToTier } from "./geo";

const WEIGHTS: Record<HuntCategory, Record<string, number>> = {
  deer: { deer: 0.55, habitat: 0.2, publicLand: 0.15, proximity: 0.1 },
  turkey: { turkey: 0.5, habitat: 0.2, publicLand: 0.15, proximity: 0.15 },
  waterfowl: { waterfowl: 0.5, publicLand: 0.25, habitat: 0.1, proximity: 0.15 },
  fishing: { fishing: 0.5, publicLand: 0.2, habitat: 0.15, proximity: 0.15 },
  overall: { deer: 0.3, turkey: 0.2, waterfowl: 0.15, fishing: 0.15, habitat: 0.1, proximity: 0.1 },
};

function normalize(value: number, min: number, max: number): number {
  if (max === min) return 50;
  return Math.round(((value - min) / (max - min)) * 100);
}

function proximityScore(distanceMi: number, maxMi: number): number {
  if (distanceMi > maxMi) return 0;
  return Math.round((1 - distanceMi / maxMi) * 100);
}

function countyCategoryScore(county: CountyStats, category: HuntCategory): number {
  switch (category) {
    case "deer":
      return county.deerScore;
    case "turkey":
      return county.turkeyScore;
    case "waterfowl":
      return county.waterfowlScore;
    case "fishing":
      return county.fishingScore;
    case "overall":
      return Math.round(
        (county.deerScore + county.turkeyScore + county.waterfowlScore + county.fishingScore) / 4
      );
  }
}

function nearestPublicLandMi(
  lat: number,
  lng: number,
  sites: DnrSite[]
): { name: string; distanceMi: number } | null {
  let nearest: { name: string; distanceMi: number } | null = null;
  for (const site of sites) {
    const d = Math.sqrt((lat - site.lat) ** 2 + (lng - site.lng) ** 2) * 69;
    if (!nearest || d < nearest.distanceMi) {
      nearest = { name: site.name, distanceMi: d };
    }
  }
  return nearest;
}

export function scoreCountyForCategory(
  county: CountyStats,
  category: HuntCategory,
  distanceMi: number,
  maxDistanceMi: number
): number {
  const w = WEIGHTS[category];
  let score = 0;

  if (category === "overall") {
    score +=
      county.deerScore * (w.deer ?? 0) +
      county.turkeyScore * (w.turkey ?? 0) +
      county.waterfowlScore * (w.waterfowl ?? 0) +
      county.fishingScore * (w.fishing ?? 0) +
      normalize(county.habitatSqMi, 100, 600) * (w.habitat ?? 0) +
      proximityScore(distanceMi, maxDistanceMi) * (w.proximity ?? 0);
  } else {
    const categoryScore = countyCategoryScore(county, category);
    score +=
      categoryScore * (w[category] ?? 0.5) +
      normalize(county.habitatSqMi, 100, 600) * (w.habitat ?? 0) +
      normalize(county.publicLandAcres, 0, 50000) * (w.publicLand ?? 0) +
      proximityScore(distanceMi, maxDistanceMi) * (w.proximity ?? 0);
  }

  return Math.min(100, Math.max(0, Math.round(score)));
}

export function scoreProperty(
  property: Omit<HuntingProperty, "scores" | "tier" | "distanceFromHomeMi" | "driveTimeMin" | "nearestPublicLand" | "nearestPublicLandMi">,
  counties: CountyStats[],
  dnrSites: DnrSite[],
  maxDistanceMi: number
): Pick<HuntingProperty, "scores" | "tier" | "distanceFromHomeMi" | "driveTimeMin" | "nearestPublicLand" | "nearestPublicLandMi"> {
  const county = counties.find(
    (c) => c.name.toLowerCase() === property.county.toLowerCase()
  );

  const dist = distanceFromHomeMi(property.lat, property.lng);
  const nearest = nearestPublicLandMi(property.lat, property.lng, dnrSites);

  const baseScores = {
    deer: county ? scoreCountyForCategory(county, "deer", dist, maxDistanceMi) : 50,
    turkey: county ? scoreCountyForCategory(county, "turkey", dist, maxDistanceMi) : 50,
    waterfowl: county ? scoreCountyForCategory(county, "waterfowl", dist, maxDistanceMi) : 50,
    fishing: county ? scoreCountyForCategory(county, "fishing", dist, maxDistanceMi) : 50,
  };

  // Boost for acreage sweet spot (10-200 acres for hunting)
  const acreageBoost =
    property.acres >= 20 && property.acres <= 150 ? 8 :
    property.acres >= 10 && property.acres <= 300 ? 4 :
    property.acres >= 5 ? 0 : -10;

  // Boost for proximity to public hunting land
  const publicLandBoost = nearest && nearest.distanceMi < 5 ? 12 :
    nearest && nearest.distanceMi < 15 ? 6 :
    nearest && nearest.distanceMi < 30 ? 2 : 0;

  const applyBoost = (s: number) => Math.min(100, Math.max(0, s + acreageBoost + publicLandBoost));

  const scores = {
    deer: applyBoost(baseScores.deer),
    turkey: applyBoost(baseScores.turkey),
    waterfowl: applyBoost(baseScores.waterfowl),
    fishing: applyBoost(baseScores.fishing),
    overall: 0,
  };

  scores.overall = Math.round(
    scores.deer * 0.3 +
    scores.turkey * 0.2 +
    scores.waterfowl * 0.15 +
    scores.fishing * 0.15 +
    proximityScore(dist, maxDistanceMi) * 0.2
  );

  const tier: PropertyTier = scoreToTier(scores.overall);

  return {
    scores,
    tier,
    distanceFromHomeMi: Math.round(dist * 10) / 10,
    driveTimeMin: estimateDriveTimeMin(dist),
    nearestPublicLand: nearest?.name,
    nearestPublicLandMi: nearest ? Math.round(nearest.distanceMi * 10) / 10 : undefined,
  };
}

export function generateHotspotGrid(
  counties: CountyStats[],
  category: HuntCategory,
  maxDistanceMi: number,
  homeLat: number,
  homeLng: number
): { lat: number; lng: number; score: number }[] {
  const cells: { lat: number; lng: number; score: number }[] = [];
  const step = 0.15;

  for (let lat = 38.0; lat <= 41.5; lat += step) {
    for (let lng = -88.0; lng <= -84.8; lng += step) {
      const dist = Math.sqrt((lat - homeLat) ** 2 + (lng - homeLng) ** 2) * 69;
      if (dist > maxDistanceMi) continue;

      const nearestCounty = counties.reduce((best, c) => {
        const d = Math.sqrt((lat - c.lat) ** 2 + (lng - c.lng) ** 2);
        return !best || d < best.dist ? { county: c, dist: d } : best;
      }, null as { county: CountyStats; dist: number } | null);

      if (!nearestCounty) continue;

      const score = scoreCountyForCategory(
        nearestCounty.county,
        category,
        dist,
        maxDistanceMi
      );

      if (score >= 35) {
        cells.push({ lat, lng, score });
      }
    }
  }

  return cells;
}

export function rankProperties(
  properties: HuntingProperty[],
  category: HuntCategory
): HuntingProperty[] {
  return [...properties].sort((a, b) => {
    const scoreA = category === "overall" ? a.scores.overall : a.scores[category];
    const scoreB = category === "overall" ? b.scores.overall : b.scores[category];
    return scoreB - scoreA;
  });
}
