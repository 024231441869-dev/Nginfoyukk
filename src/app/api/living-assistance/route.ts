import { NextRequest, NextResponse } from "next/server";
import { getRealtimeLivingAssistancePayload } from "@/lib/living-realtime";
import { getCachedCms, getLivingAssistancePayload } from "@/lib/news-service";

export async function GET(req: NextRequest) {
  await getCachedCms();
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") ?? "jakarta";
  const base = getLivingAssistancePayload(city);
  const realtime = await getRealtimeLivingAssistancePayload(base);
  return NextResponse.json(realtime, {
    headers: { "Cache-Control": "no-store" },
  });
}
