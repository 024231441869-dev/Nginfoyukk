import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import {
  deleteArticleFromStore,
  persistCmsToCloud,
  syncCmsFromCloud,
  upsertArticleInStore,
} from "@/lib/cms-store";
import {
  ensureOrganicCommentsForArticles,
  persistCommentsToCloud,
  syncCommentsFromCloud,
} from "@/lib/comments-store";
import { Article } from "@/types/news";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const { articles } = await syncCmsFromCloud();
  return NextResponse.json(
    { articles, total: articles.length },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await req.json()) as Partial<Article> & { title?: unknown };
    if (typeof body.title !== "string" || body.title.trim().length < 3) {
      return NextResponse.json(
        { error: "Judul artikel minimal 3 karakter." },
        { status: 400 }
      );
    }
    await syncCmsFromCloud();
    const saved = upsertArticleInStore({ ...body, title: body.title });
    await persistCmsToCloud();
    await syncCommentsFromCloud();
    if (ensureOrganicCommentsForArticles([saved])) {
      await persistCommentsToCloud();
    }
    revalidatePublicSite();
    return NextResponse.json({ article: saved }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan artikel." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const id = new URL(req.url).searchParams.get("id")?.trim() ?? "";
  if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ error: "ID artikel tidak valid." }, { status: 400 });
  }
  await syncCmsFromCloud();
  const removed = deleteArticleFromStore(id);
  if (!removed) {
    return NextResponse.json({ error: "Artikel tidak ditemukan." }, { status: 404 });
  }
  await persistCmsToCloud();
  revalidatePublicSite();
  return NextResponse.json({ ok: true, id }, { status: 200 });
}
