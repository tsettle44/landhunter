export type HuntCategory = "deer" | "turkey" | "waterfowl" | "fishing" | "overall";

export type PropertyTier = "elite" | "excellent" | "good" | "fair";

export interface CountyStats {
  fips: string;
  name: string;
  lat: number;
  lng: number;
  deerHarvest: number;
  deerScore: number;
  turkeyScore: number;
  waterfowlScore: number;
  fishingScore: number;
  habitatSqMi: number;
  publicLandAcres: number;
}

export interface DnrSite {
  id: string;
  name: string;
  category: string;
  lat: number;
  lng: number;
  activities: string[];
  website?: string;
  acres?: number;
}

export interface HuntingProperty {
  id: string;
  title: string;
  address: string;
  county: string;
  lat: number;
  lng: number;
  price: number;
  acres: number;
  listingUrl: string;
  source: string;
  description: string;
  features: string[];
  tier: PropertyTier;
  scores: {
    overall: number;
    deer: number;
    turkey: number;
    waterfowl: number;
    fishing: number;
  };
  distanceFromHomeMi: number;
  driveTimeMin: number;
  nearestPublicLand?: string;
  nearestPublicLandMi?: number;
}

export interface HotspotCell {
  lat: number;
  lng: number;
  score: number;
  category: HuntCategory;
}

export interface MapFilters {
  category: HuntCategory;
  maxDistanceMi: number;
  minAcres: number;
  maxPrice: number;
  minScore: number;
  showProperties: boolean;
  showPublicLand: boolean;
  showHotspots: boolean;
  showRadius: boolean;
}

export interface AnalysisSummary {
  totalProperties: number;
  avgScore: number;
  topCounties: { name: string; count: number; avgScore: number }[];
  categoryBreakdown: Record<HuntCategory, number>;
  withinBudget: number;
}

export const HOME_LOCATION = {
  name: "Noblesville, IN",
  lat: 40.0456,
  lng: -86.0086,
};

export const DEFAULT_FILTERS: MapFilters = {
  category: "overall",
  maxDistanceMi: 120,
  minAcres: 5,
  maxPrice: 2_000_000,
  minScore: 50,
  showProperties: true,
  showPublicLand: true,
  showHotspots: true,
  showRadius: true,
};
