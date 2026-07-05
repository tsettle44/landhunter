import type { ModelReference } from "../types";

/**
 * Model-level long-term ownership reference for full-size half-ton pickups.
 *
 * Sources (2025-2026): iSeeCars reliability & best-value studies, J.D. Power
 * predicted reliability, Consumer Reports grades, CarComplaints recall/complaint
 * counts, and TopSpeed/MotorBiscuit longevity write-ups. Numbers are rounded,
 * representative figures used to rank value — not official quotes.
 */
export const MODEL_REFERENCE: ModelReference[] = [
  {
    brand: "Toyota",
    model: "Tundra",
    reliability: 9.3,
    lifespanMiles: 256000,
    odds200k: 36,
    maintenanceTier: 2,
    resaleRetention: 72,
    bestYears: "2014–2019 (2nd gen, 5.7L V8)",
    watchOut: "2022+ twin-turbo V6 is newer/less proven; 2007–2009 cam tower leaks.",
    note: "Longevity king. Simple 5.7L V8 routinely clears 250k+. You pay a resale premium, so miles/price rarely line up under $35k unless older.",
  },
  {
    brand: "Chevrolet",
    model: "Silverado 1500",
    reliability: 8.9,
    lifespanMiles: 200000,
    odds200k: 33,
    maintenanceTier: 2,
    resaleRetention: 58,
    bestYears: "2016–2018 (last of 3rd gen) & solid 2020–2021 (4th gen)",
    watchOut: "5.3L AFM/DFM lifter tick — avoid or budget for a lifter job; 8-speed shudder on early 2019.",
    note: "The value sweet spot. Strong reliability with lower prices than Toyota. 5.3L V8 with the 6-speed (pre-AFM issues) is the durable pick.",
  },
  {
    brand: "GMC",
    model: "Sierra 1500",
    reliability: 9.0,
    lifespanMiles: 200000,
    odds200k: 32,
    maintenanceTier: 2,
    resaleRetention: 60,
    bestYears: "2016–2018 & 2020–2021",
    watchOut: "Same 5.3L AFM/DFM lifter risk as Silverado; SLT trims cost more for same mechanicals.",
    note: "Mechanical twin of the Silverado with a nicer cabin. Slightly better resale, slightly higher price for the same running gear.",
  },
  {
    brand: "Ford",
    model: "F-150",
    reliability: 8.1,
    lifespanMiles: 190000,
    odds200k: 27,
    maintenanceTier: 3,
    resaleRetention: 62,
    bestYears: "2018–2020 (5.0L V8 or updated 3.5L EcoBoost)",
    watchOut: "Early 2015–2017 3.5L EcoBoost cam phasers/timing; 10-speed early shudder. Prefer 5.0L V8 for simplicity.",
    note: "Best availability and the widest inventory in-region. The naturally-aspirated 5.0L Coyote V8 is the low-stress, long-haul choice over EcoBoost.",
  },
  {
    brand: "Ram",
    model: "1500",
    reliability: 7.7,
    lifespanMiles: 180000,
    odds200k: 24,
    maintenanceTier: 4,
    resaleRetention: 55,
    bestYears: "2019–2021 (DT, 5.7L HEMI, non-eTorque for simplicity)",
    watchOut: "eTorque 48V mild-hybrid gremlins; HEMI tick; higher electrical/complaint rates. Avoid air suspension out of warranty.",
    note: "Best ride and interior in the class, but the priciest to keep running long-term. Buy the plain HEMI, skip air suspension and eTorque.",
  },
  {
    brand: "Nissan",
    model: "Titan",
    reliability: 8.4,
    lifespanMiles: 185000,
    odds200k: 26,
    maintenanceTier: 3,
    resaleRetention: 48,
    bestYears: "2017–2020 (5.6L Endurance V8)",
    watchOut: "7-speed auto quirks; weakest resale & dealer network means fewer local listings and parts sources.",
    note: "The value dark horse: 5.6L V8, big warranty history, and it depreciates hard — so you get more truck per dollar if you plan to keep it.",
  },
];

export function refFor(brand: string, model: string): ModelReference | undefined {
  return MODEL_REFERENCE.find((m) => m.brand === brand && m.model === model);
}
