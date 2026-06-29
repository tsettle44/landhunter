import type { ArcGisLayerConfig, Coordinates } from "../types";

export const HOME_BASE: Coordinates = {
  lat: 40.0456,
  lng: -86.0086
};

export const HOME_LABEL = "Noblesville, Indiana";

// A two-hour drive from Noblesville varies by route; 115 road miles keeps the map focused
// while still including strong western, northern, and southern Indiana habitat corridors.
export const TWO_HOUR_DRIVE_MILES = 115;
export const DRIVE_DISTANCE_FACTOR = 1.22;

const hosted = (service: string, layer: number) =>
  `https://gisdata.in.gov/server/rest/services/Hosted/${service}/FeatureServer/${layer}`;

export const DATA_SOURCES: Record<string, ArcGisLayerConfig> = {
  huntingAreas: {
    id: "huntingAreas",
    label: "DNR hunting area boundaries",
    url: hosted("Hunting_Areas_RO", 0),
    outFields: ["objectid", "owner", "access_", "mngdby", "huntfor", "property", "acres", "acreage", "website"],
    description: "Indiana DNR public hunting-area polygons from the Where to Hunt map.",
    source: "Indiana DNR / IndianaMap ArcGIS"
  },
  huntingPoints: {
    id: "huntingPoints",
    label: "DNR hunting area access points",
    url: hosted("Hunting_Areas_RO", 1),
    outFields: ["objectid", "owner", "access_", "mngdby", "huntfor", "property", "acres", "acreage", "website"],
    description: "Point layer tied to public hunting areas and property contacts.",
    source: "Indiana DNR / IndianaMap ArcGIS"
  },
  managedHuntLands: {
    id: "managedHuntLands",
    label: "Managed lands open to hunting",
    url: hosted("ManagedLandsAll_Live_HUNT", 1),
    where: "hunting='yes'",
    outFields: ["objectid", "unitname", "manager", "owner", "access_", "acres", "hunting", "interest"],
    description: "Natural Heritage managed lands marked as hunting-permitted.",
    source: "Indiana Natural Heritage Data Center"
  },
  fishAccess: {
    id: "fishAccess",
    label: "Fishing access",
    url: hosted("Fish_Access_RO", 0),
    where: "public_view='Yes'",
    outFields: [
      "objectid",
      "site_name",
      "waterbody",
      "water_type",
      "species2",
      "county",
      "lat_y",
      "long_x",
      "boat_ramp",
      "shoreline",
      "public_view"
    ],
    description: "Public fishing access sites, boat ramps, shoreline sites, and public fishing areas.",
    source: "Indiana DNR Division of Fish & Wildlife"
  },
  waterfowlZones: {
    id: "waterfowlZones",
    label: "Waterfowl zones",
    url: hosted("Hunting_Areas_Waterfowl_Zones", 0),
    outFields: ["objectid", "zone", "description"],
    description: "North/Central/South Indiana waterfowl season zones.",
    source: "Indiana DNR"
  },
  deerReductionZones: {
    id: "deerReductionZones",
    label: "Deer reduction zone boundaries",
    url: hosted("DRZ_RO", 0),
    outFields: ["fid", "county", "boundary"],
    description: "Polyline boundaries for deer reduction zones; always verify current season rules.",
    source: "Indiana DNR"
  }
};

export const SOURCE_NOTES = [
  "Hunting access, fish access, managed lands, waterfowl zones, and deer reduction zones are live public ArcGIS services from Indiana DNR/IndianaMap.",
  "For-sale listings are not reliably available from a free statewide public feed. The app supports importing JSON listings from LandWatch/LandSearch/manual exports or a licensed parcel/listing API.",
  "Parcel ownership and boundary data can be connected through a licensed API such as AribaTax, county GIS exports, or a private MLS/IDX feed if you have rights to use it."
];
