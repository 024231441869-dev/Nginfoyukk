import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin-guard";
import { syncCmsFromCloud } from "@/lib/cms-store";
import { getAllComments, syncCommentsFromCloud } from "@/lib/comments-store";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const [snap] = await Promise.all([syncCmsFromCloud(), syncCommentsFromCloud()]);
  const comments = getAllComments();
  const stats = {
    totalArticles: snap.articles.length,
    headlineArticles: snap.articles.filter((a) => a.isHeadline).length,
    sorotanArticles: snap.articles.filter((a) => a.isSorotan).length,
    hoaxCheckArticles: snap.articles.filter((a) => a.isHoaxCheck).length,
    totalChannels: snap.channels.length,
    totalVideos: snap.videos.length,
    totalClips: snap.shortClips.length,
    totalGalleries: snap.galleries.length,
    totalEvents: snap.events.length,
    totalProducts: snap.products.length,
    totalComments: comments.length,
    updatedAt: snap.updatedAt,
    commentsPreview: comments.slice(0, 6),
  };

  return NextResponse.json(
    { admin: auth.session.username, stats, snapshot: snap, comments },
    { headers: { "Cache-Control": "no-store" } }
  );
}
