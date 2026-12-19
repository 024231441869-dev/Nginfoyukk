import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { del as delBlob, get as getBlob, put as putBlob } from "@vercel/blob";
import { Redis } from "@upstash/redis";
import { ARTICLES, COLUMNISTS } from "@/data/articles";
import { CHANNELS, TOPICS, TRENDING_TAGS } from "@/data/channels";
import {
  EVENT_ITEMS,
  GALLERY_ALBUMS,
  KOMIK_ITEMS,
  PODCAST_EPISODES,
  SHORT_CLIPS,
  STORE_PRODUCTS,
  VIDEO_ITEMS,
} from "@/data/media";
import {
  GOLD_TICKER,
  LIVE_MATCHES,
  LIVING_CITIES,
  NEWS_UPDATE_ISSUES,
  TRAFFIC_INCIDENTS,
} from "@/data/widgets";
import { DEFAULT_AD_CONFIG, DEFAULT_SITE_CONFIG } from "@/lib/cms-defaults";
import { getCloudflareCmsKv, isCloudflareCmsKvDetected } from "@/lib/cloudflare-kv";
import { generateOrganicMetrics } from "@/lib/organic-seed";
import {
  AdAndBannerConfig,
  AdminMediaAsset,
  AdminMediaAssetMeta,
  CmsSnapshot,
  SiteIdentityConfig,
  TrendingTagItem,
} from "@/types/cms";
import {
  Article,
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

const EVENT_CHANNEL_DEF: ChannelDefinition = {
  slug: "event",
  name: "Event",
  href: "/kanal/event",
  accentColor: "var(--color-accent)",
  description: "Agenda acara, festival, pameran, dan kegiatan komunitas Nusantara.",
  inPrimaryNav: true,
  subChannels: [
    { label: "Agenda & Festival", slug: "event", href: "/kanal/event" },
    { label: "Indeks Event", slug: "indeks", href: "/indeks?site=event" },
  ],
};

function createDefaultSnapshot(): CmsSnapshot {
  return {
    updatedAt: new Date().toISOString(),
    engagementOrganicV1: true,
    organicSeedV2: true,
    organicSeedV3: true,
    eventChannelV1: true,
    siteConfig: structuredClone(DEFAULT_SITE_CONFIG),
    adConfig: structuredClone(DEFAULT_AD_CONFIG),
    mediaAssets: [],
    articles: structuredClone(ARTICLES),
    columnists: structuredClone(COLUMNISTS),
    channels: structuredClone(CHANNELS),
    trendingTags: structuredClone(TRENDING_TAGS),
    topics: structuredClone(TOPICS),
    shortClips: structuredClone(SHORT_CLIPS),
    videos: structuredClone(VIDEO_ITEMS),
    podcasts: structuredClone(PODCAST_EPISODES),
    komik: structuredClone(KOMIK_ITEMS),
    galleries: structuredClone(GALLERY_ALBUMS),
    events: structuredClone(EVENT_ITEMS),
    products: structuredClone(STORE_PRODUCTS),
    livingCities: structuredClone(LIVING_CITIES),
    goldTicker: structuredClone(GOLD_TICKER),
    liveMatches: structuredClone(LIVE_MATCHES),
    trafficIncidents: structuredClone(TRAFFIC_INCIDENTS),
    newsUpdateIssues: structuredClone(NEWS_UPDATE_ISSUES),
  };
}

declare global {
  var __nginfoyukCmsStore: CmsSnapshot | undefined;
  var __nginfoyukCmsLastSyncAt: number | undefined;
  var __nginfoyukCmsSyncPromise: Promise<CmsSnapshot> | undefined;
  var __nginfoyukRedisClient: Redis | null | undefined;
}

const CMS_REDIS_KEY = "nginfoyuk:cms:snapshot:v1";
const CMS_BLOB_PATH = "cms/nginfoyuk-cms.json";

function getRedisCredentials(): { url: string; token: string } | null {
  const url =
    process.env.UPSTASH_REDIS_REST_URL?.trim() ||
    process.env.KV_REST_API_URL?.trim();
  const token =
    process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ||
    process.env.KV_REST_API_TOKEN?.trim();
  if (!url || !token) return null;
  return { url, token };
}

function isBlobConfigured(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function getCloudCmsProvider():
  | "Cloudflare KV"
  | "Upstash Redis"
  | "Vercel Blob"
  | "Local File (.data)" {
  if (isCloudflareCmsKvDetected()) return "Cloudflare KV";
  if (getRedisCredentials() !== null) return "Upstash Redis";
  if (isBlobConfigured()) return "Vercel Blob";
  return "Local File (.data)";
}

export function isCloudCmsConfigured(): boolean {
  return isCloudflareCmsKvDetected() || getRedisCredentials() !== null || isBlobConfigured();
}

function getRedisClient(): Redis | null {
  if (globalThis.__nginfoyukRedisClient !== undefined) {
    return globalThis.__nginfoyukRedisClient;
  }
  const creds = getRedisCredentials();
  if (!creds) {
    globalThis.__nginfoyukRedisClient = null;
    return null;
  }
  globalThis.__nginfoyukRedisClient = new Redis({
    url: creds.url,
    token: creds.token,
  });
  return globalThis.__nginfoyukRedisClient;
}

function normalizeSnapshot(parsed: Partial<CmsSnapshot>): CmsSnapshot {
  const rawArticles = Array.isArray(parsed.articles)
    ? parsed.articles
    : structuredClone(ARTICLES);
  const articles = parsed.organicSeedV3
    ? rawArticles
    : rawArticles.map((a) => {
        const organic = generateOrganicMetrics(`${a.id}:${a.title}`);
        return {
          ...a,
          views: organic.views,
          likes: organic.likes,
          commentCount: Math.max(a.commentCount ?? 0, organic.commentCount),
        };
      });

  const rawChannels = Array.isArray(parsed.channels)
    ? parsed.channels
    : structuredClone(CHANNELS);
  const channels = parsed.eventChannelV1
    ? rawChannels
    : rawChannels.some((c) => c.slug === "event")
      ? rawChannels.map((c) =>
          c.slug === "event" ? { ...c, inPrimaryNav: true } : c
        )
      : [...rawChannels, structuredClone(EVENT_CHANNEL_DEF)];

  return {
    updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    engagementOrganicV1: true,
    organicSeedV2: true,
    organicSeedV3: true,
    eventChannelV1: true,
    siteConfig: { ...DEFAULT_SITE_CONFIG, ...(parsed.siteConfig ?? {}) },
    adConfig: { ...DEFAULT_AD_CONFIG, ...(parsed.adConfig ?? {}) },
    mediaAssets: Array.isArray(parsed.mediaAssets)
      ? parsed.mediaAssets.map((a) => ({
          ...a,
          kind: a.kind ?? (a.mimeType?.startsWith("video/") ? "video" : "image"),
        }))
      : [],
    articles,
    columnists: Array.isArray(parsed.columnists)
      ? parsed.columnists
      : structuredClone(COLUMNISTS),
    channels,
    trendingTags: Array.isArray(parsed.trendingTags)
      ? parsed.trendingTags
      : structuredClone(TRENDING_TAGS),
    topics: Array.isArray(parsed.topics) ? parsed.topics : structuredClone(TOPICS),
    shortClips: Array.isArray(parsed.shortClips)
      ? parsed.shortClips
      : structuredClone(SHORT_CLIPS),
    videos: Array.isArray(parsed.videos) ? parsed.videos : structuredClone(VIDEO_ITEMS),
    podcasts: Array.isArray(parsed.podcasts)
      ? parsed.podcasts
      : structuredClone(PODCAST_EPISODES),
    komik: Array.isArray(parsed.komik) ? parsed.komik : structuredClone(KOMIK_ITEMS),
    galleries: Array.isArray(parsed.galleries)
      ? parsed.galleries
      : structuredClone(GALLERY_ALBUMS),
    events: Array.isArray(parsed.events) ? parsed.events : structuredClone(EVENT_ITEMS),
    products: Array.isArray(parsed.products)
      ? parsed.products
      : structuredClone(STORE_PRODUCTS),
    livingCities: Array.isArray(parsed.livingCities)
      ? parsed.livingCities
      : structuredClone(LIVING_CITIES),
    goldTicker: parsed.goldTicker ?? structuredClone(GOLD_TICKER),
    liveMatches: Array.isArray(parsed.liveMatches)
      ? parsed.liveMatches
      : structuredClone(LIVE_MATCHES),
    trafficIncidents: Array.isArray(parsed.trafficIncidents)
      ? parsed.trafficIncidents
      : structuredClone(TRAFFIC_INCIDENTS),
    newsUpdateIssues: Array.isArray(parsed.newsUpdateIssues)
      ? parsed.newsUpdateIssues
      : structuredClone(NEWS_UPDATE_ISSUES),
  };
}

function getStoragePaths(): string[] {
  return [
    path.join(process.cwd(), ".data", "nginfoyuk-cms.json"),
    path.join(os.tmpdir(), "nginfoyuk-cms.json"),
  ];
}

function loadPersistedSnapshot(): CmsSnapshot {
  for (const filePath of getStoragePaths()) {
    try {
      if (fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
        const raw = fs.readFileSync(/*turbopackIgnore: true*/ filePath, "utf8");
        const parsed = JSON.parse(raw) as Partial<CmsSnapshot>;
        return normalizeSnapshot(parsed);
      }
    } catch {
      // fall through to next storage path or defaults
    }
  }
  return createDefaultSnapshot();
}

function persistSnapshot(snapshot: CmsSnapshot): void {
  snapshot.updatedAt = new Date().toISOString();
  const json = JSON.stringify(snapshot, null, 2);
  for (const filePath of getStoragePaths()) {
    try {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, json, "utf8");
      return;
    } catch {
      // try /tmp when project directory is read-only (e.g. serverless Vercel)
    }
  }
}

export function getCmsSnapshot(): CmsSnapshot {
  if (!globalThis.__nginfoyukCmsStore) {
    globalThis.__nginfoyukCmsStore = loadPersistedSnapshot();
  }
  return globalThis.__nginfoyukCmsStore;
}

export function hydrateMemoryCmsSnapshot(snapshot: CmsSnapshot): void {
  globalThis.__nginfoyukCmsStore = snapshot;
}

const CMS_ISOLATE_TTL_MS = 30_000;

/**
 * Loads the latest CMS snapshot from Cloudflare KV, Upstash Redis, or Vercel Blob when configured,
 * seeding cloud storage from local/default data on first run.
 */
export async function syncCmsFromCloud(force = false): Promise<CmsSnapshot> {
  const now = Date.now();
  if (
    !force &&
    globalThis.__nginfoyukCmsStore &&
    globalThis.__nginfoyukCmsLastSyncAt &&
    now - globalThis.__nginfoyukCmsLastSyncAt < CMS_ISOLATE_TTL_MS
  ) {
    return globalThis.__nginfoyukCmsStore;
  }

  if (globalThis.__nginfoyukCmsSyncPromise) {
    return globalThis.__nginfoyukCmsSyncPromise;
  }

  const run = async (): Promise<CmsSnapshot> => {
    const cfKv = await getCloudflareCmsKv();
    if (cfKv) {
      try {
        const remote = (await cfKv.get(CMS_REDIS_KEY, "json")) as Partial<CmsSnapshot> | null;
        if (remote && typeof remote === "object") {
          const normalized = normalizeSnapshot(remote);
          globalThis.__nginfoyukCmsStore = normalized;
          globalThis.__nginfoyukCmsLastSyncAt = Date.now();

          const smallInlineAssets = normalized.mediaAssets.filter(
            (a) => Boolean(a.dataBase64) && (a.dataBase64?.length ?? 0) <= 400_000
          );
          const needsMigration =
            !remote.organicSeedV3 || !remote.eventChannelV1 || smallInlineAssets.length > 0;

          if (needsMigration) {
            try {
              for (const asset of smallInlineAssets) {
                if (asset.dataBase64) {
                  const bytes = Uint8Array.from(Buffer.from(asset.dataBase64, "base64"));
                  await cfKv.put(`nginfoyuk:asset:${asset.id}`, bytes);
                  delete asset.dataBase64;
                }
              }
              await cfKv.put(CMS_REDIS_KEY, JSON.stringify(normalized));
            } catch {
              // Ignore transient KV write limits during background migration
            }
          }
          return normalized;
        }
        const seed = getCmsSnapshot();
        globalThis.__nginfoyukCmsLastSyncAt = Date.now();
        try {
          await cfKv.put(CMS_REDIS_KEY, JSON.stringify(seed));
        } catch {
          // Ignore KV write limit on seed
        }
        return seed;
      } catch {
        return getCmsSnapshot();
      }
    }

  const redis = getRedisClient();
  if (redis) {
    try {
      const remote = await redis.get<Partial<CmsSnapshot>>(CMS_REDIS_KEY);
      if (remote && typeof remote === "object") {
        const needsMigration = !remote.organicSeedV3 || !remote.eventChannelV1;
        const normalized = normalizeSnapshot(remote);
        globalThis.__nginfoyukCmsStore = normalized;
        if (needsMigration) {
          await redis.set(CMS_REDIS_KEY, normalized);
        }
        return normalized;
      }
      const seed = getCmsSnapshot();
      await redis.set(CMS_REDIS_KEY, seed);
      return seed;
    } catch {
      return getCmsSnapshot();
    }
  }

  if (isBlobConfigured()) {
    try {
      const result = await getBlob(CMS_BLOB_PATH, {
        access: "private",
        useCache: false,
      });
      if (result && result.statusCode === 200 && result.stream) {
        const text = await new Response(result.stream).text();
        const parsed = JSON.parse(text) as Partial<CmsSnapshot>;
        const needsMigration = !parsed.organicSeedV3 || !parsed.eventChannelV1;
        const normalized = normalizeSnapshot(parsed);
        globalThis.__nginfoyukCmsStore = normalized;
        if (needsMigration) {
          await putBlob(CMS_BLOB_PATH, JSON.stringify(normalized, null, 2), {
            access: "private",
            allowOverwrite: true,
            addRandomSuffix: false,
            contentType: "application/json",
          });
        }
        return normalized;
      }
    } catch {
      // Blob not yet created or transient error; seed below if possible
    }
    try {
      const seed = getCmsSnapshot();
      await putBlob(CMS_BLOB_PATH, JSON.stringify(seed, null, 2), {
        access: "private",
        allowOverwrite: true,
        addRandomSuffix: false,
        contentType: "application/json",
      });
      return seed;
    } catch {
      return getCmsSnapshot();
    }
  }

  return getCmsSnapshot();
  };

  globalThis.__nginfoyukCmsSyncPromise = run().finally(() => {
    globalThis.__nginfoyukCmsSyncPromise = undefined;
  });
  return globalThis.__nginfoyukCmsSyncPromise;
}

/**
 * Persists the current in-memory CMS snapshot to Cloudflare KV, Upstash Redis, or Vercel Blob.
 */
export async function persistCmsToCloud(): Promise<void> {
  const store = getCmsSnapshot();
  globalThis.__nginfoyukCmsLastSyncAt = Date.now();
  const cfKv = await getCloudflareCmsKv();
  if (cfKv) {
    await cfKv.put(CMS_REDIS_KEY, JSON.stringify(store));
    return;
  }
  const redis = getRedisClient();
  if (redis) {
    await redis.set(CMS_REDIS_KEY, store);
    return;
  }
  if (isBlobConfigured()) {
    await putBlob(CMS_BLOB_PATH, JSON.stringify(store, null, 2), {
      access: "private",
      allowOverwrite: true,
      addRandomSuffix: false,
      contentType: "application/json",
    });
  }
}

export function isSafeAppUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function cleanText(value: unknown, maxLen: number, fallback = ""): string {
  if (typeof value !== "string") return fallback;
  return value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLen) || fallback;
}

