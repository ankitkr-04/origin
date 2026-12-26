import type { Article } from "@/types/content";

const ENTITIES: Record<string, string> = {
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&amp;": "&",
};

function readTag(item: string, name: string): string {
  const raw = item.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1];
  const cdata = raw?.match(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/)?.[1];
  if (cdata !== undefined) return cdata.trim();
  return (raw ?? "")
    .replace(/&(?:lt|gt|quot|#39|apos|amp);/g, (entity) => ENTITIES[entity])
    .trim();
}

/**
 * Reads title, link and date from an RSS feed. Items without a proper date or
 * an https link to Medium are left out.
 */
export function parseFeed(xml: string): Article[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const title = readTag(item, "title");
    const publishedAt = new Date(readTag(item, "pubDate"));
    const link = readTag(item, "link");
    if (!title || Number.isNaN(publishedAt.getTime()) || !URL.canParse(link)) {
      return [];
    }
    const url = new URL(link);
    if (url.protocol !== "https:" || !/(^|\.)medium\.com$/.test(url.hostname)) {
      return [];
    }
    return [{ title, url: url.origin + url.pathname, publishedAt }];
  });
}
