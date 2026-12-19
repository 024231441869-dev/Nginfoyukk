import { NextRequest, NextResponse } from "next/server";
import { revalidatePublicSite } from "@/lib/admin-guard";
import {
  incrementArticleEngagement,
  persistCmsToCloud,
  syncCmsFromCloud,
} from "@/lib/cms-store";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";

const VALID_ID = /^[a-zA-Z0-9_-]{1,64}$/;
const ALLOWED_ACTIONS = new Set(["view", "like", "unlike"]);

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }

  const rateLimit = consumeRateLimit(`engagement:${getClientIp(req)}`, {
    limit: 60,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak permintaan." },
      { status: 429, headers: { "Retry-After": String(rateLimit.retryAfterSeconds) } }
    );
  }

  try {
    const body = (await req.json()) as { action?: unknown };
    const action = typeof body.action === "string" ? body.action.trim() : "";
    if (!ALLOWED_ACTIONS.has(action)) {
      return NextResponse.json({ error: "Aksi tidak valid." }, { status: 400 });
    }

    await syncCmsFromCloud();
    const updated = incrementArticleEngagement(id, action as "view" | "like" | "unlike");
    if (!updated) {
      return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
    }

    await persistCmsToCloud();
    revalidatePublicSite();
    return NextResponse.json(updated, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "Gagal mencatat interaksi." }, { status: 400 });
  }
}
