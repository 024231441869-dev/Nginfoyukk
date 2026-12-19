import { NextResponse } from "next/server";
import { getCachedCms } from "@/lib/news-service";

export async function GET() {
  const cms = await getCachedCms();
  return NextResponse.json({
    items: cms.products,
  });
}
