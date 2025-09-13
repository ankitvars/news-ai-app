'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Clock, 
  User, 
  TrendingUp, 
  ExternalLink, 
  Bookmark, 
  BookmarkCheck,
  Star,
  AlertTriangle,
  CheckCircle,
  Eye,
  Share2
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Article } from '@/types/article';
import { cn } from '@/lib/utils';
import React from 'react';

interface ResponsiveNewsCardProps {
  article: Article;
  variant?: 'standard' | 'featured' | 'list' | 'compact';
  className?: string;
  showQualityIndicator?: boolean;
  hideProblematicFlags?: boolean;
}

export default function ResponsiveNewsCard({
  article,
  variant = 'standard',
  className = '',
  showQualityIndicator = false,
  hideProblematicFlags = true
}: ResponsiveNewsCardProps) {
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  // Utility functions
  const getImageUrl = (article: Article) => {
    if (imageError) {
      return generatePlaceholderUrl(400, 300, article.category || 'News');
    }
    return article.image_url || generatePlaceholderUrl(400, 300, article.category || 'News');
  };

  const generatePlaceholderUrl = (width: number, height: number, text: string): string => {
    return `https://via.placeholder.com/${width}x${height}/f3f4f6/6b7280?text=${encodeURIComponent(text)}`;
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.9) return 'text-emerald-700 bg-emerald-100 border-emerald-300';
    if (score >= 0.8) return 'text-green-700 bg-green-100 border-green-300';
    if (score >= 0.6) return 'text-amber-700 bg-amber-100 border-amber-300';
    return 'text-red-700 bg-red-100 border-red-300';
  };

  const getQualityIcon = (score: number) => {
    if (score >= 0.9) return CheckCircle;
    if (score >= 0.8) return Star;
    if (score >= 0.6) return AlertTriangle;
    return AlertTriangle;
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };

  const shouldShowFlags = () => {
    if (hideProblematicFlags) {
      // Hide problematic flags like "Unsupported citation"
      const problematicFlags = ['unsupported citation', 'no citation', 'invalid source'];
      return article.flags && 
             !problematicFlags.some(flag => 
               article.flags?.toLowerCase().includes(flag.toLowerCase())
             );
    }
    return !!article.flags;
  };

  // Responsive variants
  const getCardClasses = () => {
    const baseClasses = 'bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden';
    
    switch (variant) {
      case 'featured':
        return cn(baseClasses, 'h-full min-h-[400px] sm:min-h-[500px]');
      case 'list':
        return cn(baseClasses, 'flex flex-col sm:flex-row h-auto sm:h-32');
      case 'compact':
        return cn(baseClasses, 'h-full min-h-[200px]');
      default:
        return cn(baseClasses, 'h-full min-h-[300px] sm:min-h-[350px]');
    }
  };

  const getImageClasses = () => {
    switch (variant) {
      case 'featured':
        return 'relative h-48 sm:h-64 lg:h-80 overflow-hidden';
      case 'list':
        return 'relative w-full h-32 sm:w-32 sm:h-full flex-shrink-0 overflow-hidden';
      case 'compact':
        return 'relative h-24 sm:h-32 overflow-hidden';
      default:
        return 'relative h-32 sm:h-40 lg:h-48 overflow-hidden';
    }
  };

  const getContentClasses = () => {
    switch (variant) {
      case 'featured':
        return 'p-4 sm:p-6 lg:p-8 flex flex-col justify-between flex-1';
      case 'list':
        return 'p-4 flex flex-col justify-between flex-1';
      case 'compact':
        return 'p-3 sm:p-4 flex flex-col justify-between flex-1';
      default:
        return 'p-4 sm:p-6 flex flex-col justify-between flex-1';
    }
  };

  const getTitleClasses = () => {
    switch (variant) {
      case 'featured':
        return 'text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight';
      case 'list':
        return 'text-sm sm:text-base font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors';
      case 'compact':
        return 'text-sm font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors';
      default:
        return 'text-base sm:text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors';
    }
  };

  const getDescriptionClasses = () => {
    switch (variant) {
      case 'featured':
        return 'text-sm sm:text-base text-gray-600 line-clamp-3 mb-4 leading-relaxed';
      case 'list':
        return 'text-xs sm:text-sm text-gray-600 line-clamp-2 mb-2 hidden sm:block';
      case 'compact':
        return 'text-xs text-gray-600 line-clamp-2 mb-2 hidden';
      default:
        return 'text-sm text-gray-600 line-clamp-3 mb-3';
    }
  };

  const cardVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.4, ease: "easeOut" }
    },
    hover: { 
      y: -2,
      transition: { duration: 0.2 }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
      className={cn(getCardClasses(), className)}
    >
      <Link href={`/article/${article.id}`} className="block h-full">
        <div className={cn('h-full flex', variant === 'list' ? 'flex-col sm:flex-row' : 'flex-col')}>
          
          {/* Image Container */}
          <div className={getImageClasses()}>
            <Image
              src={getImageUrl(article)}
              alt={article.summary}
              fill
              className={cn(
                'object-cover transition-all duration-300 group-hover:scale-105',
                !isImageLoaded && 'bg-gray-200'
              )}
              onLoad={() => setIsImageLoaded(true)}
              onError={() => setImageError(true)}
              sizes={
                variant === 'featured' ? 
                '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw' :
                variant === 'list' ?
                '(max-width: 640px) 100vw, 128px' :
                '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw'
              }
            />
            
            {/* Overlay for featured variant */}
            {variant === 'featured' && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            )}

            {/* Badges */}
            <div className="absolute top-2 sm:top-3 left-2 sm:left-3 flex flex-wrap gap-1 sm:gap-2">
              {/* Breaking/Trending Badge */}
              {article.citation_score && article.citation_score > 0.9 && (
                <span className="px-2 py-1 bg-red-600 text-white text-xs font-bold rounded tracking-wide">
                  BREAKING
                </span>
              )}
              
              {/* Category Badge */}
              {article.category && (
                <span className="px-2 py-1 bg-blue-600 text-white text-xs font-medium rounded capitalize">
                  {article.category}
                </span>
              )}
            </div>

            {/* Quality Indicator */}
            {showQualityIndicator && article.confidence_score && (
              <div className="absolute top-2 sm:top-3 right-2 sm:right-3">
                <div className={cn(
                  'flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full border backdrop-blur-sm',
                  getConfidenceColor(article.confidence_score)
                )}>
                  {React.createElement(getQualityIcon(article.confidence_score), { size: 10 })}
                  <span>{Math.round(article.confidence_score * 100)}%</span>
                </div>
              </div>
            )}
          </div>

          {/* Content */}
          <div className={getContentClasses()}>
            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-500 mb-2 sm:mb-3">
              <div className="flex items-center gap-1">
                <User size={12} className="sm:w-3 sm:h-3" />
                <span className="truncate max-w-24 sm:max-w-32">
                  {article.citation_source || 'News Source'}
                </span>
              </div>
              <span className="hidden sm:inline">•</span>
              <div className="flex items-center gap-1">
                <Clock size={12} className="sm:w-3 sm:h-3" />
                <span className="whitespace-nowrap">
                  {formatDistanceToNow(new Date(article.created_at), { addSuffix: true })}
                </span>
              </div>
              {variant === 'featured' && (
                <>
                  <span className="hidden lg:inline">•</span>
                  <div className="hidden lg:flex items-center gap-1">
                    <TrendingUp size={12} />
                    <span>Trending</span>
                  </div>
                </>
              )}
            </div>

            {/* Title */}
            <h3 className={getTitleClasses()}>
              {variant === 'compact' ? 
                truncateText(article.summary, 60) : 
                article.summary
              }
            </h3>

            {/* Description */}
            <p className={getDescriptionClasses()}>
              {variant === 'list' ? 
                truncateText(article.perspective_text, 100) :
                variant === 'featured' ?
                truncateText(article.perspective_text, 200) :
                truncateText(article.perspective_text, 150)
              }
            </p>

            {/* Flags - Only show if not problematic */}
            {shouldShowFlags() && (
              <div className="mb-2 sm:mb-3">
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-800 text-xs rounded-full">
                  <AlertTriangle size={10} />
                  {article.flags}
                </span>
              </div>
            )}

            {/* Footer */}
            <div className="flex items-center justify-between mt-auto pt-2 sm:pt-3">
              <div className="flex items-center gap-2 text-blue-600 text-xs sm:text-sm font-medium">
                <span>Read more</span>
                <ExternalLink size={12} className="sm:w-4 sm:h-4" />
              </div>
              
              {/* Source Reliability */}
              {article.citation_score && variant !== 'compact' && (
                <span className="text-xs text-gray-500 hidden sm:inline">
                  {Math.round(article.citation_score * 100)}% reliable
                </span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}