export function updateSiteAndAdConfig(patch: {
  siteConfig?: Partial<SiteIdentityConfig>;
  adConfig?: Partial<AdAndBannerConfig>;
}): CmsSnapshot {
  const store = getCmsSnapshot();
  if (patch.siteConfig) {
    const s = patch.siteConfig;
    if (s.siteName !== undefined) store.siteConfig.siteName = cleanText(s.siteName, 40, store.siteConfig.siteName);
    if (s.tagline !== undefined) store.siteConfig.tagline = cleanText(s.tagline, 80, store.siteConfig.tagline);
    if (s.siteTitle !== undefined) store.siteConfig.siteTitle = cleanText(s.siteTitle, 140, store.siteConfig.siteTitle);
    if (s.siteDescription !== undefined) store.siteConfig.siteDescription = cleanText(s.siteDescription, 280, store.siteConfig.siteDescription);
    if (s.logoUrl !== undefined && isSafeAppUrl(s.logoUrl)) store.siteConfig.logoUrl = s.logoUrl.trim();
    if (s.companyName !== undefined) store.siteConfig.companyName = cleanText(s.companyName, 80, store.siteConfig.companyName);
    if (s.copyrightYear !== undefined) store.siteConfig.copyrightYear = cleanText(s.copyrightYear, 12, store.siteConfig.copyrightYear);
    if (s.certificationText !== undefined) store.siteConfig.certificationText = cleanText(s.certificationText, 120, store.siteConfig.certificationText);
    if (s.membershipName !== undefined) store.siteConfig.membershipName = cleanText(s.membershipName, 40, store.siteConfig.membershipName);
    if (s.appDownloadTitle !== undefined) store.siteConfig.appDownloadTitle = cleanText(s.appDownloadTitle, 80, store.siteConfig.appDownloadTitle);
    if (s.appDownloadDescription !== undefined) store.siteConfig.appDownloadDescription = cleanText(s.appDownloadDescription, 180, store.siteConfig.appDownloadDescription);
    if (s.storeTitle !== undefined) store.siteConfig.storeTitle = cleanText(s.storeTitle, 60, store.siteConfig.storeTitle);
  }
  if (patch.adConfig) {
    const a = patch.adConfig;
    if (typeof a.billboardEnabled === "boolean") store.adConfig.billboardEnabled = a.billboardEnabled;
    if (a.billboardTitle !== undefined) store.adConfig.billboardTitle = cleanText(a.billboardTitle, 120, store.adConfig.billboardTitle);
    if (a.billboardSubtitle !== undefined) store.adConfig.billboardSubtitle = cleanText(a.billboardSubtitle, 200, store.adConfig.billboardSubtitle);
    if (a.billboardBadge !== undefined) store.adConfig.billboardBadge = cleanText(a.billboardBadge, 40, store.adConfig.billboardBadge);
    if (a.billboardCtaLabel !== undefined) store.adConfig.billboardCtaLabel = cleanText(a.billboardCtaLabel, 40, store.adConfig.billboardCtaLabel);
    if (typeof a.promoStripEnabled === "boolean") store.adConfig.promoStripEnabled = a.promoStripEnabled;
    if (a.promoStripBadge !== undefined) store.adConfig.promoStripBadge = cleanText(a.promoStripBadge, 30, store.adConfig.promoStripBadge);
    if (a.promoStripText !== undefined) store.adConfig.promoStripText = cleanText(a.promoStripText, 160, store.adConfig.promoStripText);
    if (a.promoStripHref !== undefined && isSafeAppUrl(a.promoStripHref)) store.adConfig.promoStripHref = a.promoStripHref.trim();
    if (a.sidebarPrimaryTitle !== undefined) store.adConfig.sidebarPrimaryTitle = cleanText(a.sidebarPrimaryTitle, 100, store.adConfig.sidebarPrimaryTitle);
    if (a.sidebarPrimaryDesc !== undefined) store.adConfig.sidebarPrimaryDesc = cleanText(a.sidebarPrimaryDesc, 180, store.adConfig.sidebarPrimaryDesc);
    if (a.sidebarPrimaryCta !== undefined) store.adConfig.sidebarPrimaryCta = cleanText(a.sidebarPrimaryCta, 40, store.adConfig.sidebarPrimaryCta);
    if (a.sidebarArchiveTitle !== undefined) store.adConfig.sidebarArchiveTitle = cleanText(a.sidebarArchiveTitle, 100, store.adConfig.sidebarArchiveTitle);
    if (a.sidebarArchiveDesc !== undefined) store.adConfig.sidebarArchiveDesc = cleanText(a.sidebarArchiveDesc, 180, store.adConfig.sidebarArchiveDesc);
    if (a.sidebarArchiveCta !== undefined) store.adConfig.sidebarArchiveCta = cleanText(a.sidebarArchiveCta, 40, store.adConfig.sidebarArchiveCta);
    if (a.harianPremiumTitle !== undefined) store.adConfig.harianPremiumTitle = cleanText(a.harianPremiumTitle, 60, store.adConfig.harianPremiumTitle);
    if (a.harianPremiumDesc !== undefined) store.adConfig.harianPremiumDesc = cleanText(a.harianPremiumDesc, 200, store.adConfig.harianPremiumDesc);
    if (a.harianPremiumCta !== undefined) store.adConfig.harianPremiumCta = cleanText(a.harianPremiumCta, 40, store.adConfig.harianPremiumCta);
    if (a.newsletterLabel !== undefined) store.adConfig.newsletterLabel = cleanText(a.newsletterLabel, 60, store.adConfig.newsletterLabel);
    if (a.newsletterTitle !== undefined) store.adConfig.newsletterTitle = cleanText(a.newsletterTitle, 120, store.adConfig.newsletterTitle);
    if (a.newsletterDesc !== undefined) store.adConfig.newsletterDesc = cleanText(a.newsletterDesc, 200, store.adConfig.newsletterDesc);
    if (a.newsletterCta !== undefined) store.adConfig.newsletterCta = cleanText(a.newsletterCta, 40, store.adConfig.newsletterCta);
    if (typeof a.stickyBottomEnabled === "boolean") store.adConfig.stickyBottomEnabled = a.stickyBottomEnabled;
    if (a.stickyBottomBadge !== undefined) store.adConfig.stickyBottomBadge = cleanText(a.stickyBottomBadge, 24, store.adConfig.stickyBottomBadge);
    if (a.stickyBottomText !== undefined) store.adConfig.stickyBottomText = cleanText(a.stickyBottomText, 140, store.adConfig.stickyBottomText);
    if (a.stickyBottomBrand !== undefined) store.adConfig.stickyBottomBrand = cleanText(a.stickyBottomBrand, 40, store.adConfig.stickyBottomBrand);
    if (a.stickyBottomCta !== undefined) store.adConfig.stickyBottomCta = cleanText(a.stickyBottomCta, 32, store.adConfig.stickyBottomCta);
  }
  persistSnapshot(store);
  return store;
}

