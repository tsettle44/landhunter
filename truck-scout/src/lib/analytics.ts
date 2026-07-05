import type { ScoredListing } from "../types";
import { refFor } from "../data/reference";

export interface BrandAgg {
  brand: string;
  count: number;
  avgValueScore: number;
  avgPrice: number;
  avgMileage: number;
  avgReliability: number;
  avgCprm: number;
  best: ScoredListing;
}

export interface ModelAgg {
  brand: string;
  model: string;
  count: number;
  avgValueScore: number;
  avgPrice: number;
  avgMileage: number;
  reliability: number;
  odds200k: number;
  lifespanMiles: number;
  best: ScoredListing;
  bestYears: string;
  watchOut: string;
  note: string;
}

const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

export function aggregateByBrand(rows: ScoredListing[]): BrandAgg[] {
  const groups = new Map<string, ScoredListing[]>();
  for (const r of rows) {
    if (!groups.has(r.brand)) groups.set(r.brand, []);
    groups.get(r.brand)!.push(r);
  }
  const out: BrandAgg[] = [];
  for (const [brand, items] of groups) {
    const sorted = [...items].sort((a, b) => b.valueScore - a.valueScore);
    out.push({
      brand,
      count: items.length,
      avgValueScore: Math.round(avg(items.map((i) => i.valueScore))),
      avgPrice: Math.round(avg(items.map((i) => i.price))),
      avgMileage: Math.round(avg(items.map((i) => i.mileage))),
      avgReliability: +avg(items.map((i) => i.reliability)).toFixed(1),
      avgCprm: +avg(items.map((i) => i.costPerRemainingMile)).toFixed(3),
      best: sorted[0],
    });
  }
  return out.sort((a, b) => b.avgValueScore - a.avgValueScore);
}

export function aggregateByModel(rows: ScoredListing[]): ModelAgg[] {
  const groups = new Map<string, ScoredListing[]>();
  for (const r of rows) {
    const key = `${r.brand}|${r.model}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(r);
  }
  const out: ModelAgg[] = [];
  for (const [key, items] of groups) {
    const [brand, model] = key.split("|");
    const ref = refFor(brand, model);
    const sorted = [...items].sort((a, b) => b.valueScore - a.valueScore);
    out.push({
      brand,
      model,
      count: items.length,
      avgValueScore: Math.round(avg(items.map((i) => i.valueScore))),
      avgPrice: Math.round(avg(items.map((i) => i.price))),
      avgMileage: Math.round(avg(items.map((i) => i.mileage))),
      reliability: ref?.reliability ?? 0,
      odds200k: ref?.odds200k ?? 0,
      lifespanMiles: ref?.lifespanMiles ?? 0,
      best: sorted[0],
      bestYears: ref?.bestYears ?? "",
      watchOut: ref?.watchOut ?? "",
      note: ref?.note ?? "",
    });
  }
  return out.sort((a, b) => b.avgValueScore - a.avgValueScore);
}
