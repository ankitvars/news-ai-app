'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, ExternalLink, Share2, Bookmark, Heart, MessageCircle } from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { ParsedNewsArticle, NewsCategory } from '@/types/rss';
import { cn } from '@/lib/utils';
import PlaceholderImage from '@/components/ui/PlaceholderImage';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import ErrorBoundary from '@/components/ErrorBoundary';

interface NewsContentProps {
  articles: ParsedNewsArticle[];
  category: NewsCategory;
  isLoading?: boolean;
  error?: string | null;
  className?: string;
}

interface FeaturedArticleProps {
  article: ParsedNewsArticle;
  priority?: boolean;
}

interface ArticleGridProps {
  articles: ParsedNewsArticle[];
  startIndex?: number;
}

interface ArticleCardProps {
  article: ParsedNewsArticle;
  variant?: 'default' | 'compact' | 'list';
  showImage?: boolean;
}

// ✅ FEATURED ARTICLE COMPONENT (Hero Section)
const FeaturedArticle: React.FC<FeaturedArticleProps> = ({ 
  article, 
  priority = true 
}) => {
  const [imageError, setImageError] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  const toggleBookmark = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsBookmarked(prev => !prev);
  }, []);

  const shareArticle = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.description,
        url: article.url,
      });
    }
  }, [article]);
  console.log("Articles ________________", article);

  return (
    <article className="relative bg-white rounded-lg shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300">
      {/* Featured Image */}
      <div className="relative h-80 md:h-96 overflow-hidden">
        {!imageError && article.urlToImage ? (
          <Image
            src={article.urlToImage || article.url}
            alt={article.title}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-700"
            priority={priority}
            onError={handleImageError}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        ) : (
          <PlaceholderImage 
            className="w-full h-full"
            text="Newsletter"
          />
        )}
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        
        {/* Source Badge */}
        <div className="absolute top-4 left-4">
          <span className="bg-emerald-600 text-white px-3 py-1 rounded-full text-sm font-medium">
            {article.source.name}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="absolute top-4 right-4 flex gap-2">
          <button
            onClick={toggleBookmark}
            className={cn(
              "p-2 rounded-full backdrop-blur-sm transition-colors",
              isBookmarked 
                ? "bg-red-500 text-white" 
                : "bg-white/20 text-white hover:bg-white/30"
            )}
            aria-label="Bookmark article"
          >
            <Bookmark className="w-4 h-4" />
          </button>
          <button
            onClick={shareArticle}
            className="p-2 rounded-full bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm transition-colors"
            aria-label="Share article"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>

        {/* Content Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
          <div className="flex items-center gap-4 mb-3 text-sm">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <time dateTime={article.publishedAt}>
                {formatDistanceToNow(parseISO(article.publishedAt), { addSuffix: true })}
              </time>
            </div>
            {article.readTime && (
              <span className="text-gray-300">{article.readTime} min read</span>
            )}
          </div>
          
          <h1 className="text-2xl md:text-3xl font-bold mb-3 leading-tight">
            <Link 
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-emerald-300 transition-colors"
            >
              {article.title}
            </Link>
          </h1>
          
          <p className="text-gray-200 text-lg line-clamp-2 mb-4">
            {article.description}
          </p>
          
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-300">
              By {article.author || 'Editorial Team'}
            </span>
            <Link
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md transition-colors"
            >
              Read Full Article
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

// ✅ ARTICLE CARD COMPONENT (Grid Items)
const ArticleCard: React.FC<ArticleCardProps> = ({ 
  article, 
  variant = 'default',
  showImage = true 
}) => {
  const [imageError, setImageError] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const handleImageError = useCallback(() => {
    setImageError(true);
  }, []);

  const toggleLike = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsLiked(prev => !prev);
  }, []);

  const cardClasses = cn(
    "bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden group",
    variant === 'compact' && "h-full",
    variant === 'list' && "flex gap-4"
  );

  const imageClasses = cn(
    "relative overflow-hidden",
    variant === 'default' && "h-48",
    variant === 'compact' && "h-40",
    variant === 'list' && "w-32 h-32 flex-shrink-0"
  );

  return (
    <article className={cardClasses}>
      {showImage && (
        <div className={imageClasses}>
          {!imageError && article.urlToImage || article.url ? (
            <Image
              src={article.urlToImage || article.url}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-500"
              onError={handleImageError}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <PlaceholderImage 
              className="w-full h-full bg-gray-100" 
              text={article.source.name}
            />
          )}
          
          {/* Source Badge */}
          <div className="absolute top-2 left-2">
            <span className="bg-black/70 text-white px-2 py-1 rounded text-xs font-medium">
              {article.source.name}
            </span>
          </div>
        </div>
      )}

      <div className={cn("p-4", variant === 'list' && "flex-1")}>
        {/* Category & Time */}
        <div className="flex items-center justify-between mb-2 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <Clock className="w-3 h-3" />
            <time dateTime={article.publishedAt}>
              {formatDistanceToNow(parseISO(article.publishedAt), { addSuffix: true })}
            </time>
          </div>
          {article.readTime && (
            <span>{article.readTime} min</span>
          )}
        </div>

        {/* Title */}
        <h3 className={cn(
          "font-semibold text-gray-900 mb-2 line-clamp-2 hover:text-emerald-600 transition-colors",
          variant === 'default' && "text-lg",
          variant === 'compact' && "text-base",
          variant === 'list' && "text-sm"
        )}>
          <Link 
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            {article.title}
          </Link>
        </h3>

        {/* Description */}
        <p className={cn(
          "text-gray-600 mb-3",
          variant === 'default' && "text-sm line-clamp-3",
          variant === 'compact' && "text-xs line-clamp-2",
          variant === 'list' && "text-xs line-clamp-2"
        )}>
          {article.description}
        </p>

        {/* Footer */}
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-500 truncate">
            {article.author || 'Editorial Team'}
          </span>
          
          <div className="flex items-center gap-2">
            <button
              onClick={toggleLike}
              className={cn(
                "p-1 rounded-full transition-colors",
                isLiked ? "text-red-500" : "text-gray-400 hover:text-red-500"
              )}
              aria-label="Like article"
            >
              <Heart className="w-4 h-4" fill={isLiked ? "currentColor" : "none"} />
            </button>
            <Link
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-gray-400 hover:text-emerald-600 transition-colors"
              aria-label="Read full article"
            >
              <ExternalLink className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
};

