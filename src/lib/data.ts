import { COUNTY_STATS } from "@/data/counties";
import { DNR_SITES } from "@/data/dnr-sites";
import { RAW_LISTINGS } from "@/data/listings";
import { isWithinRadius } from "@/lib/geo";
import { generateHotspotGrid, rankProperties, scoreProperty } from "@/lib/scoring";
import type {
  AnalysisSummary,
  CountyStats,
  DnrSite,
  HuntCategory,
  HuntingProperty,
  MapFilters,
} from "@/lib/types";
import { DEFAULT_FILTERS, HOME_LOCATION } from "@/lib/types";

const MAX_DISTANCE = 120;

function buildProperties(): HuntingProperty[] {
  return RAW_LISTINGS.map((raw) => {
    const computed = scoreProperty(raw, COUNTY_STATS, DNR_SITES, MAX_DISTANCE);
    return { ...raw, ...computed };
  }).filter((p) => isWithinRadius(p.lat, p.lng, MAX_DISTANCE));
}

let cachedProperties: HuntingProperty[] | null = null;

export function getProperties(): HuntingProperty[] {
  if (!cachedProperties) {
    cachedProperties = buildProperties();
  }
  return cachedProperties;
}

export function getCounties(): CountyStats[] {
  return COUNTY_STATS;
}

export function getDnrSites(): DnrSite[] {
  return DNR_SITES;
}

export function getFilteredProperties(filters: Partial<MapFilters> = {}): HuntingProperty[] {
  const merged = { ...DEFAULT_FILTERS, ...filters };
  let props = getProperties();

  props = props.filter(
    (p) =>
      p.distanceFromHomeMi <= merged.maxDistanceMi &&
      p.acres >= merged.minAcres &&
      p.price <= merged.maxPrice
  );

  const scoreKey = merged.category === "overall" ? "overall" : merged.category;
  props = props.filter((p) => p.scores[scoreKey] >= merged.minScore);

  return rankProperties(props, merged.category);
}

export function getHotspots(category: HuntCategory, maxDistanceMi: number = MAX_DISTANCE) {
  return generateHotspotGrid(
    COUNTY_STATS,
    category,
    maxDistanceMi,
    HOME_LOCATION.lat,
    HOME_LOCATION.lng
  );
}

export function getAnalysis(filters: Partial<MapFilters> = {}): AnalysisSummary {
  const merged = { ...DEFAULT_FILTERS, ...filters };
  const props = getFilteredProperties(merged);

  const countyMap = new Map<string, { count: number; totalScore: number }>();
  for (const p of props) {
    const existing = countyMap.get(p.county) ?? { count: 0, totalScore: 0 };
    existing.count++;
    existing.totalScore += p.scores.overall;
    countyMap.set(p.county, existing);
  }

  const topCounties = [...countyMap.entries()]
    .map(([name, data]) => ({
      name,
      count: data.count,
      avgScore: Math.round(data.totalScore / data.count),
    }))
    .sort((a, b) => b.avgScore - a.avgScore)
    .slice(0, 5);

  const categoryBreakdown: Record<HuntCategory, number> = {
    deer: props.filter((p) => p.scores.deer >= 70).length,
    turkey: props.filter((p) => p.scores.turkey >= 70).length,
    waterfowl: props.filter((p) => p.scores.waterfowl >= 70).length,
    fishing: props.filter((p) => p.scores.fishing >= 70).length,
    overall: props.filter((p) => p.scores.overall >= 70).length,
  };

  return {
    totalProperties: props.length,
    avgScore: props.length
      ? Math.round(props.reduce((s, p) => s + p.scores.overall, 0) / props.length)
      : 0,
    topCounties,
    categoryBreakdown,
    withinBudget: props.filter((p) => p.price <= 300000).length,
  };
}

export function getTopCountiesForCategory(category: HuntCategory, limit = 10): CountyStats[] {
  const key = category === "overall" ? "deerScore" :
    category === "deer" ? "deerScore" :
    category === "turkey" ? "turkeyScore" :
    category === "waterfowl" ? "waterfowlScore" : "fishingScore";

  return [...COUNTY_STATS]
    .filter((c) => isWithinRadius(c.lat, c.lng, MAX_DISTANCE))
    .sort((a, b) => (b[key as keyof CountyStats] as number) - (a[key as keyof CountyStats] as number))
    .slice(0, limit);
}
