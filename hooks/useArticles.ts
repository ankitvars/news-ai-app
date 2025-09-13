'use client';

import { useState, useEffect } from 'react';
import { Article } from '@/types/article';

interface UseArticlesResult {
  articles: Article[];
  loading: boolean;
  error: string | null;
  totalPages: number;
  currentPage: number;
  hasNext: boolean;
  hasPrev: boolean;
  fetchArticles: (page?: number) => Promise<void>;
  refreshArticles: () => Promise<void>;
}

interface UseArticlesOptions {
  category?: string;
  limit?: number;
  initialPage?: number;
}

export function useArticles(options: UseArticlesOptions = {}): UseArticlesResult {
  const { category = 'all', limit = 20, initialPage = 1 } = options;
  
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrev, setHasPrev] = useState(false);

  const fetchArticles = async (page: number = currentPage) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
      });

      if (category !== 'all') {
        params.append('category', category);
      }

      const response = await fetch(`/api/articles?${params}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      setArticles(data.articles || []);
      setTotalPages(data.totalPages || 0);
      setCurrentPage(data.currentPage || page);
      setHasNext(data.hasNext || false);
      setHasPrev(data.hasPrev || false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch articles');
      setArticles([]);
    } finally {
      setLoading(false);
    }
  };

  const refreshArticles = () => fetchArticles(1);

  useEffect(() => {
    fetchArticles(initialPage);
  }, [category, limit]);

  return {
    articles,
    loading,
    error,
    totalPages,
    currentPage,
    hasNext,
    hasPrev,
    fetchArticles,
    refreshArticles,
  };
}