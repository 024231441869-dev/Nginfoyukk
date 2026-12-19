"use client";

import React, { createContext, useContext } from "react";
import { CHANNELS, TRENDING_TAGS } from "@/data/channels";
import { DEFAULT_AD_CONFIG, DEFAULT_SITE_CONFIG } from "@/lib/cms-defaults";
import {
  AdAndBannerConfig,
  SiteIdentityConfig,
  TrendingTagItem,
} from "@/types/cms";
import { ChannelDefinition } from "@/types/news";

export interface CmsContextValue {
  siteConfig: SiteIdentityConfig;
  adConfig: AdAndBannerConfig;
  channels: ChannelDefinition[];
  trendingTags: TrendingTagItem[];
}

const DEFAULT_CMS_CONTEXT: CmsContextValue = {
  siteConfig: DEFAULT_SITE_CONFIG,
  adConfig: DEFAULT_AD_CONFIG,
  channels: CHANNELS,
  trendingTags: TRENDING_TAGS,
};

const CmsContext = createContext<CmsContextValue>(DEFAULT_CMS_CONTEXT);

export function CmsProvider({
  initialValue,
  children,
}: {
  initialValue: CmsContextValue;
  children: React.ReactNode;
}) {
  return <CmsContext.Provider value={initialValue}>{children}</CmsContext.Provider>;
}

export function useCms(): CmsContextValue {
  return useContext(CmsContext);
}
