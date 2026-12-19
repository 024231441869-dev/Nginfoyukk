import React, { Suspense } from "react";
import { ActivityClientView } from "@/components/pages/ActivityClientView";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { getCachedCms } from "@/lib/news-service";

export default async function ActivityPage() {
  const cms = await getCachedCms();

  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <div className="warta-container py-6">
        <Suspense
          fallback={<NginfoyukLoadingScreen fullscreen={false} label="Memuat arsip pribadi…" />}
        >
          <ActivityClientView articles={cms.articles} />
        </Suspense>
      </div>
    </div>
  );
}
