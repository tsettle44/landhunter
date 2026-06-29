import { describe, expect, it } from "vitest";
import { parseListingPayload } from "./listingImport";

describe("parseListingPayload", () => {
  it("accepts a listings wrapper payload", () => {
    const listings = parseListingPayload(
      JSON.stringify({
        listings: [
          {
            id: "real-1",
            title: "Active tract",
            county: "Wabash",
            coordinates: { lat: 40.71, lng: -85.94 },
            acres: 44,
            price: 299000,
            status: "for-sale",
            source: "manual import",
            speciesFocus: ["deer", "fishing"],
            habitatTags: ["reservoir", "mixed cover"],
            notes: "Imported listing"
          }
        ]
      })
    );

    expect(listings).toHaveLength(1);
    expect(listings[0].status).toBe("for-sale");
  });

  it("rejects unsupported species values", () => {
    expect(() =>
      parseListingPayload(
        JSON.stringify([
          {
            id: "bad-1",
            title: "Bad tract",
            county: "Hamilton",
            coordinates: { lat: 40, lng: -86 },
            acres: 10,
            status: "for-sale",
            source: "manual import",
            speciesFocus: ["elk"],
            habitatTags: [],
            notes: "Invalid"
          }
        ])
      )
    ).toThrow(/unsupported species/);
  });
});
