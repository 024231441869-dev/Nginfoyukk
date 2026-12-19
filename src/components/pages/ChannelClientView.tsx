"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Calendar, ChevronRight } from "lucide-react";
import { Article, ChannelDefinition } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ArticleListCard } from "@/components/home/ArticleListCard";
import { truncateText } from "@/lib/format";

export function ChannelClientView({
  channel,
  articles,
}: {
  channel: ChannelDefinition;
  articles: Article[];
}) {
  const [dateFilter, setDateFilter] = useState("");
  const [page, setPage] = useState(1);

  const filtered = dateFilter
    ? articles.filter((a) => a.publishedAt.startsWith(dateFilter))
    : articles;

  const displayList = filtered.length > 0 ? filtered : articles;
  const hero = displayList[0];
  const subGrid = displayList.slice(1, 5);
  const feedSource = displayList.slice(1);
  const pageSize = 8;
  const totalPages = Math.max(1, Math.ceil(feedSource.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleFeed = feedSource.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="min-w-0">
      <div className="mb-5">
        <div className="mb-2 flex items-center gap-1.5 text-xs text-ink-2">
          <Link href="/" className="hover:text-accent">
            Beranda
          </Link>
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="font-bold" style={{ color: channel.accentColor }}>
            {channel.name}
          </span>
        </div>

        <div
          className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper-2 p-4"
          style={{ borderLeft: `4px solid ${channel.accentColor}` }}
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-ink">
              Kanal {channel.name}
            </h1>
            <p className="mt-1 text-xs text-ink-2">
              {channel.description}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <Calendar className="h-4 w-4 text-accent" aria-hidden="true" />
            <input
              type="date"
              aria-label="Filter tanggal berita kanal"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setPage(1);
              }}
              className="min-h-[44px] rounded-ui border border-rule-2 bg-paper px-2.5 py-1 text-xs text-ink"
            />
            {dateFilter ? (
              <button
                type="button"
                onClick={() => setDateFilter("")}
                className="min-h-[44px] px-2 text-xs font-bold text-accent hover:underline cursor-pointer"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {hero ? (
        <section aria-label={`Headline ${channel.name}`} className="mb-7">
          <Link
            href={hero.url}
            className="hero-scrim-frame group relative block aspect-[16/9] w-full overflow-hidden rounded-ui border border-rule bg-masthead"
          >
            <EditorialImage
              src={hero.coverImage}
              alt={hero.title}
              priority
              className="h-full w-full object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-6 text-masthead-ink">
              <h2 className="text-lg sm:text-2xl font-bold leading-snug text-masthead-ink group-hover:text-accent-2">
                {truncateText(hero.title, 82)}
              </h2>
              <p className="mt-1 text-xs text-masthead-ink">
                {truncateText(hero.excerpt, 125)}
              </p>
              <div className="mt-2.5 flex items-center gap-2 text-xs">
                <span
                  className="inline-block rounded-ui px-2 py-0.5 font-bold text-masthead-ink"
                  style={{ backgroundColor: channel.accentColor }}
                >
                  Utama {channel.name}
                </span>
                <span className="border-l border-masthead-rule pl-2 text-masthead-muted">
                  {hero.relativeTime}
                </span>
              </div>
            </div>
          </Link>

          {subGrid.length > 0 ? (
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
              {subGrid.map((item) => (
                <Link
                  key={item.id}
                  href={item.url}
                  className="group overflow-hidden rounded-ui border border-rule bg-paper transition-colors hover:border-accent"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <EditorialImage src={item.coverImage} alt={item.title} />
                  </div>
                  <div className="p-2.5">
                    <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                      {truncateText(item.title, 70)}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          ) : null}
        </section>
      ) : null}

      <section aria-label={`Berita Terbaru ${channel.name}`}>
        <div className="section-heading-rule">
          <h2 className="section-heading-title">Terkini {channel.name}</h2>
          <Link
            href={`/indeks?site=${channel.slug}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
          >
            <span>Indeks {channel.name}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {dateFilter && filtered.length === 0 ? (
          <div className="mb-3 rounded-ui border border-warning bg-paper-2 p-3 text-xs text-ink">
            Tidak ditemukan artikel pada tanggal <strong>{dateFilter}</strong>. Menampilkan arsip terbaru {channel.name}.
          </div>
        ) : null}

        <div className="rounded-ui border border-rule bg-paper px-4">
          {visibleFeed.map((art) => (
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
    </div>
  );
}
