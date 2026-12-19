"use client";

import React, { useEffect, useState } from "react";
import { MessageSquareReply, Search, Trash2 } from "lucide-react";
import { AdminNotice } from "@/components/admin/AdminUiHelpers";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { ArticleComment } from "@/types/news";

export function AdminCommentsClient() {
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [replyOpenId, setReplyOpenId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetch("/api/admin/comments", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat daftar komentar.");
        return (await res.json()) as { comments: ArticleComment[] };
      })
      .then((json) => {
        if (active) setComments(json.comments);
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Gagal memuat komentar.",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setNotice(null);
    try {
      const res = await fetch(`/api/admin/comments?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Gagal menghapus komentar.");
      setComments((prev) => prev.filter((c) => c.id !== id));
      setNotice({ type: "success", text: `Komentar #${id} berhasil dihapus.` });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal menghapus.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleReplySubmit = async (commentId: string) => {
    if (replyDraft.trim().length < 2) {
      setNotice({ type: "error", text: "Balasan redaksi minimal 2 karakter." });
      return;
    }
    setBusyId(commentId);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commentId, reply: replyDraft.trim() }),
      });
      const json = (await res.json()) as { comment?: ArticleComment; error?: string };
      if (!res.ok || !json.comment) {
        throw new Error(json.error ?? "Gagal mengirim balasan.");
      }
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? json.comment! : c))
      );
      setReplyDraft("");
      setReplyOpenId(null);
      setNotice({
        type: "success",
        text: "Balasan resmi Redaksi Nginfoyuk berhasil diterbitkan.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal membalas.",
      });
    } finally {
      setBusyId(null);
    }
  };

  if (loading) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat moderasi komentar…" />;
  }

  const q = filter.trim().toLowerCase();
  const visible = q
    ? comments.filter(
        (c) =>
          c.authorName.toLowerCase().includes(q) ||
          c.body.toLowerCase().includes(q) ||
          c.articleId.toLowerCase().includes(q)
      )
    : comments;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-ui border border-rule bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">Moderasi Komentar Pembaca</h1>
          <p className="mt-1 text-xs text-ink-2">
            Total {comments.length} komentar aktif di portal berita Nginfoyuk.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Cari penulis, isi, atau ID artikel…"
            className="min-h-[44px] w-full rounded-ui border border-rule bg-paper-2 pl-9 pr-3 text-xs text-ink focus:border-accent focus:outline-none"
          />
        </div>
      </div>

      <AdminNotice notice={notice} onDismiss={() => setNotice(null)} />

      <div className="space-y-3">
        {visible.map((cmt) => (
          <article
            key={cmt.id}
            className="rounded-ui border border-rule bg-paper p-4 space-y-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-ui border border-rule bg-paper-2 text-xs font-bold text-ink">
                  {cmt.authorInitials}
                </span>
                <div>
                  <p className="text-xs font-bold text-ink">
                    {cmt.authorName}{" "}
                    <span className="font-normal text-muted">
                      · Artikel #{cmt.articleId} · {cmt.createdAtLabel}
                    </span>
                  </p>
                  <p className="num text-xs text-muted">
                    {cmt.likes} suka · {cmt.replies.length} balasan
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setReplyOpenId(replyOpenId === cmt.id ? null : cmt.id);
                    setReplyDraft("");
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-ink hover:border-accent cursor-pointer"
                >
                  <MessageSquareReply className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                  <span>Balas Resmi</span>
                </button>
                <button
                  type="button"
                  disabled={busyId === cmt.id}
                  onClick={() => handleDelete(cmt.id)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 text-xs font-bold text-mark hover:border-mark cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-ink">{cmt.body}</p>

            {cmt.replies.length > 0 ? (
              <div className="space-y-2 border-l-2 border-accent pl-3">
                {cmt.replies.map((rep) => (
                  <div key={rep.id} className="rounded-ui bg-paper-2 p-2.5 text-xs">
                    <p className="font-bold text-accent">
                      {rep.authorName}{" "}
                      <span className="font-normal text-muted">· {rep.createdAtLabel}</span>
                    </p>
                    <p className="mt-0.5 text-ink-2">{rep.body}</p>
                  </div>
                ))}
              </div>
            ) : null}

            {replyOpenId === cmt.id ? (
              <div className="flex flex-col gap-2 border-t border-rule pt-3 sm:flex-row">
                <input
                  type="text"
                  value={replyDraft}
                  onChange={(e) => setReplyDraft(e.target.value)}
                  placeholder="Tulis tanggapan resmi Redaksi Nginfoyuk…"
                  className="min-h-[40px] flex-1 rounded-ui border border-rule bg-paper-2 px-3 text-xs text-ink focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  disabled={busyId === cmt.id}
                  onClick={() => handleReplySubmit(cmt.id)}
                  className="min-h-[40px] rounded-ui bg-accent px-4 text-xs font-bold text-accent-ink hover:opacity-90 cursor-pointer"
                >
                  Kirim Balasan
                </button>
              </div>
            ) : null}
          </article>
        ))}

        {visible.length === 0 ? (
          <div className="rounded-ui border border-rule bg-paper p-8 text-center text-xs text-muted">
            Tidak ada komentar yang cocok dengan filter pencarian.
          </div>
        ) : null}
      </div>
    </div>
  );
}
