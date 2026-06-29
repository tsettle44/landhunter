import { describe, it, expect } from "vitest";
import { getProperties, getFilteredProperties, getAnalysis } from "@/lib/data";
import { scoreProperty } from "@/lib/scoring";
import { COUNTY_STATS } from "@/data/counties";
import { DNR_SITES } from "@/data/dnr-sites";
import { RAW_LISTINGS } from "@/data/listings";

describe("scoring and data", () => {
  it("scores all properties within 120 miles", () => {
    const props = getProperties();
    expect(props.length).toBeGreaterThan(0);
    for (const p of props) {
      expect(p.distanceFromHomeMi).toBeLessThanOrEqual(120);
      expect(p.scores.overall).toBeGreaterThanOrEqual(0);
      expect(p.scores.overall).toBeLessThanOrEqual(100);
      expect(["elite", "excellent", "good", "fair"]).toContain(p.tier);
    }
  });

  it("filters by price and distance", () => {
    const filtered = getFilteredProperties({
      maxPrice: 200000,
      maxDistanceMi: 60,
      minScore: 0,
    });
    for (const p of filtered) {
      expect(p.price).toBeLessThanOrEqual(200000);
      expect(p.distanceFromHomeMi).toBeLessThanOrEqual(60);
    }
  });

  it("Brown County property scores well for deer/turkey", () => {
    const brownListing = RAW_LISTINGS.find((l) => l.county === "Brown");
    expect(brownListing).toBeDefined();
    const scored = scoreProperty(brownListing!, COUNTY_STATS, DNR_SITES, 120);
    expect(scored.scores.deer).toBeGreaterThan(60);
    expect(scored.scores.turkey).toBeGreaterThan(60);
  });

  it("generates analysis summary", () => {
    const analysis = getAnalysis();
    expect(analysis.totalProperties).toBeGreaterThan(0);
    expect(analysis.avgScore).toBeGreaterThan(0);
    expect(analysis.topCounties.length).toBeGreaterThan(0);
  });

  it("Greene County listing gets high deer score", () => {
    const greene = RAW_LISTINGS.find((l) => l.county === "Greene");
    expect(greene).toBeDefined();
    const scored = scoreProperty(greene!, COUNTY_STATS, DNR_SITES, 120);
    expect(scored.scores.deer).toBeGreaterThan(75);
  });
});
