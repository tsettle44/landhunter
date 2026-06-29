"use client";

import dynamic from "next/dynamic";
import { useCallback, useMemo, useState } from "react";
import { AnalysisPanel } from "@/components/AnalysisPanel";
import { HotspotLegend, LayerControls } from "@/components/LayerControls";
import { PropertyCard, PropertyDetail } from "@/components/PropertyCard";
import { getFilteredProperties, getHotspots, getAnalysis, getTopCountiesForCategory } from "@/lib/data";
import type { HuntingProperty, MapFilters } from "@/lib/types";
import { DEFAULT_FILTERS, HOME_LOCATION } from "@/lib/types";
import { Compass, Home, List, Map, X } from "lucide-react";

const MapView = dynamic(() => import("@/components/MapView").then((m) => m.MapView), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#0a0e14]">
      <div className="text-center">
        <Compass className="w-8 h-8 text-accent animate-spin mx-auto mb-2" />
        <p className="text-sm text-muted">Loading Indiana map...</p>
      </div>
    </div>
  ),
});

type Tab = "properties" | "analysis" | "layers";

export function HuntScoutApp() {
  const [filters, setFilters] = useState<MapFilters>(DEFAULT_FILTERS);
  const [selectedProperty, setSelectedProperty] = useState<HuntingProperty | null>(null);
  const [sidebarTab, setSidebarTab] = useState<Tab>("properties");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const updateFilters = useCallback((partial: Partial<MapFilters>) => {
    setFilters((prev) => ({ ...prev, ...partial }));
  }, []);

  const properties = useMemo(() => getFilteredProperties(filters), [filters]);
  const hotspots = useMemo(
    () => (filters.showHotspots ? getHotspots(filters.category, filters.maxDistanceMi) : []),
    [filters.category, filters.maxDistanceMi, filters.showHotspots]
  );
  const analysis = useMemo(() => getAnalysis(filters), [filters]);
  const topCounties = useMemo(
    () => getTopCountiesForCategory(filters.category),
    [filters.category]
  );

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <header className="shrink-0 h-12 flex items-center justify-between px-4 border-b border-panel-border bg-panel/95 backdrop-blur z-50">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Compass className="w-5 h-5 text-accent" />
            <h1 className="text-sm font-bold tracking-tight">
              Indiana Hunt Scout
            </h1>
          </div>
          <span className="hidden sm:inline text-[10px] text-muted border-l border-panel-border pl-3">
            Hunting property research · Noblesville, IN
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden md:flex items-center gap-1.5 text-xs text-muted bg-background px-2 py-1 rounded border border-panel-border">
            <Home className="w-3 h-3 text-accent" />
            {HOME_LOCATION.name}
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-lg border border-panel-border hover:bg-background"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <List className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? "translate-x-0" : "-translate-x-full"
          } lg:translate-x-0 fixed lg:relative z-40 w-80 lg:w-96 h-[calc(100vh-3rem)] bg-panel border-r border-panel-border flex flex-col transition-transform`}
        >
          {/* Tab bar */}
          <div className="shrink-0 flex border-b border-panel-border">
            {([
              { id: "properties" as Tab, label: "Properties", icon: List },
              { id: "analysis" as Tab, label: "Analysis", icon: Map },
              { id: "layers" as Tab, label: "Filters", icon: Compass },
            ]).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSidebarTab(id)}
                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-medium transition-colors ${
                  sidebarTab === id
                    ? "text-accent border-b-2 border-accent bg-accent/5"
                    : "text-muted hover:text-foreground"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto scrollbar-thin p-3">
            {sidebarTab === "properties" && (
              <div className="space-y-3">
                {selectedProperty ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedProperty(null)}
                      className="text-xs text-accent hover:underline"
                    >
                      ← Back to list ({properties.length})
                    </button>
                    <PropertyDetail property={selectedProperty} />
                  </>
                ) : (
                  <>
                    <p className="text-xs text-muted">
                      {properties.length} properties within {filters.maxDistanceMi} mi
                    </p>
                    {properties.map((p) => (
                      <PropertyCard
                        key={p.id}
                        property={p}
                        selected={false}
                        category={filters.category}
                        onSelect={setSelectedProperty}
                      />
                    ))}
                    {properties.length === 0 && (
                      <p className="text-sm text-muted text-center py-8">
                        No properties match your filters. Try adjusting distance or price.
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            {sidebarTab === "analysis" && (
              <AnalysisPanel
                analysis={analysis}
                topCounties={topCounties}
                category={filters.category}
              />
            )}

            {sidebarTab === "layers" && (
              <LayerControls filters={filters} onChange={updateFilters} />
            )}
          </div>
        </aside>

        {/* Map */}
        <main className="flex-1 relative">
          <MapView
            filters={filters}
            properties={properties}
            hotspots={hotspots}
            selectedProperty={selectedProperty}
            onSelectProperty={setSelectedProperty}
          />
          <div className="absolute bottom-4 left-4 z-[1000] hidden md:block">
            <HotspotLegend />
          </div>
        </main>
      </div>
    </div>
  );
}
