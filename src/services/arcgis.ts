import type { FeatureCollection, Geometry, Point } from "geojson";
import type {
  ArcGisLayerConfig,
  DeerReductionZoneProperties,
  FishAccessProperties,
  HuntingAreaProperties,
  LiveLayerCollections,
  ManagedLandProperties,
  RecreationPoint,
  WaterfowlZoneProperties
} from "../types";
import { DATA_SOURCES } from "../data/sources";
import { getFeatureCenter } from "../lib/geo";

export async function fetchLayer<TProperties, TGeometry extends Geometry = Geometry>(
  config: ArcGisLayerConfig,
  signal?: AbortSignal
): Promise<FeatureCollection<TGeometry, TProperties>> {
  const params = new URLSearchParams({
    where: config.where ?? "1=1",
    outFields: config.outFields.join(","),
    returnGeometry: "true",
    outSR: "4326",
    f: "geojson",
    resultRecordCount: "1000"
  });

  const response = await fetch(`${config.url}/query?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new Error(`${config.label} failed with ${response.status}`);
  }

  const json = (await response.json()) as FeatureCollection<TGeometry, TProperties> | { error?: { message?: string } };

  if ("error" in json && json.error) {
    throw new Error(`${config.label} failed: ${json.error.message ?? "Unknown ArcGIS error"}`);
  }

  if (!("type" in json) || json.type !== "FeatureCollection") {
    throw new Error(`${config.label} returned an unexpected response.`);
  }

  return json;
}

export async function fetchLiveLayers(signal?: AbortSignal): Promise<LiveLayerCollections> {
  const [huntingAreas, huntingPoints, managedHuntLands, fishAccess, waterfowlZones, deerReductionZones] =
    await Promise.all([
      fetchLayer<HuntingAreaProperties>(DATA_SOURCES.huntingAreas, signal),
      fetchLayer<HuntingAreaProperties, Point>(DATA_SOURCES.huntingPoints, signal),
      fetchLayer<ManagedLandProperties>(DATA_SOURCES.managedHuntLands, signal),
      fetchLayer<FishAccessProperties, Point>(DATA_SOURCES.fishAccess, signal),
      fetchLayer<WaterfowlZoneProperties>(DATA_SOURCES.waterfowlZones, signal),
      fetchLayer<DeerReductionZoneProperties>(DATA_SOURCES.deerReductionZones, signal)
    ]);

  return {
    huntingAreas,
    huntingPoints,
    managedHuntLands,
    fishAccess,
    waterfowlZones,
    deerReductionZones
  };
}

export function toHuntingEvidence(layers: LiveLayerCollections): RecreationPoint[] {
  const points: RecreationPoint[] = [];

  layers.huntingPoints?.features.forEach((feature, index) => {
    const center = getFeatureCenter(feature.geometry);
    if (!center) {
      return;
    }

    points.push({
      id: `hunt-point-${feature.properties.objectid ?? index}`,
      name: feature.properties.property ?? feature.properties.owner ?? "DNR hunting area",
      kind: "hunting",
      coordinates: center,
      acres: feature.properties.acreage ?? feature.properties.acres,
      notes: feature.properties.huntfor
    });
  });

  layers.managedHuntLands?.features.forEach((feature, index) => {
    const center = getFeatureCenter(feature.geometry);
    if (!center) {
      return;
    }

    points.push({
      id: `managed-hunt-${feature.properties.objectid ?? index}`,
      name: feature.properties.unitname ?? "Managed hunting land",
      kind: "managed-land",
      coordinates: center,
      acres: feature.properties.acres,
      notes: feature.properties.access_
    });
  });

  return points;
}

export function toFishingEvidence(layers: LiveLayerCollections): RecreationPoint[] {
  const points: RecreationPoint[] = [];

  layers.fishAccess?.features.forEach((feature, index) => {
    const fromGeometry = getFeatureCenter(feature.geometry);
    const fromAttributes =
      typeof feature.properties.lat_y === "number" && typeof feature.properties.long_x === "number"
        ? { lat: feature.properties.lat_y, lng: feature.properties.long_x }
        : undefined;
    const coordinates = fromAttributes ?? fromGeometry;

    if (!coordinates) {
      return;
    }

    points.push({
      id: `fish-${feature.properties.objectid ?? index}`,
      name: feature.properties.site_name ?? feature.properties.waterbody ?? "Fishing access",
      kind: "fishing",
      coordinates,
      county: feature.properties.county,
      notes: [feature.properties.waterbody, feature.properties.species2].filter(Boolean).join(" - ")
    });
  });

  return points;
}