export function upsertArticleInStore(input: Partial<Article> & { title: string }): Article {
  const store = getCmsSnapshot();
  const id = cleanText(input.id, 64) || String(Date.now()).slice(-6);
  const title = cleanText(input.title, 180, "Artikel Baru Nginfoyuk");
  const slug =
    cleanText(input.slug, 140) ||
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

  const existingIdx = store.articles.findIndex((a) => a.id === id);
  const existing = existingIdx >= 0 ? store.articles[existingIdx] : undefined;

  const channelSlug = cleanText(input.channelSlug, 40, existing?.channelSlug ?? "nasional");
  const matchedChannel = store.channels.find((c) => c.slug === channelSlug);
  const channelName =
    cleanText(input.channelName, 40) || matchedChannel?.name || existing?.channelName || "Nasional";

  const now = new Date();
  const year = existing?.year ?? String(now.getFullYear());
  const month = existing?.month ?? String(now.getMonth() + 1).padStart(2, "0");
  const day = existing?.day ?? String(now.getDate()).padStart(2, "0");

  const organicDefaults = existing ? null : generateOrganicMetrics(`${id}:${title}`);

  const nextArticle: Article = {
    id,
    slug,
    title,
    excerpt: cleanText(input.excerpt, 360, existing?.excerpt ?? title),
    channelSlug,
    channelName,
    subChannel: cleanText(input.subChannel, 60) || existing?.subChannel,
    publishedAt: input.publishedAt ?? existing?.publishedAt ?? now.toISOString(),
    publishedLabel: cleanText(input.publishedLabel, 60) || existing?.publishedLabel || `${day}/${month}/${year}, 09:00 WIB`,
    relativeTime: cleanText(input.relativeTime, 40) || existing?.relativeTime || "Baru saja",
    readMinutes: Math.max(1, Math.min(45, Number(input.readMinutes ?? existing?.readMinutes ?? 3))),
    url: `/read/${year}/${month}/${day}/${id}/${slug}`,
    year,
    month,
    day,
    coverImage:
      input.coverImage && isSafeAppUrl(input.coverImage)
        ? input.coverImage.trim()
        : existing?.coverImage ?? "/images/editorial/nasional-transit.jpg",
    coverCaption: cleanText(input.coverCaption, 240, existing?.coverCaption ?? title),
    coverCredit: cleanText(input.coverCredit, 120, existing?.coverCredit ?? "Nginfoyuk / Redaksi"),
    videoUrl:
      input.videoUrl === ""
        ? undefined
        : input.videoUrl && isSafeAppUrl(input.videoUrl)
          ? input.videoUrl.trim()
          : existing?.videoUrl,
    photos: input.photos ?? existing?.photos,
    author: input.author ?? existing?.author ?? {
      id: "auth-redaksi",
      name: "Meja Redaksi Nginfoyuk",
      initials: "MR",
      role: "Jurnalis Redaksi",
      bio: "Tim liputan harian desk redaksi Nginfoyuk.",
      avatarHue: 220,
    },
    editorName: cleanText(input.editorName, 80, existing?.editorName ?? "Editor Nginfoyuk"),
    tags:
      Array.isArray(input.tags) && input.tags.length > 0
        ? input.tags.map((t) => cleanText(t, 40)).filter(Boolean).slice(0, 8)
        : existing?.tags ?? [channelName, "Nginfoyuk"],
    topicSlug: input.topicSlug ?? existing?.topicSlug,
    topicTitle: input.topicTitle ?? existing?.topicTitle,
    isHeadline: typeof input.isHeadline === "boolean" ? input.isHeadline : Boolean(existing?.isHeadline),
    isSorotan: typeof input.isSorotan === "boolean" ? input.isSorotan : Boolean(existing?.isSorotan),
    isPremium: typeof input.isPremium === "boolean" ? input.isPremium : Boolean(existing?.isPremium),
    isKilas: typeof input.isKilas === "boolean" ? input.isKilas : Boolean(existing?.isKilas),
    kilasSponsor: cleanText(input.kilasSponsor, 60) || existing?.kilasSponsor,
    isHoaxCheck: typeof input.isHoaxCheck === "boolean" ? input.isHoaxCheck : Boolean(existing?.isHoaxCheck),
    hoaxVerdict: input.hoaxVerdict ?? existing?.hoaxVerdict,
    views: Math.max(0, Number(input.views ?? existing?.views ?? organicDefaults?.views ?? 14)),
    likes: Math.max(0, Number(input.likes ?? existing?.likes ?? organicDefaults?.likes ?? 11)),
    commentCount: Math.max(
      0,
      Number(input.commentCount ?? existing?.commentCount ?? organicDefaults?.commentCount ?? 1)
    ),
    recommendedGroup: input.recommendedGroup ?? existing?.recommendedGroup ?? "untukmu",
    pages:
      Array.isArray(input.pages) && input.pages.length > 0
        ? input.pages
        : existing?.pages ?? [
            [
              {
                type: "paragraph",
                text: `JAKARTA, Nginfoyuk – ${cleanText(input.excerpt, 360, title)}`,
              },
            ],
          ],
  };

  if (existingIdx >= 0) {
    store.articles[existingIdx] = nextArticle;
  } else {
    store.articles.unshift(nextArticle);
  }
  persistSnapshot(store);
  return nextArticle;
}

