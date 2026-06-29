import { describe, expect, it } from "vitest";
import type { OpportunityListing, RecreationPoint } from "../types";
import { scoreOpportunities } from "./scoring";

const huntingPoint: RecreationPoint = {
  id: "h1",
  name: "Nearby FWA",
  kind: "hunting",
  coordinates: { lat: 39.04, lng: -87.15 }
};

const fishingPoint: RecreationPoint = {
  id: "f1",
  name: "Nearby public access",
  kind: "fishing",
  coordinates: { lat: 39.05, lng: -87.13 }
};

const strongListing: OpportunityListing = {
  id: "strong",
  title: "Strong wetland tract",
  county: "Greene",
  coordinates: { lat: 39.041, lng: -87.145 },
  acres: 80,
  price: 420000,
  status: "for-sale",
  source: "test",
  speciesFocus: ["deer", "turkey", "waterfowl"],
  habitatTags: ["wetlands", "crop edge", "public land adjacency"],
  notes: "Test record"
};

const weakListing: OpportunityListing = {
  id: "weak",
  title: "Small distant tract",
  county: "Posey",
  coordinates: { lat: 37.93, lng: -87.9 },
  acres: 8,
  price: 160000,
  status: "watchlist",
  source: "test",
  speciesFocus: ["recreation"],
  habitatTags: ["lawn"],
  notes: "Test record"
};

describe("scoreOpportunities", () => {
  it("ranks habitat-rich listings near evidence points above weak distant listings", () => {
    const ranked = scoreOpportunities([weakListing, strongListing], {
      huntingPoints: [huntingPoint],
      fishingPoints: [fishingPoint],
      speciesFocus: ["deer", "turkey", "waterfowl"]
    });

    expect(ranked[0].id).toBe("strong");
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
    expect(ranked[0].nearestHuntingMiles).toBeLessThan(1);
  });

  it("penalizes listings outside the configured drive radius", () => {
    const [scored] = scoreOpportunities([weakListing], {
      maxDriveMiles: 60,
      huntingPoints: [],
      fishingPoints: []
    });

    expect(scored.reasons.some((reason) => reason.includes("Outside the two-hour planning radius"))).toBe(true);
  });
});
