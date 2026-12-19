import { Article } from "@/types/news";

export function truncateText(text: string, maxChars: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  const slice = clean.slice(0, maxChars - 1).trimEnd();
  const lastSpace = slice.lastIndexOf(" ");
  if (lastSpace > maxChars * 0.6) {
    return `${slice.slice(0, lastSpace)}…`;
  }
  return `${slice}…`;
}

export function slugifyTag(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function matchesChannel(article: Article, channelSlug: string): boolean {
  const normalized = channelSlug.toLowerCase();
  if (normalized === "all" || normalized === "news") {
    if (normalized === "all") return true;
    return ["nasional", "global", "megapolitan", "regional", "news"].includes(
      article.channelSlug
    );
  }
  if (normalized === "nusaraya") {
    return ["regional", "nasional"].includes(article.channelSlug);
  }
  if (normalized === "entertainment") {
    return article.channelSlug === "hype";
  }
  if (normalized === "health") {
    return article.channelSlug === "lifestyle";
  }
  return article.channelSlug === normalized;
}