export function deleteArticleFromStore(id: string): boolean {
  const store = getCmsSnapshot();
  const prevLen = store.articles.length;
  store.articles = store.articles.filter((a) => a.id !== id);
  if (store.articles.length !== prevLen) {
    persistSnapshot(store);
    return true;
  }
  return false;
}

export function incrementArticleEngagement(
  articleId: string,
  action: "view" | "like" | "unlike" | "comment"
): { views: number; likes: number; commentCount: number } | null {
  const store = getCmsSnapshot();
  const article = store.articles.find((a) => a.id === articleId);
  if (!article) return null;

  if (action === "view") {
    article.views = Math.max(0, (article.views ?? 0) + 1);
  } else if (action === "like") {
    article.likes = Math.max(0, (article.likes ?? 0) + 1);
  } else if (action === "unlike") {
    article.likes = Math.max(0, (article.likes ?? 0) - 1);
  } else if (action === "comment") {
    article.commentCount = Math.max(0, (article.commentCount ?? 0) + 1);
  }

  persistSnapshot(store);
  return {
    views: article.views,
    likes: article.likes,
    commentCount: article.commentCount,
  };
}

export function resetAllArticleEngagement(): void {
  const store = getCmsSnapshot();
  store.articles = store.articles.map((a) => ({
    ...a,
    views: 0,
    likes: 0,
    commentCount: 0,
  }));
  persistSnapshot(store);
}

