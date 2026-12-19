import { cacheTag } from "next/cache";
import {
  getCmsSnapshot,
  hydrateMemoryCmsSnapshot,
  syncCmsFromCloud,
} from "@/lib/cms-store";
import { matchesChannel, slugifyTag } from "@/lib/format";
import { CmsSnapshot } from "@/types/cms";
import { Article, ChannelDefinition } from "@/types/news";

export { matchesChannel, slugifyTag };

async function loadCachedCmsRaw(): Promise<CmsSnapshot> {
  "use cache";
  cacheTag("cms");
  return syncCmsFromCloud();
}

export async function getCachedCms(): Promise<CmsSnapshot> {
  const snapshot = await loadCachedCmsRaw();
  hydrateMemoryCmsSnapshot(snapshot);
  return snapshot;
}

export function getSortedLatestArticles(): Article[] {
  const { articles } = getCmsSnapshot();
  return [...articles].sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export function getHeadlineArticles(limit = 7): Article[] {
  const sorted = getSortedLatestArticles();
  const headlines = sorted.filter((a) => a.isHeadline);
  if (headlines.length >= limit) return headlines.slice(0, limit);
  const rest = sorted.filter((a) => !a.isHeadline);
  return [...headlines, ...rest].slice(0, limit);
}

export function getSorotanArticles(limit = 5): Article[] {
  const sorted = getSortedLatestArticles();
  const list = sorted.filter((a) => a.isSorotan);
  if (list.length >= limit) return list.slice(0, limit);
  const ids = new Set(list.map((a) => a.id));
  const extra = sorted.filter((a) => !ids.has(a.id));
  return [...list, ...extra].slice(0, limit);
}

export function getTerpopulerArticles(limit = 5, channelSlug?: string): Article[] {
  const { articles } = getCmsSnapshot();
  const pool = channelSlug
    ? articles.filter((a) => matchesChannel(a, channelSlug))
    : articles;
  const source = pool.length >= 3 ? pool : articles;
  return [...source].sort((a, b) => b.views - a.views).slice(0, limit);
}

export function getMostCommentedArticles(limit = 5): Article[] {
  const { articles } = getCmsSnapshot();
  return [...articles]
    .sort((a, b) => b.commentCount - a.commentCount || b.views - a.views)
    .slice(0, limit);
}

export function getArticlesByChannel(
  channelSlug: string,
  page = 1,
  pageSize = 10,
  dateFilter?: string
): { items: Article[]; total: number; totalPages: number } {
  const sorted = getSortedLatestArticles();
  let filtered = sorted.filter((a) => matchesChannel(a, channelSlug));
  if (filtered.length === 0) {
    filtered = sorted.slice(0, 8);
  }
  if (dateFilter) {
    const byDate = filtered.filter((a) => a.publishedAt.startsWith(dateFilter));
    if (byDate.length > 0) filtered = byDate;
  }
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: filtered.slice(start, start + pageSize),
    total,
    totalPages,
  };
}

export function getArticlesByTag(tagSlug: string): {
  tagLabel: string;
  items: Article[];
} {
  const normalized = tagSlug.toLowerCase();
  const matched = getSortedLatestArticles().filter((a) =>
    a.tags.some(
      (t) =>
        slugifyTag(t) === normalized ||
        t.toLowerCase().includes(normalized.replace(/-/g, " "))
    )
  );
  let label = tagSlug.replace(/-/g, " ");
  for (const a of matched) {
    const exact = a.tags.find((t) => slugifyTag(t) === normalized);
    if (exact) {
      label = exact;
      break;
    }
  }
  return { tagLabel: label, items: matched };
}

export function getArticlesByTopic(topicSlug: string) {
  const { topics } = getCmsSnapshot();
  const topic = topics.find((t) => t.slug === topicSlug) ?? topics[0];
  const matched = getSortedLatestArticles().filter(
    (a) => a.topicSlug === topic.slug
  );
  return {
    topic,
    items: matched.length > 0 ? matched : getSortedLatestArticles().slice(0, 4),
  };
}

