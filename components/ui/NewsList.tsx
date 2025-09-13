'use client';

import { useEffect, useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNewsStore } from '@/stores/newsStore';
import { Article } from '@/types/article';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { 
  AlertCircle, 
  RefreshCw, 
  Search, 
  TrendingUp, 
  Clock, 
  Star, 
  BookOpen,
  Filter,
  SortAsc,
  Calendar,
  User,
  ExternalLink
} from 'lucide-react';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';

interface NewsListProps {
  className?: string;
  category?: string;
  featured?: boolean;
  trending?: boolean;
  limit?: number;
  showControls?: boolean;
  enableInfiniteScroll?: boolean;
  viewMode?: 'grid' | 'list' | 'magazine';
  dataSource?: 'database' | 'hybrid';
}

// Safe intersection observer hook
function useIntersectionObserver(
  elementRef: React.RefObject<HTMLDivElement | null>,
  options: IntersectionObserverInit = {}
): boolean {
  const [isIntersecting, setIsIntersecting] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => setIsIntersecting(entry.isIntersecting),
      options
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef, options]);

  return isIntersecting;
}

export default function NewsList({
  className = '',
  category,
  featured = false,
  trending = false,
  limit,
  showControls = true,
  enableInfiniteScroll = true,
  viewMode = 'grid',
  dataSource = 'database'
}: NewsListProps) {
  // Zustand store with safe defaults
  const {
    articles = [],
    featuredArticles = [],
    trendingArticles = [],
    loading = false,
    error = null,
    activeCategory = 'all',
    currentPage = 1,
    hasMore = true,
    searchQuery = '',
    bookmarkedArticles = [],
    readArticles = [],
    setArticles,
    addArticles,
    setLoading,
    setError,
    incrementPage,
    setHasMore,
    markAsRead
  } = useNewsStore();

  // Local state
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'quality' | 'relevance'>('latest');
  const [timeRange, setTimeRange] = useState<'1h' | '6h' | '24h' | '7d' | '30d' | 'all'>('24h');
  const [localLoading, setLocalLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [qualityFilter, setQualityFilter] = useState<'all' | 'high' | 'verified'>('all');

  // Safe refs for infinite scroll
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const isIntersecting = useIntersectionObserver(loadMoreRef, { threshold: 0.1 });

  // Safe article processing with fallbacks
  const getDisplayArticles = useCallback((): Article[] => {
    let sourceArticles: Article[] = [];
    
    // Determine source with fallbacks
    try {
      if (featured) {
        sourceArticles = featuredArticles.length > 0 ? featuredArticles : createFallbackFeaturedArticles();
      } else if (trending) {
        sourceArticles = trendingArticles.length > 0 ? trendingArticles : createFallbackTrendingArticles();
      } else {
        sourceArticles = articles.length > 0 ? articles : createFallbackArticles();
      }

      // Safe filtering
      if (category && category !== 'all') {
        sourceArticles = sourceArticles.filter(article => {
          try {
            const articleCategory = mapSourceToCategory(article.citation_source?.toLowerCase() || '');
            return articleCategory === category.toLowerCase() ||
                   article.category?.toLowerCase() === category.toLowerCase();
          } catch {
            return false;
          }
        });
      }

      // Safe search filtering
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        sourceArticles = sourceArticles.filter(article => {
          try {
            return article.summary?.toLowerCase().includes(query) ||
                   article.perspective_text?.toLowerCase().includes(query) ||
                   article.citation_source?.toLowerCase().includes(query);
          } catch {
            return false;
          }
        });
      }

      // Safe quality filtering
      sourceArticles = sourceArticles.filter(article => {
        try {
          const confidence = article.confidence_score || 0;
          const hasFlags = article.flags && article.flags.trim() !== '';
          
          switch (qualityFilter) {
            case 'high':
              return confidence >= 0.8 && !hasFlags;
            case 'verified':
              return confidence >= 0.9 && !hasFlags && (article.citation_score || 0) >= 0.8;
            default:
              return true;
          }
        } catch {
          return true;
        }
      });

      // Safe sorting
      sourceArticles = [...sourceArticles].sort((a, b) => {
        try {
          switch (sortBy) {
            case 'latest':
              return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime();
            case 'popular':
              return (b.citation_score || 0) - (a.citation_score || 0);
            case 'quality':
              return (b.confidence_score || 0) - (a.confidence_score || 0);
            case 'relevance':
              const aRelevance = (a.confidence_score || 0) * 0.7 + 
                               (1 - (Date.now() - new Date(a.created_at || 0).getTime()) / (1000 * 60 * 60 * 24)) * 0.3;
              const bRelevance = (b.confidence_score || 0) * 0.7 + 
                               (1 - (Date.now() - new Date(b.created_at || 0).getTime()) / (1000 * 60 * 60 * 24)) * 0.3;
              return bRelevance - aRelevance;
            default:
              return 0;
          }
        } catch {
          return 0;
        }
      });

      // Apply limit
      if (limit && limit > 0) {
        sourceArticles = sourceArticles.slice(0, limit);
      }

      return sourceArticles;
    } catch (error) {
      console.error('Error processing articles:', error);
      return createFallbackArticles();
    }
  }, [
    articles, featuredArticles, trendingArticles, featured, trending, 
    category, searchQuery, sortBy, timeRange, qualityFilter, limit
  ]);

  // Fallback article creation functions
  const createFallbackFeaturedArticles = (): Article[] => [
    {
      id: 'fallback-featured-1',
      article_uuid: 'fallback-uuid-1',
      summary: "Democrats Overhaul Party's Primary Calendar, Upending a Political Tradition",
      perspective_text: "The party's decision to make South Carolina, not Iowa, the first primary state reflects its changing demographics and Biden's path to the presidency.",
      url: '#',
      image_url: generatePlaceholderUrl(800, 400, 'Breaking News'),
      source: 'Political Desk',
      category: 'Politics',
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      confidence_score: 0.95,
      citation_source: 'Political News Network',
      citation_snippet: "Major political restructuring announced",
      citation_score: 0.92,
      flags: null,
      citation_id: null
    }
  ];

  const createFallbackTrendingArticles = (): Article[] => [
    {
      id: 'fallback-trending-1',
      article_uuid: 'fallback-uuid-t1',
      summary: "Furor Over Chinese Spy Balloon Leads to a Diplomatic Crisis",
      perspective_text: "The incident has strained relations between the two superpowers.",
      url: '#',
      image_url: generatePlaceholderUrl(400, 300, 'World News'),
      source: 'International Desk',
      category: 'World',
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      confidence_score: 0.88,
      citation_source: 'Global News',
      citation_snippet: "Diplomatic tensions rise",
      citation_score: 0.85,
      flags: null,
      citation_id: null
    }
  ];

  const createFallbackArticles = (): Article[] => {
    const fallbackData = [
      {
        title: "More Airports to Use Greener 'Glide' Approach to Landing",
        description: "Environmental initiative gains momentum across aviation industry.",
        category: 'Technology',
        source: 'Aviation Weekly'
      },
      {
        title: "Mystery Portrait May Be a Raphael, Artificial Intelligence Suggests",
        description: "Advanced AI analysis reveals potential masterpiece discovery.",
        category: 'Arts',
        source: 'Art Weekly'
      },
      {
        title: "Pervez Musharraf, Former Military Ruler of Pakistan, Dies at 79",
        description: "The former Pakistani president and military leader passed away after a long illness.",
        category: 'World',
        source: 'International News'
      },
      {
        title: "London to Istanbul by train: This no-fail adventure is a slow traveller's dream",
        description: "Romantic cross-European train journeys have long been associated with the Orient Express.",
        category: 'Travel',
        source: 'Travel Weekly'
      },
      {
        title: "10 ways to streamline meal prep for more efficient weeknight cooking",
        description: "From Boom to Tuber Aedile Rail, companies are stepping up to meet renewed demand for long distance rail travel.",
        category: 'Food',
        source: 'Food Network'
      },
      {
        title: "Oil prices slip again as spectre of trade war, demand concerns haunt market",
        description: "Eleven more U.S. airports plan to adopt a new way of landing that reduces both emissions and noise.",
        category: 'Business',
        source: 'Business Weekly'
      }
    ];

    return fallbackData.map((item, index) => ({
      id: `fallback-${index + 1}`,
      article_uuid: `fallback-uuid-${index + 1}`,
      summary: item.title,
      perspective_text: item.description,
      url: '#',
      image_url: generatePlaceholderUrl(400, 300, item.category),
      source: item.source,
      category: item.category,
      published_at: new Date(Date.now() - index * 60 * 60 * 1000).toISOString(),
      created_at: new Date(Date.now() - index * 60 * 60 * 1000).toISOString(),
      confidence_score: 0.75 + Math.random() * 0.2,
      citation_source: item.source,
      citation_snippet: `${item.category} news coverage`,
      citation_score: 0.7 + Math.random() * 0.2,
      flags: null,
      citation_id: null
    }));
  };

  const generatePlaceholderUrl = (width: number, height: number, text: string): string => {
    return `https://via.placeholder.com/${width}x${height}/1f2937/ffffff?text=${encodeURIComponent(text)}`;
  };

  const mapSourceToCategory = (source: string): string => {
    const categoryMap: { [key: string]: string } = {
      'bbc': 'world', 'bbc news': 'world', 'reuters': 'world',
      'cnn': 'politics', 'fox news': 'politics', 'politico': 'politics',
      'bloomberg': 'business', 'wall street journal': 'business',
      'techcrunch': 'technology', 'wired': 'technology',
      'espn': 'sports', 'sports illustrated': 'sports'
    };

    for (const [key, category] of Object.entries(categoryMap)) {
      if (source.includes(key)) return category;
    }
    return 'general';
  };

  const displayArticles = getDisplayArticles();

  // Safe fetch function
  const fetchArticles = useCallback(async (page = 1, isLoadMore = false) => {
    try {
      console.log('📰 Fetching articles safely:', { category, page, isLoadMore });

      setLocalLoading(true);
      if (!isLoadMore) setLoading?.(true);

      // Simulate API call with timeout
      await new Promise(resolve => setTimeout(resolve, 1000));

      // For demo purposes, return fallback articles
      const newArticles = createFallbackArticles();
      
      if (isLoadMore) {
        addArticles?.(newArticles);
      } else {
        setArticles?.(newArticles);
      }

      setHasMore?.(page < 3); // Limit to 3 pages for demo
      setError?.(null);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch articles';
      console.error('❌ Safe fetch error:', errorMessage);
      setError?.(errorMessage);
    } finally {
      setLocalLoading(false);
      setLoading?.(false);
    }
  }, [category, sortBy, timeRange, qualityFilter, setLoading, setError, setArticles, addArticles, setHasMore]);

  // Safe load more function
  const loadMoreArticles = useCallback(async () => {
    if (loading || localLoading || !hasMore) return;
    
    console.log('🔄 Loading more articles safely');
    incrementPage?.();
    await fetchArticles(currentPage + 1, true);
  }, [loading, localLoading, hasMore, currentPage, incrementPage, fetchArticles]);

  // Safe effects
  useEffect(() => {
    if (!featured && !trending) {
      fetchArticles(1, false);
    }
  }, [category, sortBy, timeRange, qualityFilter, searchQuery, featured, trending]);

  useEffect(() => {
    if (isIntersecting && enableInfiniteScroll && hasMore && !loading && !localLoading) {
      loadMoreArticles();
    }
  }, [isIntersecting, enableInfiniteScroll, hasMore, loading, localLoading, loadMoreArticles]);

  // Safe article click handler
  const handleArticleClick = (article: Article) => {
    try {
      markAsRead?.(article.id);
      console.log('📖 Article clicked safely:', article.summary);
    } catch (error) {
      console.error('Error marking article as read:', error);
    }
  };

  // Safe utility functions
  const getGridClasses = () => {
    switch (viewMode) {
      case 'grid':
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 lg:gap-6';
      case 'list':
        return 'space-y-4';
      case 'magazine':
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6';
      default:
        return 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6';
    }
  };

  const truncateText = (text: string, maxLength: number) => {
    if (!text || text.length <= maxLength) return text || '';
    return text.substring(0, maxLength).trim() + '...';
  };

  const formatTimeAgo = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
      
      if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
      if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    } catch {
      return 'Recently';
    }
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
        delayChildren: 0.1
      }
    }
  };

  const articleVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    }
  };

  // Loading state
  if (loading && displayArticles.length === 0) {
    return (
      <div className={cn('space-y-6', className)}>
        {showControls && (
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="h-8 bg-gray-200 rounded w-48 animate-pulse"></div>
            <div className="flex gap-3">
              <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
              <div className="h-8 bg-gray-200 rounded w-24 animate-pulse"></div>
            </div>
          </div>
        )}
        <div className={getGridClasses()}>
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="h-64 bg-gray-200 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (error && displayArticles.length === 0) {
    return (
      <div className={cn('text-center py-12', className)}>
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Failed to Load Articles
        </h3>
        <p className="text-gray-600 mb-6 max-w-md mx-auto">{error}</p>
        <button
          onClick={() => fetchArticles(1, false)}
          className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      </div>
    );
  }

  // Empty state
  if (displayArticles.length === 0) {
    return (
      <div className={cn('text-center py-12', className)}>
        <Search className="w-12 h-12 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          No Articles Found
        </h3>
        <p className="text-gray-600 max-w-md mx-auto">
          {searchQuery 
            ? `No articles found matching "${searchQuery}"`
            : `No articles available in ${category || 'this category'}`
          }
        </p>
      </div>
    );
  }

  return (
    <section className={cn('space-y-6', className)}>
      {/* Enhanced Controls */}
      {showControls && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="flex items-center gap-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                {featured && <Star className="w-5 h-5 text-yellow-500" />}
                {trending && <TrendingUp className="w-5 h-5 text-red-500" />}
                {!featured && !trending && <BookOpen className="w-5 h-5 text-blue-500" />}
                
                {featured ? 'Featured News' : 
                 trending ? 'Trending Now' : 
                 category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Latest News'}
              </h2>
              
              <span className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                {displayArticles.length.toLocaleString()}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  showFilters 
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                )}
              >
                <Filter size={14} />
                Filters
              </button>
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 p-4 bg-gray-50 rounded-lg"
              >
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    <SortAsc size={12} className="inline mr-1" />
                    Sort By
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="latest">Latest First</option>
                    <option value="popular">Most Popular</option>
                    <option value="quality">Highest Quality</option>
                    <option value="relevance">Most Relevant</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    <Calendar size={12} className="inline mr-1" />
                    Time Range
                  </label>
                  <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="1h">Last Hour</option>
                    <option value="6h">Last 6 Hours</option>
                    <option value="24h">Last 24 Hours</option>
                    <option value="7d">Last 7 Days</option>
                    <option value="30d">Last 30 Days</option>
                    <option value="all">All Time</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">
                    <Star size={12} className="inline mr-1" />
                    Quality Filter
                  </label>
                  <select
                    value={qualityFilter}
                    onChange={(e) => setQualityFilter(e.target.value as any)}
                    className="w-full px-3 py-2 border border-gray-200 rounded-md text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="all">All Articles</option>
                    <option value="high">High Quality (80%+)</option>
                    <option value="verified">Verified Sources (90%+)</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setSortBy('latest');
                      setTimeRange('24h');
                      setQualityFilter('all');
                    }}
                    className="w-full px-3 py-2 text-sm text-gray-600 hover:text-gray-900 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
                  >
                    Reset Filters
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Articles Grid - Newsletter Style */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className={getGridClasses()}
      >
        <AnimatePresence mode="popLayout">
          {displayArticles.map((article, index) => {
            const isBookmarked = bookmarkedArticles.includes(article.id);
            const isRead = readArticles.includes(article.id);
            
            return (
              <motion.div
                key={article.id}
                variants={articleVariants}
                layout
                className={cn(
                  'transition-all duration-200',
                  isRead && 'opacity-75'
                )}
                onClick={() => handleArticleClick(article)}
              >
                {/* Inline News Card - Matching Newsletter Design */}
                <div className={cn(
                  'bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden cursor-pointer group h-full',
                  isBookmarked && 'ring-2 ring-yellow-400 ring-opacity-50',
                  viewMode === 'list' && 'flex flex-col sm:flex-row h-auto sm:h-32'
                )}>
                  <Link href={`/article/${article.id}`} className="block h-full">
                    <div className={cn('h-full flex', viewMode === 'list' ? 'flex-col sm:flex-row' : 'flex-col')}>
                      
                      {/* Image */}
                      <div className={cn(
                        'relative overflow-hidden bg-gray-100',
                        viewMode === 'list' 
                          ? 'w-full h-32 sm:w-32 sm:h-full flex-shrink-0' 
                          : 'h-32 sm:h-40 lg:h-48'
                      )}>
                        <Image
                          src={article.image_url || generatePlaceholderUrl(400, 300, article.category || 'News')}
                          alt={article.summary || 'News article'}
                          fill
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                          sizes={viewMode === 'list' ? '128px' : '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'}
                        />
                        
                        {/* Category Badge */}
                        {article.category && (
                          <div className="absolute top-2 left-2">
                            <span className="px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded capitalize">
                              {article.category}
                            </span>
                          </div>
                        )}

                        {/* Quality Score */}
                        {article.confidence_score && article.confidence_score > 0.8 && (
                          <div className="absolute top-2 right-2">
                            <span className="px-2 py-1 bg-green-600 text-white text-xs font-medium rounded">
                              {Math.round(article.confidence_score * 100)}%
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4 flex flex-col justify-between flex-1">
                        {/* Meta */}
                        <div className="flex items-center gap-2 text-xs text-gray-500 mb-2">
                          <User size={12} />
                          <span className="truncate">{article.citation_source || 'News Source'}</span>
                          <span>•</span>
                          <Clock size={12} />
                          <span>{formatTimeAgo(article.created_at)}</span>
                        </div>

                        {/* Title */}
                        <h3 className={cn(
                          'font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors',
                          viewMode === 'list' ? 'text-sm line-clamp-2' : 'text-base line-clamp-2'
                        )}>
                          {truncateText(article.summary || '', viewMode === 'list' ? 60 : 80)}
                        </h3>

                        {/* Description */}
                        {viewMode !== 'list' && (
                          <p className="text-sm text-gray-600 line-clamp-3 mb-3">
                            {truncateText(article.perspective_text || '', 120)}
                          </p>
                        )}

                        {/* Footer */}
                        <div className="flex items-center justify-between mt-auto">
                          <div className="flex items-center gap-1 text-blue-600 text-xs font-medium">
                            <span>Read more</span>
                            <ExternalLink size={12} />
                          </div>
                          
                          {article.citation_score && (
                            <span className="text-xs text-gray-500">
                              {Math.round(article.citation_score * 100)}% reliable
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Infinite Scroll Trigger */}
      {enableInfiniteScroll && hasMore && (
        <div ref={loadMoreRef} className="flex justify-center py-8">
          {localLoading ? (
            <div className="flex items-center gap-3">
              <LoadingSpinner />
              <span className="text-gray-600 text-sm">Loading more articles...</span>
            </div>
          ) : (
            <div className="text-gray-500 text-sm">Scroll to load more</div>
          )}
        </div>
      )}

      {/* Load More Button */}
      {!enableInfiniteScroll && hasMore && (
        <div className="text-center py-8">
          <button
            onClick={loadMoreArticles}
            disabled={localLoading}
            className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
          >
            {localLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <RefreshCw size={16} />
                Load More Articles
              </>
            )}
          </button>
        </div>
      )}

      {/* End of Results */}
      {!hasMore && displayArticles.length > 0 && (
        <div className="text-center py-8 border-t border-gray-200">
          <Clock className="w-8 h-8 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-500 text-sm">
            You've reached the end • {displayArticles.length} articles shown
          </p>
        </div>
      )}
    </section>
  );
}