export function upsertChannelInStore(input: ChannelDefinition): ChannelDefinition {
  const store = getCmsSnapshot();
  const slug = cleanText(input.slug, 40)
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "");
  const cleanChannel: ChannelDefinition = {
    slug: slug || `kanal-${Date.now().toString().slice(-4)}`,
    name: cleanText(input.name, 40, "Kanal Baru"),
    href: isSafeAppUrl(input.href) ? input.href.trim() : `/kanal/${slug}`,
    accentColor: cleanText(input.accentColor, 60, "var(--color-accent)"),
    badgeText: cleanText(input.badgeText, 20) || undefined,
    inPrimaryNav: Boolean(input.inPrimaryNav),
    inOverflowMenu: Boolean(input.inOverflowMenu),
    description: cleanText(input.description, 200, "Liputan terkini kanal Nginfoyuk."),
    subChannels: Array.isArray(input.subChannels) ? input.subChannels.slice(0, 10) : [],
  };

  const idx = store.channels.findIndex((c) => c.slug === cleanChannel.slug);
  if (idx >= 0) {
    store.channels[idx] = cleanChannel;
  } else {
    store.channels.push(cleanChannel);
  }
  persistSnapshot(store);
  return cleanChannel;
}

export function deleteChannelFromStore(slug: string): boolean {
  const store = getCmsSnapshot();
  const prevLen = store.channels.length;
  store.channels = store.channels.filter((c) => c.slug !== slug);
  if (store.channels.length !== prevLen) {
    persistSnapshot(store);
    return true;
  }
  return false;
}

