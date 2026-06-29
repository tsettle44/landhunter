import type { OpportunityListing } from "../types";

export const SAMPLE_LISTINGS: OpportunityListing[] = [
  {
    id: "sample-greene-sullivan-edge",
    title: "Sample: Greene/Sullivan wetland-edge tract",
    county: "Greene",
    coordinates: { lat: 39.0397, lng: -87.1521 },
    acres: 68,
    price: 374000,
    status: "sample",
    source: "Replace with LandSearch/LandWatch/API import",
    speciesFocus: ["deer", "turkey", "waterfowl", "fishing"],
    habitatTags: ["wetlands", "reclaimed pits", "crop edge", "public land adjacency"],
    notes:
      "Representative of tracts worth watching near Greene-Sullivan/Goose Pond influence areas; verify actual listing and access."
  },
  {
    id: "sample-brown-monroe-hardwoods",
    title: "Sample: Brown/Monroe hardwood ridge tract",
    county: "Brown",
    coordinates: { lat: 39.2032, lng: -86.3229 },
    acres: 42,
    price: 319000,
    status: "sample",
    source: "Replace with live listing import",
    speciesFocus: ["deer", "turkey", "recreation"],
    habitatTags: ["hardwoods", "ridge terrain", "state forest edge", "cabin potential"],
    notes:
      "Models the south-central hill-country search: prioritize timber continuity, access easements, and neighboring pressure."
  },
  {
    id: "sample-mississinewa-reservoir",
    title: "Sample: Mississinewa reservoir corridor tract",
    county: "Wabash",
    coordinates: { lat: 40.7139, lng: -85.9388 },
    acres: 35,
    price: 245000,
    status: "sample",
    source: "Replace with live listing import",
    speciesFocus: ["deer", "turkey", "fishing", "waterfowl"],
    habitatTags: ["reservoir", "river corridor", "mixed cover"],
    notes:
      "Represents parcels with fishing and hunting overlap around north-central reservoirs inside the Noblesville search band."
  },
  {
    id: "sample-east-central-close",
    title: "Sample: close-in White River bottom tract",
    county: "Madison",
    coordinates: { lat: 40.0912, lng: -85.7328 },
    acres: 27,
    price: 216000,
    status: "sample",
    source: "Replace with county/listing feed",
    speciesFocus: ["deer", "turkey", "recreation"],
    habitatTags: ["river bottom", "ag edge", "quick drive", "bowhunting"],
    notes:
      "A close-to-home pattern worth monitoring: smaller parcels can score well when they connect cover, water, and ag travel."
  },
  {
    id: "sample-kankakee-south-band",
    title: "Sample: south Kankakee wetland/ag transition",
    county: "Starke",
    coordinates: { lat: 41.1635, lng: -86.7613 },
    acres: 54,
    price: 398000,
    status: "sample",
    source: "Replace with licensed/private listing feed",
    speciesFocus: ["waterfowl", "deer", "fishing"],
    habitatTags: ["floodplain", "wetland", "row-crop edge", "waterfowl"],
    notes:
      "Use this pattern to watch wetland/ag interfaces; confirm drainage, easements, and seasonal access before ranking highly."
  }
];
