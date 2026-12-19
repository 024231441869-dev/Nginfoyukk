import { NextRequest, NextResponse } from "next/server";
import {
  getArticlesByChannel,
  getArticlesByTag,
  getArticlesByTopic,
  getCachedCms,
  getSortedLatestArticles,
  searchContent,
} from "@/lib/news-service";

export async function GET(req: NextRequest) {
  await getCachedCms();
  const { searchParams } = new URL(req.url);
  const kanal = (searchParams.get("kanal") ?? "").slice(0, 64) || null;
  const tag = (searchParams.get("tag") ?? "").slice(0, 64) || null;
  const topic = (searchParams.get("topic") ?? "").slice(0, 64) || null;
  const qRaw = searchParams.get("q");
  const q = qRaw !== null ? qRaw.slice(0, 120) : null;
  const sort = searchParams.get("sort") === "score" ? "score" : "latest";
  const page = Math.min(200, Math.max(1, Math.trunc(Number(searchParams.get("page") ?? "1") || 1)));
  const limit = Math.min(30, Math.max(1, Math.trunc(Number(searchParams.get("limit") ?? "10") || 10)));

  if (q !== null) {
    const res = searchContent({
      q,
      type: searchParams.get("type") ?? "all",
      sort,
      kanal: kanal ?? "all",
      page,
      pageSize: limit,
    });
    return NextResponse.json(res);
  }

  if (tag) {
    const res = getArticlesByTag(tag);
    return NextResponse.json({
      items: res.items.slice(0, limit),
      total: res.items.length,
      tagLabel: res.tagLabel,
    });
  }

  if (topic) {
    const res = getArticlesByTopic(topic);
    return NextResponse.json({
      items: res.items.slice(0, limit),
      topic: res.topic,
      total: res.items.length,
    });
  }

  if (kanal && kanal !== "all") {
    const res = getArticlesByChannel(kanal, page, limit);
    return NextResponse.json(res);
  }

  const all = getSortedLatestArticles();
  const total = all.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * limit;
  return NextResponse.json({
    items: all.slice(start, start + limit),
    total,
    page: safePage,
    totalPages,
  });
}
