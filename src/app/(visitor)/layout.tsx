import React, { Suspense } from "react";
import { HeaderAndNav } from "@/components/layout/ChannelNav";
import { Footer, GlobalModals, StickyBottomAd } from "@/components/layout/Footer";

export default function VisitorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Suspense fallback={<div className="h-[104px] w-full bg-masthead" />}>
        <HeaderAndNav />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Footer />
      <StickyBottomAd />
      <GlobalModals />
    </>
  );
}
