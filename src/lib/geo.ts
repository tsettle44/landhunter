import distance from "@turf/distance";
import { point } from "@turf/helpers";
import type { Coordinates } from "../types";
import { DRIVE_DISTANCE_FACTOR } from "../data/sources";

export function milesBetween(a: Coordinates, b: Coordinates): number {
  return distance(point([a.lng, a.lat]), point([b.lng, b.lat]), { units: "miles" });
}

export function estimateDriveMiles(a: Coordinates, b: Coordinates): number {
  return milesBetween(a, b) * DRIVE_DISTANCE_FACTOR;
}

export function formatMiles(value?: number): string {
  if (value === undefined || Number.isNaN(value)) {
    return "n/a";
  }

  return `${value.toFixed(value < 10 ? 1 : 0)} mi`;
}

export function formatCurrency(value?: number): string {
  if (value === undefined || Number.isNaN(value)) {
    return "n/a";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

export function getFeatureCenter(geometry: GeoJSON.Geometry | null | undefined): Coordinates | undefined {
  if (!geometry) {
    return undefined;
  }

  if (geometry.type === "Point") {
    const [lng, lat] = geometry.coordinates;
    return { lat, lng };
  }

  if (geometry.type === "GeometryCollection") {
    const centers = geometry.geometries
      .map((child) => getFeatureCenter(child))
      .filter((center): center is Coordinates => Boolean(center));

    if (centers.length === 0) {
      return undefined;
    }

    return {
      lat: centers.reduce((sum, center) => sum + center.lat, 0) / centers.length,
      lng: centers.reduce((sum, center) => sum + center.lng, 0) / centers.length
    };
  }

  const coordinates = flattenCoordinates(geometry.coordinates as unknown[]);
  if (coordinates.length === 0) {
    return undefined;
  }

  const totals = coordinates.reduce(
    (acc, [lng, lat]) => ({
      lat: acc.lat + lat,
      lng: acc.lng + lng
    }),
    { lat: 0, lng: 0 }
  );

  return {
    lat: totals.lat / coordinates.length,
    lng: totals.lng / coordinates.length
  };
}

function flattenCoordinates(value: unknown[]): [number, number][] {
  const pairs: [number, number][] = [];

  for (const item of value) {
    if (
      Array.isArray(item) &&
      typeof item[0] === "number" &&
      typeof item[1] === "number"
    ) {
      pairs.push([item[0], item[1]]);
    } else if (Array.isArray(item)) {
      pairs.push(...flattenCoordinates(item));
    }
  }

  return pairs;
}
