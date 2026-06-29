"use client";

import { formatAcres, formatCurrency, scoreToColor, scoreToLabel } from "@/lib/geo";
import type { HuntingProperty } from "@/lib/types";
import { ExternalLink, MapPin, Star, Trees } from "lucide-react";

interface PropertyCardProps {
  property: HuntingProperty;
  selected: boolean;
  category: string;
  onSelect: (property: HuntingProperty) => void;
}

export function PropertyCard({ property, selected, category, onSelect }: PropertyCardProps) {
  const score =
    category === "overall"
      ? property.scores.overall
      : property.scores[category as keyof typeof property.scores] ?? property.scores.overall;

  return (
    <button
      type="button"
      onClick={() => onSelect(property)}
      className={`w-full text-left rounded-lg border p-3 transition-all hover:border-accent/50 ${
        selected
          ? "border-accent bg-accent/10 shadow-lg shadow-accent/10"
          : "border-panel-border bg-panel/80"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold leading-tight truncate">{property.title}</h3>
          <p className="text-xs text-muted mt-0.5 flex items-center gap-1">
            <MapPin className="w-3 h-3 shrink-0" />
            {property.county} County
          </p>
        </div>
        <div
          className="shrink-0 px-2 py-1 rounded text-xs font-bold"
          style={{ backgroundColor: `${scoreToColor(score)}22`, color: scoreToColor(score) }}
        >
          {score}
        </div>
      </div>

      <div className="flex items-center gap-3 mt-2 text-xs">
        <span className="font-semibold text-accent">{formatCurrency(property.price)}</span>
        <span className="text-muted">{formatAcres(property.acres)}</span>
        <span className="text-muted">{property.distanceFromHomeMi} mi</span>
        <span className="text-muted">~{property.driveTimeMin} min</span>
      </div>

      <div className="flex items-center gap-2 mt-2">
        <span className={`text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded tier-${property.tier}`}
          style={{
            backgroundColor: `${scoreToColor(score)}33`,
            color: scoreToColor(score),
          }}
        >
          {scoreToLabel(score)}
        </span>
        {property.nearestPublicLand && (
          <span className="text-[10px] text-muted flex items-center gap-0.5 truncate">
            <Trees className="w-3 h-3" />
            {property.nearestPublicLandMi}mi to {property.nearestPublicLand.split(" ")[0]}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1 mt-2">
        {property.features.slice(0, 3).map((f) => (
          <span key={f} className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-panel-border text-muted">
            {f}
          </span>
        ))}
      </div>

      <a
        href={property.listingUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={(e) => e.stopPropagation()}
        className="mt-2 inline-flex items-center gap-1 text-[11px] text-accent hover:underline"
      >
        View on {property.source} <ExternalLink className="w-3 h-3" />
      </a>
    </button>
  );
}

interface PropertyDetailProps {
  property: HuntingProperty;
}

export function PropertyDetail({ property }: PropertyDetailProps) {
  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center gap-2">
          <Star className="w-4 h-4 text-warning" />
          <h2 className="text-lg font-bold">{property.title}</h2>
        </div>
        <p className="text-sm text-muted mt-1">{property.address}</p>
      </div>

      <div className="grid grid-cols-2 gap-2 text-sm">
        <div className="bg-background rounded p-2 border border-panel-border">
          <div className="text-muted text-xs">Price</div>
          <div className="font-bold text-accent">{formatCurrency(property.price)}</div>
        </div>
        <div className="bg-background rounded p-2 border border-panel-border">
          <div className="text-muted text-xs">Acreage</div>
          <div className="font-bold">{formatAcres(property.acres)}</div>
        </div>
        <div className="bg-background rounded p-2 border border-panel-border">
          <div className="text-muted text-xs">Drive Time</div>
          <div className="font-bold">~{property.driveTimeMin} min</div>
        </div>
        <div className="bg-background rounded p-2 border border-panel-border">
          <div className="text-muted text-xs">Distance</div>
          <div className="font-bold">{property.distanceFromHomeMi} mi</div>
        </div>
      </div>

      <div>
        <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Hunt Scores</h3>
        <div className="space-y-1.5">
          {(["deer", "turkey", "waterfowl", "fishing", "overall"] as const).map((key) => (
            <div key={key} className="flex items-center gap-2">
              <span className="text-xs w-20 capitalize text-muted">{key}</span>
              <div className="flex-1 h-2 bg-background rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${property.scores[key]}%`,
                    backgroundColor: scoreToColor(property.scores[key]),
                  }}
                />
              </div>
              <span className="text-xs font-bold w-6 text-right">{property.scores[key]}</span>
            </div>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted leading-relaxed">{property.description}</p>

      {property.nearestPublicLand && (
        <div className="text-sm bg-background rounded p-2 border border-panel-border">
          <span className="text-muted">Nearest public land: </span>
          <span className="font-medium">{property.nearestPublicLand}</span>
          <span className="text-muted"> ({property.nearestPublicLandMi} mi)</span>
        </div>
      )}
    </div>
  );
}
