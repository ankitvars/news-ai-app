import { XMLParser } from "fast-xml-parser";
import { ParsedNewsArticle, NewsCategory } from "@/types/rss";

interface DebugRSSItem {
  title?: any;
  description?: any;
  link?: string;
  pubDate?: string;
  published?: string;
  author?: any;
  "dc:creator"?: any;
  category?: any;
  content?: any;
  guid?: string;
  enclosure?: any;
  "media:thumbnail"?: any;
  "media:content"?: any;
  "media:group"?: any;
  "content:encoded"?: any;
  updated?: any;
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseAttributeValue: false,
  trimValues: true,
  // parseTrueNumberOnly: false,
  processEntities: true,
  // ignoreNameSpace: false,
});

/**
 * Production RSS Sources with detailed logging
 */
const PRODUCTION_RSS_SOURCES_DEBUG = {
  BBC: {
    name: "BBC News",
    reliability: "high",
    feeds: {
      topStories: "https://feeds.bbci.co.uk/news/rss.xml",
      world: "https://feeds.bbci.co.uk/news/world/rss.xml",
      technology: "https://feeds.bbci.co.uk/news/technology/rss.xml",
      business: "https://feeds.bbci.co.uk/news/business/rss.xml",
      politics: "https://feeds.bbci.co.uk/news/politics/rss.xml",
      health: "https://feeds.bbci.co.uk/news/health/rss.xml",
      science: "https://feeds.bbci.co.uk/news/science_and_environment/rss.xml",
      entertainment:
        "https://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml",
      sports: "https://feeds.bbci.co.uk/news/sport/rss.xml",
    },
  },

  CNN: {
    name: "CNN",
    reliability: "high",
    feeds: {
      topStories: "http://rss.cnn.com/rss/edition.rss",
      world: "http://rss.cnn.com/rss/edition_world.rss",
      technology: "http://rss.cnn.com/rss/edition_technology.rss",
      business: "http://rss.cnn.com/rss/money_latest.rss",
      politics: "http://rss.cnn.com/rss/edition_politics.rss",
      health: "http://rss.cnn.com/rss/edition_health.rss",
      entertainment: "http://rss.cnn.com/rss/edition_entertainment.rss",
      sports: "http://rss.cnn.com/rss/edition_sport.rss",
      travel: "http://rss.cnn.com/rss/edition_travel.rss",
    },
  },

  TOI: {
    name: "Times of India",
    reliability: "medium",
    feeds: {
      topStories: "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
      india: "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms",
      world: "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms",
      business: "https://timesofindia.indiatimes.com/rssfeeds/1898055.cms",
      technology: "https://timesofindia.indiatimes.com/rssfeeds/5880659.cms",
      sports: "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms",
      entertainment:
        "https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms",
      lifestyle: "https://timesofindia.indiatimes.com/rssfeeds/2886704.cms",
    },
  },

  GUARDIAN: {
    name: "The Guardian",
    reliability: "high",
    feeds: {
      international: "https://www.theguardian.com/international/rss",
      world: "https://www.theguardian.com/world/rss",
      technology: "https://www.theguardian.com/technology/rss",
      business: "https://www.theguardian.com/business/rss",
      politics: "https://www.theguardian.com/politics/rss",
      science: "https://www.theguardian.com/science/rss",
      sports: "https://www.theguardian.com/sport/rss",
      entertainment: "https://www.theguardian.com/culture/rss",
      lifestyle: "https://www.theguardian.com/lifeandstyle/rss",
      travel: "https://www.theguardian.com/travel/rss",
      food: "https://www.theguardian.com/food/rss",
      climate: "https://www.theguardian.com/environment/rss",
    },
  },

  ALJAZEERA: {
    name: "Al Jazeera",
    reliability: "high",
    feeds: {
      topStories: "https://www.aljazeera.com/xml/rss/all.xml",
      world: "https://www.aljazeera.com/xml/rss/all.xml",
    },
  },
} as const;

