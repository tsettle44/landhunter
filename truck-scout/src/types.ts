export type Brand =
  | "Toyota"
  | "Ford"
  | "Chevrolet"
  | "GMC"
  | "Ram"
  | "Nissan";

export type Drivetrain = "4WD" | "2WD";
export type CabStyle = "Crew Cab" | "Double Cab" | "Extended Cab" | "Regular Cab";
export type Engine = "V8" | "V6" | "Turbo V6" | "Diesel";

export interface ModelKey {
  brand: Brand;
  model: string;
}

/**
 * Long-term ownership reference for each full-size model line.
 * Values are distilled from iSeeCars, J.D. Power, Consumer Reports and
 * CarComplaints reliability/longevity research (see README for sources).
 */
export interface ModelReference {
  brand: Brand;
  model: string;
  /** 0-10 dependability score (iSeeCars-style) */
  reliability: number;
  /** Estimated average lifespan in miles */
  lifespanMiles: number;
  /** Probability (%) of reaching 200,000 miles */
  odds200k: number;
  /** Relative annual maintenance & repair cost tier (1 = cheapest, 5 = priciest) */
  maintenanceTier: number;
  /** 5-year resale retention (%) — higher holds value better */
  resaleRetention: number;
  /** Short buyer note / known sweet spot or watch-out */
  note: string;
  bestYears: string;
  watchOut: string;
}

export interface Listing {
  id: string;
  brand: Brand;
  model: string;
  trim: string;
  year: number;
  mileage: number;
  price: number;
  drivetrain: Drivetrain;
  cab: CabStyle;
  engine: Engine;
  city: string;
  distanceMiles: number;
  dealer: string;
  daysOnMarket: number;
}

export interface ScoredListing extends Listing {
  /** Composite 0-100 value score */
  valueScore: number;
  /** Estimated fair market price given year/mileage/trim */
  fairPrice: number;
  /** price - fairPrice (negative = below market = good) */
  priceDelta: number;
  /** % below/above fair market */
  priceDeltaPct: number;
  /** Estimated remaining useful miles */
  remainingMiles: number;
  reliability: number;
  odds200k: number;
  /** Estimated cost per remaining mile ($/mi) */
  costPerRemainingMile: number;
  grade: string;
  reasons: string[];
}
