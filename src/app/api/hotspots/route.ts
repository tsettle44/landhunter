import { NextResponse } from "next/server";
import { getHotspots, getTopCountiesForCategory } from "@/lib/data";
import type { HuntCategory } from "@/lib/types";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = (searchParams.get("category") ?? "overall") as HuntCategory;
  const maxDistance = Number(searchParams.get("maxDistance") ?? 120);

  const hotspots = getHotspots(category, maxDistance);
  const topCounties = getTopCountiesForCategory(category, 10);

  return NextResponse.json({ hotspots, topCounties, category });
}
