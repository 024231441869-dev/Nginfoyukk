import { NextRequest, NextResponse } from "next/server";
import { getCachedCms, getSortedLatestArticles } from "@/lib/news-service";

export async function GET(req: NextRequest) {
  await getCachedCms();
  const { searchParams } = new URL(req.url);
  const group = searchParams.get("group");
  const all = getSortedLatestArticles();
  const filtered = group
    ? all.filter((a) => a.recommendedGroup === group)
    : all.filter((a) => a.recommendedGroup);
  return NextResponse.json({
    items: (filtered.length > 0 ? filtered : all).slice(0, 8),
  });
}
