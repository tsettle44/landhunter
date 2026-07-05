import type { ScoredListing } from "../types";
import { usd, miles, gradeColor, scoreColor } from "../lib/format";

export function ListingCard({ l, rank }: { l: ScoredListing; rank?: number }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900/70 p-5 transition hover:border-emerald-500/40 hover:bg-ink-800/70">
      {rank !== undefined && (
        <div className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/5 text-xs font-bold text-slate-300">
          #{rank}
        </div>
      )}

      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-lg font-bold text-white">
            {l.year} {l.brand} {l.model}
          </div>
          <div className="text-sm text-slate-400">
            {l.trim} · {l.cab} · {l.drivetrain} · {l.engine}
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Price" value={usd(l.price)} />
        <Stat label="Mileage" value={`${miles(l.mileage)} mi`} />
        <Stat
          label="Grade"
          value={l.grade}
          valueClass={`text-xl font-extrabold ${gradeColor(l.grade)}`}
        />
      </div>

      <div className="mt-4">
        <div className="mb-1 flex items-center justify-between text-xs text-slate-400">
          <span>Value score</span>
          <span className="font-semibold text-white">{l.valueScore}/100</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className={`h-full ${scoreColor(l.valueScore)}`}
            style={{ width: `${l.valueScore}%` }}
          />
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
        <Mini label="Vs market" value={priceDeltaLabel(l)} good={l.priceDelta <= 0} />
        <Mini label="Reliability" value={`${l.reliability.toFixed(1)}/10`} good={l.reliability >= 8.5} />
        <Mini label="$/mile left" value={`$${l.costPerRemainingMile.toFixed(2)}`} good={l.costPerRemainingMile <= 0.2} />
        <Mini label="200k odds" value={`${l.odds200k}%`} good={l.odds200k >= 30} />
      </div>

      <ul className="mt-4 space-y-1">
        {l.reasons.slice(0, 3).map((r, i) => (
          <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
            <span className="mt-[3px] h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
            {r}
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-3 text-xs text-slate-400">
        <span>
          {l.city} · {l.distanceMiles} mi away
        </span>
        <span>{l.dealer}</span>
      </div>
    </div>
  );
}

function priceDeltaLabel(l: ScoredListing) {
  const pct = Math.round(Math.abs(l.priceDeltaPct) * 100);
  if (l.priceDelta <= 0) return `${pct}% under`;
  return `${pct}% over`;
}

function Stat({
  label,
  value,
  valueClass = "text-lg font-bold text-white",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl bg-white/5 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className={valueClass}>{value}</div>
    </div>
  );
}

function Mini({ label, value, good }: { label: string; value: string; good: boolean }) {
  return (
    <div className="flex items-center justify-between rounded-lg bg-white/5 px-3 py-1.5">
      <span className="text-slate-500">{label}</span>
      <span className={good ? "font-semibold text-emerald-300" : "font-semibold text-slate-200"}>
        {value}
      </span>
    </div>
  );
}
