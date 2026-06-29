import { NextResponse } from "next/server";
import { getAnalysis, getDnrSites, getFilteredProperties } from "@/lib/data";
import type { HuntCategory } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const filters = {
    category: (searchParams.get("category") ?? "overall") as HuntCategory,
    maxDistanceMi: Number(searchParams.get("maxDistance") ?? 120),
    minAcres: Number(searchParams.get("minAcres") ?? 5),
    maxPrice: Number(searchParams.get("maxPrice") ?? 2_000_000),
    minScore: Number(searchParams.get("minScore") ?? 50),
  };

  const analysis = getAnalysis(filters);
  const properties = getFilteredProperties(filters);
  const dnrSites = getDnrSites().filter((s) => {
    const dist = Math.sqrt(
      (s.lat - 40.0456) ** 2 + (s.lng - (-86.0086)) ** 2
    ) * 69;
    return dist <= filters.maxDistanceMi;
  });

  return NextResponse.json({ analysis, properties: properties.slice(0, 5), dnrSites });
}
