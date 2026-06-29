import { describe, it, expect } from "vitest";
import { haversineDistanceMi, distanceFromHomeMi, scoreToTier } from "@/lib/geo";

describe("geo utilities", () => {
  it("calculates distance from Noblesville correctly", () => {
    // Brown County ~50 miles south
    const dist = distanceFromHomeMi(39.195, -86.227);
    expect(dist).toBeGreaterThan(40);
    expect(dist).toBeLessThan(70);
  });

  it("returns zero distance for same point", () => {
    expect(haversineDistanceMi(40.0456, -86.0086, 40.0456, -86.0086)).toBe(0);
  });

  it("maps scores to tiers", () => {
    expect(scoreToTier(90)).toBe("elite");
    expect(scoreToTier(75)).toBe("excellent");
    expect(scoreToTier(60)).toBe("good");
    expect(scoreToTier(45)).toBe("fair");
  });
});
