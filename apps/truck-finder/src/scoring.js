import { BRAND_GUIDE } from "./data.js";

const clamp = (value, min = 0, max = 100) => Math.min(max, Math.max(min, value));

export const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

export const number = new Intl.NumberFormat("en-US");

export function formatCurrency(value) {
  return currency.format(value);
}

export function formatMiles(value) {
  return `${number.format(value)} mi`;
}

export function getRemainingMiles(listing) {
  const guide = BRAND_GUIDE[listing.make];
  return Math.max(0, guide.expectedLifeMiles - listing.mileage);
}

export function getCostPerRemaining10k(listing) {
  const remaining10k = getRemainingMiles(listing) / 10000;
  if (!remaining10k) {
    return Number.POSITIVE_INFINITY;
  }
  return listing.price / remaining10k;
}

function scorePrice(listing, prefs) {
  const ratio = listing.price / prefs.budget;
  if (ratio <= 1) {
    return clamp(100 - ratio * 38);
  }

  return clamp(62 - (ratio - 1) * 260);
}

function scoreMileage(listing, prefs) {
  const ratio = listing.mileage / prefs.maxMiles;
  if (ratio <= 1) {
    return clamp(100 - ratio * 35);
  }

  return clamp(65 - (ratio - 1) * 115);
}

function scoreYear(listing, prefs) {
  const currentModelYear = 2026;
  const age = currentModelYear - listing.year;
  const yearFit = listing.year >= prefs.minYear ? 100 : 42;
  return clamp(yearFit - age * 3);
}

function scoreDistance(listing) {
  return clamp(100 - listing.distanceMiles * 0.8);
}

function scoreValue(listing, prefs) {
  const costPerRemaining10k = getCostPerRemaining10k(listing);
  const remainingMilesScore = clamp((getRemainingMiles(listing) / 240000) * 100);
  const costScore = clamp(115 - costPerRemaining10k / 28);
  return clamp(costScore * 0.62 + remainingMilesScore * 0.18 + scorePrice(listing, prefs) * 0.2);
}

export function scoreListing(listing, prefs) {
  const guide = BRAND_GUIDE[listing.make];
  const price = scorePrice(listing, prefs);
  const mileage = scoreMileage(listing, prefs);
  const reliability = guide.reliability * 10;
  const longevity = guide.longevity * 10;
  const value = scoreValue(listing, prefs);
  const fit = (listing.price <= prefs.budget ? 100 : 30) * 0.55 +
    (listing.mileage <= prefs.maxMiles ? 100 : 30) * 0.45;
  const overall =
    value * 0.3 +
    mileage * 0.22 +
    reliability * 0.18 +
    longevity * 0.14 +
    scoreDistance(listing) * 0.08 +
    scoreYear(listing, prefs) * 0.05 +
    fit * 0.03;

  return {
    overall: Math.round(clamp(overall)),
    value: Math.round(value),
    mileage: Math.round(mileage),
    reliability: Math.round(reliability),
    longevity: Math.round(longevity),
    distance: Math.round(scoreDistance(listing)),
    remainingMiles: getRemainingMiles(listing),
    costPerRemaining10k: Math.round(getCostPerRemaining10k(listing)),
    underBudget: listing.price <= prefs.budget,
    underMileage: listing.mileage <= prefs.maxMiles,
  };
}

export function rankListings(listings, prefs, sortBy = "overall") {
  return listings
    .map((listing) => ({ ...listing, score: scoreListing(listing, prefs) }))
    .filter((listing) => listing.year >= prefs.minYear)
    .filter((listing) => {
      if (!prefs.exactMatches) {
        return listing.price <= prefs.budget * 1.08;
      }

      return listing.score.underBudget && listing.score.underMileage;
    })
    .sort((a, b) => {
      if (sortBy === "price") {
        return a.price - b.price;
      }
      if (sortBy === "mileage") {
        return a.mileage - b.mileage;
      }
      return b.score[sortBy] - a.score[sortBy] || b.score.overall - a.score.overall;
    });
}

export function summarizeBrands(listings, prefs) {
  return Object.entries(BRAND_GUIDE)
    .map(([make, guide]) => {
      const makeListings = listings.filter((listing) => listing.make === make);
      const scored = makeListings.map((listing) => ({ ...listing, score: scoreListing(listing, prefs) }));
      const exactMatches = scored.filter((listing) => listing.score.underBudget && listing.score.underMileage);
      const best = scored.sort((a, b) => b.score.overall - a.score.overall)[0];

      return {
        make,
        ...guide,
        exactMatchCount: exactMatches.length,
        listingCount: makeListings.length,
        best,
      };
    })
    .sort((a, b) => {
      const matchDelta = b.exactMatchCount - a.exactMatchCount;
      if (matchDelta) {
        return matchDelta;
      }
      return b.reliability + b.longevity + b.availability - (a.reliability + a.longevity + a.availability);
    });
}

export function pickHighlights(rankedListings) {
  const exact = rankedListings.filter((listing) => listing.score.underBudget && listing.score.underMileage);
  const candidates = exact.length ? exact : rankedListings;
  const byValue = [...candidates].sort((a, b) => b.score.value - a.score.value)[0];
  const byLongevity = [...rankedListings].sort((a, b) => b.score.longevity - a.score.longevity)[0];
  const byMileage = [...exact].sort((a, b) => a.mileage - b.mileage)[0] || [...rankedListings].sort((a, b) => a.mileage - b.mileage)[0];
  const overall = rankedListings[0];

  return [
    {
      label: "Best overall",
      listing: overall,
      reason: "Strongest blend of fit, value, reliability, and remaining useful life.",
    },
    {
      label: "Best value",
      listing: byValue,
      reason: "Lowest cost relative to expected remaining miles and current target fit.",
    },
    {
      label: "Best longevity",
      listing: byLongevity,
      reason: "Highest brand/model durability score, even when mileage is a stretch.",
    },
    {
      label: "Lowest-mile exact match",
      listing: byMileage,
      reason: "Best choice when keeping mileage low is more important than saving cash up front.",
    },
  ].filter((pick, index, picks) => pick.listing && picks.findIndex((item) => item.label === pick.label) === index);
}
