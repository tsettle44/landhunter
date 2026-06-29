"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { DNR_SITES } from "@/data/dnr-sites";
import { formatAcres, formatCurrency, scoreToColor } from "@/lib/geo";
import type { HuntingProperty, MapFilters } from "@/lib/types";
import { HOME_LOCATION } from "@/lib/types";

interface MapViewProps {
  filters: MapFilters;
  properties: HuntingProperty[];
  hotspots: { lat: number; lng: number; score: number }[];
  selectedProperty: HuntingProperty | null;
  onSelectProperty: (property: HuntingProperty) => void;
}

export function MapView({
  filters,
  properties,
  hotspots,
  selectedProperty,
  onSelectProperty,
}: MapViewProps) {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<{
    hotspots: L.LayerGroup;
    properties: L.LayerGroup;
    dnr: L.LayerGroup;
    radius: L.Circle | null;
    home: L.Marker | null;
  }>({
    hotspots: L.layerGroup(),
    properties: L.layerGroup(),
    dnr: L.layerGroup(),
    radius: null,
    home: null,
  });

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [HOME_LOCATION.lat, HOME_LOCATION.lng],
      zoom: 8,
      zoomControl: true,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; CARTO',
      maxZoom: 19,
    }).addTo(map);

    layersRef.current.hotspots.addTo(map);
    layersRef.current.properties.addTo(map);
    layersRef.current.dnr.addTo(map);

    const homeIcon = L.divIcon({
      className: "custom-marker home-pulse",
      html: `<div style="width:16px;height:16px;background:#3fb950;border:3px solid white;border-radius:50%;box-shadow:0 0 12px #3fb950"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });

    layersRef.current.home = L.marker([HOME_LOCATION.lat, HOME_LOCATION.lng], {
      icon: homeIcon,
      zIndexOffset: 1000,
    })
      .addTo(map)
      .bindPopup(`<b>Home</b><br>${HOME_LOCATION.name}`);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update radius circle
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (layersRef.current.radius) {
      map.removeLayer(layersRef.current.radius);
      layersRef.current.radius = null;
    }

    if (filters.showRadius) {
      layersRef.current.radius = L.circle([HOME_LOCATION.lat, HOME_LOCATION.lng], {
        radius: filters.maxDistanceMi * 1609.34,
        color: "#3fb950",
        weight: 2,
        opacity: 0.6,
        fillColor: "#3fb950",
        fillOpacity: 0.04,
        dashArray: "8 8",
      }).addTo(map);
    }
  }, [filters.showRadius, filters.maxDistanceMi]);

  // Update hotspots
  useEffect(() => {
    const group = layersRef.current.hotspots;
    group.clearLayers();

    if (!filters.showHotspots) return;

    for (const cell of hotspots) {
      const color = scoreToColor(cell.score);
      L.rectangle(
        [
          [cell.lat - 0.07, cell.lng - 0.07],
          [cell.lat + 0.07, cell.lng + 0.07],
        ],
        {
          color: "transparent",
          fillColor: color,
          fillOpacity: 0.25 + (cell.score / 100) * 0.35,
          weight: 0,
          className: "hotspot-cell",
        }
      )
        .bindPopup(`Hotspot Score: <b>${cell.score}</b>`)
        .addTo(group);
    }
  }, [hotspots, filters.showHotspots]);

  // Update DNR sites
  useEffect(() => {
    const group = layersRef.current.dnr;
    group.clearLayers();

    if (!filters.showPublicLand) return;

    const categoryColors: Record<string, string> = {
      FWA: "#58a6ff",
      Forest: "#3fb950",
      Reservoir: "#79c0ff",
      Park: "#d29922",
    };

    for (const site of DNR_SITES) {
      const dist = Math.sqrt(
        (site.lat - HOME_LOCATION.lat) ** 2 + (site.lng - HOME_LOCATION.lng) ** 2
      ) * 69;
      if (dist > filters.maxDistanceMi) continue;

      const color = categoryColors[site.category] ?? "#8b949e";

      L.circleMarker([site.lat, site.lng], {
        radius: 6,
        color: color,
        fillColor: color,
        fillOpacity: 0.7,
        weight: 2,
      })
        .bindPopup(
          `<b>${site.name}</b><br><span style="color:${color}">${site.category}</span><br>${site.acres ? site.acres.toLocaleString() + " acres<br>" : ""}${site.activities.slice(0, 3).join(", ")}`
        )
        .addTo(group);
    }
  }, [filters.showPublicLand, filters.maxDistanceMi]);

  // Update properties
  useEffect(() => {
    const group = layersRef.current.properties;
    group.clearLayers();

    if (!filters.showProperties) return;

    for (const prop of properties) {
      const score = prop.scores.overall;
      const color = scoreToColor(score);
      const isSelected = selectedProperty?.id === prop.id;

      const icon = L.divIcon({
        className: "custom-marker",
        html: `<div class="property-marker tier-${prop.tier}" style="background:${color};${isSelected ? "transform:scale(1.3);box-shadow:0 0 16px " + color : ""}">${Math.round(score)}</div>`,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
      });

      L.marker([prop.lat, prop.lng], { icon, zIndexOffset: isSelected ? 500 : 100 })
        .bindPopup(
          `<div style="min-width:200px">
            <b>${prop.title}</b><br>
            <span style="color:${color};font-weight:bold">${formatCurrency(prop.price)}</span> · ${formatAcres(prop.acres)}<br>
            Score: <b>${score}</b> · ${prop.distanceFromHomeMi} mi<br>
            <a href="${prop.listingUrl}" target="_blank" rel="noopener">View Listing →</a>
          </div>`
        )
        .on("click", () => onSelectProperty(prop))
        .addTo(group);
    }
  }, [properties, filters.showProperties, selectedProperty, onSelectProperty]);

  // Fly to selected property
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedProperty) return;
    map.flyTo([selectedProperty.lat, selectedProperty.lng], 12, { duration: 1 });
  }, [selectedProperty]);

  return <div ref={containerRef} className="w-full h-full" />;
}
