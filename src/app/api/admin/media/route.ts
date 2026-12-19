import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import {
  persistCmsToCloud,
  syncCmsFromCloud,
  updateMediaAndCommerce,
} from "@/lib/cms-store";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const s = await syncCmsFromCloud();
  return NextResponse.json(
    {
      shortClips: s.shortClips,
      videos: s.videos,
      podcasts: s.podcasts,
      komik: s.komik,
      galleries: s.galleries,
      events: s.events,
      products: s.products,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as Parameters<typeof updateMediaAndCommerce>[0];
    await syncCmsFromCloud();
    const updated = updateMediaAndCommerce(body);
    await persistCmsToCloud();
    revalidatePublicSite();
    return NextResponse.json(
      {
        shortClips: updated.shortClips,
        videos: updated.videos,
        podcasts: updated.podcasts,
        komik: updated.komik,
        galleries: updated.galleries,
        events: updated.events,
        products: updated.products,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan media dan store." }, { status: 400 });
  }
}
