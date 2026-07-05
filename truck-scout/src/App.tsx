import { useMemo, useState } from "react";
import type { Brand } from "./types";
import { LISTINGS } from "./data/listings";
import { scoreAll } from "./lib/scoring";
import { aggregateByBrand, aggregateByModel } from "./lib/analytics";
import { Filters, type FilterState } from "./components/Filters";
import { ListingCard } from "./components/ListingCard";
import { Breakdown } from "./components/Breakdown";
import { usd, miles } from "./lib/format";

const ALL_BRANDS: Brand[] = ["Toyota", "Ford", "Chevrolet", "GMC", "Ram", "Nissan"];
type Tab = "top" | "listings" | "breakdown";

export default function App() {
  const [tab, setTab] = useState<Tab>("top");
  const [filters, setFilters] = useState<FilterState>({
    maxPrice: 35000,
    maxMileage: 60000,
    maxDistance: 100,
    brands: new Set(ALL_BRANDS),
    fourWdOnly: false,
    sortBy: "value",
  });

  const allScored = useMemo(() => scoreAll(LISTINGS), []);

  const filtered = useMemo(() => {
    const rows = allScored.filter(
      (l) =>
        l.price <= filters.maxPrice &&
        l.mileage <= filters.maxMileage &&
        l.distanceMiles <= filters.maxDistance &&
        filters.brands.has(l.brand) &&
        (!filters.fourWdOnly || l.drivetrain === "4WD")
    );
    const sorted = [...rows];
    switch (filters.sortBy) {
      case "price":
        sorted.sort((a, b) => a.price - b.price);
        break;
      case "mileage":
        sorted.sort((a, b) => a.mileage - b.mileage);
        break;
      case "cprm":
        sorted.sort((a, b) => a.costPerRemainingMile - b.costPerRemainingMile);
        break;
      case "reliability":
        sorted.sort((a, b) => b.reliability - a.reliability);
        break;
      default:
        sorted.sort((a, b) => b.valueScore - a.valueScore);
    }
    return sorted;
  }, [allScored, filters]);

  const brandAggs = useMemo(() => aggregateByBrand(filtered), [filtered]);
  const modelAggs = useMemo(() => aggregateByModel(filtered), [filtered]);
  const topPick = filtered[0];

  const kpis = useMemo(() => {
    if (!filtered.length) return null;
    return {
      count: filtered.length,
      avgPrice: Math.round(filtered.reduce((s, l) => s + l.price, 0) / filtered.length),
      avgMileage: Math.round(filtered.reduce((s, l) => s + l.mileage, 0) / filtered.length),
      bestValueBrand: brandAggs[0]?.brand ?? "—",
    };
  }, [filtered, brandAggs]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Header />

      <div className="mt-8 grid gap-6 lg:grid-cols-[320px_1fr]">
        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Filters state={filters} onChange={setFilters} resultCount={filtered.length} />
        </aside>

        <main className="space-y-6">
          {kpis && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <Kpi label="Matches" value={String(kpis.count)} />
              <Kpi label="Avg price" value={usd(kpis.avgPrice)} />
              <Kpi label="Avg mileage" value={`${miles(kpis.avgMileage)} mi`} />
              <Kpi label="Best-value brand" value={kpis.bestValueBrand} />
            </div>
          )}

          <nav className="flex gap-1 rounded-xl border border-white/10 bg-ink-900/60 p-1">
            {(
              [
                ["top", "Top picks"],
                ["listings", "All listings"],
                ["breakdown", "Brand & model analysis"],
              ] as [Tab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                onClick={() => setTab(id)}
                className={`flex-1 rounded-lg px-4 py-2 text-sm font-medium transition ${
                  tab === id
                    ? "bg-emerald-500 text-ink-950"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {filtered.length === 0 && (
            <div className="rounded-2xl border border-white/10 bg-ink-900/60 p-10 text-center text-slate-400">
              No trucks match these filters. Try widening your price, mileage, or distance.
            </div>
          )}

          {tab === "top" && topPick && (
            <div className="space-y-6">
              <TopPick l={topPick} />
              <div>
                <h2 className="mb-3 text-lg font-bold text-white">
                  Runner-up best values
                </h2>
                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filtered.slice(1, 7).map((l, i) => (
                    <ListingCard key={l.id} l={l} rank={i + 2} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "listings" && (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((l, i) => (
                <ListingCard key={l.id} l={l} rank={i + 1} />
              ))}
            </div>
          )}

          {tab === "breakdown" && filtered.length > 0 && (
            <Breakdown brandAggs={brandAggs} modelAggs={modelAggs} />
          )}
        </main>
      </div>

      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="rounded-3xl border border-white/10 bg-gradient-to-br from-ink-800/80 to-ink-900/80 p-8">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-emerald-400">
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        Truck Scout · Noblesville, IN · 100-mile radius
      </div>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
        Best-value full-size used trucks, ranked
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-slate-300">
        Budget <span className="font-semibold text-white">$35k</span>, target under{" "}
        <span className="font-semibold text-white">60k miles</span>. Every listing is scored on
        deal quality, reliability, longevity and cost-per-remaining-mile — then broken down by
        brand and model so you can see the sweet spot.
      </p>
    </header>
  );
}

function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900/70 px-4 py-3">
      <div className="text-[10px] uppercase tracking-wider text-slate-500">{label}</div>
      <div className="mt-1 text-xl font-bold text-white">{value}</div>
    </div>
  );
}

function TopPick({ l }: { l: ReturnType<typeof scoreAll>[number] }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/10 to-ink-900/70 p-6">
      <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-emerald-300">
        Best value right now
      </div>
      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 className="text-2xl font-extrabold text-white">
            {l.year} {l.brand} {l.model} {l.trim}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {l.cab} · {l.drivetrain} · {l.engine} · {l.city} ({l.distanceMiles} mi) · {l.dealer}
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            <BigStat label="Price" value={usd(l.price)} />
            <BigStat label="Mileage" value={`${miles(l.mileage)} mi`} />
            <BigStat label="Grade" value={l.grade} highlight />
          </div>

          <ul className="mt-5 space-y-2">
            {l.reasons.map((r, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-200">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                {r}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-ink-950/50 p-5">
          <div className="text-center">
            <div className="text-6xl font-black text-emerald-400">{l.valueScore}</div>
            <div className="text-xs uppercase tracking-wider text-slate-400">value score / 100</div>
          </div>
          <div className="mt-5 space-y-3 text-sm">
            <Row label="Fair market est." value={usd(l.fairPrice)} />
            <Row
              label="This price is"
              value={`${l.priceDelta <= 0 ? "-" : "+"}${usd(Math.abs(l.priceDelta))}`}
              accent={l.priceDelta <= 0 ? "text-emerald-300" : "text-rose-300"}
            />
            <Row label="Reliability" value={`${l.reliability.toFixed(1)} / 10`} />
            <Row label="Est. remaining life" value={`${miles(l.remainingMiles)} mi`} />
            <Row label="Cost / remaining mile" value={`$${l.costPerRemainingMile.toFixed(2)}`} />
            <Row label="Odds of 200k miles" value={`${l.odds200k}%`} />
          </div>
        </div>
      </div>
    </div>
  );
}

function BigStat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-xl bg-white/5 px-4 py-3">
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className={`text-xl font-extrabold ${highlight ? "text-emerald-400" : "text-white"}`}>
        {value}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  accent = "text-white",
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-2">
      <span className="text-slate-400">{label}</span>
      <span className={`font-semibold ${accent}`}>{value}</span>
    </div>
  );
}

function Footer() {
  return (
    <footer className="mt-10 rounded-2xl border border-white/10 bg-ink-900/50 p-5 text-xs leading-relaxed text-slate-400">
      <p>
        <span className="font-semibold text-slate-300">How scoring works:</span> value score blends
        deal-vs-market price (28%), cost per remaining mile (30%), reliability (20%), 200k-mile odds
        (10%) and low-mileage freshness (12%). Reliability &amp; longevity figures are distilled from
        iSeeCars, J.D. Power, Consumer Reports and CarComplaints research.
      </p>
      <p className="mt-2">
        Listings are a representative regional snapshot for analysis, not live ads. Wire the{" "}
        <code className="rounded bg-white/10 px-1">src/data/listings.ts</code> file to a live feed
        (Marketcheck / Auto.dev / Cars.com) for real-time results. Always verify VIN, history and
        condition before buying.
      </p>
    </footer>
  );
}
