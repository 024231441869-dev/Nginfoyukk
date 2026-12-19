import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { GaleriAlbumLightboxClient } from "@/components/pages/GaleriClientView";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import {
  SidebarAdSlot,
  TerpopulerWidget,
} from "@/components/widgets/SidebarWidgets";
import { getCachedCms, getTerpopulerArticles } from "@/lib/news-service";

async function GaleriDetailContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const cms = await getCachedCms();
  const album = cms.galleries.find((a) => a.id === id);
  if (!album) {
    notFound();
  }
  const terpopuler = getTerpopulerArticles(5);

  return (
    <div className="warta-container py-6">
      <div className="warta-main-grid">
        <GaleriAlbumLightboxClient album={album} />
        <aside className="space-y-5">
          <SidebarAdSlot sizeLabel="300x250" />
          <TerpopulerWidget articles={terpopuler} title="Terpopuler" />
        </aside>
      </div>
    </div>
  );
}

export default function GaleriDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <Suspense
        fallback={
          <div className="warta-container py-12">
            <NginfoyukLoadingScreen fullscreen={false} label="Memuat album foto…" />
          </div>
        }
      >
        <GaleriDetailContent params={params} />
      </Suspense>
    </div>
  );
}
