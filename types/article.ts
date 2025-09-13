export interface Article {
  id: string;
  article_uuid: string;
  summary: string;
  perspective_text: string;
  url: string;
  image_url?: string | null;
  source: string;
  category?: string;
  published_at: string;
  created_at: string;
  confidence_score?: number | null;
  citation_source?: string | null;
  citation_snippet?: string | null;
  citation_score?: number | null;
  flags?: string | null;
  citation_id?: string | null;
}

export interface NewsAPIResponse {
  articles: Article[];
  totalResults: number;
  hasNext: boolean;
  currentPage: number;
  responseTime: number;
  timestamp: string;
}

export interface CategoryStats {
  count: number;
  avgConfidence: number;
  flaggedCount: number;
  lastUpdated: string;
  topSources: string[];
  recentCount: number;
  qualityScore: number;
  activityLevel: 'inactive' | 'low' | 'medium' | 'high';
}