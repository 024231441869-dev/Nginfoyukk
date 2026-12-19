"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ExternalLink,
  Eye,
  Heart,
  MessageSquare,
  Pencil,
  RefreshCw,
  RotateCcw,
  Search,
  TrendingUp,
} from "lucide-react";
import { AdminNotice } from "@/components/admin/AdminUiHelpers";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { ChannelDefinition } from "@/types/news";

interface InsightArticleItem {
  id: string;
  slug: string;
  title: string;
  url: string;
  channelSlug: string;
  channelName: string;
  authorName: string;
  publishedAt: string;
  publishedLabel: string;
  isHeadline: boolean;
  isSorotan: boolean;
  isKilas: boolean;
  isHoaxCheck: boolean;
  views: number;
  likes: number;
  comments: number;
  engagementRate: number;
}

interface InsightsResponse {
  totals: {
    articles: number;
    views: number;
    likes: number;
    comments: number;
  };
  channels: ChannelDefinition[];
  items: InsightArticleItem[];
  updatedAt: string;
}

type SortKey = "views" | "likes" | "comments" | "engagement" | "latest";

function formatNumber(n: number): string {
  return new Intl.NumberFormat("id-ID").format(n);
}

export function AdminInsightsClient() {
  const [data, setData] = useState<InsightsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [channelFilter, setChannelFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortKey>("views");
  const [resetting, setResetting] = useState(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchInsights = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/insights", { cache: "no-store" });
      if (!res.ok) throw new Error("Gagal memuat insight berita.");
      const json = (await res.json()) as InsightsResponse;
      setData(json);
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal memuat data insight.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleResetOrganic = async () => {
    if (
      !window.confirm(
        "Reset seluruh views, suka, dan komentar berita ke 0 agar mulai menghitung murni secara organik dari pengunjung?"
      )
    ) {
      return;
    }
    setResetting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "reset-organic" }),
      });
      if (!res.ok) throw new Error("Gagal mereset statistik insight.");
      await fetchInsights(true);
      setNotice({
        type: "success",
        text: "Seluruh statistik berita berhasil di-reset ke 0 dan kini tercatat murni secara organik.",
      });
    } catch (err) {
      setNotice({
        type: "error",
        text: err instanceof Error ? err.message : "Gagal mereset insight.",
      });
    } finally {
      setResetting(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/admin/insights", { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("Gagal memuat insight berita.");
        return (await res.json()) as InsightsResponse;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch((err) => {
        if (active) {
          setNotice({
            type: "error",
            text: err instanceof Error ? err.message : "Gagal memuat data insight.",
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

  const filteredItems = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    const list = data.items.filter((item) => {
      const matchChannel =
        channelFilter === "all" || item.channelSlug === channelFilter;
      const matchQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.authorName.toLowerCase().includes(q) ||
        item.channelName.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q);
      return matchChannel && matchQuery;
    });

    return [...list].sort((a, b) => {
      if (sortBy === "views") return b.views - a.views || b.likes - a.likes;
      if (sortBy === "likes") return b.likes - a.likes || b.views - a.views;
      if (sortBy === "comments") return b.comments - a.comments || b.views - a.views;
      if (sortBy === "engagement")
        return b.engagementRate - a.engagementRate || b.views - a.views;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  }, [data, search, channelFilter, sortBy]);

  const maxViews = useMemo(() => {
    if (!filteredItems.length) return 1;
    return Math.max(1, ...filteredItems.map((i) => i.views));
  }, [filteredItems]);

  if (loading) {
    return (
      <NginfoyukLoadingScreen
        fullscreen={false}
        label="Memuat insight performa berita Nginfoyuk..."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-ui border border-rule bg-paper p-5">
        <div>
          <h1 className="text-xl font-bold text-ink flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-accent" aria-hidden="true" />
            <span>Insight &amp; Performa Berita</span>
          </h1>
          <p className="mt-1 text-xs text-ink-2">
            Pantau jumlah pembaca (views), suka (likes), komentar, dan tingkat interaksi setiap berita yang telah dipublikasikan.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleResetOrganic}
            disabled={resetting || refreshing}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-ui border border-rule bg-paper-2 px-3.5 py-2 text-xs font-semibold text-ink hover:border-mark hover:text-mark disabled:opacity-60 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{resetting ? "Mereset…" : "Reset ke 0 (Organik)"}</span>
          </button>
          <button
            type="button"
            onClick={() => fetchInsights(true)}
            disabled={refreshing || resetting}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-ui border border-rule bg-paper-2 px-4 py-2 text-xs font-bold text-ink hover:border-accent disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{refreshing ? "Menyegarkan…" : "Segarkan Data"}</span>
          </button>
        </div>
      </div>

      {notice && (
        <AdminNotice
          notice={notice}
          onDismiss={() => setNotice(null)}
        />
      )}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-ui border border-rule bg-paper p-4">
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span>Berita Terbit</span>
                <BarChart3 className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p className="num mt-2 text-2xl font-bold text-ink">
                {formatNumber(data.totals.articles)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">Naskah aktif dipantau</p>
            </div>

            <div className="rounded-ui border border-rule bg-paper p-4">
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span>Total Views</span>
                <Eye className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p className="num mt-2 text-2xl font-bold text-ink">
                {formatNumber(data.totals.views)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">Akumulasi pembacaan</p>
            </div>

            <div className="rounded-ui border border-rule bg-paper p-4">
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span>Total Suka</span>
                <Heart className="h-4 w-4 text-mark" aria-hidden="true" />
              </div>
              <p className="num mt-2 text-2xl font-bold text-ink">
                {formatNumber(data.totals.likes)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">Apresiasi pembaca</p>
            </div>

            <div className="rounded-ui border border-rule bg-paper p-4">
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span>Total Komentar</span>
                <MessageSquare className="h-4 w-4 text-accent" aria-hidden="true" />
              </div>
              <p className="num mt-2 text-2xl font-bold text-ink">
                {formatNumber(data.totals.comments)}
              </p>
              <p className="mt-0.5 text-[11px] text-muted">Diskusi pembaca</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 rounded-ui border border-rule bg-paper p-4">
            <label className="relative flex-1 min-w-[220px]">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari judul berita, penulis, atau ID…"
                className="min-h-[40px] w-full rounded-ui border border-rule bg-paper-2 pl-9 pr-3 text-xs text-ink"
              />
            </label>

            <select
              aria-label="Filter kanal"
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
              className="min-h-[40px] rounded-ui border border-rule bg-paper-2 px-3 text-xs font-medium text-ink"
            >
              <option value="all">Semua Kanal ({data.items.length})</option>
              {data.channels.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>

            <select
              aria-label="Urutkan insight"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="min-h-[40px] rounded-ui border border-rule bg-paper-2 px-3 text-xs font-medium text-ink"
            >
              <option value="views">Urutkan: Views Tertinggi</option>
              <option value="likes">Urutkan: Suka Tertinggi</option>
              <option value="comments">Urutkan: Komentar Tertinggi</option>
              <option value="engagement">Urutkan: Engagement Rate</option>
              <option value="latest">Urutkan: Terbaru</option>
            </select>
          </div>

          <div className="space-y-2.5">
            {filteredItems.length === 0 ? (
              <div className="rounded-ui border border-rule bg-paper p-8 text-center text-xs text-muted">
                Tidak ada berita yang sesuai dengan filter saat ini.
              </div>
            ) : (
              filteredItems.map((item, index) => {
                const barWidth = Math.max(4, Math.round((item.views / maxViews) * 100));
                return (
                  <div
                    key={item.id}
                    className="rounded-ui border border-rule bg-paper p-4 transition-colors hover:border-accent/60"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                          <span className="num inline-flex h-5 min-w-[24px] items-center justify-center rounded-ui bg-paper-2 px-1.5 font-bold text-ink-2">
                            #{index + 1}
                          </span>
                          <span className="rounded-ui bg-accent/15 px-1.5 py-0.5 font-bold text-accent">
                            {item.channelName}
                          </span>
                          {item.isHeadline && (
                            <span className="rounded-ui bg-field px-1.5 py-0.5 font-bold text-field-ink">
                              Headline
                            </span>
                          )}
                          {item.isSorotan && (
                            <span className="rounded-ui bg-paper-2 px-1.5 py-0.5 font-semibold text-ink-2">
                              Sorotan
                            </span>
                          )}
                          {item.isHoaxCheck && (
                            <span className="rounded-ui bg-mark/15 px-1.5 py-0.5 font-bold text-mark">
                              Cek Fakta
                            </span>
                          )}
                          <span className="num text-muted">#{item.id}</span>
                        </div>

                        <h2 className="text-sm font-bold text-ink leading-snug">
                          {item.title}
                        </h2>

                        <p className="text-[11px] text-muted">
                          {item.authorName} · {item.publishedLabel}
                        </p>

                        <div className="pt-1">
                          <div className="h-1.5 w-full max-w-md overflow-hidden rounded-full bg-paper-2">
                            <div
                              className="h-full rounded-full bg-accent transition-all"
                              style={{ width: `${barWidth}%` }}
                            />
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs">
                          <Eye className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                          <span className="num font-bold text-ink">
                            {formatNumber(item.views)}
                          </span>
                          <span className="text-[11px] text-muted">views</span>
                        </div>

                        <div className="flex items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs">
                          <Heart className="h-3.5 w-3.5 text-mark" aria-hidden="true" />
                          <span className="num font-bold text-ink">
                            {formatNumber(item.likes)}
                          </span>
                          <span className="text-[11px] text-muted">suka</span>
                        </div>

                        <div className="flex items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs">
                          <MessageSquare
                            className="h-3.5 w-3.5 text-accent"
                            aria-hidden="true"
                          />
                          <span className="num font-bold text-ink">
                            {formatNumber(item.comments)}
                          </span>
                          <span className="text-[11px] text-muted">komentar</span>
                        </div>

                        <div
                          title="Rasio (Suka + Komentar) dibanding Views"
                          className="flex items-center gap-1.5 rounded-ui border border-rule bg-paper-2 px-3 py-2 text-xs"
                        >
                          <TrendingUp
                            className="h-3.5 w-3.5 text-emerald-500"
                            aria-hidden="true"
                          />
                          <span className="num font-bold text-ink">
                            {item.engagementRate.toFixed(1)}%
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-ui border border-rule px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent"
                          >
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Lihat</span>
                          </a>
                          <Link
                            href="/admin/articles"
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-ui border border-rule px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Sunting</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </div>
  );
}
