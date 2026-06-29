"use client";

import type { AnalysisSummary, CountyStats } from "@/lib/types";
import { BarChart3, DollarSign, MapPin, TrendingUp } from "lucide-react";

interface AnalysisPanelProps {
  analysis: AnalysisSummary;
  topCounties: CountyStats[];
  category: string;
}

export function AnalysisPanel({ analysis, topCounties, category }: AnalysisPanelProps) {
  const categoryLabel =
    category === "overall" ? "Overall" :
    category === "deer" ? "Whitetail Deer" :
    category === "turkey" ? "Turkey" :
    category === "waterfowl" ? "Waterfowl" : "Fishing";

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-sm font-bold flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-accent" />
          {categoryLabel} Analysis
        </h2>
        <p className="text-xs text-muted mt-1">Within 2 hours of Noblesville</p>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <StatCard
          icon={<MapPin className="w-4 h-4 text-accent" />}
          label="Listings"
          value={String(analysis.totalProperties)}
        />
        <StatCard
          icon={<TrendingUp className="w-4 h-4 text-warning" />}
          label="Avg Score"
          value={String(analysis.avgScore)}
        />
        <StatCard
          icon={<DollarSign className="w-4 h-4 text-accent" />}
          label="Under $300K"
          value={String(analysis.withinBudget)}
        />
        <StatCard
          icon={<BarChart3 className="w-4 h-4 text-accent" />}
          label="Elite (70+)"
          value={String(analysis.categoryBreakdown.overall)}
        />
      </div>

      {analysis.topCounties.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
            Top Counties (Listings)
          </h3>
          <div className="space-y-1.5">
            {analysis.topCounties.map((c, i) => (
              <div
                key={c.name}
                className="flex items-center justify-between text-xs bg-background rounded px-2 py-1.5 border border-panel-border"
              >
                <span className="flex items-center gap-2">
                  <span className="text-muted w-4">#{i + 1}</span>
                  <span className="font-medium">{c.name}</span>
                </span>
                <span className="text-muted">{c.count} props · avg {c.avgScore}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
          Best Hunt Counties (Data)
        </h3>
        <div className="space-y-1">
          {topCounties.slice(0, 8).map((c, i) => {
            const score =
              category === "deer" ? c.deerScore :
              category === "turkey" ? c.turkeyScore :
              category === "waterfowl" ? c.waterfowlScore :
              category === "fishing" ? c.fishingScore :
              Math.round((c.deerScore + c.turkeyScore + c.waterfowlScore + c.fishingScore) / 4);

            return (
              <div key={c.fips} className="flex items-center gap-2 text-xs">
                <span className="text-muted w-4">#{i + 1}</span>
                <span className="w-24 truncate font-medium">{c.name}</span>
                <div className="flex-1 h-1.5 bg-background rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${score}%` }}
                  />
                </div>
                <span className="w-6 text-right font-bold text-accent">{score}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="text-[10px] text-muted leading-relaxed border-t border-panel-border pt-3">
        Scores combine Indiana DNR harvest data, public land proximity, habitat metrics,
        and drive time from Noblesville. Property listings are curated samples — verify
        availability and boundaries on source sites.
      </div>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-background rounded-lg p-2.5 border border-panel-border">
      <div className="flex items-center gap-1.5 text-muted mb-1">{icon}<span className="text-[10px]">{label}</span></div>
      <div className="text-lg font-bold">{value}</div>
    </div>
  );
}