export function getArticleByIdOrSlug(
  id: string,
  slug?: string
): Article | undefined {
  const { articles } = getCmsSnapshot();
  return (
    articles.find((a) => a.id === id) ??
    (slug ? articles.find((a) => a.slug === slug) : undefined)
  );
}

export function getRelatedArticles(article: Article, limit = 4): Article[] {
  const sorted = getSortedLatestArticles();
  const sameChannelOrTopic = sorted.filter(
    (a) =>
      a.id !== article.id &&
      (a.channelSlug === article.channelSlug ||
        (article.topicSlug && a.topicSlug === article.topicSlug) ||
        a.tags.some((t) => article.tags.includes(t)))
  );
  if (sameChannelOrTopic.length >= limit) {
    return sameChannelOrTopic.slice(0, limit);
  }
  const ids = new Set([article.id, ...sameChannelOrTopic.map((a) => a.id)]);
  const fallback = sorted.filter((a) => !ids.has(a.id));
  return [...sameChannelOrTopic, ...fallback].slice(0, limit);
}

export function searchContent(params: {
  q?: string;
  type?: string;
  sort?: string;
  kanal?: string;
  page?: number;
  pageSize?: number;
}) {
  const { articles, videos } = getCmsSnapshot();
  const q = (params.q ?? "").trim().toLowerCase();
  const type = (params.type ?? "all").toLowerCase();
  const sort = (params.sort ?? "score").toLowerCase();
  const kanal = (params.kanal ?? "all").toLowerCase();
  const pageSize = params.pageSize ?? 8;
  const page = Math.max(1, params.page ?? 1);

  const scoredArticles = articles
    .map((article) => {
      let score = 0;
      if (!q) {
        score = 10;
      } else {
        if (article.title.toLowerCase().includes(q)) score += 50;
        if (article.excerpt.toLowerCase().includes(q)) score += 20;
        if (article.channelName.toLowerCase().includes(q)) score += 15;
        if (article.tags.some((t) => t.toLowerCase().includes(q))) score += 25;
        if (
          article.pages.some((p) =>
            p.some((b) => b.text.toLowerCase().includes(q))
          )
        ) {
          score += 10;
        }
      }
      return { article, score };
    })
    .filter(({ article, score }) => {
      if (score <= 0) return false;
      if (kanal !== "all" && !matchesChannel(article, kanal)) return false;
      return true;
    });

  if (sort === "latest") {
    scoredArticles.sort(
      (a, b) =>
        new Date(b.article.publishedAt).getTime() -
        new Date(a.article.publishedAt).getTime()
    );
  } else {
    scoredArticles.sort(
      (a, b) =>
        b.score - a.score ||
        new Date(b.article.publishedAt).getTime() -
          new Date(a.article.publishedAt).getTime()
    );
  }

  const matchedVideos = videos.filter((v) => {
    if (!q) return true;
    return (
      v.title.toLowerCase().includes(q) ||
      v.summary.toLowerCase().includes(q) ||
      v.category.toLowerCase().includes(q)
    );
  });

  const articleResults =
    type === "video" ? [] : scoredArticles.map((item) => item.article);
  const videoResults = type === "article" ? [] : matchedVideos;

  const totalArticles = articleResults.length;
  const totalPages = Math.max(1, Math.ceil(totalArticles / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    query: params.q ?? "",
    articles: articleResults.slice(start, start + pageSize),
    videos: videoResults,
    totalArticles,
    totalVideos: videoResults.length,
    totalAll: totalArticles + videoResults.length,
    page: safePage,
    totalPages,
  };
}

export function getIndeksArticles(params: {
  type?: string;
  site?: string;
  date?: string;
  page?: number;
  pageSize?: number;
}) {
  const type = (params.type ?? "berita").toLowerCase();
  const site = (params.site ?? "all").toLowerCase();
  const date = params.date ?? "";
  const pageSize = params.pageSize ?? 12;
  const page = Math.max(1, params.page ?? 1);

  let pool = getSortedLatestArticles();
  if (site !== "all") {
    pool = pool.filter((a) => matchesChannel(a, site));
  }
  if (date) {
    const dated = pool.filter((a) => a.publishedAt.startsWith(date));
    if (dated.length > 0) pool = dated;
  }

  if (type === "headline") {
    pool = pool.filter((a) => a.isHeadline);
  } else if (type === "terpopuler") {
    pool = [...pool].sort((a, b) => b.views - a.views);
  } else if (type === "sorotan") {
    pool = pool.filter((a) => a.isSorotan || a.isKilas || a.isHoaxCheck);
  }

  const total = pool.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  return {
    items: pool.slice(start, start + pageSize),
    total,
    page: safePage,
    totalPages,
  };
}

export function getLivingAssistancePayload(citySlug = "jakarta") {
  const { livingCities, goldTicker, liveMatches, trafficIncidents, newsUpdateIssues } =
    getCmsSnapshot();
  const city =
    livingCities.find((c) => c.slug === citySlug.toLowerCase()) ?? livingCities[0];
  return {
    city,
    cities: livingCities,
    gold: goldTicker,
    matches: liveMatches,
    incidents: trafficIncidents,
    briefs: newsUpdateIssues,
  };
}

export function getDynamicChannelBySlug(slug: string): ChannelDefinition {
  const { channels } = getCmsSnapshot();
  const found = channels.find((c) => c.slug === slug);
  if (found) return found;
  const cleanTitle =
    slug.charAt(0).toUpperCase() + slug.slice(1).replace(/-/g, " ");
  return {
    slug,
    name: cleanTitle,
    href: `/kanal/${slug}`,
    accentColor: "var(--color-accent)",
    description: `Liputan khusus kanal ${cleanTitle} di Nginfoyuk.`,
    subChannels: [
      { label: "Berita Terkini", slug, href: `/kanal/${slug}` },
      { label: "Indeks", slug: "indeks", href: `/indeks?site=${slug}` },
    ],
  };
}

export function getDynamicChannels(): ChannelDefinition[] {
  return getCmsSnapshot().channels;
}

export function getDynamicSiteConfig() {
  return getCmsSnapshot().siteConfig;
}

export function getDynamicAdConfig() {
  return getCmsSnapshot().adConfig;
}

export function getDynamicTrendingTags() {
  return getCmsSnapshot().trendingTags;
}

export function getDynamicTopics() {
  return getCmsSnapshot().topics;
}

export function getDynamicMedia() {
  const s = getCmsSnapshot();
  return {
    columnists: s.columnists,
    shortClips: s.shortClips,
    videos: s.videos,
    podcasts: s.podcasts,
    komik: s.komik,
    galleries: s.galleries,
    events: s.events,
    products: s.products,
  };
}

// Legacy named exports retained for static fallback compatibility
export const CHANNELS = getCmsSnapshot().channels;
export const CHANNEL_MAP = Object.fromEntries(CHANNELS.map((c) => [c.slug, c]));
export const COLUMNISTS = getCmsSnapshot().columnists;
export const TOPICS = getCmsSnapshot().topics;
export const EVENT_ITEMS = getCmsSnapshot().events;
export const GALLERY_ALBUMS = getCmsSnapshot().galleries;
export const KOMIK_ITEMS = getCmsSnapshot().komik;
export const PODCAST_EPISODES = getCmsSnapshot().podcasts;
export const SHORT_CLIPS = getCmsSnapshot().shortClips;
export const STORE_PRODUCTS = getCmsSnapshot().products;
export const VIDEO_ITEMS = getCmsSnapshot().videos;
