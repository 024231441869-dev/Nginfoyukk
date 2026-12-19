import React from "react";
import { BillboardAd } from "@/components/layout/BillboardAd";
import { GaleriGridClient } from "@/components/pages/GaleriClientView";
import { getCachedCms } from "@/lib/news-service";

export default async function GaleriPage() {
  const cms = await getCachedCms();

  return (
    <div className="bg-paper text-ink">
      <BillboardAd />
      <div className="warta-container py-6">
        <GaleriGridClient albums={cms.galleries} />
      </div>
    </div>
  );
}
