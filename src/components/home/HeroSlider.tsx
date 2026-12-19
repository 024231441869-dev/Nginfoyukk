"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Article } from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { truncateText } from "@/lib/format";

export function HeroSlider({ headlines }: { headlines: Article[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = headlines.length;

  useEffect(() => {
    if (paused || count <= 1) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, 6000);
    return () => clearInterval(id);
  }, [paused, count]);

  if (count === 0) return null;

  const active = headlines[activeIndex % count];
  const subHeadlines = headlines.slice(0, 6);

  return (
    <section aria-label="Berita Utama Headline" className="mb-6">
      <div
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="hero-scrim-frame relative h-[240px] sm:h-[310px] w-full overflow-hidden rounded-ui border border-rule bg-masthead"
      >
        <EditorialImage
          src={active.coverImage}
          alt={active.title}
          priority
          className="h-full w-full object-cover"
        />

        <div className="absolute right-3 top-3 z-10 flex items-center gap-1.5">
          <span className="num rounded-ui bg-masthead px-2 py-0.5 text-xs font-bold text-masthead-ink">
            {activeIndex + 1} / {count}
          </span>
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Lanjutkan putar otomatis" : "Jeda slide utama"}
            className="flex h-7 w-7 items-center justify-center rounded-ui bg-masthead text-masthead-ink hover:opacity-90 cursor-pointer"
          >
            {paused ? <Play className="h-3.5 w-3.5" aria-hidden="true" /> : <Pause className="h-3.5 w-3.5" aria-hidden="true" />}
          </button>
        </div>

        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev - 1 + count) % count)}
          aria-label="Headline sebelumnya"
          className="absolute left-3 top-3 z-10 sm:top-1/2 sm:-translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-ui bg-masthead text-masthead-ink hover:opacity-90 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setActiveIndex((prev) => (prev + 1) % count)}
          aria-label="Headline berikutnya"
          className="absolute left-12 top-3 z-10 sm:left-auto sm:right-3 sm:top-1/2 sm:-translate-y-1/2 flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-ui bg-masthead text-masthead-ink hover:opacity-90 cursor-pointer"
        >
          <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
        </button>

        <div className="absolute bottom-0 left-0 right-0 z-10 p-3.5 sm:px-14 sm:pb-4 sm:pt-3 text-masthead-ink">
          <Link href={active.url} className="block group/link">
            <h1 className="block text-xl font-bold leading-snug text-masthead-ink group-hover/link:text-accent-2 sm:text-[1.75rem] sm:leading-tight">
              {truncateText(active.title, 78)}
            </h1>
          </Link>
          <p className="mt-1 text-xs text-masthead-ink">
            {truncateText(active.excerpt, 120)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded-ui bg-mark px-2 py-0.5 font-bold text-mark-ink">
              Headline
            </span>
            <Link
              href={`/kanal/${active.channelSlug}`}
              className="border-l border-masthead-rule pl-2.5 font-bold text-accent-2 hover:underline whitespace-nowrap"
            >
              {active.channelName}
            </Link>
            <span className="border-l border-masthead-rule pl-2.5 text-masthead-muted whitespace-nowrap">
              {active.relativeTime}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        {subHeadlines.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <article
              key={item.id}
              className={`group flex gap-2.5 items-center rounded-ui border bg-paper p-2.5 transition-colors ${
                isCurrent ? "border-accent ring-1 ring-accent" : "border-rule hover:border-accent"
              }`}
            >
              <button
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Tampilkan headline: ${item.title}`}
                className="aspect-[16/10] w-20 shrink-0 overflow-hidden rounded-ui cursor-pointer"
              >
                <EditorialImage src={item.coverImage} alt={item.title} />
              </button>
              <Link
                href={item.url}
                className="min-w-0 flex-1 block text-xs font-medium leading-snug text-ink group-hover:text-accent"
              >
                <span className="block">{truncateText(item.title, 62)}</span>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
