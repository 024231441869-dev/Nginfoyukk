import React, { Suspense } from "react";
import {
  getArticlesByChannel,
  getCachedCms,
  getDynamicChannelBySlug,
  getMostCommentedArticles,
  getTerpopulerArticles,
} from "@/lib/news-service";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { ChannelClientView } from "@/components/pages/ChannelClientView";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  MostCommentedWidget,
  SidebarAdSlot,
  TerpopulerWidget,
  TopikPilihanWidget,
} from "@/components/widgets/SidebarWidgets";

async function KanalContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cms = await getCachedCms();
  const channel = getDynamicChannelBySlug(slug);
  const { items } = getArticlesByChannel(slug, 1, 30);
  const terpopuler = getTerpopulerArticles(8, slug);
  const mostCommented = getMostCommentedArticles(4);

  return (
    <div className="warta-container py-5">
      <div className="warta-main-grid">
        <ChannelClientView channel={channel} articles={items} />

        <aside className="space-y-5">
          <SidebarAdSlot sizeLabel="300x250" />
          <TerpopulerWidget
            articles={terpopuler}
            title={`Terpopuler ${channel.name}`}
          />
          <TopikPilihanWidget topics={cms.topics} />
          <MostCommentedWidget articles={mostCommented} />
        </aside>
      </div>
    </div>
  );
}

export default function KanalPage({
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
            <NginfoyukLoadingScreen fullscreen={false} label="Memuat kanal berita…" />
          </div>
        }
      >
        <KanalContent params={params} />
      </Suspense>
    </div>
  );
}
