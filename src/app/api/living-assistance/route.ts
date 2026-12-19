import { NextRequest, NextResponse } from "next/server";
import { getCachedCms, getLivingAssistancePayload } from "@/lib/news-service";

export async function GET(req: NextRequest) {
  await getCachedCms();
  const { searchParams } = new URL(req.url);
  const city = searchParams.get("city") ?? "jakarta";
  return NextResponse.json(getLivingAssistancePayload(city));
}
