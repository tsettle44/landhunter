"use client";

import type { HuntCategory, MapFilters } from "@/lib/types";
import { Crosshair, Eye, EyeOff, Layers, MapPin, Target } from "lucide-react";

interface LayerControlsProps {
  filters: MapFilters;
  onChange: (filters: Partial<MapFilters>) => void;
}

const CATEGORIES: { id: HuntCategory; label: string; icon: string }[] = [
  { id: "overall", label: "Overall", icon: "🎯" },
  { id: "deer", label: "Whitetail", icon: "🦌" },
  { id: "turkey", label: "Turkey", icon: "🦃" },
  { id: "waterfowl", label: "Ducks", icon: "🦆" },
  { id: "fishing", label: "Fishing", icon: "🎣" },
];

export function LayerControls({ filters, onChange }: LayerControlsProps) {
  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <Target className="w-3.5 h-3.5" /> Hunt Category
        </label>
        <div className="grid grid-cols-5 gap-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChange({ category: cat.id })}
              className={`flex flex-col items-center gap-0.5 p-2 rounded-lg text-[10px] font-medium transition-all ${
                filters.category === cat.id
                  ? "bg-accent/20 border border-accent text-accent"
                  : "bg-background border border-panel-border text-muted hover:border-accent/30"
              }`}
            >
              <span className="text-base">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <MapPin className="w-3.5 h-3.5" /> Max Distance: {filters.maxDistanceMi} mi
        </label>
        <input
          type="range"
          min={30}
          max={120}
          step={5}
          value={filters.maxDistanceMi}
          onChange={(e) => onChange({ maxDistanceMi: Number(e.target.value) })}
          className="w-full accent-accent"
        />
        <div className="flex justify-between text-[10px] text-muted mt-0.5">
          <span>30 mi</span>
          <span>2 hrs (~120 mi)</span>
        </div>
      </div>

      <div>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
          Max Price: ${(filters.maxPrice / 1000).toFixed(0)}K
        </label>
        <input
          type="range"
          min={50000}
          max={2000000}
          step={25000}
          value={filters.maxPrice}
          onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          className="w-full accent-accent"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
          Min Acreage: {filters.minAcres} ac
        </label>
        <input
          type="range"
          min={5}
          max={100}
          step={5}
          value={filters.minAcres}
          onChange={(e) => onChange({ minAcres: Number(e.target.value) })}
          className="w-full accent-accent"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider mb-2 block">
          Min Score: {filters.minScore}
        </label>
        <input
          type="range"
          min={30}
          max={90}
          step={5}
          value={filters.minScore}
          onChange={(e) => onChange({ minScore: Number(e.target.value) })}
          className="w-full accent-accent"
        />
      </div>

      <div>
        <label className="text-xs font-semibold text-muted uppercase tracking-wider flex items-center gap-1.5 mb-2">
          <Layers className="w-3.5 h-3.5" /> Map Layers
        </label>
        <div className="space-y-1.5">
          {[
            { key: "showHotspots" as const, label: "Hotspot Heatmap" },
            { key: "showProperties" as const, label: "For-Sale Properties" },
            { key: "showPublicLand" as const, label: "DNR Public Land" },
            { key: "showRadius" as const, label: "2-Hour Radius" },
          ].map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => onChange({ [key]: !filters[key] })}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-all ${
                filters[key]
                  ? "bg-accent/10 border border-accent/30 text-accent"
                  : "bg-background border border-panel-border text-muted"
              }`}
            >
              {label}
              {filters[key] ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function HotspotLegend() {
  const items = [
    { color: "#ffd700", label: "Elite (85+)" },
    { color: "#3fb950", label: "Excellent (70-84)" },
    { color: "#58a6ff", label: "Good (55-69)" },
    { color: "#d29922", label: "Fair (40-54)" },
  ];

  return (
    <div className="bg-panel/95 backdrop-blur border border-panel-border rounded-lg p-3">
      <div className="text-[10px] font-semibold text-muted uppercase tracking-wider mb-2 flex items-center gap-1">
        <Crosshair className="w-3 h-3" /> Hotspot Score
      </div>
      <div className="space-y-1">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-[10px]">
            <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: item.color }} />
            <span className="text-muted">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