export function updateTrendingAndTopics(payload: {
  trendingTags?: TrendingTagItem[];
  topics?: TopicSummary[];
}): CmsSnapshot {
  const store = getCmsSnapshot();
  if (Array.isArray(payload.trendingTags)) {
    store.trendingTags = payload.trendingTags
      .map((t) => ({
        label: cleanText(t.label, 50),
        slug: cleanText(t.slug, 60)
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, "-"),
      }))
      .filter((t) => t.label && t.slug)
      .slice(0, 20);
  }
  if (Array.isArray(payload.topics)) {
    store.topics = payload.topics
      .map((tp) => ({
        slug: cleanText(tp.slug, 60),
        title: cleanText(tp.title, 100),
        subtitle: cleanText(tp.subtitle, 220),
        articleCount: Math.max(1, Number(tp.articleCount) || 1),
      }))
      .filter((tp) => tp.slug && tp.title)
      .slice(0, 12);
  }
  persistSnapshot(store);
  return store;
}

export function updateMediaAndCommerce(payload: {
  shortClips?: ShortClipItem[];
  videos?: VideoItem[];
  podcasts?: PodcastEpisode[];
  komik?: KomikItem[];
  galleries?: GalleryAlbum[];
  events?: EventItem[];
  products?: StoreProduct[];
}): CmsSnapshot {
  const store = getCmsSnapshot();
  if (Array.isArray(payload.shortClips)) store.shortClips = payload.shortClips.slice(0, 24);
  if (Array.isArray(payload.videos)) store.videos = payload.videos.slice(0, 24);
  if (Array.isArray(payload.podcasts)) store.podcasts = payload.podcasts.slice(0, 24);
  if (Array.isArray(payload.komik)) store.komik = payload.komik.slice(0, 24);
  if (Array.isArray(payload.galleries)) store.galleries = payload.galleries.slice(0, 24);
  if (Array.isArray(payload.events)) store.events = payload.events.slice(0, 24);
  if (Array.isArray(payload.products)) store.products = payload.products.slice(0, 24);
  persistSnapshot(store);
  return store;
}

