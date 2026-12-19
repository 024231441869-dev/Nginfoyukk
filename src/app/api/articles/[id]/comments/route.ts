import { NextRequest, NextResponse } from "next/server";
import { revalidatePublicSite } from "@/lib/admin-guard";
import {
  getCmsSnapshot,
  incrementArticleEngagement,
  persistCmsToCloud,
  syncCmsFromCloud,
} from "@/lib/cms-store";
import {
  addCommentForArticle,
  ensureOrganicCommentsForArticles,
  getCommentsForArticle,
  persistCommentsToCloud,
  syncCommentsFromCloud,
} from "@/lib/comments-store";
import { consumeRateLimit, getClientIp } from "@/lib/rate-limit";

const VALID_ID = /^[a-zA-Z0-9_-]{1,64}$/;
const ALLOWED_STICKERS = new Set(["Tepat Sasaran", "Mendalam", "Inspiratif", "Perlu Data"]);

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }
  await syncCommentsFromCloud();
  let comments = getCommentsForArticle(id);
  if (comments.length === 0) {
    await syncCmsFromCloud();
    const art = getCmsSnapshot().articles.find((a) => a.id === id);
    if (art && ensureOrganicCommentsForArticles([art])) {
      await persistCommentsToCloud();
      comments = getCommentsForArticle(id);
    }
  }
  return NextResponse.json(
    {
      articleId: id,
      total: comments.length,
      comments,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!VALID_ID.test(id)) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }
  const contentLength = Number(req.headers.get("content-length") ?? "0");
  if (contentLength > 8192) {
    return NextResponse.json({ error: "Ukuran payload terlalu besar." }, { status: 413 });
  }
  const rateLimit = consumeRateLimit(`comments:${getClientIp(req)}`, {
    limit: 5,
    windowMs: 60_000,
  });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      { error: "Terlalu banyak komentar. Silakan coba lagi nanti." },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      }
    );
  }
  try {
    const body = (await req.json()) as {
      authorName?: unknown;
      comment?: unknown;
      sticker?: unknown;
    };
    const text =
      typeof body.comment === "string"
        ? body.comment.replace(/[\u0000-\u001F\u007F]/g, " ").trim()
        : "";
    if (text.length < 2 || text.length > 1000) {
      return NextResponse.json(
        { error: "Komentar harus berisi 2 hingga 1000 karakter." },
        { status: 400 }
      );
    }
    const rawAuthor =
      typeof body.authorName === "string"
        ? body.authorName.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, 60)
        : "Pembaca Nginfoyuk";
    const sticker =
      typeof body.sticker === "string" && ALLOWED_STICKERS.has(body.sticker)
        ? body.sticker
        : undefined;

    await syncCommentsFromCloud();
    const created = addCommentForArticle({
      articleId: id,
      authorName: rawAuthor || "Pembaca Nginfoyuk",
      body: text,
      sticker,
    });
    await persistCommentsToCloud();
    await syncCmsFromCloud();
    const updatedCounts = incrementArticleEngagement(id, "comment");
    if (updatedCounts) {
      await persistCmsToCloud();
      revalidatePublicSite();
    }
    return NextResponse.json({ comment: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Format permintaan tidak valid." },
      { status: 400 }
    );
  }
}
