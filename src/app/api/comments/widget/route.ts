import { NextResponse } from "next/server";
import { getLatestCommentsWidget } from "@/lib/comments-store";

export async function GET() {
  return NextResponse.json(
    {
      items: getLatestCommentsWidget(5),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