export function updateLivingAndBriefs(payload: {
  goldTicker?: GoldTickerData;
  livingCities?: CityLivingData[];
  liveMatches?: LiveMatchData[];
  trafficIncidents?: TrafficIncident[];
  newsUpdateIssues?: NewsBriefIssue[];
}): CmsSnapshot {
  const store = getCmsSnapshot();
  if (payload.goldTicker) store.goldTicker = payload.goldTicker;
  if (Array.isArray(payload.livingCities) && payload.livingCities.length > 0) {
    store.livingCities = payload.livingCities.slice(0, 15);
  }
  if (Array.isArray(payload.liveMatches) && payload.liveMatches.length > 0) {
    store.liveMatches = payload.liveMatches.slice(0, 12);
  }
  if (Array.isArray(payload.trafficIncidents) && payload.trafficIncidents.length > 0) {
    store.trafficIncidents = payload.trafficIncidents.slice(0, 12);
  }
  if (Array.isArray(payload.newsUpdateIssues) && payload.newsUpdateIssues.length > 0) {
    store.newsUpdateIssues = payload.newsUpdateIssues.slice(0, 12);
  }
  persistSnapshot(store);
  return store;
}

export function resetCmsToDefaults(): CmsSnapshot {
  const fresh = createDefaultSnapshot();
  globalThis.__nginfoyukCmsStore = fresh;
  persistSnapshot(fresh);
  return fresh;
}

const VIDEO_EXT_MIME: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  mkv: "video/x-matroska",
  avi: "video/x-msvideo",
  ogv: "video/ogg",
  ogg: "video/ogg",
  flv: "video/x-flv",
  wmv: "video/x-ms-wmv",
  asf: "video/x-ms-asf",
  "3gp": "video/3gpp",
  "3g2": "video/3gpp2",
  mpeg: "video/mpeg",
  mpg: "video/mpeg",
  ts: "video/mp2t",
  mts: "video/mp2t",
  m2ts: "video/mp2t",
  vob: "video/dvd",
  mxf: "application/mxf",
};

export function detectImageMimeFromBuffer(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return "image/png";
  }
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) {
    return "image/gif";
  }
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export function detectMediaKindAndMime(input: {
  buffer: Buffer;
  fileName?: string;
  clientMime?: string;
}): { kind: "image" | "video"; mimeType: string } | null {
  const imgMime = detectImageMimeFromBuffer(input.buffer);
  if (imgMime) return { kind: "image", mimeType: imgMime };

  const ext = (input.fileName?.split(".").pop() ?? "").toLowerCase();
  const safeClientMime =
    input.clientMime &&
    input.clientMime.startsWith("video/") &&
    !input.clientMime.includes("html") &&
    !input.clientMime.includes("svg")
      ? input.clientMime.split(";")[0].trim()
      : null;

  if (input.buffer.length >= 12) {
    // ISO BMFF (MP4 / MOV / M4V / 3GP) -> bytes 4..8 == 'ftyp'
    if (input.buffer.subarray(4, 8).toString("ascii") === "ftyp") {
      const mime =
        ext === "mov"
          ? "video/quicktime"
          : ext === "3gp"
            ? "video/3gpp"
            : safeClientMime ?? "video/mp4";
      return { kind: "video", mimeType: mime };
    }
    // EBML (WebM / Matroska MKV) -> 1A 45 DF A3
    if (
      input.buffer[0] === 0x1a &&
      input.buffer[1] === 0x45 &&
      input.buffer[2] === 0xdf &&
      input.buffer[3] === 0xa3
    ) {
      return {
        kind: "video",
        mimeType: ext === "mkv" ? "video/x-matroska" : safeClientMime ?? "video/webm",
      };
    }
    // AVI -> RIFF....AVI
    if (
      input.buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      input.buffer.subarray(8, 11).toString("ascii") === "AVI"
    ) {
      return { kind: "video", mimeType: "video/x-msvideo" };
    }
    // Ogg -> OggS
    if (input.buffer.subarray(0, 4).toString("ascii") === "OggS") {
      return { kind: "video", mimeType: "video/ogg" };
    }
    // FLV -> FLV
    if (input.buffer.subarray(0, 3).toString("ascii") === "FLV") {
      return { kind: "video", mimeType: "video/x-flv" };
    }
    // ASF / WMV -> 30 26 B2 75
    if (
      input.buffer[0] === 0x30 &&
      input.buffer[1] === 0x26 &&
      input.buffer[2] === 0xb2 &&
      input.buffer[3] === 0x75
    ) {
      return { kind: "video", mimeType: "video/x-ms-wmv" };
    }
  }

  // Fallback for any other video format identified by video/* MIME or video extension
  if (safeClientMime) {
    return { kind: "video", mimeType: safeClientMime };
  }
  if (ext && VIDEO_EXT_MIME[ext]) {
    return { kind: "video", mimeType: VIDEO_EXT_MIME[ext] };
  }
  return null;
}

