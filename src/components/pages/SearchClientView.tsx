"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, Play, Search, SlidersHorizontal, X } from "lucide-react";
import { Article, ChannelDefinition, VideoItem } from "@/types/news";
import { ArticleListCard } from "@/components/home/ArticleListCard";
import { EditorialImage } from "@/components/ui/EditorialImage";

export function SearchClientView({
  allArticles,
  allVideos,
  channels,
}: {
  allArticles: Article[];
  allVideos: VideoItem[];
  channels: ChannelDefinition[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const initialType = (searchParams.get("type") ?? "all") as "all" | "article" | "video";
  const initialSort = (searchParams.get("sort") ?? "score") as "score" | "latest";
  const initialKanal = searchParams.get("kanal") ?? "all";

  const [inputQ, setInputQ] = useState(initialQ);
  const [activeQ, setActiveQ] = useState(initialQ);
  const [type, setType] = useState<"all" | "article" | "video">(initialType);
  const [sort, setSort] = useState<"score" | "latest">(initialSort);
  const [kanal, setKanal] = useState(initialKanal);
  const [page, setPage] = useState(1);

  const syncUrl = (nextQ: string, nextType: string, nextSort: string, nextKanal: string) => {
    const sp = new URLSearchParams();
    if (nextQ.trim()) sp.set("q", nextQ.trim());
    if (nextType !== "all") sp.set("type", nextType);
    if (nextSort !== "score") sp.set("sort", nextSort);
    if (nextKanal !== "all") sp.set("kanal", nextKanal);
    router.replace(`/search${sp.toString() ? `?${sp.toString()}` : ""}`);
  };

  const results = useMemo(() => {
    const q = activeQ.trim().toLowerCase();
    const scored = allArticles
      .map((a) => {
        let score = 0;
        if (!q) score = 10;
        else {
          if (a.title.toLowerCase().includes(q)) score += 50;
          if (a.excerpt.toLowerCase().includes(q)) score += 20;
          if (a.channelName.toLowerCase().includes(q)) score += 15;
          if (a.tags.some((t) => t.toLowerCase().includes(q))) score += 25;
          if (a.pages.some((p) => p.some((b) => b.text.toLowerCase().includes(q)))) score += 10;
        }
        return { article: a, score };
      })
      .filter(({ article, score }) => {
        if (score <= 0) return false;
        if (kanal !== "all" && article.channelSlug !== kanal) return false;
        return true;
      });

    if (sort === "latest") {
      scored.sort(
        (a, b) =>
          new Date(b.article.publishedAt).getTime() -
          new Date(a.article.publishedAt).getTime()
      );
    } else {
      scored.sort((a, b) => b.score - a.score);
    }

    const videos = allVideos.filter((v) => {
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
      );
    });

    const filteredArticles = type === "video" ? [] : scored.map((s) => s.article);
    const filteredVideos = type === "article" ? [] : videos;

    return {
      articles: filteredArticles,
      videos: filteredVideos,
      total: filteredArticles.length + filteredVideos.length,
    };
  }, [activeQ, allArticles, allVideos, kanal, sort, type]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(results.articles.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedArticles = results.articles.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQ(inputQ);
    setPage(1);
    syncUrl(inputQ, type, sort, kanal);
  };

  return (
    <div className="min-w-0">
      <form onSubmit={handleSubmit} className="mb-4 flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={inputQ}
            onChange={(e) => setInputQ(e.target.value)}
            placeholder="Cari kata kunci berita, tokoh, kanal..."
            aria-label="Kata kunci pencarian"
            className="h-11 w-full rounded-ui border border-rule-2 bg-paper pl-4 pr-10 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-focus"
          />
          {inputQ ? (
            <button
              type="button"
              onClick={() => {
                setInputQ("");
                setActiveQ("");
                setPage(1);
                syncUrl("", type, sort, kanal);
              }}
              aria-label="Bersihkan pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <button
          type="submit"
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-ui bg-accent px-5 text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          <span>Cari</span>
        </button>
      </form>

      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-rule pb-3">
        <div className="flex items-center gap-1.5 text-xs font-bold">
          {[
            { id: "all", label: "Semua" },
            { id: "article", label: "Artikel" },
            { id: "video", label: "Video" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                const t = tab.id as "all" | "article" | "video";
                setType(t);
                setPage(1);
                syncUrl(activeQ, t, sort, kanal);
              }}
              className={`min-h-[44px] rounded-ui px-3.5 py-2 whitespace-nowrap cursor-pointer ${
                type === tab.id
                  ? "bg-accent text-accent-ink"
                  : "text-ink hover:bg-paper-2"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="inline-flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
            <select
              aria-label="Filter kanal pencarian"
              value={kanal}
              onChange={(e) => {
                setKanal(e.target.value);
                setPage(1);
                syncUrl(activeQ, type, sort, e.target.value);
              }}
              className="min-h-[44px] rounded-ui border border-rule-2 bg-paper px-2.5 py-1.5 font-medium text-ink focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Kanal</option>
              {channels.map((ch) => (
                <option key={ch.slug} value={ch.slug}>
                  {ch.name}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-accent shrink-0" aria-hidden="true" />
            <select
              aria-label="Urutkan hasil pencarian"
              value={sort}
              onChange={(e) => {
                const nextSort = e.target.value as "score" | "latest";
                setSort(nextSort);
                syncUrl(activeQ, type, nextSort, kanal);
              }}
              className="min-h-[44px] rounded-ui border border-rule-2 bg-paper px-2.5 py-1.5 font-medium text-ink focus:outline-none cursor-pointer"
            >
              <option value="score">Paling Relevan</option>
              <option value="latest">Terbaru</option>
            </select>
          </div>
        </div>
      </div>

      <p className="num mb-4 text-xs text-ink-2">
        Ditemukan <strong>{results.total}</strong> hasil
        {activeQ ? (
          <>
            {" "}
            untuk kata kunci <strong>&ldquo;{activeQ}&rdquo;</strong>
          </>
        ) : null}
        .
      </p>

      {results.total === 0 ? (
        <div className="rounded-ui border border-rule bg-paper-2 p-8 text-center">
          <p className="text-sm font-bold text-ink">Hasil tidak ditemukan</p>
          <p className="mt-1 text-xs text-ink-2">
            Coba kata kunci populer seperti &ldquo;bus listrik&rdquo;, &ldquo;emas&rdquo;, &ldquo;AI&rdquo;, atau &ldquo;timnas&rdquo;.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {results.videos.length > 0 ? (
            <section aria-label="Hasil Video">
              <h2 className="num mb-2.5 text-sm font-bold text-video">
                Video ({results.videos.length})
              </h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {results.videos.map((v) => (
                  <Link
                    key={v.id}
                    href={`/video?watch=${v.id}`}
                    className="group overflow-hidden rounded-ui border border-rule bg-paper transition-colors hover:border-accent"
                  >
                    <div className="relative aspect-video w-full overflow-hidden">
                      <EditorialImage src={v.coverImage} alt={v.title} />
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-masthead text-masthead-ink">
                          <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                      </span>
                      <span className="num pointer-events-none absolute bottom-2 right-2 z-10 rounded-ui bg-masthead px-1.5 py-0.5 text-xs font-bold text-masthead-ink">
                        {v.duration}
                      </span>
                    </div>
                    <div className="p-2.5">
                      <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                        {v.title}
                      </h3>
                      <span className="mt-1 block text-xs font-bold text-video">
                        {v.category}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {paginatedArticles.length > 0 ? (
            <section aria-label="Hasil Artikel">
              <div className="rounded-ui border border-rule bg-paper px-4">
                {paginatedArticles.map((art) => (
                  <ArticleListCard key={art.id} article={art} showExcerpt />
                ))}
              </div>

              {totalPages > 1 ? (
                <div className="mt-4 flex flex-wrap items-center gap-1.5">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPage(p)}
                      className={`num min-h-[44px] min-w-[44px] px-3 rounded-ui border text-xs font-bold cursor-pointer ${
                        p === safePage
                          ? "bg-accent text-accent-ink border-accent"
                          : "bg-paper border-rule text-ink hover:border-accent"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      )}
    </div>
  );
}
