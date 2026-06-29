import { NextResponse } from "next/server";
import { getDnrSites } from "@/lib/data";

export async function GET() {
  return NextResponse.json({ sites: getDnrSites() });
}
