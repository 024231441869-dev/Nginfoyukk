import { NextRequest, NextResponse } from "next/server";
import { requireAdminApi, revalidatePublicSite } from "@/lib/admin-guard";
import {
  addModeratorReply,
  deleteCommentById,
  getAllComments,
  persistCommentsToCloud,
  syncCommentsFromCloud,
} from "@/lib/comments-store";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  await syncCommentsFromCloud();
  return NextResponse.json(
    { comments: getAllComments() },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  try {
    const body = (await req.json()) as { commentId?: unknown; reply?: unknown };
    const commentId = typeof body.commentId === "string" ? body.commentId.trim() : "";
    const reply = typeof body.reply === "string" ? body.reply.trim() : "";
    if (!commentId || reply.length < 2) {
      return NextResponse.json({ error: "Balasan minimal 2 karakter." }, { status: 400 });
    }
    await syncCommentsFromCloud();
    const updated = addModeratorReply(commentId, reply);
    if (!updated) {
      return NextResponse.json({ error: "Komentar tidak ditemukan." }, { status: 404 });
    }
    await persistCommentsToCloud();
    revalidatePublicSite();
    return NextResponse.json({ comment: updated }, { status: 200 });
  } catch {
    return NextResponse.json({ error: "Gagal membalas komentar." }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;
  const id = new URL(req.url).searchParams.get("id")?.trim() ?? "";
  if (!id || !/^[a-zA-Z0-9_-]{1,64}$/.test(id)) {
    return NextResponse.json({ error: "ID komentar tidak valid." }, { status: 400 });
  }
  await syncCommentsFromCloud();
  const ok = deleteCommentById(id);
  if (!ok) {
    return NextResponse.json({ error: "Komentar tidak ditemukan." }, { status: 404 });
  }
  await persistCommentsToCloud();
  revalidatePublicSite();
  return NextResponse.json({ ok: true, id }, { status: 200 });
}
