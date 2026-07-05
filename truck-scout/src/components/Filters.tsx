import type { Brand } from "../types";
import { usd, miles } from "../lib/format";

export interface FilterState {
  maxPrice: number;
  maxMileage: number;
  maxDistance: number;
  brands: Set<Brand>;
  fourWdOnly: boolean;
  sortBy: "value" | "price" | "mileage" | "cprm" | "reliability";
}

const ALL_BRANDS: Brand[] = ["Toyota", "Ford", "Chevrolet", "GMC", "Ram", "Nissan"];

export function Filters({
  state,
  onChange,
  resultCount,
}: {
  state: FilterState;
  onChange: (s: FilterState) => void;
  resultCount: number;
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...state, ...patch });

  const toggleBrand = (b: Brand) => {
    const next = new Set(state.brands);
    if (next.has(b)) next.delete(b);
    else next.add(b);
    set({ brands: next });
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-ink-900/70 p-5 backdrop-blur">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
          Search filters
        </h2>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
          {resultCount} trucks
        </span>
      </div>

      <div className="space-y-5">
        <Range
          label="Max price"
          value={state.maxPrice}
          min={20000}
          max={45000}
          step={500}
          format={usd}
          onChange={(v) => set({ maxPrice: v })}
        />
        <Range
          label="Max mileage"
          value={state.maxMileage}
          min={20000}
          max={90000}
          step={1000}
          format={(v) => `${miles(v)} mi`}
          onChange={(v) => set({ maxMileage: v })}
        />
        <Range
          label="Max distance from Noblesville"
          value={state.maxDistance}
          min={10}
          max={120}
          step={5}
          format={(v) => `${v} mi`}
          onChange={(v) => set({ maxDistance: v })}
        />

        <div>
          <div className="mb-2 text-xs font-medium text-slate-400">Brands</div>
          <div className="flex flex-wrap gap-2">
            {ALL_BRANDS.map((b) => {
              const active = state.brands.has(b);
              return (
                <button
                  key={b}
                  onClick={() => toggleBrand(b)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    active
                      ? "bg-emerald-500 text-ink-950"
                      : "bg-white/5 text-slate-300 hover:bg-white/10"
                  }`}
                >
                  {b}
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-300">
          <input
            type="checkbox"
            checked={state.fourWdOnly}
            onChange={(e) => set({ fourWdOnly: e.target.checked })}
            className="h-4 w-4 accent-emerald-500"
          />
          4WD / 4x4 only
        </label>

        <div>
          <div className="mb-2 text-xs font-medium text-slate-400">Sort by</div>
          <select
            value={state.sortBy}
            onChange={(e) => set({ sortBy: e.target.value as FilterState["sortBy"] })}
            className="w-full rounded-lg border border-white/10 bg-ink-800 px-3 py-2 text-sm text-slate-200 outline-none focus:border-emerald-500"
          >
            <option value="value">Best value score</option>
            <option value="price">Lowest price</option>
            <option value="mileage">Lowest mileage</option>
            <option value="cprm">Cost per remaining mile</option>
            <option value="reliability">Reliability</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <span className="text-sm font-semibold text-emerald-300">{format(value)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-emerald-500"
      />
    </div>
  );
}