/**
 * Debug-enhanced text extraction with comprehensive logging
 */
function debugSafeTextExtract(
  value: any,
  fieldName: string = "unknown"
): string {
  if (value === null || value === undefined) {
    return "";
  }

  if (typeof value === "string") {
    return value.trim();
  }

  if (typeof value === "number") {
    return String(value);
  }

  if (typeof value === "boolean") {
    return String(value);
  }

  if (typeof value === "object") {
    // Handle common RSS object structures
    const textProperties = [
      "#text",
      "_text",
      "text",
      "@_text",
      "content",
      "value",
      "__cdata",
    ];

    for (const prop of textProperties) {
      if (value[prop] !== undefined && value[prop] !== null) {
        const extracted = String(value[prop]).trim();
        return extracted;
      }
    }

    // Handle CDATA sections
    if (value.__cdata) {
      const extracted = String(value.__cdata).trim();
      return extracted;
    }

    // If it's an array, take the first element
    if (Array.isArray(value) && value.length > 0) {
      return debugSafeTextExtract(value[0], `${fieldName}[0]`);
    }

    // Try to find any string-like property
    const stringValues = Object.values(value).filter(
      (v: any) =>
        typeof v === "string" || (v && typeof v === "object" && v["#text"])
    );

    if (stringValues.length > 0) {
      return debugSafeTextExtract(stringValues[0], `${fieldName}.stringProp`);
    }

    return "";
  }

  const fallback = String(value).trim();
  return fallback;
}

/**
 * Enhanced category extraction with debug logging
 */
function debugCategoryExtract(category: any): NewsCategory | undefined {
  if (!category) {
    return "general";
  }

  try {
    const categoryText = debugSafeTextExtract(category, "category");

    if (!categoryText || typeof categoryText !== "string") {
      return "general";
    }

    const normalized = categoryText.toLowerCase().trim();

    const categoryMap: Record<string, NewsCategory> = {
      world: "world",
      international: "world",
      global: "world",
      foreign: "world",
      technology: "technology",
      tech: "technology",
      digital: "technology",
      business: "business",
      finance: "business",
      economy: "economy",
      economic: "economy",
      politics: "politics",
      political: "politics",
      government: "politics",
      health: "health",
      medical: "health",
      medicine: "health",
      science: "science",
      scientific: "science",
      research: "science",
      sports: "sports",
      sport: "sports",
      athletics: "sports",
      entertainment: "entertainment",
      culture: "entertainment",
      celebrity: "entertainment",
      travel: "travel",
      tourism: "travel",
      lifestyle: "lifestyle",
      life: "lifestyle",
      food: "food",
      cuisine: "food",
      cooking: "food",
      climate: "climate",
      environment: "climate",
      weather: "climate",
      general: "general",
      news: "general",
      breaking: "general",
    };

    const mappedCategory = categoryMap[normalized] || "general";
    return mappedCategory;
  } catch (error) {
    console.error(`❌ [CATEGORY DEBUG] Error:`, error);
    return "general";
  }
}

/**
 * Enhanced RSS fetching with debug logging
 */
