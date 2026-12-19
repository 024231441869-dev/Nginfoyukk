"use client";

import React, { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Article, ChannelDefinition } from "@/types/news";
import { ArticleListCard } from "@/components/home/ArticleListCard";
import { matchesChannel } from "@/lib/format";

export function IndeksClientView({
  articles,
  channels,
}: {
  articles: Article[];
  channels: ChannelDefinition[];
}) {
  const sp = useSearchParams();
  const [type, setType] = useState(sp.get("type") ?? "berita");
  const [site, setSite] = useState(sp.get("site") ?? "all");
  const [date, setDate] = useState(sp.get("date") ?? "");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    let list = [...articles];
    if (site !== "all") {
      list = list.filter((a) => matchesChannel(a, site));
    }
    if (date) {
      list = list.filter((a) => a.publishedAt.startsWith(date));
    }
    if (type === "headline") {
      list = list.filter((a) => a.isHeadline);
    } else if (type === "terpopuler") {
      list.sort((a, b) => b.views - a.views);
    } else if (type === "sorotan") {
      list = list.filter((a) => a.isSorotan || a.isKilas || a.isHoaxCheck);
    }
    return list;
  }, [articles, date, site, type]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <div className="min-w-0">
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Indeks Berita</h1>
        <p className="mt-0.5 text-xs text-ink-2">
          Telusuri seluruh arsip pemberitaan berdasarkan jenis liputan, kanal, dan tanggal terbit.
        </p>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-3 rounded-ui border border-rule bg-paper-2 p-3.5 sm:grid-cols-3">
        <div>
          <label htmlFor="indeks-type" className="mb-1 block text-xs font-bold text-ink">
            Tipe indeks
          </label>
          <select
            id="indeks-type"
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              setPage(1);
            }}
            className="w-full min-h-[44px] rounded-ui border border-rule-2 bg-paper px-2.5 py-2 text-xs text-ink cursor-pointer"
          >
            <option value="berita">Berita Terkini</option>
            <option value="headline">Headline</option>
            <option value="terpopuler">Terpopuler</option>
            <option value="sorotan">Sorotan &amp; Cek Fakta</option>
          </select>
        </div>

        <div>
          <label htmlFor="indeks-kanal" className="mb-1 block text-xs font-bold text-ink">
            Pilih kanal
          </label>
          <select
            id="indeks-kanal"
            value={site}
            onChange={(e) => {
              setSite(e.target.value);
              setPage(1);
            }}
            className="w-full min-h-[44px] rounded-ui border border-rule-2 bg-paper px-2.5 py-2 text-xs text-ink cursor-pointer"
          >
            <option value="all">Semua Kanal</option>
            {channels.map((ch) => (
              <option key={ch.slug} value={ch.slug}>
                {ch.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="indeks-date" className="mb-1 block text-xs font-bold text-ink">
            Tanggal terbit
          </label>
          <div className="flex gap-1.5">
            <input
              id="indeks-date"
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setPage(1);
              }}
              className="w-full min-h-[44px] rounded-ui border border-rule-2 bg-paper px-2.5 py-1.5 text-xs text-ink"
            />
            {date ? (
              <button
                type="button"
                onClick={() => setDate("")}
                className="min-h-[44px] rounded-ui border border-rule-2 px-3 text-xs font-bold text-accent cursor-pointer"
              >
                Reset
              </button>
            ) : null}
          </div>
        </div>
      </div>

      <p className="num mb-3 text-xs text-ink-2">
        Menampilkan <strong>{filtered.length}</strong> artikel (Halaman {safePage} dari {totalPages})
      </p>

      {visible.length === 0 ? (
        <div className="rounded-ui border border-rule bg-paper-2 p-8 text-center text-xs text-ink-2">
          Tidak ada berita untuk kombinasi filter ini. Ubah kanal atau reset tanggal terbit.
        </div>
      ) : (
        <div className="rounded-ui border border-rule bg-paper px-4">
          {visible.map((art) => (
            <ArticleListCard key={art.id} article={art} showExcerpt />
          ))}
        </div>
      )}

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
    </div>
  );
}
