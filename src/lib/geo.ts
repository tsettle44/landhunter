import { HOME_LOCATION } from "./types";

const EARTH_RADIUS_MI = 3958.8;

export function haversineDistanceMi(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_MI * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function distanceFromHomeMi(lat: number, lng: number): number {
  return haversineDistanceMi(HOME_LOCATION.lat, HOME_LOCATION.lng, lat, lng);
}

/** Rough drive time estimate at ~55 mph average including rural roads */
export function estimateDriveTimeMin(distanceMi: number): number {
  return Math.round((distanceMi / 55) * 60);
}

export function isWithinRadius(
  lat: number,
  lng: number,
  radiusMi: number
): boolean {
  return distanceFromHomeMi(lat, lng) <= radiusMi;
}

export function formatCurrency(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(2)}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}K`;
  }
  return `$${value.toLocaleString()}`;
}

export function formatAcres(acres: number): string {
  return acres >= 100 ? `${acres.toFixed(0)} ac` : `${acres.toFixed(1)} ac`;
}

export function scoreToColor(score: number): string {
  if (score >= 85) return "#ffd700";
  if (score >= 70) return "#3fb950";
  if (score >= 55) return "#58a6ff";
  if (score >= 40) return "#d29922";
  return "#484f58";
}

export function scoreToTier(score: number): "elite" | "excellent" | "good" | "fair" {
  if (score >= 85) return "elite";
  if (score >= 70) return "excellent";
  if (score >= 55) return "good";
  return "fair";
}

export function scoreToLabel(score: number): string {
  if (score >= 85) return "Elite Hotspot";
  if (score >= 70) return "Excellent";
  if (score >= 55) return "Good";
  if (score >= 40) return "Fair";
  return "Low";
}

/** Indiana bounding box for map defaults */
export const INDIANA_BOUNDS: [[number, number], [number, number]] = [
  [37.77, -88.1],
  [41.76, -84.78],
];

export const INDIANA_CENTER: [number, number] = [39.85, -86.15];
