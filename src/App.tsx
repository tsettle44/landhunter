import { useEffect, useMemo, useState } from "react";
import {
  Circle,
  GeoJSON,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip
} from "react-leaflet";
import L from "leaflet";
import type { FeatureCollection, Geometry } from "geojson";
import { DATA_SOURCES, HOME_BASE, HOME_LABEL, SOURCE_NOTES, TWO_HOUR_DRIVE_MILES } from "./data/sources";
import { HOTSPOTS } from "./data/hotspots";
import { SAMPLE_LISTINGS } from "./data/sampleListings";
import { formatCurrency, formatMiles } from "./lib/geo";
import { parseListingPayload } from "./lib/listingImport";
import { scoreOpportunities } from "./lib/scoring";
import {
  fetchLiveLayers,
  toFishingEvidence,
  toHuntingEvidence
} from "./services/arcgis";
import type {
  Hotspot,
  LiveLayerCollections,
  OpportunityListing,
  ScoredOpportunity,
  SpeciesFocus
} from "./types";

type ToggleKey =
  | "huntingAreas"
  | "managedHuntLands"
  | "fishAccess"
  | "waterfowlZones"
  | "deerReductionZones"
  | "hotspots";

const SPECIES_OPTIONS: SpeciesFocus[] = ["deer", "turkey", "waterfowl", "fishing", "recreation"];

const defaultToggles: Record<ToggleKey, boolean> = {
  huntingAreas: true,
  managedHuntLands: true,
  fishAccess: true,
  waterfowlZones: false,
  deerReductionZones: false,
  hotspots: true
};

const icon = (className: string, label: string) =>
  L.divIcon({
    className: `marker ${className}`,
    html: `<span>${label}</span>`,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -18]
  });

const homeIcon = icon("marker-home", "H");
const listingIcon = icon("marker-listing", "$");
const hotspotIcon = icon("marker-hotspot", "*");

