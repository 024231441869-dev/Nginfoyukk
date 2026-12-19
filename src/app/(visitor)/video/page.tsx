import React, { Suspense } from "react";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { VideoClientView } from "@/components/pages/VideoClientView";
import { NginfoyukLoadingScreen } from "@/components/ui/NginfoyukLoadingScreen";
import { getCachedCms } from "@/lib/news-service";

export default async function VideoPage() {
  const cms = await getCachedCms();

  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <div className="warta-container py-6">
        <Suspense
          fallback={<NginfoyukLoadingScreen fullscreen={false} label="Memuat pemutar video…" />}
        >
          <VideoClientView videos={cms.videos} clips={cms.shortClips} />
        </Suspense>
      </div>
    </div>
  );
}
