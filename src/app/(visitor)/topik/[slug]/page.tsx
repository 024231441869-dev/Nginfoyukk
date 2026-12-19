import React, { Suspense } from "react";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { ArticleListCard } from "@/components/home/ArticleListCard";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  SidebarAdSlot,
  TerpopulerWidget,
  TopikPilihanWidget,
} from "@/components/widgets/SidebarWidgets";
import {
  getArticlesByTopic,
  getCachedCms,
  getTerpopulerArticles,
} from "@/lib/news-service";

async function TopikContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cms = await getCachedCms();
  const { topic, items } = getArticlesByTopic(slug);
  const terpopuler = getTerpopulerArticles(5);

  return (
    <div className="warta-container py-5">
      <div className="warta-main-grid">
        <div className="min-w-0">
          <div className="mb-5 rounded-ui border border-rule border-l-4 border-l-accent bg-paper-2 p-4">
            <h1 className="text-2xl font-bold text-ink">{topic.title}</h1>
            <p className="mt-1 text-xs text-ink-2">{topic.subtitle}</p>
          </div>

          <div className="rounded-ui border border-rule bg-paper px-4">
            {items.map((art) => (
              <ArticleListCard key={art.id} article={art} showExcerpt />
            ))}
          </div>
        </div>

        <aside className="space-y-5">
          <SidebarAdSlot sizeLabel="300x250" />
          <TopikPilihanWidget topics={cms.topics} />
          <TerpopulerWidget articles={terpopuler} title="Terpopuler" />
        </aside>
      </div>
    </div>
  );
}

export default function TopikPage({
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
            <NginfoyukLoadingScreen fullscreen={false} label="Memuat topik pilihan…" />
          </div>
        }
      >
        <TopikContent params={params} />
      </Suspense>
    </div>
  );
}
