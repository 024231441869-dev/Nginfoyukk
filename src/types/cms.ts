import {
  Article,
  ArticleComment,
  AuthorProfile,
  ChannelDefinition,
  CityLivingData,
  EventItem,
  GalleryAlbum,
  GoldTickerData,
  KomikItem,
  LiveMatchData,
  NewsBriefIssue,
  PodcastEpisode,
  ShortClipItem,
  StoreProduct,
  TopicSummary,
  TrafficIncident,
  VideoItem,
} from "@/types/news";

export interface SiteIdentityConfig {
  siteName: string;
  tagline: string;
  siteTitle: string;
  siteDescription: string;
  logoUrl: string;
  companyName: string;
  copyrightYear: string;
  certificationText: string;
  membershipName: string;
  appDownloadTitle: string;
  appDownloadDescription: string;
  storeTitle: string;
}

export interface AdAndBannerConfig {
  billboardEnabled: boolean;
  billboardTitle: string;
  billboardSubtitle: string;
  billboardBadge: string;
  billboardCtaLabel: string;
  promoStripEnabled: boolean;
  promoStripBadge: string;
  promoStripText: string;
  promoStripHref: string;
  sidebarPrimaryTitle: string;
  sidebarPrimaryDesc: string;
  sidebarPrimaryCta: string;
  sidebarArchiveTitle: string;
  sidebarArchiveDesc: string;
  sidebarArchiveCta: string;
  harianPremiumTitle: string;
  harianPremiumDesc: string;
  harianPremiumCta: string;
  newsletterLabel: string;
  newsletterTitle: string;
  newsletterDesc: string;
  newsletterCta: string;
  stickyBottomEnabled: boolean;
  stickyBottomBadge: string;
  stickyBottomText: string;
  stickyBottomBrand: string;
  stickyBottomCta: string;
}

export interface TrendingTagItem {
  label: string;
  slug: string;
}

export interface AdminMediaAsset {
  id: string;
  kind: "image" | "video";
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataBase64?: string;
  blobPathname?: string;
  url: string;
  createdAt: string;
}

export type AdminMediaAssetMeta = Omit<AdminMediaAsset, "dataBase64" | "blobPathname">;

export interface CmsSnapshot {
  updatedAt: string;
  engagementOrganicV1?: boolean;
  organicSeedV2?: boolean;
  organicSeedV3?: boolean;
  eventChannelV1?: boolean;
  siteConfig: SiteIdentityConfig;
  adConfig: AdAndBannerConfig;
  mediaAssets: AdminMediaAsset[];
  articles: Article[];
  columnists: AuthorProfile[];
  channels: ChannelDefinition[];
  trendingTags: TrendingTagItem[];
  topics: TopicSummary[];
  shortClips: ShortClipItem[];
  videos: VideoItem[];
  podcasts: PodcastEpisode[];
  komik: KomikItem[];
  galleries: GalleryAlbum[];
  events: EventItem[];
  products: StoreProduct[];
  livingCities: CityLivingData[];
  goldTicker: GoldTickerData;
  liveMatches: LiveMatchData[];
  trafficIncidents: TrafficIncident[];
  newsUpdateIssues: NewsBriefIssue[];
}

export interface AdminOverviewStats {
  totalArticles: number;
  headlineArticles: number;
  sorotanArticles: number;
  hoaxCheckArticles: number;
  totalChannels: number;
  totalVideos: number;
  totalClips: number;
  totalGalleries: number;
  totalEvents: number;
  totalProducts: number;
  totalComments: number;
  updatedAt: string;
  commentsPreview?: ArticleComment[];
}
