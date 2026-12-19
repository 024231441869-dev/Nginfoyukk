"use client";

import React from "react";
import Link from "next/link";
import { BookMarked, Flame, MessageSquare, Sparkles } from "lucide-react";
import { Article, ArticleComment, TopicSummary } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { useCms } from "@/components/CmsContext";
import { useTheme } from "@/components/ThemeProvider";
import { truncateText } from "@/lib/format";

export function SidebarAdSlot({
  sizeLabel = "300x250",
  tall = false,
}: {
  sizeLabel?: string;
  tall?: boolean;
}) {
  const { setPlusModalOpen } = useTheme();
  const { adConfig } = useCms();

  return (
    <div
      className={`field-banner-bg relative flex w-full flex-col justify-between overflow-hidden rounded-ui border border-rule p-4 ${
        tall ? "min-h-[220px]" : "min-h-[200px]"
      }`}
    >
      <div className="my-2 text-field-ink">
        <h3 className="text-lg font-bold leading-snug text-field-ink">
          {tall ? adConfig.sidebarArchiveTitle : adConfig.sidebarPrimaryTitle}
        </h3>
        <p className="mt-1.5 text-xs text-masthead-ink/90">
          {tall ? adConfig.sidebarArchiveDesc : adConfig.sidebarPrimaryDesc}
        </p>
      </div>
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setPlusModalOpen(true)}
          className="min-h-[44px] w-full rounded-ui bg-masthead-ink py-2.5 text-xs font-bold text-masthead hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          {tall ? adConfig.sidebarArchiveCta : adConfig.sidebarPrimaryCta}
        </button>
        <span className="block text-right text-xs text-masthead-ink/85">
          Slot Iklan {sizeLabel}
        </span>
      </div>
    </div>
  );
}

export function TerpopulerWidget({
  articles,
  title = "Terpopuler",
}: {
  articles: Article[];
  title?: string;
}) {
  return (
    <section
      aria-label={title}
      className="rounded-ui border border-rule bg-paper p-4"
    >
      <div className="section-heading-rule">
        <h2 className="section-heading-title flex items-center gap-1.5">
          <Flame className="h-4 w-4 text-mark" aria-hidden="true" />
          <span>{title}</span>
        </h2>
        <Link
          href="/indeks?type=terpopuler"
          className="text-xs font-bold text-accent hover:underline whitespace-nowrap"
        >
          Lainnya
        </Link>
      </div>

      <ol className="divide-y divide-rule">
        {articles.map((item, idx) => (
          <li
            key={item.id}
            className="flex items-start gap-3 py-3 first:pt-1 last:pb-1"
          >
            <span className="num font-display text-2xl font-bold leading-none text-accent w-6 shrink-0 pt-0.5">
              {idx + 1}
            </span>
            <div className="min-w-0 flex-1">
              <Link
                href={item.url}
                className="block text-sm font-bold leading-snug text-ink hover:text-accent"
              >
                <span className="block">{item.title}</span>
              </Link>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-ink-2">
                <span className="font-medium text-accent">{item.channelName}</span>
                <span className="num border-l border-rule pl-2">
                  Dibaca {item.views.toLocaleString("id-ID")} kali
                </span>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TopikPilihanWidget({ topics }: { topics: TopicSummary[] }) {
  return (
    <section
      aria-label="Topik Pilihan"
      className="rounded-ui border border-rule bg-paper p-4"
    >
      <div className="section-heading-rule">
        <h2 className="section-heading-title flex items-center gap-1.5">
          <BookMarked className="h-4 w-4 text-accent" aria-hidden="true" />
          <span>Topik Pilihan</span>
        </h2>
      </div>
      <div className="space-y-2.5">
        {topics.map((topic, idx) => (
          <Link
            key={topic.slug}
            href={`/topik/${topic.slug}`}
            className="block rounded-ui bg-paper-2 p-3 transition-colors hover:bg-paper-3"
          >
            <h3 className="text-sm font-bold leading-snug text-ink">
              {topic.title}
            </h3>
            <p className="mt-1 text-xs text-ink-2">
              {truncateText(topic.subtitle, 105)}
            </p>
            <span className="num mt-2 inline-block text-xs font-bold text-mark">
              Dossier #{idx + 1}, {topic.articleCount} artikel
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function MostCommentedWidget({ articles }: { articles: Article[] }) {
  return (
    <section
      aria-label="Banyak Dikomentari"
      className="rounded-ui border border-rule bg-paper p-4"
    >
      <div className="section-heading-rule">
        <h2 className="section-heading-title">Banyak Dikomentari</h2>
      </div>
      <ul className="space-y-3">
        {articles.map((item) => (
          <li key={item.id} className="flex gap-2.5">
            <Link href={item.url} className="h-14 w-20 shrink-0 overflow-hidden rounded-ui">
              <EditorialImage src={item.coverImage} alt={item.title} />
            </Link>
            <div className="min-w-0 flex-1">
              <Link
                href={item.url}
                className="block text-xs font-bold leading-snug text-ink hover:text-accent"
              >
                <span className="block">{truncateText(item.title, 78)}</span>
              </Link>
              <span className="num mt-1 inline-flex items-center gap-1 text-xs text-mark font-medium">
                <MessageSquare className="h-3 w-3" aria-hidden="true" />
                <span>{item.commentCount} komentar</span>
              </span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function LatestCommentsWidget({ comments }: { comments: ArticleComment[] }) {
  return (
    <section
      aria-label="Komentar Terbaru"
      className="rounded-ui border border-rule bg-paper p-4"
    >
      <div className="section-heading-rule">
        <h2 className="section-heading-title">Komentar Terbaru</h2>
      </div>
      <div className="divide-y divide-rule">
        {comments.map((cmt) => (
          <div
            key={cmt.id}
            className="py-2.5 first:pt-0 last:pb-0 text-xs"
          >
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-ui border border-rule bg-paper-2 text-xs font-bold text-ink">
                {cmt.authorInitials}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold truncate text-ink">{cmt.authorName}</p>
                <p className="text-xs text-muted">{cmt.createdAtLabel}</p>
              </div>
            </div>
            <p className="mt-1.5 text-xs italic leading-relaxed text-ink-2">
              &ldquo;{truncateText(cmt.body, 115)}&rdquo;
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HarianPremiumCard() {
  const { setPlusModalOpen } = useTheme();
  const { adConfig } = useCms();
  return (
    <section className="rounded-ui border border-rule bg-paper p-4">
      <div className="flex items-center gap-2 text-xs font-bold text-accent">
        <Sparkles className="h-4 w-4" aria-hidden="true" />
        <span>{adConfig.harianPremiumTitle}</span>
      </div>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
        {adConfig.harianPremiumDesc}
      </p>
      <button
        type="button"
        onClick={() => setPlusModalOpen(true)}
        className="mt-3 min-h-[44px] w-full rounded-ui bg-accent py-2.5 text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
      >
        {adConfig.harianPremiumCta}
      </button>
    </section>
  );
}