async function fetchDebugRSS(
  url: string,
  sourceName: string
): Promise<ParsedNewsArticle[]> {
  const maxRetries = 2;
  let lastError: Error | null = null;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const response = await fetch(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (compatible; NewsletterApp/1.0; +https://harshx7x.github.io)",
          Accept:
            "application/rss+xml, application/xml, text/xml, application/atom+xml, */*",
          "Accept-Language": "en-US,en;q=0.9",
          "Cache-Control": "no-cache",
          Pragma: "no-cache",
        },
        signal: controller.signal,
        next: { revalidate: 300 },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        if (response.status === 404) {
          console.warn(
            `⚠️ [FEED UNAVAILABLE] ${sourceName} feed not found (404): ${url}`
          );
          return []; // Return empty array instead of throwing
        }
        if (response.status === 403 || response.status === 401) {
          console.warn(
            `⚠️ [FEED ACCESS DENIED] ${sourceName} access denied (${response.status}): ${url}`
          );
          return []; // Handle access issues gracefully
        }
        // Only throw for server errors (5xx)
        if (response.status >= 500) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        // For other errors, log and continue
        console.warn(
          `⚠️ [FEED ERROR] ${sourceName} returned ${response.status}: ${url}`
        );
        return [];
      }

      const xmlData = await response.text();

      if (!xmlData?.trim()) {
        throw new Error("Empty response received");
      }

      const jsonData = parser.parse(xmlData);
      let items: DebugRSSItem[] = [];

      // Enhanced RSS format detection with logging
      if (jsonData?.rss?.channel?.item) {
        items = Array.isArray(jsonData.rss.channel.item)
          ? jsonData.rss.channel.item
          : [jsonData.rss.channel.item];
      } else if (jsonData?.feed?.entry) {
        items = Array.isArray(jsonData.feed.entry)
          ? jsonData.feed.entry
          : [jsonData.feed.entry];
      } else if (jsonData?.channel?.item) {
        items = Array.isArray(jsonData.channel.item)
          ? jsonData.channel.item
          : [jsonData.channel.item];
      } else if (jsonData?.rdf?.item) {
        items = Array.isArray(jsonData.rdf.item)
          ? jsonData.rdf.item
          : [jsonData.rdf.item];
      } else {
        console.error(
          `❌ [PARSE DEBUG] Unknown RSS format. Available keys:`,
          Object.keys(jsonData)
        );
        throw new Error("Unknown RSS format");
      }

      if (!items?.length) {
        throw new Error("No articles found in RSS feed");
      }

      const sourceId = generateSourceId(sourceName);
      const articles: ParsedNewsArticle[] = [];

      items.slice(0, 20).forEach((item: DebugRSSItem, index: number) => {
        try {
          const article = debugParseFeedItem(item, sourceId, sourceName, index);
          if (article?.title && article?.url) {
            articles.push(article);
          } else {
            console.warn(
              `⚠️ [ITEM DEBUG] Skipped item ${index}: Missing title or URL`
            );
          }
        } catch (parseError) {
          console.error(
            `❌ [ITEM DEBUG] Failed to parse item ${index}:`,
            parseError
          );
        }
      });

      if (articles.length === 0) {
        throw new Error("No valid articles could be parsed");
      }

      return articles;
    } catch (error) {
      lastError = error as Error;
      console.error(`❌ [FETCH DEBUG] Attempt ${attempt} failed:`, error);

      if (attempt < maxRetries) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
      }
    }
  }

  console.error(
    `💥 [FETCH DEBUG] All attempts failed for ${sourceName}:`,
    lastError
  );
  return [];
}

/**
 * Enhanced RSS item parsing with debug logging
 */