function App() {
  const [layers, setLayers] = useState<LiveLayerCollections>({});
  const [layerStatus, setLayerStatus] = useState<"loading" | "ready" | "error">("loading");
  const [layerError, setLayerError] = useState<string | undefined>();
  const [toggles, setToggles] = useState(defaultToggles);
  const [selectedSpecies, setSelectedSpecies] = useState<SpeciesFocus[]>(["deer", "turkey", "waterfowl"]);
  const [maxDriveMiles, setMaxDriveMiles] = useState(TWO_HOUR_DRIVE_MILES);
  const [importedListings, setImportedListings] = useState<OpportunityListing[]>([]);
  const [importMessage, setImportMessage] = useState<string>("Using built-in sample opportunity records.");

  useEffect(() => {
    const controller = new AbortController();

    fetchLiveLayers(controller.signal)
      .then((result) => {
        setLayers(result);
        setLayerStatus("ready");
      })
      .catch((error: unknown) => {
        if ((error as Error).name === "AbortError") {
          return;
        }

        setLayerStatus("error");
        setLayerError(error instanceof Error ? error.message : "Unable to load live GIS layers.");
      });

    return () => controller.abort();
  }, []);

  const huntingEvidence = useMemo(() => toHuntingEvidence(layers), [layers]);
  const fishingEvidence = useMemo(() => toFishingEvidence(layers), [layers]);

  const listings = useMemo(
    () => [...importedListings, ...SAMPLE_LISTINGS],
    [importedListings]
  );

  const scored = useMemo(
    () =>
      scoreOpportunities(listings, {
        maxDriveMiles,
        huntingPoints: huntingEvidence,
        fishingPoints: fishingEvidence,
        speciesFocus: selectedSpecies
      }),
    [fishingEvidence, huntingEvidence, listings, maxDriveMiles, selectedSpecies]
  );

  const filtered = scored.filter((listing) =>
    selectedSpecies.length === 0 || listing.speciesFocus.some((species) => selectedSpecies.includes(species))
  );

  const topCount = filtered.filter((listing) => listing.grade === "A" || listing.grade === "B").length;
  const publicAccessCount = huntingEvidence.length + fishingEvidence.length;

  return (
    <main className="app-shell">
      <section className="sidebar" aria-label="Indiana hunting property analysis">
        <div className="brand">
          <p className="eyebrow">Indiana only | home base: {HOME_LABEL}</p>
          <h1>LandHunter</h1>
          <p>
            Research for-sale recreation land against live DNR hunting, fishing, waterfowl, and managed-land layers.
          </p>
        </div>

        <div className="metric-grid">
          <Metric label="Ranked opportunities" value={filtered.length.toString()} />
          <Metric label="A/B candidates" value={topCount.toString()} />
          <Metric label="Public evidence points" value={publicAccessCount.toString()} />
          <Metric label="Planning radius" value={`${maxDriveMiles} mi`} />
        </div>

        <section className="panel">
          <div className="panel-heading">
            <h2>Research filters</h2>
            <span className={`status ${layerStatus}`}>{layerStatus}</span>
          </div>

          {layerError ? <p className="warning">{layerError}</p> : null}

          <label className="range-label" htmlFor="drive-range">
            Two-hour planning radius: <strong>{maxDriveMiles} road miles</strong>
          </label>
          <input
            id="drive-range"
            type="range"
            min="60"
            max="150"
            step="5"
            value={maxDriveMiles}
            onChange={(event) => setMaxDriveMiles(Number(event.target.value))}
          />

          <div className="chip-group" aria-label="Species focus filters">
            {SPECIES_OPTIONS.map((species) => (
              <button
                key={species}
                className={selectedSpecies.includes(species) ? "chip active" : "chip"}
                type="button"
                onClick={() => toggleSpecies(species, selectedSpecies, setSelectedSpecies)}
              >
                {species}
              </button>
            ))}
          </div>

          <div className="layer-list">
            {(Object.keys(defaultToggles) as ToggleKey[]).map((key) => (
              <label key={key} className="checkbox-row">
                <input
                  type="checkbox"
                  checked={toggles[key]}
                  onChange={() => setToggles((current) => ({ ...current, [key]: !current[key] }))}
                />
                <span>{labelForToggle(key)}</span>
              </label>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Import for-sale land</h2>
          <p>
            Drop JSON from a licensed listing feed, manual research export, or parcel API. Active imported listings rank
            above sample placeholders when their habitat and proximity evidence supports it.
          </p>
          <input
            className="file-input"
            type="file"
            accept="application/json,.json"
            onChange={(event) => void handleListingImport(event.currentTarget.files?.[0], setImportedListings, setImportMessage)}
          />
          <p className="muted">{importMessage}</p>
        </section>

        <section className="panel opportunities">
          <div className="panel-heading">
            <h2>Best candidates</h2>
            <span>{filtered.length} shown</span>
          </div>
          {filtered.map((listing) => (
            <OpportunityCard key={listing.id} listing={listing} />
          ))}
        </section>
      </section>

      <section className="map-panel" aria-label="Interactive Indiana map">
        <MapContainer center={[39.83, -86.15]} zoom={7} className="map" scrollWheelZoom>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Circle
            center={[HOME_BASE.lat, HOME_BASE.lng]}
            radius={maxDriveMiles * 1609.344}
            pathOptions={{ color: "#ffcf66", fillColor: "#ffcf66", fillOpacity: 0.06, weight: 2 }}
          />

          <Marker position={[HOME_BASE.lat, HOME_BASE.lng]} icon={homeIcon}>
            <Popup>{HOME_LABEL}</Popup>
          </Marker>

          {toggles.huntingAreas ? (
            <LayerGeoJson data={layers.huntingAreas} className="hunting-area" color="#3f8f46" labelField="property" />
          ) : null}
          {toggles.managedHuntLands ? (
            <LayerGeoJson data={layers.managedHuntLands} className="managed-land" color="#80b84f" labelField="unitname" />
          ) : null}
          {toggles.fishAccess ? (
            <LayerGeoJson data={layers.fishAccess} className="fish-access" color="#2f7ed8" labelField="site_name" />
          ) : null}
          {toggles.waterfowlZones ? (
            <LayerGeoJson data={layers.waterfowlZones} className="waterfowl-zone" color="#5a83c2" labelField="zone" />
          ) : null}
          {toggles.deerReductionZones ? (
            <LayerGeoJson data={layers.deerReductionZones} className="deer-zone" color="#d97932" labelField="county" />
          ) : null}

          {toggles.hotspots
            ? HOTSPOTS.map((hotspot) => <HotspotMarker key={hotspot.id} hotspot={hotspot} />)
            : null}

          {filtered.map((listing) => (
            <Marker
              key={listing.id}
              icon={listingIcon}
              position={[listing.coordinates.lat, listing.coordinates.lng]}
            >
              <Popup>
                <strong>{listing.title}</strong>
                <br />
                Score {listing.score} ({listing.grade}) | {listing.acres} acres
                <br />
                {listing.county} County | {formatCurrency(listing.price)}
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <div className="map-overlay">
          <h2>Layer notes</h2>
          <ul>
            {SOURCE_NOTES.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="metric">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function OpportunityCard({ listing }: { listing: ScoredOpportunity }) {
  return (
    <article className="opportunity-card">
      <div className="score-badge">
        <span>{listing.grade}</span>
        <strong>{listing.score}</strong>
      </div>
      <div>
        <h3>{listing.title}</h3>
        <p className="muted">
          {listing.county} County | {listing.acres} acres | {formatCurrency(listing.price)}
          {listing.pricePerAcre ? ` (${formatCurrency(listing.pricePerAcre)}/acre)` : ""}
        </p>
        <p>
          {formatMiles(listing.estimatedDriveMiles)} estimated drive | hunting {formatMiles(listing.nearestHuntingMiles)}
          {" | "}fishing {formatMiles(listing.nearestFishingMiles)}
        </p>
        <ul>
          {listing.reasons.map((reason) => (
            <li key={reason}>{reason}</li>
          ))}
        </ul>
        <div className="tag-row">
          <span className={`listing-status ${listing.status}`}>{listing.status}</span>
          {listing.speciesFocus.map((species) => (
            <span key={species}>{species}</span>
          ))}
        </div>
        {listing.url ? (
          <a href={listing.url} target="_blank" rel="noreferrer">
            Open listing
          </a>
        ) : null}
      </div>
    </article>
  );
}

function HotspotMarker({ hotspot }: { hotspot: Hotspot }) {
  return (
    <Marker position={[hotspot.coordinates.lat, hotspot.coordinates.lng]} icon={hotspotIcon}>
      <Tooltip>{hotspot.name}</Tooltip>
      <Popup>
        <strong>{hotspot.name}</strong>
        <br />
        {hotspot.countyCluster}
        <p>{hotspot.whyItMatters}</p>
        <small>{hotspot.driveNote}</small>
      </Popup>
    </Marker>
  );
}

function LayerGeoJson({
  data,
  color,
  labelField
}: {
  data?: FeatureCollection<Geometry, Record<string, unknown>>;
  className: string;
  color: string;
  labelField: string;
}) {
  if (!data) {
    return null;
  }

  return (
    <GeoJSON
      data={data}
      style={() => ({
        color,
        fillColor: color,
        fillOpacity: 0.13,
        opacity: 0.8,
        weight: 2
      })}
      pointToLayer={(_, latlng) =>
        L.circleMarker(latlng, {
          radius: 4,
          color,
          fillColor: color,
          fillOpacity: 0.8,
          weight: 1
        })
      }
      onEachFeature={(feature, layer) => {
        const label = String(feature.properties?.[labelField] ?? feature.properties?.owner ?? "DNR layer");
        layer.bindPopup(label);
      }}
    />
  );
}

function toggleSpecies(
  species: SpeciesFocus,
  selectedSpecies: SpeciesFocus[],
  setSelectedSpecies: (species: SpeciesFocus[]) => void
) {
  if (selectedSpecies.includes(species)) {
    setSelectedSpecies(selectedSpecies.filter((item) => item !== species));
    return;
  }

  setSelectedSpecies([...selectedSpecies, species]);
}

async function handleListingImport(
  file: File | undefined,
  setImportedListings: (listings: OpportunityListing[]) => void,
  setImportMessage: (message: string) => void
) {
  if (!file) {
    return;
  }

  try {
    const text = await file.text();
    const listings = parseListingPayload(text);
    setImportedListings(listings);
    setImportMessage(`Imported ${listings.length} listing${listings.length === 1 ? "" : "s"} from ${file.name}.`);
  } catch (error) {
    setImportMessage(error instanceof Error ? error.message : "Unable to import listings.");
  }
}

function labelForToggle(key: ToggleKey): string {
  const labels: Record<ToggleKey, string> = {
    huntingAreas: DATA_SOURCES.huntingAreas.label,
    managedHuntLands: DATA_SOURCES.managedHuntLands.label,
    fishAccess: DATA_SOURCES.fishAccess.label,
    waterfowlZones: DATA_SOURCES.waterfowlZones.label,
    deerReductionZones: DATA_SOURCES.deerReductionZones.label,
    hotspots: "Research hotspots"
  };

  return labels[key];
}

export default App;
