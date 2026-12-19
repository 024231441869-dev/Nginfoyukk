export type ThemeMode = "system" | "dark" | "light";

export interface AuthorProfile {
  id: string;
  name: string;
  initials: string;
  role: string;
  bio: string;
  avatarHue: number;
  isColumnist?: boolean;
  affiliation?: string;
}

export interface ChannelSubLink {
  label: string;
  slug: string;
  href: string;
}

export interface ChannelDefinition {
  slug: string;
  name: string;
  href: string;
  accentColor: string;
  badgeText?: string;
  inPrimaryNav?: boolean;
  inOverflowMenu?: boolean;
  description: string;
  subChannels: ChannelSubLink[];
}

export type TextAlignment = "left" | "center" | "right" | "justify";

export interface ArticleBlock {
  type: "paragraph" | "heading" | "quote" | "baca_juga" | "premium_callout";
  text: string;
  align?: TextAlignment;
  href?: string;
  label?: string;
  author?: string;
}

export interface ArticlePhoto {
  id: string;
  src: string;
  caption: string;
  credit: string;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  channelSlug: string;
  channelName: string;
  subChannel?: string;
  publishedAt: string; // ISO string
  publishedLabel: string; // e.g., "11/12/2026, 19:45 WIB"
  relativeTime: string; // e.g., "2 jam lalu"
  readMinutes: number;
  url: string;
  year: string;
  month: string;
  day: string;
  coverImage: string;
  coverCaption: string;
  coverCredit: string;
  videoUrl?: string;
  photos?: ArticlePhoto[];
  author: AuthorProfile;
  editorName: string;
  tags: string[];
  topicSlug?: string;
  topicTitle?: string;
  isHeadline?: boolean;
  isSorotan?: boolean;
  isPremium?: boolean;
  isKilas?: boolean;
  kilasSponsor?: string;
  isHoaxCheck?: boolean;
  hoaxVerdict?: "KLARIFIKASI" | "DISINFORMASI" | "FAKTA";
  views: number;
  likes: number;
  commentCount: number;
  recommendedGroup?: "untukmu" | "minat";
  pages: ArticleBlock[][];
}

export interface CommentReply {
  id: string;
  authorName: string;
  authorInitials: string;
  avatarHue: number;
  createdAtLabel: string;
  body: string;
  likes: number;
}

export interface ArticleComment {
  id: string;
  articleId: string;
  authorName: string;
  authorInitials: string;
  avatarHue: number;
  createdAtLabel: string;
  body: string;
  sticker?: string;
  likes: number;
  dislikes: number;
  replies: CommentReply[];
}

export interface CityLivingData {
  slug: string;
  name: string;
  weatherTempC: number;
  weatherCondition: string;
  weatherIcon: "sun" | "cloud-sun" | "rain" | "cloud";
  aqiScore: number;
  aqiCategory: string;
  aqiLevel: 0 | 1 | 2 | 3 | 4 | 5;
  pm25: number;
  prayerTimes: {
    subuh: string;
    dzuhur: string;
    ashar: string;
    maghrib: string;
    isya: string;
  };
}

export interface GoldTickerData {
  brand: string;
  pricePerGramLabel: string;
  priceNumeric: number;
  changeLabel: string;
  direction: "up" | "down" | "flat";
  updatedAt: string;
}

export interface LiveMatchData {
  id: string;
  league: string;
  homeTeam: string;
  homeShort: string;
  homeScore: number;
  awayTeam: string;
  awayShort: string;
  awayScore: number;
  statusLabel: string;
  state: "Ongoing" | "Upcoming" | "Completed";
  kickoffWib: string;
}

export interface TrafficIncident {
  id: string;
  category: "lalu_lintas" | "banjir" | "aksi_massa";
  label: string;
  title: string;
  location: string;
  timeLabel: string;
  url?: string;
}

export interface ShortClipItem {
  id: string;
  title: string;
  channelName: string;
  duration: string;
  viewsLabel: string;
  coverImage: string;
  videoUrl?: string;
  description: string;
  relatedArticleUrl: string;
}

export interface VideoItem {
  id: string;
  title: string;
  category: string;
  duration: string;
  publishedLabel: string;
  viewsLabel: string;
  coverImage: string;
  videoUrl?: string;
  summary: string;
  programName?: string;
}

export interface PodcastEpisode {
  id: string;
  showName: string;
  title: string;
  duration: string;
  publishedLabel: string;
  coverImage: string;
  videoUrl?: string;
  summary: string;
}

export interface KomikItem {
  id: string;
  title: string;
  genre: string;
  episodeLabel: string;
  coverImage: string;
  synopsis: string;
}

export interface GalleryAlbum {
  id: string;
  title: string;
  channelName: string;
  photographer: string;
  publishedLabel: string;
  coverImage: string;
  videoUrl?: string;
  description: string;
  photos: ArticlePhoto[];
}

export interface EventItem {
  id: string;
  title: string;
  dateLabel: string;
  location: string;
  category: string;
  coverImage: string;
  ctaLabel: string;
  description: string;
}

export interface StoreProduct {
  id: string;
  name: string;
  merchant: string;
  priceLabel: string;
  originalPriceLabel?: string;
  discountBadge?: string;
  coverImage: string;
  category: string;
  rating: string;
}

export interface NewsBriefIssue {
  id: string;
  category: string;
  headline: string;
  summary: string;
  articleUrl: string;
  updatedLabel: string;
}

export interface TopicSummary {
  slug: string;
  title: string;
  subtitle: string;
  articleCount: number;
}
