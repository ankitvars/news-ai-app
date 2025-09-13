'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

export interface CategoryStats {
  count: number;
  avgConfidence: number;
  flaggedCount: number;
  lastUpdated: string;
  topSources: string[];
  // Enhanced metrics
  confidenceStd: number;
  highConfidenceCount: number;
  lowConfidenceCount: number;
  recentCount: number;
  rankedSources: Array<{ source: string; count: number }>;
  qualityScore: number;
  activityLevel: 'inactive' | 'low' | 'medium' | 'high';
}

interface CategoryStatsResponse {
  [category: string]: CategoryStats;
}

interface UseCategoryStatsReturn {
  categoryStats: CategoryStatsResponse | null;
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  lastUpdated: Date | null;
  metadata: any;
}

export function useCategoryStats(): UseCategoryStatsReturn {
  const [categoryStats, setCategoryStats] = useState<CategoryStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [metadata, setMetadata] = useState<any>(null);
  
  // Refs for cleanup and request management
  const abortControllerRef = useRef<AbortController | null>(null);
  const retryTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const fetchCategoryStats = useCallback(async (retryCount = 0): Promise<void> => {
    try {
      // Cancel previous request if still pending
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      
      console.group('🔄 Fetching Enhanced Category Statistics');
      console.log('Attempt:', retryCount + 1);
      console.log('Timestamp:', new Date().toISOString());
      console.groupEnd();

      setLoading(true);
      setError(null);

      const response = await fetch('/api/stats/categories', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
        },
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      console.group('📊 Enhanced Category Stats Response');
      console.log('Stats received:', Object.keys(data.stats || {}).length, 'categories');
      console.log('Response time:', data.responseTime, 'ms');
      console.log('Total articles:', data.metadata?.totalArticles || 0);
      console.log('Avg confidence:', data.metadata?.avgGlobalConfidence || 0);
      console.log('Active categories:', data.metadata?.activeCategories || 0);
      console.log('Cache status:', data.cached ? 'HIT' : 'MISS');
      console.log('Optimizations:', data.metadata?.optimizations || []);
      console.groupEnd();

      setCategoryStats(data.stats || {});
      setMetadata(data.metadata || {});
      setLastUpdated(new Date());

      // Log individual category insights
      if (data.stats) {
        Object.entries(data.stats).forEach(([category, stats]: [string, any]) => {
          if (stats.count > 0) {
            console.log(`📈 ${category.toUpperCase()}:`, {
              articles: stats.count,
              confidence: `${(stats.avgConfidence * 100).toFixed(1)}%`,
              quality: `${(stats.qualityScore * 100).toFixed(1)}%`,
              activity: stats.activityLevel,
              recent24h: stats.recentCount,
              flagged: stats.flaggedCount,
              topSource: stats.rankedSources[0]?.source || 'N/A'
            });
          }
        });
      }

    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        console.log('🚫 Request aborted');
        return;
      }

      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch category statistics';
      console.error('❌ Category stats fetch error:', errorMessage);
      
      // Implement exponential backoff retry logic
      if (retryCount < 3) {
        const retryDelay = Math.pow(2, retryCount) * 1000; // 1s, 2s, 4s
        console.log(`🔄 Retrying in ${retryDelay}ms... (attempt ${retryCount + 1}/3)`);
        
        retryTimeoutRef.current = setTimeout(() => {
          fetchCategoryStats(retryCount + 1);
        }, retryDelay);
        
        return;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Manual refetch function
  const refetch = useCallback(async (): Promise<void> => {
    await fetchCategoryStats(0);
  }, [fetchCategoryStats]);

  useEffect(() => {
    // Initial fetch
    fetchCategoryStats();
    
    // Set up optimized polling - every 60 seconds instead of 30
    pollIntervalRef.current = setInterval(() => {
      fetchCategoryStats();
    }, 60000);
    
    // Cleanup function
    return () => {
      // Clear all timeouts and intervals
      if (retryTimeoutRef.current) {
        clearTimeout(retryTimeoutRef.current);
      }
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
      
      // Abort any pending requests
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchCategoryStats]);

  // Log hook state changes for debugging
  useEffect(() => {
    console.log('🎣 useCategoryStats state change:', {
      hasData: !!categoryStats,
      loading,
      error,
      lastUpdated: lastUpdated?.toISOString(),
      categoriesCount: categoryStats ? Object.keys(categoryStats).length : 0
    });
  }, [categoryStats, loading, error, lastUpdated]);

  return {
    categoryStats,
    loading,
    error,
    refetch,
    lastUpdated,
    metadata,
  };
}