function debugParseFeedItem(
  item: DebugRSSItem,
  sourceId: string,
  sourceName: string,
  index: number
): ParsedNewsArticle | null {
  try {
    const title = cleanHtmlText(debugSafeTextExtract(item.title, "title"));

    if (!title || title.length < 5) {
      console.warn(`❌ [ITEM PARSE DEBUG] Invalid title: too short or empty`);
      return null;
    }

    const description = cleanHtmlText(
      debugSafeTextExtract(item.description, "description") ||
        debugSafeTextExtract(item.content, "content") ||
        debugSafeTextExtract(item["content:encoded"], "content:encoded") ||
        title
    );

    const url = item.link || item.guid || "";

    if (!url || !isValidUrl(url)) {
      console.warn(`❌ [ITEM PARSE DEBUG] Invalid URL: "${url}"`);
      return null;
    }

    const urlToImage = extractSafeImageUrl(item);

    const publishedAt = parseSafeDate(
      item.pubDate || item.published || item.updated
    );

    const author =
      debugSafeTextExtract(item.author || item["dc:creator"], "author") ||
      undefined;

    const category = debugCategoryExtract(item.category);

    const id = `${sourceId}-${Date.now()}-${index}-${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    const readTime = calculateReadTime(description);

    const article: ParsedNewsArticle = {
      id,
      title: title.substring(0, 200),
      description: description.substring(0, 500),
      url: ensureAbsoluteUrl(url),
      urlToImage,
      publishedAt,
      source: {
        id: sourceId,
        name: sourceName,
      },
      author: author?.substring(0, 100),
      category,
      content: description.substring(0, 1000),
      readTime,
      tags: extractSafeTags(item.category),
    };

    return article;
  } catch (error) {
    console.error(`❌ [ITEM PARSE DEBUG] Parse error:`, error);
    return null;
  }
}

/**
 * Utility functions (same as before but with added logging where needed)
 */
function cleanHtmlText(text: string): string {
  if (!text || typeof text !== "string") return "";

  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/")
    .replace(/&[#\w]+;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractSafeImageUrl(item: DebugRSSItem): string | null {
  try {
    const sources = [
      item.enclosure?.["@_url"],
      item.enclosure?.url,
      item["media:thumbnail"]?.["@_url"],
      item["media:content"]?.["@_url"],
      item["media:group"]?.["media:content"]?.["@_url"],
    ];

    for (const source of sources) {
      if (source && isValidImageUrl(source)) {
        return ensureAbsoluteUrl(source);
      }
    }

    const description = debugSafeTextExtract(item.description, "description");
    const imgMatch = description.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
    if (imgMatch?.[1] && isValidImageUrl(imgMatch[1])) {
      return ensureAbsoluteUrl(imgMatch[1]);
    }

    return null;
  } catch {
    return null;
  }
}

function isValidImageUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const imageExtensions = /\.(jpg|jpeg|png|gif|webp|svg|bmp|tiff)(\?.*)?$/i;
    return (
      imageExtensions.test(url) ||
      url.includes("/image/") ||
      url.includes("/photo/") ||
      url.includes("/picture/") ||
      url.includes("images.") ||
      url.includes("img.")
    );
  } catch {
    return false;
  }
}

function isValidUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === "http:" || urlObj.protocol === "https:";
  } catch {
    return false;
  }
}

function ensureAbsoluteUrl(url: string): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  if (url.startsWith("//")) {
    return `https:${url}`;
  }
  return url;
}

function parseSafeDate(dateString: any): string {
  if (!dateString) return new Date().toISOString();

  try {
    const dateStr = debugSafeTextExtract(dateString, "date");
    const date = new Date(dateStr);

    if (isNaN(date.getTime())) {
      return new Date().toISOString();
    }

    const now = new Date();
    const oneYearAgo = new Date(
      now.getFullYear() - 1,
      now.getMonth(),
      now.getDate()
    );

    if (date > now || date < oneYearAgo) {
      return new Date().toISOString();
    }

    return date.toISOString();
  } catch {
    return new Date().toISOString();
  }
}

function calculateReadTime(content: string): number {
  if (!content || typeof content !== "string") return 1;

  const wordsPerMinute = 200;
  const wordCount = content
    .split(/\s+/)
    .filter((word) => word.length > 0).length;
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
}

function extractSafeTags(category: any): string[] {
  try {
    if (!category) return [];

    const categoryText = debugSafeTextExtract(category, "tags");
    if (!categoryText) return [];

    return categoryText
      .split(/[,;|]/)
      .map((tag) => tag.trim())
      .filter((tag) => tag.length > 0 && tag.length < 50)
      .slice(0, 5);
  } catch {
    return [];
  }
}

function generateSourceId(sourceName: string): string {
  const sourceMap: Record<string, string> = {
    "BBC News": "bbc",
    CNN: "cnn",
    "Times of India": "toi",
    "Al Jazeera": "aljazeera",
    "The Guardian": "guardian",
    "The New York Times": "nyt",
  };

  return (
    sourceMap[sourceName] ||
    sourceName
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
  );
}

/**
 * Main export function with enhanced debug logging
 */
export async function getNewsByCategory(
  category: NewsCategory = "world",
  limit: number = 20
): Promise<ParsedNewsArticle[]> {
  try {
    const feedPromises: Promise<ParsedNewsArticle[]>[] = [];

    Object.entries(PRODUCTION_RSS_SOURCES_DEBUG).forEach(
      ([sourceKey, source]) => {
        const feeds = source.feeds as any;
        let feedUrl: string | undefined;

        switch (category) {
          case "world":
            feedUrl = feeds.world || feeds.international || feeds.topStories;
            break;
          case "technology":
            feedUrl = feeds.technology || feeds.topStories;
            break;
          case "business":
            feedUrl = feeds.business || feeds.topStories;
            break;
          case "politics":
            feedUrl = feeds.politics || feeds.topStories;
            break;
          case "health":
            feedUrl = feeds.health || feeds.topStories;
            break;
          case "science":
            feedUrl = feeds.science || feeds.topStories;
            break;
          case "sports":
            feedUrl = feeds.sports || feeds.topStories;
            break;
          case "entertainment":
            feedUrl = feeds.entertainment || feeds.topStories;
            break;
          case "travel":
            feedUrl = feeds.travel || feeds.topStories;
            break;
          case "food":
            feedUrl = feeds.food || feeds.topStories;
            break;
          case "lifestyle":
            feedUrl = feeds.lifestyle || feeds.topStories;
            break;
          case "climate":
            feedUrl = feeds.climate || feeds.topStories;
            break;
          default:
            feedUrl = feeds.topStories || feeds.international;
        }

        if (feedUrl) {
          feedPromises.push(fetchDebugRSS(feedUrl, source.name));
        }
      }
    );

    if (feedPromises.length === 0) {
      console.warn(
        `❌ [MAIN DEBUG] No feeds available for category: ${category}`
      );
      return [];
    }

    const results = await Promise.allSettled(feedPromises);
    const allArticles: ParsedNewsArticle[] = [];

    results.forEach((result, index) => {
      if (result.status === "fulfilled") {
        allArticles.push(...result.value);
      } else {
        console.error(
          `❌ [MAIN DEBUG] Feed ${index + 1} failed:`,
          result.reason
        );
      }
    });

    const uniqueArticles = deduplicateArticles(allArticles);

    const sortedArticles = uniqueArticles.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    const finalArticles = sortedArticles.slice(0, limit);
    return finalArticles;
  } catch (error) {
    console.error(`💥 [MAIN DEBUG] Critical error for ${category}:`, error);
    return [];
  }
}

function deduplicateArticles(
  articles: ParsedNewsArticle[]
): ParsedNewsArticle[] {
  const seen = new Set<string>();

  return articles.filter((article) => {
    const normalizedTitle = article.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const key = `${normalizedTitle}-${article.source.id}`;

    if (seen.has(key) || normalizedTitle.length < 10) {
      return false;
    }

    seen.add(key);
    return true;
  });
}

export async function getTrendingArticles(
  limit: number = 10
): Promise<ParsedNewsArticle[]> {
  try {
    const articles = await getNewsByCategory("general", limit * 2);

    const filtered = articles
      .filter((article) => {
        const hoursOld =
          (Date.now() - new Date(article.publishedAt).getTime()) /
          (1000 * 60 * 60);
        return hoursOld <= 48 && article.title.length > 20;
      })
      .slice(0, limit);

    return filtered;
  } catch (error) {
    console.error(`❌ [TRENDING DEBUG] Error:`, error);
    return [];
  }
}
