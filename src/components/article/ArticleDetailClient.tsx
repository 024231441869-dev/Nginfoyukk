"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Gift,
  Heart,
  Maximize2,
  MessageSquare,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { Article, ArticleBlock, ArticleComment } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { useIsHydrated, useTheme } from "@/components/ThemeProvider";
import { slugifyTag } from "@/lib/format";
import { ArticleListCard } from "@/components/home/ArticleListCard";

interface ArticleDetailClientProps {
  article: Article;
  related: Article[];
  untukMu: Article[];
  terkiniLainnya: Article[];
  initialComments: ArticleComment[];
}

const STICKERS = ["Setuju", "Informatif", "Apresiasi", "Kritis"];
const GIFT_AMOUNTS = [5000, 10000, 25000, 50000];

export function ArticleDetailClient({
  article,
  related,
  untukMu,
  terkiniLainnya,
  initialComments,
}: ArticleDetailClientProps) {
  const searchParams = useSearchParams();
  const pageParam = searchParams.get("page");
  const hydrated = useIsHydrated();
  const { isBookmarked, toggleBookmark, isLiked, toggleLike } = useTheme();

  const totalArticlePages = article.pages.length;
  const [articlePage, setArticlePage] = useState<number | "all">(() => {
    if (pageParam === "all") return "all";
    const num = Number(pageParam);
    if (num >= 1 && num <= totalArticlePages) return num;
    return 1;
  });

  const [shareOpen, setShareOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [giftOpen, setGiftOpen] = useState(false);
  const [giftAmount, setGiftAmount] = useState(10000);
  const [giftSent, setGiftSent] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const [comments, setComments] = useState<ArticleComment[]>(initialComments);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentBody, setCommentBody] = useState("");
  const [selectedSticker, setSelectedSticker] = useState<string | undefined>(undefined);
  const [submittingComment, setSubmittingComment] = useState(false);
  const [likedCommentIds, setLikedCommentIds] = useState<string[]>([]);
  const [opinionPick, setOpinionPick] = useState<string | null>(null);

  const photos =
    article.photos && article.photos.length > 0
      ? article.photos
      : [
          {
            id: `p-${article.id}`,
            src: article.coverImage,
            caption: article.coverCaption,
            credit: article.coverCredit,
          },
        ];

  const bookmarked = hydrated && isBookmarked(article.id);
  const liked = hydrated && isLiked(article.id);
  const [likeOverride, setLikeOverride] = useState<{ id: string; count: number } | null>(null);
  const displayedLikes =
    likeOverride && likeOverride.id === article.id ? likeOverride.count : article.likes;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const key = `nginfoyuk_viewed_${article.id}`;
    if (window.sessionStorage.getItem(key)) return;
    window.sessionStorage.setItem(key, "1");
    fetch(`/api/articles/${article.id}/engagement`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "view" }),
    }).catch(() => {});
  }, [article.id]);

  const handleToggleLike = () => {
    const nextAction = liked ? "unlike" : "like";
    toggleLike(article.id);
    const optimistic = Math.max(0, displayedLikes + (liked ? -1 : 1));
    setLikeOverride({ id: article.id, count: optimistic });
    fetch(`/api/articles/${article.id}/engagement`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: nextAction }),
    })
      .then(async (res) => {
        if (!res.ok) return;
        const json = (await res.json()) as { likes?: number };
        if (typeof json.likes === "number") {
          setLikeOverride({ id: article.id, count: json.likes });
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    if (lightboxIdx === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight") setLightboxIdx((i) => (i === null ? 0 : (i + 1) % photos.length));
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) => (i === null ? 0 : (i - 1 + photos.length) % photos.length));
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx, photos.length]);

  const handleCopyShare = async () => {
    try {
      const url = `${window.location.origin}${article.url}?utm_source=nginfoyuk_share`;
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(true);
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentBody.trim()) return;
    setSubmittingComment(true);
    try {
      const res = await fetch(`/api/articles/${article.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: commentAuthor.trim() || "Pembaca Nginfoyuk",
          comment: commentBody.trim(),
          sticker: selectedSticker,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { comment: ArticleComment };
        setComments((prev) => [data.comment, ...prev]);
        setCommentBody("");
        setSelectedSticker(undefined);
      }
    } finally {
      setSubmittingComment(false);
    }
  };

  const visibleBlocks: ArticleBlock[] =
    articlePage === "all"
      ? article.pages.flat()
      : article.pages[(articlePage - 1) % totalArticlePages] ?? article.pages[0];

  const scrollToComments = () => {
    document.getElementById("comments-section")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-w-0">
      <nav aria-label="Breadcrumb" className="mb-3 flex flex-wrap items-center gap-1.5 text-xs text-ink-2">
        <Link href="/" className="hover:text-accent">
          Beranda
        </Link>
        <span>/</span>
        <Link href={`/kanal/${article.channelSlug}`} className="font-medium text-accent hover:underline">
          {article.channelName}
        </Link>
        {article.subChannel ? (
          <>
            <span>/</span>
            <span>{article.subChannel}</span>
          </>
        ) : null}
      </nav>

      <h1 className="text-2xl sm:text-3xl font-bold leading-tight text-ink">
        {article.title}
      </h1>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3 text-xs text-ink-2">
        <div className="flex flex-wrap items-center gap-3">
          <span>
            <strong className="text-accent">Nginfoyuk</strong>, {article.publishedLabel}
          </span>
          <span className="num inline-flex items-center gap-1 border-l border-rule pl-3">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Waktu baca {article.readMinutes} menit</span>
          </span>
        </div>

        <Link
          href={`/search?q=${encodeURIComponent(article.channelName)}`}
          className="inline-flex items-center gap-1 rounded-ui border border-rule-2 px-2.5 py-0.5 text-xs font-medium text-ink hover:border-accent whitespace-nowrap"
        >
          Ikuti di Google News
        </Link>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-ui border border-rule bg-paper-2 text-xs font-bold text-ink">
            {article.author.initials}
          </span>
          <div className="text-xs leading-tight">
            <p className="font-bold flex items-center gap-1 text-ink">
              <span>{article.author.name}</span>
              <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            </p>
            <p className="text-ink-2">
              Penulis, Editor: <strong>{article.editorName}</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={handleToggleLike}
            className={`num inline-flex min-h-[44px] items-center gap-1 rounded-ui border px-3 py-1 text-xs font-medium cursor-pointer ${
              liked ? "border-mark text-mark" : "border-rule text-ink"
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${liked ? "fill-mark" : ""}`} aria-hidden="true" />
            <span>{displayedLikes}</span>
          </button>
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="flex h-8 w-8 items-center justify-center rounded-ui border border-rule text-ink cursor-pointer"
            aria-label="Bagikan artikel"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => toggleBookmark(article.id)}
            className="flex h-8 w-8 items-center justify-center rounded-ui border border-rule text-ink cursor-pointer"
            aria-label="Simpan artikel"
          >
            <Bookmark
              aria-hidden="true"
              className={`h-3.5 w-3.5 ${bookmarked ? "fill-accent text-accent" : ""}`}
            />
          </button>
        </div>
      </div>

      <figure className="mt-4 overflow-hidden rounded-ui border border-rule bg-paper-2">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-masthead">
          <EditorialImage src={photos[0].src} alt={article.title} priority />
        </div>
        <figcaption className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs leading-snug text-ink-2">
          <span>
            {article.coverCaption}{" "}
            <strong className="font-bold">({article.coverCredit})</strong>
          </span>
          <button
            type="button"
            onClick={() => setLightboxIdx(0)}
            className="num inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-ui border border-rule-2 bg-paper px-3 py-1.5 text-xs font-bold text-ink hover:border-accent whitespace-nowrap cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            <span>Buka galeri foto ({photos.length})</span>
          </button>
        </figcaption>
      </figure>

      {article.videoUrl ? (
        <section
          aria-label="Video Liputan Berita"
          className="mt-4 overflow-hidden rounded-ui border border-rule bg-masthead"
        >
          <video
            src={article.videoUrl}
            poster={photos[0].src}
            controls
            playsInline
            preload="metadata"
            className="aspect-video w-full bg-masthead object-contain"
          />
        </section>
      ) : null}

      <div className="warta-article-grid mt-6">
        <aside className="hidden md:block">
          <div className="sticky top-[130px] flex flex-col items-stretch gap-2">
            <button
              type="button"
              onClick={handleToggleLike}
              className={`flex min-h-[44px] w-full items-center justify-between rounded-ui border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                liked
                  ? "border-mark text-mark bg-paper-2"
                  : "border-rule text-ink hover:border-accent"
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <Heart className={`h-3.5 w-3.5 ${liked ? "fill-mark" : ""}`} aria-hidden="true" />
                <span className="font-medium">Suka</span>
              </span>
              <span className="num">{displayedLikes}</span>
            </button>

            <button
              type="button"
              onClick={scrollToComments}
              className="flex min-h-[44px] w-full items-center justify-between rounded-ui border border-rule px-2.5 py-2 text-xs font-bold text-ink hover:border-accent cursor-pointer"
            >
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                <span className="font-medium">Komentar</span>
              </span>
              <span className="num">{comments.length}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setGiftSent(false);
                setGiftOpen(true);
              }}
              className="flex min-h-[44px] w-full items-center gap-1.5 rounded-ui border border-rule px-2.5 py-2 text-xs font-bold text-ink hover:border-warning cursor-pointer"
            >
              <Gift className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
              <span className="font-medium">Apresiasi</span>
            </button>

            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="flex min-h-[44px] w-full items-center gap-1.5 rounded-ui border border-rule px-2.5 py-2 text-xs font-bold text-ink hover:border-accent cursor-pointer"
            >
              <Share2 className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span className="font-medium">Bagikan</span>
            </button>

            <button
              type="button"
              onClick={() => toggleBookmark(article.id)}
              className={`flex min-h-[44px] w-full items-center gap-1.5 rounded-ui border px-2.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                bookmarked
                  ? "border-accent text-accent bg-paper-2"
                  : "border-rule text-ink hover:border-accent"
              }`}
            >
              <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? "fill-accent" : ""}`} aria-hidden="true" />
              <span className="font-medium">
                {bookmarked ? "Disimpan" : "Simpan"}
              </span>
            </button>
          </div>
        </aside>

        <div className="min-w-0">
          <div className="max-w-[65ch] space-y-4 text-md leading-[1.7] text-ink">
            {visibleBlocks.map((block, idx) => {
              const alignClass =
                block.align === "center"
                  ? "text-center"
                  : block.align === "right"
                    ? "text-right"
                    : block.align === "justify"
                      ? "text-justify"
                      : "text-left";
              if (block.type === "heading") {
                return (
                  <h2 key={idx} className={`pt-2 text-xl font-bold leading-snug text-ink ${alignClass}`}>
                    {block.text}
                  </h2>
                );
              }
              if (block.type === "quote") {
                return (
                  <blockquote
                    key={idx}
                    className={`my-4 border-l-4 border-accent bg-paper-2 pl-4 pr-3 py-2.5 italic text-ink ${alignClass}`}
                  >
                    <p>&ldquo;{block.text}&rdquo;</p>
                    {block.author ? (
                      <footer className="mt-1.5 text-xs font-medium not-italic text-ink-2">
                        Sumber: {block.author}
                      </footer>
                    ) : null}
                  </blockquote>
                );
              }
              if (block.type === "baca_juga") {
                return (
                  <div
                    key={idx}
                    className="my-4 rounded-ui border border-rule border-l-4 border-l-mark bg-paper-2 px-4 py-2.5 text-sm"
                  >
                    <span className="block text-xs font-bold text-mark mb-1">
                      {block.label ?? "Baca juga:"}
                    </span>
                    <Link
                      href={block.href ?? "/indeks"}
                      className="block font-bold text-accent hover:underline"
                    >
                      <span className="block">{block.text}</span>
                    </Link>
                  </div>
                );
              }
              if (block.type === "premium_callout") {
                return (
                  <div
                    key={idx}
                    className="my-4 flex items-center justify-between gap-3 rounded-ui border border-accent bg-paper-2 p-3.5 text-xs"
                  >
                    <div className="flex items-start gap-2">
                      <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" aria-hidden="true" />
                      <p className="font-medium leading-relaxed text-ink">{block.text}</p>
                    </div>
                    <Link
                      href={block.href ?? "/"}
                      className="shrink-0 rounded-ui bg-accent px-3 py-1.5 font-bold text-accent-ink whitespace-nowrap"
                    >
                      Lihat paket
                    </Link>
                  </div>
                );
              }
              return <p key={idx} className={alignClass}>{block.text}</p>;
            })}
          </div>

          {totalArticlePages > 1 ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper-2 px-4 py-3 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-ink">Halaman:</span>
                {article.pages.map((_, idx) => {
                  const p = idx + 1;
                  const active = articlePage === p;
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setArticlePage(p)}
                      className={`num min-h-[44px] min-w-[44px] rounded-ui font-bold cursor-pointer ${
                        active
                          ? "bg-accent text-accent-ink"
                          : "border border-rule bg-paper text-ink hover:border-accent"
                      }`}
                    >
                      {p}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setArticlePage("all")}
                  className={`min-h-[44px] rounded-ui px-3 font-bold whitespace-nowrap cursor-pointer ${
                    articlePage === "all"
                      ? "bg-accent text-accent-ink"
                      : "border border-rule bg-paper text-ink hover:border-accent"
                  }`}
                >
                  Show All
                </button>
              </div>

              {articlePage !== "all" && articlePage < totalArticlePages ? (
                <button
                  type="button"
                  onClick={() => setArticlePage(articlePage + 1)}
                  className="min-h-[44px] inline-flex items-center gap-1 font-bold text-accent hover:underline whitespace-nowrap cursor-pointer"
                >
                  <span>Halaman selanjutnya</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              ) : null}
            </div>
          ) : null}

          <div className="mt-6 border-t border-b border-rule py-4 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-ink-2">Tags:</span>
              {article.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/tag/${slugifyTag(tag)}`}
                  className="rounded-ui border border-rule bg-paper-2 px-3 py-1 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                >
                  {tag}
                </Link>
              ))}
            </div>
            <div>
              <Link
                href={`/kanal/${article.channelSlug}`}
                className="inline-flex items-center gap-1.5 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap"
              >
                <span>Buka kanal {article.channelName}</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-6 rounded-ui border border-rule bg-paper-2 p-4">
            <h3 className="text-sm font-bold text-ink">
              Bagaimana tanggapan Anda tentang kabar ini?
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {["Mendukung penuh", "Perlu pengawasan", "Cukup informatif", "Kurang setuju"].map(
                (opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setOpinionPick(opt)}
                    className={`min-h-[44px] rounded-ui border px-3.5 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
                      opinionPick === opt
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-rule bg-paper text-ink hover:border-accent"
                    }`}
                  >
                    {opt}
                  </button>
                )
              )}
            </div>
            {opinionPick ? (
              <p className="mt-2 text-xs font-medium text-success">
                Terima kasih, suara Anda (&ldquo;{opinionPick}&rdquo;) telah tercatat.
              </p>
            ) : null}
          </div>

          <section id="comments-section" className="mt-7">
            <div className="section-heading-rule">
              <h2 className="section-heading-title num">
                Komentar ({comments.length})
              </h2>
            </div>

            <form
              onSubmit={handleSubmitComment}
              className="rounded-ui border border-rule bg-paper p-4 space-y-3"
            >
              <div className="rounded-ui bg-paper-2 px-3 py-2 text-xs text-ink-2">
                Tulislah komentar dengan santun dan berbasis fakta sesuai etika ruang siber.
              </div>

              <input
                type="text"
                value={commentAuthor}
                onChange={(e) => setCommentAuthor(e.target.value)}
                placeholder="Nama tampilan Anda (opsional, default Pembaca Nginfoyuk)"
                className="w-full min-h-[44px] rounded-ui border border-rule-2 bg-paper px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-focus"
              />

              <textarea
                rows={3}
                required
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Tulis komentar atau opini Anda di sini..."
                className="w-full rounded-ui border border-rule-2 bg-paper px-3 py-2 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-focus"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {STICKERS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        setSelectedSticker((prev) => (prev === st ? undefined : st))
                      }
                      className={`min-h-[44px] rounded-ui border px-3 py-2 text-xs cursor-pointer ${
                        selectedSticker === st
                          ? "border-accent bg-accent text-accent-ink font-bold"
                          : "border-rule text-ink hover:border-accent"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <button
                  type="submit"
                  disabled={submittingComment || !commentBody.trim()}
                  className="min-h-[44px] inline-flex items-center gap-1.5 rounded-ui bg-accent px-4 py-2 text-xs font-bold text-accent-ink disabled:opacity-50 hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{submittingComment ? "Mengirim..." : "Kirim Komentar"}</span>
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-3">
              {comments.length === 0 ? (
                <p className="text-xs italic text-ink-2">
                  Belum ada komentar. Jadilah pembaca pertama yang berdiskusi!
                </p>
              ) : (
                comments.map((cmt) => {
                  const hasLiked = likedCommentIds.includes(cmt.id);
                  return (
                    <div
                      key={cmt.id}
                      className="rounded-ui border border-rule bg-paper p-3.5 text-xs"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-ui border border-rule bg-paper-2 text-xs font-bold text-ink">
                          {cmt.authorInitials}
                        </span>
                        <div>
                          <p className="font-bold text-ink">{cmt.authorName}</p>
                          <p className="text-xs text-muted">{cmt.createdAtLabel}</p>
                        </div>
                        {cmt.sticker ? (
                          <span className="ml-auto rounded-ui bg-paper-2 px-2 py-0.5 text-xs font-bold text-accent">
                            {cmt.sticker}
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-2 leading-relaxed text-ink">{cmt.body}</p>

                      <div className="mt-2.5 flex items-center gap-4 text-xs text-ink-2">
                        <button
                          type="button"
                          onClick={() =>
                            setLikedCommentIds((prev) =>
                              prev.includes(cmt.id)
                                ? prev.filter((id) => id !== cmt.id)
                                : [...prev, cmt.id]
                            )
                          }
                          className={`num inline-flex min-h-[44px] items-center gap-1.5 px-2 rounded-ui border border-rule cursor-pointer ${
                            hasLiked ? "font-bold text-accent border-accent" : "text-ink-2 hover:text-accent hover:border-accent"
                          }`}
                        >
                          <ThumbsUp className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cmt.likes + (hasLiked ? 1 : 0)}</span>
                        </button>
                        <span className="num inline-flex items-center gap-1">
                          <ThumbsDown className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{cmt.dislikes}</span>
                        </span>
                      </div>

                      {cmt.replies.length > 0 ? (
                        <div className="mt-3 space-y-2 border-l-2 border-rule pl-3">
                          {cmt.replies.map((rep) => (
                            <div key={rep.id} className="text-xs">
                              <span className="font-bold text-ink">{rep.authorName}</span>{" "}
                              <span className="text-muted">({rep.createdAtLabel})</span>
                              <p className="mt-0.5 text-ink-2">{rep.body}</p>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}
            </div>
          </section>

          <section aria-label="Artikel Terkait" className="mt-8">
            <div className="section-heading-rule">
              <h2 className="section-heading-title">Artikel Terkait</h2>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={item.url}
                  className="group flex gap-3 rounded-ui border border-rule bg-paper p-2.5 transition-colors hover:border-accent"
                >
                  <div className="h-18 w-26 shrink-0 overflow-hidden rounded-ui">
                    <EditorialImage src={item.coverImage} alt={item.title} />
                  </div>
                  <div className="min-w-0">
                    <span className="mb-1 block text-xs font-bold text-accent">
                      {item.channelName}
                    </span>
                    <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                      {item.title}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section aria-label="Pilihan Untukmu" className="mt-8">
            <div className="section-heading-rule">
              <h2 className="section-heading-title">Pilihan Untukmu</h2>
            </div>
            <div className="rounded-ui border border-rule bg-paper px-4">
              {untukMu.map((art) => (
                <ArticleListCard key={art.id} article={art} />
              ))}
            </div>
          </section>

          <section aria-label="Terkini Lainnya" className="mt-8">
            <div className="section-heading-rule">
              <h2 className="section-heading-title">Terkini Lainnya</h2>
              <Link
                href="/indeks"
                className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
              >
                <span>Indeks</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
            <div className="rounded-ui border border-rule bg-paper px-4">
              {terkiniLainnya.map((art) => (
                <ArticleListCard key={art.id} article={art} />
              ))}
            </div>
          </section>
        </div>
      </div>

      {shareOpen ? (
        <div role="dialog" aria-modal="true" aria-label="Bagikan Artikel" className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4">
          <div className="relative w-full max-w-sm rounded-ui border border-rule bg-paper-2 p-5 text-ink">
            <button
              type="button"
              onClick={() => setShareOpen(false)}
              className="absolute right-3 top-3 rounded-ui p-1 hover:bg-paper-3 cursor-pointer"
              aria-label="Tutup bagikan"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h3 className="text-base font-bold text-ink">Bagikan Artikel</h3>
            <p className="mt-1 line-clamp-2 text-xs text-ink-2">
              {article.title}
            </p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={handleCopyShare}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-ui bg-accent py-2 text-xs font-bold text-accent-ink whitespace-nowrap cursor-pointer"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
                <span>{copiedUrl ? "Tautan disalin" : "Salin tautan UTM"}</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {giftOpen ? (
        <div role="dialog" aria-modal="true" aria-label="Apresiasi Jurnalisme" className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4">
          <div className="relative w-full max-w-sm rounded-ui border border-rule bg-paper-2 p-5 text-ink">
            <button
              type="button"
              onClick={() => setGiftOpen(false)}
              className="absolute right-3 top-3 rounded-ui p-1 hover:bg-paper-3 cursor-pointer"
              aria-label="Tutup apresiasi"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h3 className="flex items-center gap-1.5 text-base font-bold text-ink">
              <Gift className="h-4 w-4 text-warning" aria-hidden="true" />
              <span>Apresiasi Jurnalisme</span>
            </h3>
            <p className="mt-1 text-xs text-ink-2">
              Dukung karya liputan <strong>{article.author.name}</strong>.
            </p>
            {giftSent ? (
              <div className="mt-4 rounded-ui border border-success bg-paper p-3 text-xs font-medium text-success">
                Simulasi apresiasi sebesar Rp {giftAmount.toLocaleString("id-ID")} tercatat! Terima kasih atas dukungan Anda.
              </div>
            ) : (
              <>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {GIFT_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setGiftAmount(amt)}
                      className={`num rounded-ui border py-2 text-xs font-bold cursor-pointer ${
                        giftAmount === amt
                          ? "border-accent bg-accent text-accent-ink"
                          : "border-rule bg-paper text-ink hover:border-accent"
                      }`}
                    >
                      Rp {amt.toLocaleString("id-ID")}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setGiftSent(true)}
                  className="mt-4 w-full rounded-ui bg-mark py-2 text-xs font-bold text-mark-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  Kirim apresiasi
                </button>
              </>
            )}
          </div>
        </div>
      ) : null}

      {lightboxIdx !== null ? (
        <div role="dialog" aria-modal="true" aria-label="Galeri Foto Artikel" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-scrim-strong p-4 text-masthead-ink">
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Tutup lightbox foto"
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="relative flex w-full max-w-4xl items-center justify-center">
            {photos.length > 1 ? (
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx - 1 + photos.length) % photos.length)}
                aria-label="Foto sebelumnya"
                className="mr-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
              >
                <ChevronLeft className="h-6 w-6" aria-hidden="true" />
              </button>
            ) : null}

            <div className="aspect-[16/9] w-full overflow-hidden rounded-ui bg-masthead">
              <EditorialImage src={photos[lightboxIdx].src} alt={photos[lightboxIdx].caption} />
            </div>

            {photos.length > 1 ? (
              <button
                type="button"
                onClick={() => setLightboxIdx((lightboxIdx + 1) % photos.length)}
                aria-label="Foto berikutnya"
                className="ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
              >
                <ChevronRight className="h-6 w-6" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="mt-4 max-w-2xl text-center text-xs text-masthead-ink">
            <p className="num font-medium">
              ({lightboxIdx + 1}/{photos.length}) {photos[lightboxIdx].caption}
            </p>
            <p className="mt-1 text-masthead-muted">{photos[lightboxIdx].credit}</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
