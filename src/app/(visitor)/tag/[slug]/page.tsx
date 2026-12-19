import React, { Suspense } from "react";
import Link from "next/link";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { ArticleListCard } from "@/components/home/ArticleListCard";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  SidebarAdSlot,
  TerpopulerWidget,
} from "@/components/widgets/SidebarWidgets";
import {
  getArticlesByTag,
  getCachedCms,
  getSortedLatestArticles,
  getTerpopulerArticles,
} from "@/lib/news-service";

async function TagContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await getCachedCms();
  const { tagLabel, items } = getArticlesByTag(slug);
  const displayItems = items.length > 0 ? items : getSortedLatestArticles().slice(0, 6);
  const terpopuler = getTerpopulerArticles(5);

  return (
    <div className="warta-container py-5">
      <div className="warta-main-grid">
        <div className="min-w-0">
          <div className="mb-4 border-b border-rule pb-3">
            <h1 className="text-2xl font-bold text-ink">Topik Tag: #{tagLabel}</h1>
            <p className="num mt-1 text-xs text-ink-2">
              Menampilkan {displayItems.length} artikel terkait topik ini.{" "}
              <Link
                href="/indeks"
                className="font-medium text-accent hover:underline whitespace-nowrap"
              >
                Buka Indeks Berita
              </Link>
            </p>
          </div>

          <div className="rounded-ui border border-rule bg-paper px-4">
            {displayItems.map((art) => (
              <ArticleListCard key={art.id} article={art} showExcerpt />
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          <SidebarAdSlot sizeLabel="300x250" />
          <TerpopulerWidget articles={terpopuler} title="Terpopuler" />
        </aside>
      </div>
    </div>
  );
}

export default function TagPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <Suspense
        fallback={
          <div className="warta-container py-12">
            <NginfoyukLoadingScreen fullscreen={false} label="Memuat arsip tag…" />
          </div>
        }
      >
        <TagContent params={params} />
      </Suspense>
    </div>
  );
}
