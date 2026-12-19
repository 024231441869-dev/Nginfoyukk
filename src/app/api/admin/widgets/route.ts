import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import {
  persistCmsToCloud,
  syncCmsFromCloud,
  updateLivingAndBriefs,
} from "@/lib/cms-store";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const s = await syncCmsFromCloud();
  return NextResponse.json(
    {
      goldTicker: s.goldTicker,
      livingCities: s.livingCities,
      liveMatches: s.liveMatches,
      trafficIncidents: s.trafficIncidents,
      newsUpdateIssues: s.newsUpdateIssues,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as Parameters<typeof updateLivingAndBriefs>[0];
    await syncCmsFromCloud();
    const updated = updateLivingAndBriefs(body);
    await persistCmsToCloud();
    revalidatePublicSite();
    return NextResponse.json(
      {
        goldTicker: updated.goldTicker,
        livingCities: updated.livingCities,
        liveMatches: updated.liveMatches,
        trafficIncidents: updated.trafficIncidents,
        newsUpdateIssues: updated.newsUpdateIssues,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: "Gagal memperbarui widget." }, { status: 400 });
  }
}
