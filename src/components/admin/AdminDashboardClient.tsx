"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Compass,
  Film,
  Layers,
  MessageSquare,
  Newspaper,
  Settings,
  ShieldCheck,
} from "lucide-react";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { CmsSnapshot } from "@/types/cms";
import { ArticleComment } from "@/types/news";

interface OverviewResponse {
  admin: string;
  stats: {
    totalArticles: number;
    headlineArticles: number;
    sorotanArticles: number;
    hoaxCheckArticles: number;
    totalChannels: number;
    totalVideos: number;
    totalClips: number;
    totalGalleries: number;
    totalEvents: number;
    totalProducts: number;
    totalComments: number;
    updatedAt: string;
  };
  snapshot: CmsSnapshot;
  comments: ArticleComment[];
}

export function AdminDashboardClient() {
  const [data, setData] = useState<OverviewResponse | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat ringkasan dasbor admin.");
        return (await res.json()) as OverviewResponse;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) {
    return (
      <div className="rounded-ui border border-warning bg-paper p-5 text-xs text-mark">
        {error}
      </div>
    );
  }

  if (!data) {
    return <NginfoyukLoadingScreen fullscreen={false} label="Memuat statistik redaksi…" />;
  }

  const { stats, snapshot, comments } = data;
  const kpiCards = [
    { label: "Total Berita & Opini", value: stats.totalArticles, href: "/admin/articles" },
    { label: "Headline Utama", value: stats.headlineArticles, href: "/admin/articles" },
    { label: "Kanal & Navigasi", value: stats.totalChannels, href: "/admin/channels" },
    {
      label: "Video, Klip & Galeri",
      value: stats.totalVideos + stats.totalClips + stats.totalGalleries,
      href: "/admin/media",
    },
    { label: "Event & Store", value: stats.totalEvents + stats.totalProducts, href: "/admin/media" },
    { label: "Komentar Pembaca", value: stats.totalComments, href: "/admin/comments" },
  ];

  const shortcuts = [
    {
      href: "/admin/articles",
      title: "Kelola Berita & Opini",
      desc: "Tambah, sunting isi paragraf, atur status Headline/Sorotan/Cek Fakta, atau hapus artikel.",
      icon: Newspaper,
    },
    {
      href: "/admin/channels",
      title: "Kanal, Tag Trending & Topik",
      desc: "Modifikasi menu bar kanal utama, dropdown Lainnya, tag tren, dan dossier topik.",
      icon: Layers,
    },
    {
      href: "/admin/media",
      title: "Media, Event & Store",
      desc: "Sunting daftar Klip pendek, Video TV, Podcast, Komik, Album Foto, Event, dan Store.",
      icon: Film,
    },
    {
      href: "/admin/widgets",
      title: "Widget & Living Assistance",
      desc: "Perbarui harga emas, cuaca & jadwal sholat kota, skor bola, info jalan, dan brief.",
      icon: Compass,
    },
    {
      href: "/admin/comments",
      title: "Moderasi Komentar",
      desc: "Tinjau seluruh komentar pembaca, balas sebagai Redaksi Nginfoyuk, atau hapus spam.",
      icon: MessageSquare,
    },
    {
      href: "/admin/settings",
      title: "Pengaturan Situs & Iklan",
      desc: "Ubah identitas website, logo, tagline, seluruh banner iklan, atau reset ke bawaan.",
      icon: Settings,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-ui border border-rule bg-paper p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">
            Dasbor Redaksi &amp; Kontrol {snapshot.siteConfig.siteName}
          </h1>
          <p className="mt-1 text-xs text-ink-2">
            Masuk sebagai <strong>{data.admin}</strong>. Perubahan yang disimpan langsung
            merevalidasi tampilan pengunjung web publik.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs text-success">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Sesi HMAC-SHA256 HttpOnly · noindex aktif</span>
        </div>
      </div>

      <section aria-label="Ringkasan Statistik CMS" className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {kpiCards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-ui border border-rule bg-paper p-4 transition-colors hover:border-accent"
          >
            <p className="text-xs font-medium text-muted">{card.label}</p>
            <p className="num mt-2 font-display text-2xl font-bold text-accent">
              {card.value}
            </p>
          </Link>
        ))}
      </section>

      <section aria-label="Menu Pengelolaan Utama">
        <h2 className="mb-3 text-sm font-bold text-ink">Modul Pengelolaan Lengkap</h2>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-ui border border-rule bg-paper p-4 transition-colors hover:border-accent"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-ui bg-paper-2 text-accent border border-rule">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <ArrowRight
                      className="h-4 w-4 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-accent"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-ink group-hover:text-accent">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-ink-2">{item.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-ui border border-rule bg-paper p-4">
          <div className="mb-3 flex items-center justify-between border-b border-rule pb-2">
            <h2 className="text-sm font-bold text-ink">Artikel Terbaru di Katalog</h2>
            <Link href="/admin/articles" className="text-xs font-bold text-accent hover:underline">
              Kelola Semua
            </Link>
          </div>
          <div className="divide-y divide-rule">
            {snapshot.articles.slice(0, 5).map((art) => (
              <div key={art.id} className="flex items-start justify-between gap-3 py-2.5 text-xs">
                <div className="min-w-0">
                  <p className="truncate font-bold text-ink">{art.title}</p>
                  <p className="mt-0.5 text-muted">
                    {art.channelName} · {art.publishedLabel} ·{" "}
                    <span className="num">{art.views.toLocaleString("id-ID")} dibaca</span>
                  </p>
                </div>
                <span className="shrink-0 rounded-ui border border-rule bg-paper-2 px-2 py-0.5 text-xs font-medium text-ink-2">
                  #{art.id}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-ui border border-rule bg-paper p-4">
          <div className="mb-3 flex items-center justify-between border-b border-rule pb-2">
            <h2 className="text-sm font-bold text-ink">Komentar Pembaca Terbaru</h2>
            <Link href="/admin/comments" className="text-xs font-bold text-accent hover:underline">
              Moderasi
            </Link>
          </div>
          <div className="divide-y divide-rule">
            {comments.slice(0, 5).map((cmt) => (
              <div key={cmt.id} className="py-2.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-ink">{cmt.authorName}</span>
                  <span className="text-muted">Artikel #{cmt.articleId}</span>
                </div>
                <p className="mt-1 text-ink-2">{cmt.body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
