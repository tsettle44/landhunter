import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  CartesianGrid,
  ScatterChart,
  Scatter,
  ZAxis,
} from "recharts";
import type { BrandAgg, ModelAgg } from "../lib/analytics";
import { usd, miles } from "../lib/format";

const BRAND_COLORS: Record<string, string> = {
  Toyota: "#ef4444",
  Ford: "#3b82f6",
  Chevrolet: "#f59e0b",
  GMC: "#a855f7",
  Ram: "#10b981",
  Nissan: "#06b6d4",
};

export function Breakdown({
  brandAggs,
  modelAggs,
}: {
  brandAggs: BrandAgg[];
  modelAggs: ModelAgg[];
}) {
  const scatterData = modelAggs.map((m) => ({
    x: m.avgPrice,
    y: m.reliability,
    z: m.count,
    name: `${m.brand} ${m.model}`,
    color: BRAND_COLORS[m.brand] ?? "#94a3b8",
  }));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Average value score by brand" subtitle="Higher = better all-around value in your criteria">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={brandAggs} margin={{ top: 10, right: 10, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="brand" tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 12 }} />
              <Tooltip content={<DarkTooltip suffix="/100" />} cursor={{ fill: "#ffffff08" }} />
              <Bar dataKey="avgValueScore" radius={[6, 6, 0, 0]}>
                {brandAggs.map((b) => (
                  <Cell key={b.brand} fill={BRAND_COLORS[b.brand] ?? "#10b981"} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Panel>

        <Panel title="Reliability vs. average price" subtitle="Top-left = cheaper + more dependable (the sweet spot)">
          <ResponsiveContainer width="100%" height={260}>
            <ScatterChart margin={{ top: 10, right: 20, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis
                type="number"
                dataKey="x"
                name="price"
                domain={["dataMin - 1500", "dataMax + 1500"]}
                tickFormatter={(v) => `$${Math.round(v / 1000)}k`}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
              />
              <YAxis
                type="number"
                dataKey="y"
                name="reliability"
                domain={[7, 10]}
                tick={{ fill: "#94a3b8", fontSize: 12 }}
              />
              <ZAxis type="number" dataKey="z" range={[80, 400]} />
              <Tooltip content={<ScatterTooltip />} cursor={{ strokeDasharray: "3 3" }} />
              <Scatter data={scatterData}>
                {scatterData.map((d, i) => (
                  <Cell key={i} fill={d.color} />
                ))}
              </Scatter>
            </ScatterChart>
          </ResponsiveContainer>
        </Panel>
      </div>

      <Panel
        title="Model-by-model buyer's guide"
        subtitle="Ranked by average value score for trucks matching your filters"
      >
        <div className="grid gap-4 md:grid-cols-2">
          {modelAggs.map((m, i) => (
            <ModelCard key={`${m.brand}-${m.model}`} m={m} rank={i + 1} />
          ))}
        </div>
      </Panel>
    </div>
  );
}

function ModelCard({ m, rank }: { m: ModelAgg; rank: number }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900/60 p-5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-base font-bold text-white">
            #{rank} {m.brand} {m.model}
          </div>
          <div className="text-xs text-slate-400">
            {m.count} match{m.count === 1 ? "" : "es"} · avg {usd(m.avgPrice)} · avg{" "}
            {miles(m.avgMileage)} mi
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-extrabold text-emerald-400">{m.avgValueScore}</div>
          <div className="text-[10px] uppercase text-slate-500">value</div>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
        <div className="rounded-lg bg-white/5 py-2">
          <div className="font-bold text-white">{m.reliability.toFixed(1)}</div>
          <div className="text-slate-500">reliability</div>
        </div>
        <div className="rounded-lg bg-white/5 py-2">
          <div className="font-bold text-white">{m.odds200k}%</div>
          <div className="text-slate-500">to 200k</div>
        </div>
        <div className="rounded-lg bg-white/5 py-2">
          <div className="font-bold text-white">{miles(m.lifespanMiles)}</div>
          <div className="text-slate-500">avg lifespan</div>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-300">{m.note}</p>
      <div className="mt-3 space-y-1.5 text-xs">
        <div className="flex gap-2">
          <span className="shrink-0 font-semibold text-emerald-300">Sweet spot:</span>
          <span className="text-slate-300">{m.bestYears}</span>
        </div>
        <div className="flex gap-2">
          <span className="shrink-0 font-semibold text-amber-300">Watch out:</span>
          <span className="text-slate-300">{m.watchOut}</span>
        </div>
      </div>
    </div>
  );
}

function Panel({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-5">
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      {subtitle && <p className="mb-4 text-xs text-slate-400">{subtitle}</p>}
      {children}
    </div>
  );
}

interface TooltipEntry {
  payload: Record<string, number | string>;
  value: number;
  name: string;
}

function DarkTooltip({
  active,
  payload,
  label,
  suffix = "",
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: string;
  suffix?: string;
}) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="rounded-lg border border-white/10 bg-ink-800 px-3 py-2 text-xs text-slate-200 shadow-xl">
      <div className="font-semibold">{label}</div>
      <div>
        {payload[0].value}
        {suffix}
      </div>
    </div>
  );
}

function ScatterTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
}) {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-lg border border-white/10 bg-ink-800 px-3 py-2 text-xs text-slate-200 shadow-xl">
      <div className="font-semibold">{p.name}</div>
      <div>Reliability {p.y}/10</div>
      <div>Avg price {usd(Number(p.x))}</div>
    </div>
  );
}
