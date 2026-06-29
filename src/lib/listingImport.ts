import type { ListingImportPayload, OpportunityListing, SpeciesFocus } from "../types";

const SPECIES: SpeciesFocus[] = ["deer", "turkey", "waterfowl", "fishing", "recreation"];

export function parseListingPayload(input: string): OpportunityListing[] {
  const parsed = JSON.parse(input) as ListingImportPayload;
  const listings = Array.isArray(parsed) ? parsed : parsed.listings;

  if (!Array.isArray(listings)) {
    throw new Error("Expected a JSON array or an object with a listings array.");
  }

  return listings.map(validateListing);
}

export function validateListing(candidate: unknown, index = 0): OpportunityListing {
  const value = asRecord(candidate, `listing ${index + 1}`);
  const coordinates = asRecord(value.coordinates, `listing ${index + 1}.coordinates`);
  const speciesFocus = asSpeciesList(value.speciesFocus, index);
  const habitatTags = asStringList(value.habitatTags, `listing ${index + 1}.habitatTags`);

  return {
    id: asString(value.id, `listing ${index + 1}.id`),
    title: asString(value.title, `listing ${index + 1}.title`),
    county: asString(value.county, `listing ${index + 1}.county`),
    coordinates: {
      lat: asNumber(coordinates.lat, `listing ${index + 1}.coordinates.lat`),
      lng: asNumber(coordinates.lng, `listing ${index + 1}.coordinates.lng`)
    },
    acres: asNumber(value.acres, `listing ${index + 1}.acres`),
    price: optionalNumber(value.price, `listing ${index + 1}.price`),
    url: optionalString(value.url, `listing ${index + 1}.url`),
    status: asStatus(value.status, index),
    source: asString(value.source, `listing ${index + 1}.source`),
    speciesFocus,
    habitatTags,
    notes: asString(value.notes, `listing ${index + 1}.notes`),
    boundary: value.boundary as OpportunityListing["boundary"]
  };
}

function asRecord(value: unknown, field: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`${field} must be an object.`);
  }

  return value as Record<string, unknown>;
}

function asString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim() === "") {
    throw new Error(`${field} must be a non-empty string.`);
  }

  return value;
}

function optionalString(value: unknown, field: string): string | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return asString(value, field);
}

function asNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || Number.isNaN(value)) {
    throw new Error(`${field} must be a number.`);
  }

  return value;
}

function optionalNumber(value: unknown, field: string): number | undefined {
  if (value === undefined || value === null || value === "") {
    return undefined;
  }

  return asNumber(value, field);
}

function asStringList(value: unknown, field: string): string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== "string")) {
    throw new Error(`${field} must be an array of strings.`);
  }

  return value;
}

function asSpeciesList(value: unknown, index: number): SpeciesFocus[] {
  const list = asStringList(value, `listing ${index + 1}.speciesFocus`);
  const invalid = list.find((item) => !SPECIES.includes(item as SpeciesFocus));

  if (invalid) {
    throw new Error(`listing ${index + 1}.speciesFocus contains unsupported species "${invalid}".`);
  }

  return list as SpeciesFocus[];
}

function asStatus(value: unknown, index: number): OpportunityListing["status"] {
  if (value === "for-sale" || value === "watchlist" || value === "sample") {
    return value;
  }

  throw new Error(`listing ${index + 1}.status must be "for-sale", "watchlist", or "sample".`);
}
