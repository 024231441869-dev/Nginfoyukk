import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Radio_Canada, Radio_Canada_Big } from "next/font/google";
import "./globals.css";
import { CmsProvider } from "@/components/CmsContext";
import { ThemeProvider } from "@/components/ThemeProvider";
import { RouteTransitionLoader } from "@/components/layout/RouteTransitionLoader";
import { getCachedCms } from "@/lib/news-service";

const radioCanada = Radio_Canada({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-radio",
});

const radioCanadaBig = Radio_Canada_Big({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-radio-big",
});

export async function generateMetadata(): Promise<Metadata> {
  const cms = await getCachedCms();
  return {
    title: cms.siteConfig.siteTitle,
    description: cms.siteConfig.siteDescription,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cms = await getCachedCms();

  return (
    <html lang="id" className={`${radioCanada.variable} ${radioCanadaBig.variable}`}>
      <body suppressHydrationWarning className="theme-light min-h-screen flex flex-col">
        <ThemeProvider>
          <CmsProvider
            initialValue={{
              siteConfig: cms.siteConfig,
              adConfig: cms.adConfig,
              channels: cms.channels,
              trendingTags: cms.trendingTags,
            }}
          >
            <Suspense fallback={null}>
              <RouteTransitionLoader />
            </Suspense>
            {children}
          </CmsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
