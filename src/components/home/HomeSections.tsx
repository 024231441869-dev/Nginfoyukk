"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Headphones,
  Mail,
  Pause,
  Play,
  ShieldAlert,
  ShoppingCart,
  Sparkles,
  Video as VideoIcon,
  X,
} from "lucide-react";
import {
  Article,
  AuthorProfile,
  EventItem,
  KomikItem,
  NewsBriefIssue,
  PodcastEpisode,
  ShortClipItem,
  StoreProduct,
  VideoItem,
} from "@/types/news";
import { EditorialImage } from "@/components/ui/EditorialImage";
import { ArticleListCard } from "@/components/home/ArticleListCard";
import { useCms } from "@/components/CmsContext";
import { useTheme } from "@/components/ThemeProvider";
import { truncateText } from "@/lib/format";

export function SorotanSection({ articles }: { articles: Article[] }) {
  return (
    <section aria-label="Sorotan" className="mb-8">
      <div className="section-heading-rule">
        <h2 className="section-heading-title">Sorotan</h2>
        <Link
          href="/indeks?type=sorotan"
          className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
        >
          <span>Selengkapnya</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3">
        {articles.slice(0, 3).map((item) => (
          <Link
            key={item.id}
            href={item.url}
            className="group overflow-hidden rounded-ui border border-rule bg-paper transition-colors hover:border-accent"
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              <EditorialImage
                src={item.coverImage}
                alt={item.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-3">
              <h3 className="block text-sm font-bold leading-snug text-ink group-hover:text-accent">
                {truncateText(item.title, 66)}
              </h3>
              <div className="mt-2 flex items-center gap-2 text-xs text-muted">
                <span className="font-medium text-accent">{item.channelName}</span>
                <span className="border-l border-rule pl-2">{item.relativeTime}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function KlipTrendingSlider({ clips }: { clips: ShortClipItem[] }) {
  const [clipPage, setClipPage] = useState(0);
  const [activeClip, setActiveClip] = useState<ShortClipItem | null>(null);
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(clips.length / pageSize));
  const railRef = {
    current: {
      scrollBy: ({ left }: { left: number; behavior?: ScrollBehavior }) => {
        setClipPage((p) =>
          left < 0 ? (p - 1 + totalPages) % totalPages : (p + 1) % totalPages
        );
      },
    },
  };
  const visibleClips = clips.slice(
    (clipPage % totalPages) * pageSize,
    (clipPage % totalPages) * pageSize + pageSize
  );

  return (
    <section aria-label="Klip Trending" className="mb-8">
      <div className="section-heading-rule">
        <h2 className="section-heading-title flex items-center gap-1.5">
          <VideoIcon className="h-4 w-4 text-video" aria-hidden="true" />
          <span>Klip Trending</span>
        </h2>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => railRef.current?.scrollBy({ left: -240, behavior: "smooth" })}
            aria-label="Klip sebelumnya"
            className="flex h-7 w-7 items-center justify-center rounded-ui border border-rule text-ink hover:border-accent cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => railRef.current?.scrollBy({ left: 240, behavior: "smooth" })}
            aria-label="Klip berikutnya"
            className="flex h-7 w-7 items-center justify-center rounded-ui border border-rule text-ink hover:border-accent cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pb-2">
        {visibleClips.map((clip, idx) => {
          const absIdx = (clipPage % totalPages) * pageSize + idx;
          return (
            <div
              key={clip.id}
              className="hero-scrim-frame relative aspect-[4/5] w-full overflow-hidden rounded-ui bg-masthead text-left"
            >
              <EditorialImage
                src={clip.coverImage}
                alt={clip.title}
                className="h-full w-full object-cover"
              />
              <div className="num pointer-events-none absolute left-2 top-2 z-20 rounded-ui bg-masthead px-1.5 py-0.5 text-xs font-bold text-masthead-ink">
                {absIdx + 1}/{clips.length}
              </div>
              <div className="num pointer-events-none absolute right-2 top-2 z-20 rounded-ui bg-video px-1.5 py-0.5 text-xs font-bold text-video-ink">
                {clip.duration}
              </div>
              <button
                type="button"
                onClick={() => setActiveClip(clip)}
                aria-label={`Putar klip ${clip.title}`}
                className="group absolute inset-0 z-10 flex items-center justify-center opacity-90 transition-opacity hover:opacity-100 cursor-pointer"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-masthead text-masthead-ink">
                  <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                </span>
              </button>
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 z-20 p-2.5 text-masthead-ink">
                <p className="text-xs font-bold leading-snug text-masthead-ink">
                  {truncateText(clip.title, 60)}
                </p>
                <span className="mt-1 block text-xs font-medium text-accent-2">
                  {clip.channelName}, {clip.viewsLabel}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {activeClip ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeClip.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4"
        >
          <div className="relative w-full max-w-sm overflow-hidden rounded-ui border border-masthead-rule bg-masthead text-masthead-ink">
            <button
              type="button"
              onClick={() => setActiveClip(null)}
              aria-label="Tutup pemutar klip"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-ui bg-scrim-panel text-masthead-ink hover:opacity-90 cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="relative aspect-[9/12] w-full overflow-hidden bg-masthead">
              {activeClip.videoUrl ? (
                <video
                  key={activeClip.id}
                  src={activeClip.videoUrl}
                  poster={activeClip.coverImage}
                  controls
                  playsInline
                  preload="metadata"
                  className="h-full w-full bg-masthead object-contain"
                />
              ) : (
                <>
                  <EditorialImage src={activeClip.coverImage} alt={activeClip.title} />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-scrim-mid p-6 text-center">
                    <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-video text-video-ink">
                      <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                    <span className="num rounded-ui bg-masthead px-3 py-1 text-xs font-bold text-masthead-ink">
                      Simulasi pemutar klip, {activeClip.duration}
                    </span>
                  </div>
                </>
              )}
            </div>
            <div className="p-4 space-y-2">
              <h3 className="text-base font-bold leading-snug text-masthead-ink">
                {activeClip.title}
              </h3>
              <p className="text-xs text-masthead-muted">{activeClip.description}</p>
              <span className="block text-xs font-medium text-accent-2">
                {activeClip.channelName}, {activeClip.viewsLabel} tayangan
              </span>
              <div className="pt-2 flex gap-2">
                <Link
                  href={activeClip.relatedArticleUrl}
                  onClick={() => setActiveClip(null)}
                  className="flex-1 rounded-ui bg-accent py-2 text-center text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap"
                >
                  Baca berita lengkap
                </Link>
                <button
                  type="button"
                  onClick={() => setActiveClip(null)}
                  className="rounded-ui border border-masthead-rule px-3 py-2 text-xs text-masthead-ink hover:bg-masthead-2 cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function NewsUpdateSlider({ issues }: { issues: NewsBriefIssue[] }) {
  const [idx, setIdx] = useState(0);
  const current = issues[idx % issues.length];

  return (
    <section
      id="news-update-section"
      aria-label="News Update AI Ringkasan Berita"
      className="mb-8 border-t-2 border-t-accent bg-paper-2 p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-2.5 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-ui bg-accent px-2 py-0.5 text-xs font-bold text-accent-ink">
            <Sparkles className="h-3 w-3" aria-hidden="true" />
            <span>News Update</span>
          </span>
          <h2 className="text-sm font-bold text-ink">
            Baca Cepat Intisari Berita
          </h2>
        </div>

        <div className="flex items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setIdx((i) => (i - 1 + issues.length) % issues.length)}
            aria-label="Ringkasan sebelumnya"
            className="flex h-6 w-6 items-center justify-center rounded-ui border border-rule bg-paper text-ink hover:border-accent cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span className="num px-1 font-medium text-ink">
            {(idx % issues.length) + 1}/{issues.length}
          </span>
          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % issues.length)}
            aria-label="Ringkasan berikutnya"
            className="flex h-6 w-6 items-center justify-center rounded-ui border border-rule bg-paper text-ink hover:border-accent cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="bg-paper p-3.5">
        <Link
          href={current.articleUrl}
          className="block text-base font-bold leading-snug text-ink hover:text-accent"
        >
          <span className="block">{current.headline}</span>
        </Link>
        <p className="mt-1.5 text-xs leading-relaxed text-ink-2">
          {current.summary}
        </p>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-mark">{current.category}</span>
            <span className="border-l border-rule pl-2 text-muted">{current.updatedLabel}</span>
          </div>
          <Link
            href={current.articleUrl}
            className="inline-flex items-center gap-1 font-bold text-accent hover:underline whitespace-nowrap"
          >
            <span>Baca artikel</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function KolomSection({
  articles,
  columnists,
}: {
  articles: Article[];
  columnists: AuthorProfile[];
}) {
  return (
    <section aria-label="Kolom Opini" className="mb-8">
      <div className="section-heading-rule">
        <h2 className="section-heading-title">Opini dari Kolumnis</h2>
        <Link
          href="/kanal/kolom"
          className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
        >
          <span>Semua kolom</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
        {articles.slice(0, 3).map((art, i) => {
          const author = columnists[i % columnists.length] ?? art.author;
          return (
            <Link
              key={art.id}
              href={art.url}
              className="flex flex-col justify-between rounded-ui border border-rule bg-paper p-3.5 transition-colors hover:border-accent"
            >
              <div>
                <div className="flex items-center gap-2.5 mb-2.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ui border border-rule bg-paper-2 text-xs font-bold text-ink">
                    {author.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">{author.name}</p>
                    <p className="truncate text-xs text-muted">
                      {author.affiliation ?? author.role}
                    </p>
                  </div>
                </div>
                <h3 className="text-sm font-bold leading-snug text-ink">
                  {truncateText(art.title, 76)}
                </h3>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-accent whitespace-nowrap">
                <span>Baca esai</span>
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function RecommendationSection({
  articles,
  title,
  badgeLabel,
}: {
  articles: Article[];
  title: string;
  badgeLabel: string;
}) {
  return (
    <section aria-label={title} className="mb-8">
      <div className="section-heading-rule">
        <h2 className="section-heading-title">{title}</h2>
        <span className="rounded-ui bg-paper-2 px-2.5 py-0.5 text-xs font-bold text-accent">
          {badgeLabel}
        </span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {articles.slice(0, 4).map((item) => (
          <Link
            key={item.id}
            href={item.url}
            className="group flex gap-3 rounded-ui border border-rule bg-paper p-2.5 transition-colors hover:border-accent"
          >
            <div className="h-20 w-28 shrink-0 overflow-hidden rounded-ui">
              <EditorialImage src={item.coverImage} alt={item.title} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                {truncateText(item.title, 68)}
              </h3>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-muted">
                <span className="font-bold text-accent">{item.channelName}</span>
                <span className="border-l border-rule pl-2">{item.relativeTime}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function KilasHoaxSection({
  kilasArticles,
  hoaxArticles,
}: {
  kilasArticles: Article[];
  hoaxArticles: Article[];
}) {
  const [reportOpen, setReportOpen] = useState(false);
  const [hoaxText, setHoaxText] = useState("");
  const [submitted, setSubmitted] = useState(false);

  return (
    <section aria-label="Kilas dan Cek Fakta" className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-2">
      <div className="rounded-ui border border-rule bg-paper p-4">
        <div className="section-heading-rule">
          <h2 className="section-heading-title">Kilas Nusantara</h2>
        </div>
        <div className="space-y-3">
          {kilasArticles.map((art) => (
            <Link key={art.id} href={art.url} className="group flex gap-3">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-ui">
                <EditorialImage src={art.coverImage} alt={art.title} />
              </div>
              <div className="min-w-0">
                <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                  {truncateText(art.title, 68)}
                </h3>
                <span className="mt-1 block text-xs font-bold text-gold-up">
                  {art.kilasSponsor ?? "Kilas mitra"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="rounded-ui border border-rule bg-paper p-4">
        <div className="section-heading-rule">
          <h2 className="section-heading-title flex items-center gap-1.5">
            <ShieldAlert className="h-4 w-4 text-mark" aria-hidden="true" />
            <span>Hoaks atau Fakta</span>
          </h2>
          <button
            type="button"
            onClick={() => {
              setSubmitted(false);
              setReportOpen(true);
            }}
            className="min-h-[44px] rounded-ui bg-mark px-3.5 py-2 text-xs font-bold text-mark-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
          >
            Laporkan hoaks
          </button>
        </div>

        <div className="space-y-3">
          {hoaxArticles.map((art) => (
            <Link key={art.id} href={art.url} className="group flex gap-3">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-ui">
                <EditorialImage src={art.coverImage} alt={art.title} />
              </div>
              <div className="min-w-0">
                <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                  {truncateText(art.title, 68)}
                </h3>
                <span className="mt-1 inline-block rounded-ui bg-paper-2 px-1.5 py-0.5 text-xs font-bold text-mark">
                  {art.hoaxVerdict ?? "Klarifikasi"}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {reportOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Kirim Aduan Periksa Fakta"
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4"
        >
          <div className="relative w-full max-w-md rounded-ui border border-rule bg-paper-2 p-5 text-ink">
            <button
              type="button"
              onClick={() => setReportOpen(false)}
              className="absolute right-3 top-3 rounded-ui p-1 hover:bg-paper-3 cursor-pointer"
              aria-label="Tutup form laporan hoaks"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h3 className="flex items-center gap-1.5 text-base font-bold text-ink">
              <AlertCircle className="h-4 w-4 text-mark" aria-hidden="true" />
              <span>Kirim Aduan Periksa Fakta</span>
            </h3>
            {submitted ? (
              <div className="mt-4 flex items-center gap-2 rounded-ui border border-success bg-paper p-3 text-xs text-success">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Terima kasih, laporan Anda diteruskan ke meja verifikasi redaksi.
                </span>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (hoaxText.trim()) setSubmitted(true);
                }}
                className="mt-3 space-y-3"
              >
                <textarea
                  rows={3}
                  required
                  value={hoaxText}
                  onChange={(e) => setHoaxText(e.target.value)}
                  placeholder="Tempelkan tautan atau narasi pesan berantai yang perlu diverifikasi..."
                  className="w-full rounded-ui border border-rule bg-paper p-2.5 text-xs text-ink focus:outline-none focus:ring-2 focus:ring-focus"
                />
                <button
                  type="submit"
                  className="w-full rounded-ui bg-mark py-2 text-xs font-bold text-mark-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  Kirim ke tim cek fakta
                </button>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export function KomikVideoPodcastSection({
  komik,
  videos,
  podcasts,
}: {
  komik: KomikItem[];
  videos: VideoItem[];
  podcasts: PodcastEpisode[];
}) {
  const [playingPodcastId, setPlayingPodcastId] = useState<string | null>(null);

  return (
    <div className="space-y-8 mb-8">
      <section aria-label="Komik Nginfoyuk">
        <div className="section-heading-rule">
          <h2 className="section-heading-title">Komik Strip</h2>
          <Link
            href="/kanal/hype"
            className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
          >
            <span>Arsip komik</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {komik.map((item) => (
            <Link
              key={item.id}
              href="/kanal/hype"
              className="group overflow-hidden rounded-ui border border-rule bg-paper transition-colors hover:border-mark"
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden">
                <EditorialImage src={item.coverImage} alt={item.title} />
              </div>
              <div className="p-2.5">
                <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                  {truncateText(item.title, 52)}
                </h3>
                <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-mark whitespace-nowrap">
                    {item.episodeLabel}
                  </span>
                  <span className="rounded-ui bg-paper-2 px-1.5 py-0.5 font-medium text-ink-2 whitespace-nowrap">
                    {item.genre}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-label="Video dan Podcast">
        <div className="section-heading-rule">
          <h2 className="section-heading-title">Video &amp; Podcast Pilihan</h2>
          <Link
            href="/video"
            className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
          >
            <span>Portal video</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {videos.slice(0, 1).map((vid) => (
            <Link
              key={vid.id}
              href={`/video?watch=${vid.id}`}
              className="group lg:col-span-7 overflow-hidden rounded-ui border border-rule bg-paper transition-colors hover:border-accent"
            >
              <div className="relative aspect-video w-full overflow-hidden">
                <EditorialImage src={vid.coverImage} alt={vid.title} />
                <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="flex h-11 w-11 items-center justify-center rounded-full bg-masthead text-masthead-ink transition-colors group-hover:bg-video">
                    <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </span>
                <span className="num pointer-events-none absolute bottom-2 right-2 z-10 rounded-ui bg-masthead px-1.5 py-0.5 text-xs font-bold text-masthead-ink">
                  {vid.duration}
                </span>
              </div>
              <div className="p-3">
                <span className="mb-1 inline-block text-xs font-bold text-video">
                  {vid.category}
                </span>
                <h3 className="block text-sm font-bold leading-snug text-ink group-hover:text-accent">
                  {vid.title}
                </h3>
              </div>
            </Link>
          ))}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {videos.slice(1, 4).map((vid) => (
              <Link
                key={vid.id}
                href={`/video?watch=${vid.id}`}
                className="group flex gap-3 overflow-hidden rounded-ui border border-rule bg-paper p-2.5 transition-colors hover:border-accent"
              >
                <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-ui">
                  <EditorialImage src={vid.coverImage} alt={vid.title} />
                  <span className="num absolute bottom-1 right-1 rounded-ui bg-masthead px-1.5 py-0.5 text-xs font-bold text-masthead-ink">
                    {vid.duration}
                  </span>
                </div>
                <div className="min-w-0 flex-1 flex flex-col justify-between">
                  <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                    {truncateText(vid.title, 60)}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-video">
                    <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                    <span>{vid.category}</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {podcasts.map((pod) => {
            const playing = playingPodcastId === pod.id;
            return (
              <div
                key={pod.id}
                className="flex items-center gap-3 rounded-ui border border-rule bg-paper-2 p-2.5"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-ui">
                  <EditorialImage src={pod.coverImage} alt={pod.title} />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="flex items-center gap-1 text-xs font-bold text-event">
                    <Headphones className="h-3 w-3" aria-hidden="true" />
                    <span>{pod.showName}</span>
                  </span>
                  <p className="mt-0.5 text-xs font-bold leading-snug text-ink">
                    {truncateText(pod.title, 62)}
                  </p>
                  <button
                    type="button"
                    onClick={() => setPlayingPodcastId(playing ? null : pod.id)}
                    className="num mt-1.5 inline-flex min-h-[44px] items-center gap-1.5 rounded-ui border border-rule bg-paper px-3 text-xs font-bold text-accent hover:border-accent whitespace-nowrap cursor-pointer"
                  >
                    {playing ? (
                      <>
                        <Pause className="h-3 w-3" aria-hidden="true" />
                        <span>Diputar ({pod.duration})</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" aria-hidden="true" />
                        <span>Putar ({pod.duration})</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export function BeritaTerkiniPaginated({ articles }: { articles: Article[] }) {
  const pageSize = 7;
  const totalPages = Math.max(1, Math.ceil(articles.length / pageSize));
  const [page, setPage] = useState(1);

  const visible = articles.slice((page - 1) * pageSize, page * pageSize);

  return (
    <section aria-label="Berita Terkini" className="mb-8">
      <div className="section-heading-rule">
        <h2 className="section-heading-title">Berita Terkini</h2>
        <Link
          href="/indeks"
          className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
        >
          <span>Semua di indeks</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="rounded-ui border border-rule bg-paper px-4">
        {visible.map((art) => (
          <ArticleListCard key={art.id} article={art} showExcerpt />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`num min-h-[44px] min-w-[44px] px-3 rounded-ui border text-xs font-bold cursor-pointer ${
                p === page
                  ? "bg-accent text-accent-ink border-accent"
                  : "bg-paper border-rule text-ink hover:border-accent"
              }`}
            >
              {p}
            </button>
          ))}
          {page < totalPages ? (
            <button
              type="button"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex min-h-[44px] items-center gap-1 rounded-ui border border-rule bg-paper px-3.5 text-xs font-bold text-ink hover:border-accent whitespace-nowrap cursor-pointer"
            >
              <span>Berikutnya</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <Link
          href="/indeks"
          className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
        >
          <span>Indeks berita lengkap</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function EventStoreSection({
  events,
  products,
}: {
  events: EventItem[];
  products: StoreProduct[];
}) {
  const { setNewsletterModalOpen } = useTheme();
  const { siteConfig, adConfig } = useCms();
  const [selectedProduct, setSelectedProduct] = useState<StoreProduct | null>(null);

  return (
    <div className="space-y-8 mb-8">
      <section aria-label="Agenda dan Event">
        <div className="section-heading-rule">
          <h2 className="section-heading-title flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-event" aria-hidden="true" />
            <span>Event Pilihan</span>
          </h2>
          <Link
            href="/kanal/event"
            className="inline-flex items-center gap-1 text-xs font-bold text-accent hover:underline whitespace-nowrap"
          >
            <span>Semua agenda</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-4">
          {events.map((ev) => (
            <Link
              key={ev.id}
              href="/kanal/event"
              className="group overflow-hidden rounded-ui border border-rule bg-paper flex flex-col justify-between transition-colors hover:border-accent"
            >
              <div>
                <div className="aspect-video w-full overflow-hidden">
                  <EditorialImage src={ev.coverImage} alt={ev.title} />
                </div>
                <div className="p-3">
                  <h3 className="block text-xs font-bold leading-snug text-ink group-hover:text-accent">
                    {truncateText(ev.title, 58)}
                  </h3>
                  <p className="mt-1.5 text-xs font-bold text-event">
                    {ev.dateLabel}, {ev.category}
                  </p>
                  <p className="mt-0.5 text-xs text-muted">{ev.location}</p>
                </div>
              </div>
              <div className="px-3 pb-3">
                <span className="block rounded-ui bg-paper-2 py-1.5 text-center text-xs font-bold text-accent">
                  {ev.ctaLabel}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section id="store-section" aria-label="Katalog Nginfoyuk Store">
        <div className="section-heading-rule">
          <h2 className="section-heading-title flex items-center gap-1.5">
            <ShoppingCart className="h-4 w-4 text-mark" aria-hidden="true" />
            <span>{siteConfig.storeTitle}</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
          {products.map((prd) => (
            <div
              key={prd.id}
              className="flex flex-col justify-between overflow-hidden rounded-ui border border-rule bg-paper p-2.5"
            >
              <div>
                <div className="relative aspect-square w-full overflow-hidden rounded-ui">
                  <EditorialImage src={prd.coverImage} alt={prd.name} />
                  {prd.discountBadge ? (
                    <span className="absolute left-1.5 top-1.5 rounded-ui bg-mark px-1.5 py-0.5 text-xs font-bold text-mark-ink">
                      {prd.discountBadge}
                    </span>
                  ) : null}
                </div>
                <p className="mt-2 text-xs font-bold leading-snug text-ink">
                  {truncateText(prd.name, 52)}
                </p>
                <p className="num mt-1 text-xs text-muted">
                  {prd.merchant}, Rating {prd.rating}
                </p>
              </div>
              <div className="mt-2">
                {prd.originalPriceLabel ? (
                  <p className="num text-xs line-through text-muted">
                    {prd.originalPriceLabel}
                  </p>
                ) : null}
                <p className="num text-sm font-bold text-mark">{prd.priceLabel}</p>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(prd)}
                  className="mt-2 min-h-[44px] w-full rounded-ui bg-accent py-2 text-xs font-bold text-accent-ink hover:opacity-90 whitespace-nowrap cursor-pointer"
                >
                  Beli
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="field-banner-bg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-ui border border-rule p-5">
        <div className="text-field-ink">
          <div className="flex items-center gap-1.5 text-xs font-bold text-masthead-ink/90">
            <Mail className="h-4 w-4" aria-hidden="true" />
            <span>{adConfig.newsletterLabel}</span>
          </div>
          <h3 className="mt-1 text-lg font-bold text-field-ink">
            {adConfig.newsletterTitle}
          </h3>
          <p className="mt-0.5 text-xs text-masthead-ink/90">
            {adConfig.newsletterDesc}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setNewsletterModalOpen(true)}
          className="min-h-[44px] shrink-0 rounded-ui bg-masthead-ink px-5 py-2.5 text-xs font-bold text-masthead hover:opacity-90 whitespace-nowrap cursor-pointer"
        >
          {adConfig.newsletterCta}
        </button>
      </section>

      {selectedProduct ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedProduct.name}
          className="fixed inset-0 z-50 flex items-center justify-center bg-scrim-strong p-4"
        >
          <div className="relative w-full max-w-sm rounded-ui border border-rule bg-paper-2 p-5 text-ink">
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute right-3 top-3 rounded-ui p-1 hover:bg-paper-3 cursor-pointer"
              aria-label="Tutup detail produk"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <h3 className="text-base font-bold leading-snug text-ink">
              {selectedProduct.name}
            </h3>
            <p className="mt-1 text-xs font-bold text-accent">
              {selectedProduct.category}, {selectedProduct.merchant}
            </p>
            <p className="num mt-2 text-lg font-bold text-mark">
              {selectedProduct.priceLabel}
            </p>
            <p className="mt-2 text-xs text-ink-2">
              Ini adalah katalog simulasi replika Nginfoyuk Store. Pesanan diteruskan ke mitra resmi tanpa transaksi uang nyata.
            </p>
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="mt-4 w-full rounded-ui bg-accent py-2 text-xs font-bold text-accent-ink whitespace-nowrap cursor-pointer"
            >
              Selesai melihat
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
