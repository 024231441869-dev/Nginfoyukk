import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import {
  deleteChannelFromStore,
  persistCmsToCloud,
  syncCmsFromCloud,
  updateTrendingAndTopics,
  upsertChannelInStore,
} from "@/lib/cms-store";
import { TrendingTagItem } from "@/types/cms";
import { ChannelDefinition, TopicSummary } from "@/types/news";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { channels, trendingTags, topics } = await syncCmsFromCloud();
  return NextResponse.json(
    { channels, trendingTags, topics },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as {
      channel?: ChannelDefinition;
      trendingTags?: TrendingTagItem[];
      topics?: TopicSummary[];
    };

    if (body.channel) {
      await syncCmsFromCloud();
      const saved = upsertChannelInStore(body.channel);
      await persistCmsToCloud();
      revalidatePublicSite();
      return NextResponse.json({ channel: saved }, { status: 200 });
    }

    if (body.trendingTags || body.topics) {
      await syncCmsFromCloud();
      const updated = updateTrendingAndTopics({
        trendingTags: body.trendingTags,
        topics: body.topics,
      });
      await persistCmsToCloud();
      revalidatePublicSite();
      return NextResponse.json(
        { trendingTags: updated.trendingTags, topics: updated.topics },
        { status: 200 }
      );
    }

    return NextResponse.json({ error: "Payload kanal tidak valid." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan data kanal." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const slug = new URL(req.url).searchParams.get("slug")?.trim() ?? "";
  if (!slug || !/^[a-z0-9-]{1,40}$/.test(slug)) {
    return NextResponse.json({ error: "Slug kanal tidak valid." }, { status: 400 });
  }
  await syncCmsFromCloud();
  const removed = deleteChannelFromStore(slug);
  if (!removed) {
    return NextResponse.json({ error: "Kanal tidak ditemukan." }, { status: 404 });
  }
  await persistCmsToCloud();
  revalidatePublicSite();
  return NextResponse.json({ ok: true, slug }, { status: 200 });
}
