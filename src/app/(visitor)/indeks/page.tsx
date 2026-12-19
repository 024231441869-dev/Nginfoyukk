import React, { Suspense } from "react";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { IndeksClientView } from "@/components/pages/IndeksClientView";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  SidebarAdSlot,
  TerpopulerWidget,
} from "@/components/widgets/SidebarWidgets";
import {
  getCachedCms,
  getSortedLatestArticles,
  getTerpopulerArticles,
} from "@/lib/news-service";

export default async function IndeksPage() {
  const cms = await getCachedCms();
  const articles = getSortedLatestArticles();
  const terpopuler = getTerpopulerArticles(5);
  const filterChannels = cms.channels.filter(
    (c) => !["indeks", "galeri", "video"].includes(c.slug)
  );

  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <div className="warta-container py-5">
        <div className="warta-main-grid">
          <Suspense
            fallback={<NginfoyukLoadingScreen fullscreen={false} label="Memuat indeks berita…" />}
          >
            <IndeksClientView articles={articles} channels={filterChannels} />
          </Suspense>

          <aside className="space-y-5">
            <SidebarAdSlot sizeLabel="300x250" />
            <TerpopulerWidget articles={terpopuler} title="Terpopuler" />
          </aside>
        </div>
      </div>
    </div>
  );
}