// ✅ ARTICLE GRID COMPONENT
const ArticleGrid: React.FC<ArticleGridProps> = ({ 
  articles, 
  startIndex = 0 
}) => {
  const displayArticles = useMemo(() => {
    return articles.slice(startIndex, startIndex + 12);
  }, [articles, startIndex]);

  if (displayArticles.length === 0) {
    return (
      <div className="col-span-full flex items-center justify-center py-12">
        <div className="text-center">
          <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Articles Found</h3>
          <p className="text-gray-600">Try selecting a different category or check back later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {displayArticles.map((article, index) => (
        <ArticleCard
          key={article.id}
          article={article}
          variant={index % 6 === 0 ? 'default' : 'compact'}
        />
      ))}
    </div>
  );
};

// ✅ MAIN NEWS CONTENT COMPONENT
const NewsContent: React.FC<NewsContentProps> = ({
  articles,
  category,
  isLoading = false,
  error = null,
  className
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showAllArticles, setShowAllArticles] = useState(false);

  const { featuredArticle, remainingArticles } = useMemo(() => {
    if (articles.length === 0) {
      return { featuredArticle: null, remainingArticles: [] };
    }
    
    return {
      featuredArticle: articles[0],
      remainingArticles: articles.slice(1)
    };
  }, [articles]);

  const displayedArticles = useMemo(() => {
    return showAllArticles ? remainingArticles : remainingArticles.slice(0, 12);
  }, [remainingArticles, showAllArticles]);

  const handleLoadMore = useCallback(() => {
    setShowAllArticles(true);
  }, []);

  if (isLoading) {
    return (
      <div className={cn("space-y-6", className)}>
        <LoadingSpinner size="lg" />
        <div className="text-center">
          <p className="text-gray-600">Loading latest news...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorBoundary>
        <div className={cn("bg-red-50 border border-red-200 rounded-lg p-6", className)}>
          <h3 className="text-red-800 font-medium mb-2">Failed to Load News</h3>
          <p className="text-red-600">{error}</p>
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <div className={cn("space-y-8", className)}>
      {/* Category Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 capitalize">
            {category === 'general' ? 'Latest News' : `${category} News`}
          </h2>
          <p className="text-gray-600 mt-1">
            {articles.length} articles available
          </p>
        </div>

        {/* View Toggle */}
        <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              "px-3 py-1 rounded-md text-sm font-medium transition-colors",
              viewMode === 'grid' 
                ? "bg-white text-gray-900 shadow-sm" 
                : "text-gray-600 hover:text-gray-900"
            )}
          >
            Grid
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              "px-3 py-1 rounded-md text-sm font-medium transition-colors",
              viewMode === 'list' 
                ? "bg-white text-gray-900 shadow-sm" 
                : "text-gray-600 hover:text-gray-900"
            )}
          >
            List
          </button>
        </div>
      </div>

      {/* Featured Article */}
      {featuredArticle && (
        <section className="mb-12">
          <FeaturedArticle article={featuredArticle} priority />
        </section>
      )}

      {/* Article Grid/List */}
      <section>
        {viewMode === 'grid' ? (
          <ArticleGrid articles={displayedArticles} />
        ) : (
          <div className="space-y-4">
            {displayedArticles.map((article) => (
              <ArticleCard
                key={article.id}
                article={article}
                variant="list"
              />
            ))}
          </div>
        )}
      </section>

      {/* Load More Button */}
      {!showAllArticles && remainingArticles.length > 12 && (
        <div className="text-center pt-8">
          <button
            onClick={handleLoadMore}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
          >
            Load More Articles ({remainingArticles.length - 12} remaining)
          </button>
        </div>
      )}

      {/* No Articles State */}
      {articles.length === 0 && (
        <div className="text-center py-12">
          <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-medium text-gray-900 mb-2">No News Available</h3>
          <p className="text-gray-600 mb-6">
            We're working to bring you the latest {category} news. Please check back soon.
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg transition-colors"
          >
            View All News
          </Link>
        </div>
      )}
    </div>
  );
};

export default NewsContent;