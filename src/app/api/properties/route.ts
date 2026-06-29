import { NextResponse } from "next/server";
import { getFilteredProperties } from "@/lib/data";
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

  const properties = getFilteredProperties(filters);
  return NextResponse.json({ properties, count: properties.length });
}
