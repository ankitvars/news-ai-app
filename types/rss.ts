export type NewsCategory = 
  | 'general'
  | 'world'
  | 'politics'
  | 'business'
  | 'technology'
  | 'entertainment'
  | 'health'
  | 'science'
  | 'sports'
  | 'climate'
  | 'travel'
  | 'lifestyle'
  | 'economy'
  | 'food';

export interface RSSFeedCollection {
  topStories?: string;
  homepage?: string;
  international?: string;
  world?: string;
  politics?: string;
  business?: string;
  technology?: string;
  entertainment?: string;
  health?: string;
  science?: string;
  sports?: string;
  climate?: string;
  travel?: string;
  lifestyle?: string;
  food?: string;
  india?: string;
  culture?: string;
  environment?: string;
}

export interface NewsSource {
  name: string;
  feeds: RSSFeedCollection;
  region?: string;
  language?: string;
  reliability?: 'high' | 'medium' | 'low';
}

export interface ParsedNewsArticle {
  id: string;
  title: string;
  description: string;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
  source: {
    id: string;
    name: string;
  };
  author?: string;
  category?: NewsCategory;
  content?: string;
  tags?: string[];
  readTime?: number;
}

export type RSSSourcesConfig = Record<string, NewsSource>;

/**
 * Core news article interface for the Newsletter app
 * Supports hero sections, grid layouts, trending, and future AI features
 */
export interface NewsArticle {
  /** Unique identifier for the article (e.g., "bbc-tech-2024-001") */
  id: string;
  
  /** Article headline/title */
  title: string;
  
  /** Short description/summary for cards and SEO meta */
  description: string;
  
  /** Canonical URL to the original article */
  url: string;
  
  /** Featured image URL for hero/card displays (null if no image) */
  urlToImage: string | null;
  
  /** Publication timestamp in ISO 8601 format */
  publishedAt: string;
  
  /** News source information */
  source: {
    /** Source identifier (e.g., "bbc-news", "nyt") */
    id: string;
    /** Human-readable source name (e.g., "BBC News") */
    name: string;
  };
  
  /** Article author/byline (optional) */
  author?: string;
  
  /** News category for filtering and organization */
  category?: NewsCategory;
  
  /** Full article content (when available from RSS/API) */
  content?: string;
  
  /** Article tags for AI curation and advanced search */
  tags?: string[];
  
  /** Estimated reading time in minutes */
  readTime?: number;
  
  /** Article language (ISO 639-1 code, defaults to 'en') */
  language?: string;
  
  /** Article sentiment score (-1 to 1, for AI analysis) */
  sentiment?: number;
  
  /** Social media engagement metrics */
  engagement?: {
    likes?: number;
    shares?: number;
    comments?: number;
  };
  
  /** SEO and metadata */
  metadata?: {
    keywords?: string[];
    excerpt?: string;
    imageAlt?: string;
    canonicalUrl?: string;
  };
}

/**
 * Extended article interface for detailed views and analytics
 */
export interface DetailedNewsArticle extends NewsArticle {
  /** Full article body (HTML or markdown) */
  body: string;
  
  /** Related articles */
  relatedArticles?: NewsArticle[];
  
  /** Article analytics */
  analytics?: {
    views?: number;
    readingProgress?: number;
    timeSpent?: number;
    bounceRate?: number;
  };
  
  /** User interaction data */
  userInteraction?: {
    isBookmarked?: boolean;
    isLiked?: boolean;
    rating?: number; // 1-5 stars
    notes?: string;
  };
}

/**
 * Article collection for list/grid displays
 */
export interface ArticleCollection {
  articles: NewsArticle[];
  total: number;
  hasMore: boolean;
  nextPage?: string;
  category?: NewsCategory;
  source?: string;
  lastUpdated: string;
}

/**
 * Search result interface
 */
export interface SearchResult {
  articles: NewsArticle[];
  query: string;
  total: number;
  took: number; // Search time in ms
  filters?: {
    category?: NewsCategory[];
    source?: string[];
    dateRange?: {
      from: string;
      to: string;
    };
  };
}

/**
 * Trending article with score
 */
export interface TrendingArticle extends NewsArticle {
  trendingScore: number;
  trendingReason: 'recency' | 'engagement' | 'breaking' | 'popularity';
  rank: number;
}

/**
 * Article bookmark interface
 */
export interface BookmarkedArticle {
  article: NewsArticle;
  bookmarkedAt: string;
  tags?: string[];
  notes?: string;
  folder?: string;
}

/**
 * Article share interface
 */
export interface SharedArticle {
  article: NewsArticle;
  shareUrl: string;
  platform: 'twitter' | 'facebook' | 'linkedin' | 'email' | 'copy';
  sharedAt: string;
}