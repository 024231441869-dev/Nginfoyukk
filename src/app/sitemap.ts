import type { MetadataRoute } from "next";
import { getCachedCms } from "@/lib/news-service";

const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://nginfoyuk.vercel.app").replace(
  /\/$/,
  ""
);

const staticPaths = ["", "/indeks", "/video", "/galeri", "/activity", "/search"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cms = await getCachedCms();

  const staticEntries: MetadataRoute.Sitemap = staticPaths.map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "daily",
    priority: path === "" ? 1 : 0.6,
  }));

  const channelEntries: MetadataRoute.Sitemap = Array.from(
    new Set(
      cms.channels
        .map((channel) => channel.href)
        .filter((href) => href.startsWith("/kanal/"))
    )
  ).map((path) => ({
    url: `${baseUrl}${path}`,
    changeFrequency: "daily",
    priority: 0.7,
  }));

  const topicEntries: MetadataRoute.Sitemap = cms.topics.map((topic) => ({
    url: `${baseUrl}/topik/${topic.slug}`,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const tagEntries: MetadataRoute.Sitemap = cms.trendingTags.map((tag) => ({
    url: `${baseUrl}/tag/${tag.slug}`,
    changeFrequency: "weekly",
    priority: 0.4,
  }));

  const galleryEntries: MetadataRoute.Sitemap = cms.galleries.map((album) => ({
    url: `${baseUrl}/galeri/${album.id}`,
    changeFrequency: "monthly",
    priority: 0.5,
  }));

  const articleEntries: MetadataRoute.Sitemap = cms.articles.map((article) => ({
    url: `${baseUrl}${article.url}`,
    lastModified: new Date(article.publishedAt),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [
    ...staticEntries,
    ...channelEntries,
    ...topicEntries,
    ...tagEntries,
    ...galleryEntries,
    ...articleEntries,
  ];
}
