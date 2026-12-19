"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Heart } from "lucide-react";
import { Article } from "@/types/news";
import { useIsHydrated, useTheme } from "@/components/ThemeProvider";
import { ArticleListCard } from "@/components/home/ArticleListCard";

export function ActivityClientView({ articles }: { articles: Article[] }) {
  const sp = useSearchParams();
  const initialTab = sp.get("tab") === "liked" ? "liked" : "saved";
  const [tab, setTab] = useState<"saved" | "liked">(initialTab);
  const hydrated = useIsHydrated();
  const { bookmarks, likes } = useTheme();

  const savedArticles = hydrated ? articles.filter((a) => bookmarks.includes(a.id)) : [];
  const likedArticles = hydrated ? articles.filter((a) => likes.includes(a.id)) : [];
  const list = tab === "saved" ? savedArticles : likedArticles;

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-bold text-ink">Aktivitas &amp; Bacaan Saya</h1>
      <p className="mt-1 text-xs text-ink-2">
        Daftar artikel yang Anda simpan dan sukai tersimpan otomatis di peramban ini.
      </p>

      <div className="mt-4 flex gap-2 border-b border-rule pb-3">
        <button
          type="button"
          onClick={() => setTab("saved")}
          className={`num inline-flex items-center gap-1.5 rounded-ui px-4 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
            tab === "saved"
              ? "bg-accent text-accent-ink"
              : "border border-rule bg-paper text-ink hover:border-accent"
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Artikel Disimpan ({savedArticles.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setTab("liked")}
          className={`num inline-flex items-center gap-1.5 rounded-ui px-4 py-1.5 text-xs font-bold whitespace-nowrap cursor-pointer ${
            tab === "liked"
              ? "bg-mark text-mark-ink"
              : "border border-rule bg-paper text-ink hover:border-mark"
          }`}
        >
          <Heart className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Artikel Disukai ({likedArticles.length})</span>
        </button>
      </div>

      {list.length === 0 ? (
        <div className="mt-5 rounded-ui border border-rule bg-paper-2 p-8 text-center text-xs">
          <p className="font-bold text-ink">Belum ada artikel pada daftar ini.</p>
          <p className="mt-1 text-ink-2">
            Klik ikon simpan atau suka saat membaca berita untuk menambahkannya ke sini.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-ui bg-accent px-4 py-2 font-bold text-accent-ink whitespace-nowrap"
          >
            Jelajahi berita utama
          </Link>
        </div>
      ) : (
        <div className="mt-5 rounded-ui border border-rule bg-paper px-4">
          {list.map((art) => (
            <ArticleListCard key={art.id} article={art} showExcerpt />
          ))}
        </div>
      )}
    </div>
  );
}
