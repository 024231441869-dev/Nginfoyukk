import React, { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Play } from "lucide-react";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { ArticleDetailClient } from "@/components/article/ArticleDetailClient";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  SidebarAdSlot,
  TerpopulerWidget,
  TopikPilihanWidget,
} from "@/components/widgets/SidebarWidgets";
import {
  ensureOrganicCommentsForArticles,
  getCommentsForArticle,
  persistCommentsToCloud,
  syncCommentsFromCloud,
} from "@/lib/comments-store";
import {
  getArticleByIdOrSlug,
  getCachedCms,
  getRelatedArticles,
  getSortedLatestArticles,
  getTerpopulerArticles,
} from "@/lib/news-service";
import { EditorialImage } from "@/components/ui/EditorialImage";

async function ArticleContent({
  params,
}: {
  params: Promise<{ year: string; month: string; day: string; id: string; slug: string }>;
}) {
  const { id, slug } = await params;
  const cms = await getCachedCms();
  const article = getArticleByIdOrSlug(id, slug);
  if (!article) {
    notFound();
  }

  const related = getRelatedArticles(article, 4);
  const all = getSortedLatestArticles().filter((a) => a.id !== article.id);
  const untukMu = all.filter((a) => a.recommendedGroup === "untukmu").slice(0, 4);
  const terkiniLainnya = all.slice(0, 8);
  const terpopuler = getTerpopulerArticles(5);
  await syncCommentsFromCloud();
  if (ensureOrganicCommentsForArticles([article])) {
    await persistCommentsToCloud();
  }
  const comments = getCommentsForArticle(article.id);
  const highlightVideo = cms.videos[0] ?? null;

  return (
    <div className="warta-container py-5">
      <div className="warta-main-grid">
        <ArticleDetailClient
          article={article}
          related={related}
          untukMu={untukMu.length > 0 ? untukMu : all.slice(0, 4)}
          terkiniLainnya={terkiniLainnya}
          initialComments={comments}
        />

        <aside className="space-y-5">
          <SidebarAdSlot sizeLabel="300x250" />

          {highlightVideo ? (
            <section className="rounded-ui border border-rule bg-paper p-3.5">
              <div className="section-heading-rule">
                <h2 className="section-heading-title">Video Pilihan</h2>
                <Link href="/video" className="text-xs font-bold text-accent hover:underline">
                  Semua
                </Link>
              </div>
              <Link href={`/video?watch=${highlightVideo.id}`} className="group block">
                <div className="relative aspect-video overflow-hidden rounded-ui">
                  <EditorialImage src={highlightVideo.coverImage} alt={highlightVideo.title} />
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-video text-video-ink">
                      <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="num pointer-events-none absolute bottom-2 right-2 z-10 rounded-ui bg-masthead px-1.5 py-0.5 text-xs font-bold text-masthead-ink">
                    {highlightVideo.duration}
                  </span>
                </div>
                <p className="mt-2 text-xs font-bold leading-snug text-ink group-hover:text-accent">
                  {highlightVideo.title}
                </p>
              </Link>
            </section>
          ) : null}

          <TerpopulerWidget articles={terpopuler} title="Terpopuler" />
          <TopikPilihanWidget topics={cms.topics} />
        </aside>
      </div>
    </div>
  );
}

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ year: string; month: string; day: string; id: string; slug: string }>;
}) {
  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <Suspense
        fallback={
          <div className="warta-container py-12">
            <NginfoyukLoadingScreen fullscreen={false} label="Memuat artikel lengkap…" />
          </div>
        }
      >
        <ArticleContent params={params} />
      </Suspense>
    </div>
  );
}
