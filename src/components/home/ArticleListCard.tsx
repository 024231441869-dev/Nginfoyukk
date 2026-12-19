"use client";

import React from "react";
import Link from "next/link";
import { Bookmark, Clock, MessageSquare } from "lucide-react";
import { Article } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { useIsHydrated, useTheme } from "@/components/ThemeProvider";
import { truncateText } from "@/lib/format";

export function ArticleListCard({
  article,
  showExcerpt = false,
}: {
  article: Article;
  showExcerpt?: boolean;
}) {
  const hydrated = useIsHydrated();
  const { isBookmarked, toggleBookmark } = useTheme();
  const saved = hydrated && isBookmarked(article.id);

  return (
    <article className="flex gap-3.5 py-3.5 border-b border-rule last:border-b-0">
      <Link
        href={article.url}
        className="relative h-24 w-36 sm:h-28 sm:w-44 shrink-0 overflow-hidden rounded-ui"
      >
        <EditorialImage src={article.coverImage} alt={article.title} />
        {article.hoaxVerdict ? (
          <span className="absolute left-1.5 top-1.5 rounded-ui bg-mark px-1.5 py-0.5 text-xs font-bold text-mark-ink">
            {article.hoaxVerdict}
          </span>
        ) : null}
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div>
          <div className="mb-1 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <Link
                href={`/kanal/${article.channelSlug}`}
                className="font-bold text-accent hover:underline"
              >
                {article.channelName}
              </Link>
              <span className="border-l border-rule pl-2 text-muted">
                {article.relativeTime}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleBookmark(article.id)}
              aria-label={saved ? "Hapus dari artikel disimpan" : "Simpan artikel"}
              className="flex h-7 w-7 items-center justify-center rounded-ui hover:bg-paper-2 cursor-pointer"
              title={saved ? "Tersimpan" : "Simpan Artikel"}
            >
              <Bookmark
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${
                  saved ? "fill-accent text-accent" : "text-muted"
                }`}
              />
            </button>
          </div>

          <Link href={article.url} className="mt-2 mb-1 block">
            <h3 className="block text-sm sm:text-base font-bold leading-snug text-ink hover:text-accent">
              {article.title}
            </h3>
          </Link>

          {showExcerpt ? (
            <p className="mt-1 text-xs leading-relaxed text-ink-2">
              {truncateText(article.excerpt, 130)}
            </p>
          ) : null}
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-ink-2">
          <span className="num inline-flex items-center gap-1">
            <Clock className="h-3 w-3" aria-hidden="true" />
            <span>Waktu baca {article.readMinutes} menit</span>
          </span>
          <span className="num inline-flex items-center gap-1 border-l border-rule pl-3">
            <MessageSquare className="h-3 w-3" aria-hidden="true" />
            <span>{article.commentCount}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
