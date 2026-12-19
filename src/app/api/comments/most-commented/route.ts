import { NextResponse } from "next/server";
import { getCachedCms, getMostCommentedArticles } from "@/lib/news-service";

export async function GET() {
  await getCachedCms();
  return NextResponse.json({
    items: getMostCommentedArticles(5),
  });
}
