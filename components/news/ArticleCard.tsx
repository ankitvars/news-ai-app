'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Clock, ExternalLink, Bookmark, Share2 } from 'lucide-react';
import { NewsArticle } from '@/types/rss';
import { useNewsStore } from '@/store/newsStore';
import { cn } from '@/lib/utils';

interface ArticleCardProps {
  article: NewsArticle;
  variant?: 'hero' | 'featured' | 'compact' | 'default';
  className?: string;
  priority?: boolean;
}

export default function ArticleCard({ 
  article, 
  variant = 'default',
  className = '',
  priority = false
}: ArticleCardProps) {
  const { bookmarkedArticles, toggleBookmark, markAsRead } = useNewsStore();
  const isBookmarked = bookmarkedArticles.includes(article.id);

  const handleClick = () => {
    markAsRead(article.id);
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleBookmark(article.id);
  };

  // ✅ TYPE-SAFE CATEGORY HANDLING
  const categoryDisplay = article.category || 'general';
  const categoryLabel = categoryDisplay.charAt(0).toUpperCase() + categoryDisplay.slice(1);

  // ✅ TYPE-SAFE READING TIME (readTime not readingTime)
  const readingTimeDisplay = article.readTime || null;

  if (variant === 'hero') {
    return (
      <article className={cn("group cursor-pointer", className)}>
        <Link href={article.url} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
          <div className="relative h-96 lg:h-[500px] overflow-hidden rounded-lg">
            <Image
              src={article.urlToImage || '/images/placeholder-news.jpg'}
              alt={article.title}
              fill
              className="object-cover"
              priority={priority}
              sizes="(max-width: 768px) 100vw, 66vw"
            />
            
            {/* Overlay matching your design */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            
            {/* Content overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <span className="inline-block px-3 py-1 bg-emerald-500 text-xs font-medium rounded mb-3">
                {categoryLabel.toUpperCase()}
              </span>
              
              <h1 className="text-2xl lg:text-3xl font-bold mb-3 leading-tight">
                {article.title}
              </h1>
              
              <p className="text-gray-200 text-lg mb-4 line-clamp-2">
                {article.description}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center text-sm text-gray-300">
                  <span className="font-medium">{article.source.name}</span>
                  <span className="mx-2">•</span>
                  <time dateTime={article.publishedAt}>
                    {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                  </time>
                  {readingTimeDisplay && (
                    <>
                      <span className="mx-2">•</span>
                      <span>{readingTimeDisplay} min read</span>
                    </>
                  )}
                </div>
                
                <button
                  onClick={handleBookmark}
                  className={cn(
                    "p-2 rounded-full transition-all",
                    isBookmarked 
                      ? "bg-amber-500 text-white" 
                      : "bg-white/20 text-white hover:bg-white/30"
                  )}
                  aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
                >
                  <Bookmark className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'featured') {
    return (
      <article className={cn("group cursor-pointer", className)}>
        <Link href={article.url} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
          <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow border">
            <div className="relative h-48 overflow-hidden rounded-t-lg">
              <Image
                src={article.urlToImage || '/images/placeholder-news.jpg'}
                alt={article.title}
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-300"
                sizes="(max-width: 768px) 100vw, 33vw"
              />
              
              {/* Category badge overlay */}
              <div className="absolute top-3 left-3">
                <span className="inline-block px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded">
                  {categoryLabel}
                </span>
              </div>
            </div>
            
            <div className="p-4">
              <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                {article.title}
              </h3>
              
              <p className="text-gray-600 text-sm line-clamp-3 mb-3">
                {article.description}
              </p>
              
              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center">
                  <span className="font-medium">{article.source.name}</span>
                  <span className="mx-1">•</span>
                  <time dateTime={article.publishedAt}>
                    {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                  </time>
                </div>
                
                {readingTimeDisplay && (
                  <div className="flex items-center">
                    <Clock className="w-3 h-3 mr-1" />
                    {readingTimeDisplay} min
                  </div>
                )}
              </div>
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === 'compact') {
    return (
      <article className={cn("group cursor-pointer", className)}>
        <Link href={article.url} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
          <div className="flex gap-3 p-3 bg-white rounded-lg border hover:shadow-md transition-shadow">
            <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded">
              <Image
                src={article.urlToImage || '/images/placeholder-news.jpg'}
                alt={article.title}
                fill
                className="object-cover"
                sizes="80px"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded mb-1">
                {categoryLabel}
              </span>
              
              <h4 className="font-semibold text-sm line-clamp-2 mb-1 group-hover:text-emerald-600 transition-colors">
                {article.title}
              </h4>
              
              <div className="flex items-center text-xs text-gray-500">
                <span className="font-medium">{article.source.name}</span>
                <span className="mx-1">•</span>
                <time dateTime={article.publishedAt}>
                  {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                </time>
              </div>
            </div>
            
            <button
              onClick={handleBookmark}
              className={cn(
                "p-1 rounded transition-colors opacity-0 group-hover:opacity-100",
                isBookmarked 
                  ? "text-amber-500" 
                  : "text-gray-400 hover:text-amber-500"
              )}
              aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            >
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </Link>
      </article>
    );
  }

  // Default variant
  return (
    <article className={cn("group cursor-pointer", className)}>
      <Link href={article.url} target="_blank" rel="noopener noreferrer" onClick={handleClick}>
        <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 border overflow-hidden">
          <div className="relative h-48 overflow-hidden">
            <Image
              src={article.urlToImage || '/images/placeholder-news.jpg'}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 100vw, 300px"
            />
            
            <button
              onClick={handleBookmark}
              className={cn(
                "absolute top-3 right-3 p-2 rounded-full backdrop-blur-sm transition-all opacity-0 group-hover:opacity-100",
                isBookmarked 
                  ? "bg-amber-500 text-white" 
                  : "bg-white/80 text-gray-700 hover:bg-white"
              )}
              aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
            >
              <Bookmark className="w-4 h-4" />
            </button>
            
            {/* Category badge */}
            <div className="absolute top-3 left-3">
              <span className="inline-block px-2 py-1 bg-emerald-600 text-white text-xs font-medium rounded">
                {categoryLabel}
              </span>
            </div>
          </div>
          
          <div className="p-4">
            <h3 className="font-bold text-lg mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
              {article.title}
            </h3>
            
            <p className="text-gray-600 text-sm line-clamp-3 mb-3">
              {article.description}
            </p>
            
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center">
                <span className="font-medium">{article.source.name}</span>
                <span className="mx-1">•</span>
                <time dateTime={article.publishedAt}>
                  {formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true })}
                </time>
                {readingTimeDisplay && (
                  <>
                    <span className="mx-1">•</span>
                    <span>{readingTimeDisplay} min</span>
                  </>
                )}
              </div>
              
              <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        </div>
      </Link>
    </article>
  );
}