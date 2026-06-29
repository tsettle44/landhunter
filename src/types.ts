import type { Feature, FeatureCollection, Geometry, Point, Polygon, MultiPolygon } from "geojson";

export type SpeciesFocus = "deer" | "turkey" | "waterfowl" | "fishing" | "recreation";

export type Coordinates = {
  lat: number;
  lng: number;
};

export type ArcGisLayerConfig = {
  id: string;
  label: string;
  url: string;
  where?: string;
  outFields: string[];
  description: string;
  source: string;
};

export type HuntingAreaProperties = {
  objectid?: number;
  owner?: string;
  access_?: string;
  mngdby?: string;
  huntfor?: string;
  property?: string;
  acres?: number;
  acreage?: number;
  website?: string;
};

export type ManagedLandProperties = {
  objectid?: number;
  unitname?: string;
  manager?: string;
  owner?: string;
  access_?: string;
  acres?: number;
  hunting?: string;
  interest?: string;
};

export type FishAccessProperties = {
  objectid?: number;
  site_name?: string;
  waterbody?: string;
  water_type?: string;
  species2?: string;
  county?: string;
  lat_y?: number;
  long_x?: number;
  boat_ramp?: string;
  shoreline?: string;
  public_view?: string;
};

export type WaterfowlZoneProperties = {
  objectid?: number;
  zone?: string;
  description?: string;
};

export type DeerReductionZoneProperties = {
  fid?: number;
  county?: string;
  boundary?: string;
};

export type RecreationPoint = {
  id: string;
  name: string;
  kind: "hunting" | "fishing" | "managed-land" | "waterfowl-zone" | "deer-reduction-zone";
  coordinates: Coordinates;
  county?: string;
  species?: SpeciesFocus[];
  acres?: number;
  notes?: string;
};

export type OpportunityListing = {
  id: string;
  title: string;
  county: string;
  coordinates: Coordinates;
  acres: number;
  price?: number;
  url?: string;
  status: "for-sale" | "watchlist" | "sample";
  source: string;
  speciesFocus: SpeciesFocus[];
  habitatTags: string[];
  notes: string;
  boundary?: Feature<Polygon | MultiPolygon>;
};

export type ListingImportPayload = OpportunityListing[] | { listings: OpportunityListing[] };

export type ScoredOpportunity = OpportunityListing & {
  score: number;
  grade: "A" | "B" | "C" | "D";
  distanceFromHomeMiles: number;
  estimatedDriveMiles: number;
  nearestHuntingMiles?: number;
  nearestFishingMiles?: number;
  pricePerAcre?: number;
  reasons: string[];
};

export type Hotspot = {
  id: string;
  name: string;
  countyCluster: string;
  coordinates: Coordinates;
  primarySpecies: SpeciesFocus[];
  driveNote: string;
  whyItMatters: string;
  researchTargets: string[];
};

export type LiveLayerCollections = {
  huntingAreas?: FeatureCollection<Geometry, HuntingAreaProperties>;
  huntingPoints?: FeatureCollection<Point, HuntingAreaProperties>;
  managedHuntLands?: FeatureCollection<Geometry, ManagedLandProperties>;
  fishAccess?: FeatureCollection<Point, FishAccessProperties>;
  waterfowlZones?: FeatureCollection<Geometry, WaterfowlZoneProperties>;
  deerReductionZones?: FeatureCollection<Geometry, DeerReductionZoneProperties>;
};
