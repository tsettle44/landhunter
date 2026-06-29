import type { Hotspot } from "../types";

export const HOTSPOTS: Hotspot[] = [
  {
    id: "west-central-wetlands",
    name: "West-central wetlands and reclaimed ground",
    countyCluster: "Greene, Sullivan, Clay, Vigo",
    coordinates: { lat: 39.038, lng: -87.182 },
    primarySpecies: ["deer", "turkey", "waterfowl", "fishing"],
    driveNote: "Often reachable near the two-hour planning edge from Noblesville depending on exact parcel.",
    whyItMatters:
      "A dense mix of fish and wildlife areas, public fishing pits, wetland restorations, and agricultural edges creates strong deer, turkey, duck, and fishing overlap.",
    researchTargets: [
      "Greene-Sullivan State Forest and nearby pits",
      "Goose Pond Fish & Wildlife Area influence area",
      "Large tracts with timber/wetland edges and low road frontage pressure"
    ]
  },
  {
    id: "brown-monroe-crawford-uplands",
    name: "South-central hardwood uplands",
    countyCluster: "Brown, Monroe, Morgan, Owen",
    coordinates: { lat: 39.18, lng: -86.43 },
    primarySpecies: ["deer", "turkey", "recreation", "fishing"],
    driveNote: "Good fit for a Noblesville-based two-hour search when the parcel is north/east of Bloomington.",
    whyItMatters:
      "Large hardwood blocks, steep terrain, public forest adjacency, and reservoir access make this one of Indiana's strongest deer/turkey recreation corridors.",
    researchTargets: [
      "Yellowwood State Forest adjacency",
      "Morgan-Monroe State Forest edges",
      "Lake Monroe and Salt Creek watershed access"
    ]
  },
  {
    id: "kankakee-lake-plain",
    name: "Kankakee and northwest lake plain",
    countyCluster: "Jasper, Newton, Starke, LaPorte",
    coordinates: { lat: 41.15, lng: -86.95 },
    primarySpecies: ["waterfowl", "deer", "fishing"],
    driveNote: "Best candidates are the southern/eastern parts of the region for a two-hour Noblesville limit.",
    whyItMatters:
      "Wetlands, river corridors, and agricultural fields support waterfowl movement while still offering deer travel corridors.",
    researchTargets: [
      "Kankakee River corridor",
      "Willow Slough Fish & Wildlife Area influence area",
      "Floodplain edges and duck impoundment potential"
    ]
  },
  {
    id: "reservoir-belt",
    name: "North-central reservoir belt",
    countyCluster: "Wabash, Huntington, Miami, Kosciusko",
    coordinates: { lat: 40.72, lng: -85.91 },
    primarySpecies: ["deer", "turkey", "fishing", "waterfowl"],
    driveNote: "Many sites sit comfortably inside the two-hour Noblesville search radius.",
    whyItMatters:
      "Mississinewa, Salamonie, and nearby lake/river systems concentrate public access, edge habitat, and fishing value.",
    researchTargets: [
      "Mississinewa and Salamonie reservoirs",
      "Wabash River tributary corridors",
      "Wooded parcels between public access and crop ground"
    ]
  },
  {
    id: "east-central-river-corridors",
    name: "East-central river corridors",
    countyCluster: "Madison, Delaware, Henry, Wayne",
    coordinates: { lat: 40.08, lng: -85.42 },
    primarySpecies: ["deer", "turkey", "recreation"],
    driveNote: "Close-to-home scouting band with lower travel friction from Noblesville.",
    whyItMatters:
      "River bottoms, small woodlots, and ag transitions can produce overlooked private-land deer opportunities close to home.",
    researchTargets: [
      "White River and Mississinewa River corridors",
      "Parcels near deer reduction zone edges where legal",
      "Small acreage tracts with bottlenecks and neighboring cover"
    ]
  }
];