export function listAdminAssetMetas(): AdminMediaAssetMeta[] {
  const store = getCmsSnapshot();
  return store.mediaAssets.map((a) => ({
    id: a.id,
    kind: a.kind ?? (a.mimeType?.startsWith("video/") ? "video" : "image"),
    name: a.name,
    mimeType: a.mimeType,
    sizeBytes: a.sizeBytes,
    url: a.url,
    createdAt: a.createdAt,
  }));
}

export function getAdminAssetById(id: string): AdminMediaAsset | null {
  if (!/^[a-zA-Z0-9_-]{4,64}$/.test(id)) return null;
  const store = getCmsSnapshot();
  return store.mediaAssets.find((a) => a.id === id) ?? null;
}

export function saveAdminAssetFromBuffer(input: {
  name: string;
  fileName?: string;
  clientMime?: string;
  buffer: Buffer;
  skipBase64?: boolean;
}): AdminMediaAssetMeta | { error: string } {
  const detected = detectMediaKindAndMime({
    buffer: input.buffer,
    fileName: input.fileName,
    clientMime: input.clientMime,
  });

  if (!detected) {
    return {
      error:
        "Format file tidak dikenali. Gunakan gambar (JPG, PNG, WebP, GIF) atau format video (MP4, WebM, MOV, MKV, AVI, OGV, FLV, WMV, 3GP, dll).",
    };
  }

  const maxBytes = detected.kind === "video" ? 25 * 1024 * 1024 : 2 * 1024 * 1024;
  if (input.buffer.length === 0 || input.buffer.length > maxBytes) {
    return {
      error:
        detected.kind === "video"
          ? "Ukuran video maksimal 25 MB (atau ~4 MB di Vercel serverless)."
          : "Ukuran gambar maksimal 2 MB.",
    };
  }

  const store = getCmsSnapshot();
  const id = `asset-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const cleanName = cleanText(
    input.name.replace(/\.[^.]+$/, ""),
    60,
    detected.kind === "video" ? "Video Admin" : "Aset Media Admin"
  );
  const asset: AdminMediaAsset = {
    id,
    kind: detected.kind,
    name: cleanName,
    mimeType: detected.mimeType,
    sizeBytes: input.buffer.length,
    ...(input.skipBase64 ? {} : { dataBase64: input.buffer.toString("base64") }),
    url: `/api/assets/${id}`,
    createdAt: new Date().toISOString(),
  };

  store.mediaAssets = [asset, ...store.mediaAssets].slice(0, 60);
  persistSnapshot(store);

  return {
    id: asset.id,
    kind: asset.kind,
    name: asset.name,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    url: asset.url,
    createdAt: asset.createdAt,
  };
}

export function registerBlobAssetInStore(input: {
  name: string;
  mimeType: string;
  sizeBytes: number;
  blobPathname: string;
}): AdminMediaAssetMeta | { error: string } {
  const pathname = input.blobPathname.trim();
  if (!pathname.startsWith("media/") || pathname.length > 240) {
    return { error: "Pathname blob tidak valid." };
  }
  const ext = pathname.split(".").pop()?.toLowerCase() ?? "";
  const rawMime = input.mimeType.trim().toLowerCase();
  const isVideo =
    rawMime.startsWith("video/") || Boolean(ext && VIDEO_EXT_MIME[ext]);
  const mimeType = isVideo
    ? rawMime.startsWith("video/")
      ? rawMime
      : VIDEO_EXT_MIME[ext] ?? "video/mp4"
    : rawMime.startsWith("image/")
      ? rawMime
      : "image/jpeg";
  const kind: "image" | "video" = isVideo ? "video" : "image";

  const maxBytes = kind === "video" ? 100 * 1024 * 1024 : 5 * 1024 * 1024;
  if (!Number.isFinite(input.sizeBytes) || input.sizeBytes <= 0 || input.sizeBytes > maxBytes) {
    return {
      error:
        kind === "video"
          ? "Ukuran video maksimal 100 MB."
          : "Ukuran gambar maksimal 5 MB.",
    };
  }

  const store = getCmsSnapshot();
  const id = `asset-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`;
  const cleanName = cleanText(
    input.name.replace(/\.[^.]+$/, ""),
    60,
    kind === "video" ? "Video Admin" : "Aset Media Admin"
  );
  const asset: AdminMediaAsset = {
    id,
    kind,
    name: cleanName,
    mimeType,
    sizeBytes: Math.round(input.sizeBytes),
    blobPathname: pathname,
    url: `/api/assets/${id}`,
    createdAt: new Date().toISOString(),
  };

  store.mediaAssets = [asset, ...store.mediaAssets].slice(0, 60);
  persistSnapshot(store);

  return {
    id: asset.id,
    kind: asset.kind,
    name: asset.name,
    mimeType: asset.mimeType,
    sizeBytes: asset.sizeBytes,
    url: asset.url,
    createdAt: asset.createdAt,
  };
}

export function deleteAdminAsset(id: string): boolean {
  const store = getCmsSnapshot();
  const target = store.mediaAssets.find((a) => a.id === id);
  if (!target) return false;

  store.mediaAssets = store.mediaAssets.filter((a) => a.id !== id);
  persistSnapshot(store);

  if (target.blobPathname && isBlobConfigured()) {
    delBlob(target.blobPathname).catch(() => {});
  }
  return true;
}
