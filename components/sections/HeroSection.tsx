'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Clock, TrendingUp, User, ExternalLink, Star } from 'lucide-react';
import { useNewsStore } from '@/stores/newsStore';
import { formatDistanceToNow } from 'date-fns';
import { Article } from '@/types/article';
import { cn } from '@/lib/utils';

export default function HeroSection() {
  const { featuredArticles, setFeaturedArticles } = useNewsStore();
  const [heroArticle, setHeroArticle] = useState<Article | null>(null);
  const [sideArticles, setSideArticles] = useState<Article[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (featuredArticles.length === 0) {
      fetchFeaturedArticles();
    } else {
      organizeHeroContent(featuredArticles);
      setIsLoading(false);
    }
  }, [featuredArticles]);

  const fetchFeaturedArticles = async () => {
    try {
      setIsLoading(true);
      console.log('🎯 Fetching featured articles for hero section...');
      
      const response = await fetch('/api/articles?featured=true&limit=4&sort=quality');
      const data = await response.json();
      
      if (data.articles && data.articles.length > 0) {
        setFeaturedArticles(data.articles);
        organizeHeroContent(data.articles);
      } else {
        // Fallback content if no articles
        setHeroArticle(createFallbackHeroArticle());
        setSideArticles(createFallbackSideArticles());
      }
    } catch (error) {
      console.error('❌ Failed to fetch featured articles:', error);
      // Set fallback content on error
      setHeroArticle(createFallbackHeroArticle());
      setSideArticles(createFallbackSideArticles());
    } finally {
      setIsLoading(false);
    }
  };

  const organizeHeroContent = (articles: Article[]) => {
    if (articles.length > 0) {
      setHeroArticle(articles[0]);
      setSideArticles(articles.slice(1, 4));
    }
  };

  const createFallbackHeroArticle = (): Article => ({
    id: 'fallback-hero',
    article_uuid: 'fallback-uuid',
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
  });

  const createFallbackSideArticles = (): Article[] => [
    {
      id: 'fallback-1',
      article_uuid: 'fallback-uuid-1',
      summary: "Furor Over Chinese Spy Balloon Leads to a Diplomatic Crisis",
      perspective_text: "The incident has strained relations between the two superpowers.",
      url: '#',
      image_url: generatePlaceholderUrl(100, 100, 'World News'),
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
    },
    {
      id: 'fallback-2',
      article_uuid: 'fallback-uuid-2',
      summary: "More Airports to Use Greener 'Glide' Approach to Landing",
      perspective_text: "Environmental initiative gains momentum across aviation industry.",
      url: '#',
      image_url: generatePlaceholderUrl(100, 100, 'Technology'),
      source: 'Tech Desk',
      category: 'Technology',
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      confidence_score: 0.82,
      citation_source: 'Aviation Weekly',
      citation_snippet: "Green technology adoption",
      citation_score: 0.79,
      flags: null,
      citation_id: null
    },
    {
      id: 'fallback-3',
      article_uuid: 'fallback-uuid-3',
      summary: "Mystery Portrait May Be a Raphael, Artificial Intelligence Suggests",
      perspective_text: "Advanced AI analysis reveals potential masterpiece discovery.",
      url: '#',
      image_url: generatePlaceholderUrl(100, 100, 'Arts'),
      source: 'Arts Desk',
      category: 'Arts',
      published_at: new Date().toISOString(),
      created_at: new Date().toISOString(),
      confidence_score: 0.76,
      citation_source: 'Art Weekly',
      citation_snippet: "AI art authentication",
      citation_score: 0.73,
      flags: null,
      citation_id: null
    }
  ];

  const generatePlaceholderUrl = (width: number, height: number, text: string): string => {
    return `https://via.placeholder.com/${width}x${height}/1f2937/ffffff?text=${encodeURIComponent(text)}`;
  };

  const getImageUrl = (article: Article) => {
    return article.image_url || generatePlaceholderUrl(400, 300, article.category || 'News');
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-emerald-700 bg-emerald-100 border-emerald-200';
    if (score >= 0.6) return 'text-amber-700 bg-amber-100 border-amber-200';
    return 'text-red-700 bg-red-100 border-red-200';
  };

  const truncateText = (text: string, maxLength: number) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength).trim() + '...';
  };

  // Loading skeleton
  if (isLoading) {
    return (
      <section className="w-full max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
          {/* Main hero skeleton */}
          <div className="lg:col-span-2">
            <div className="aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10] bg-gray-200 rounded-xl animate-pulse"></div>
          </div>
          {/* Side articles skeleton */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 sm:h-32 lg:h-24 bg-gray-200 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!heroArticle) return null;

  return (
    <section className="w-full max-w-7xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
        
        {/* Main Featured Article - Responsive Layout */}
        <motion.article
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-2 group cursor-pointer"
        >
          <Link href={`/article/${heroArticle.id}`} className="block h-full">
            <div className="relative bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 h-full min-h-[300px] sm:min-h-[400px] lg:min-h-[500px]">
              
              {/* Responsive Image Container */}
              <div className="relative h-48 sm:h-64 lg:h-80 overflow-hidden">
                <Image
                  src={getImageUrl(heroArticle)}
                  alt={heroArticle.summary}
                  fill
                  className="object-cover transition-transform duration-300 group-hover:scale-105"
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 66vw"
                />
                
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                
                {/* Breaking News Badge - Responsive */}
                <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                  <span className="px-2 py-1 sm:px-3 sm:py-1 bg-red-600 text-white text-xs sm:text-sm font-bold rounded tracking-wide">
                    BREAKING
                  </span>
                </div>

                {/* Confidence Score - Responsive */}
                {heroArticle.confidence_score && (
                  <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
                    <span className={cn(
                      'px-2 py-1 text-xs font-medium rounded-full border backdrop-blur-sm',
                      getConfidenceColor(heroArticle.confidence_score)
                    )}>
                      <Star size={10} className="inline mr-1" />
                      {Math.round(heroArticle.confidence_score * 100)}%
                    </span>
                  </div>
                )}

                {/* Mobile Title Overlay for better UX */}
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:hidden">
                  <h1 className="text-white font-bold text-lg leading-tight line-clamp-2">
                    {truncateText(heroArticle.summary, 80)}
                  </h1>
                </div>
              </div>

              {/* Content Section - Responsive Padding */}
              <div className="p-4 sm:p-6 lg:p-8 flex flex-col justify-between h-full">
                {/* Meta Information - Responsive Text */}
                <div className="flex flex-wrap items-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500 mb-3">
                  <div className="flex items-center gap-1">
                    <User size={12} className="sm:w-4 sm:h-4" />
                    <span className="truncate max-w-32 sm:max-w-none">
                      {heroArticle.citation_source || 'News Source'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock size={12} className="sm:w-4 sm:h-4" />
                    <span className="whitespace-nowrap">
                      {formatDistanceToNow(new Date(heroArticle.created_at), { addSuffix: true })}
                    </span>
                  </div>
                  <div className="hidden sm:flex items-center gap-1">
                    <TrendingUp size={14} />
                    <span>Trending</span>
                  </div>
                </div>

                {/* Title - Hidden on mobile since it's in overlay */}
                <h1 className="hidden sm:block text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-blue-600 transition-colors leading-tight">
                  {heroArticle.summary}
                </h1>

                {/* Description - Responsive */}
                <p className="text-sm sm:text-base text-gray-600 line-clamp-2 sm:line-clamp-3 mb-4 leading-relaxed">
                  {truncateText(heroArticle.perspective_text, 200)}
                </p>

                {/* Footer - Responsive */}
                <div className="flex items-center justify-between mt-auto">
                  <div className="flex items-center gap-2 text-blue-600 text-xs sm:text-sm font-medium">
                    <span>Read more</span>
                    <ExternalLink size={12} className="sm:w-4 sm:h-4" />
                  </div>
                  
                  {heroArticle.citation_score && (
                    <span className="text-xs text-gray-500 hidden sm:inline">
                      Source: {Math.round(heroArticle.citation_score * 100)}% reliable
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Link>
        </motion.article>

        {/* Side Articles - Responsive Grid */}
        <div className="space-y-4">
          {/* Header - Responsive */}
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-bold text-gray-900 flex items-center gap-2">
              🔥 <span className="hidden sm:inline">Trending Headlines</span>
              <span className="sm:hidden">Trending</span>
            </h2>
            <button className="text-xs bg-gray-900 text-white px-2 py-1 rounded hover:bg-gray-800 transition-colors">
              View All
            </button>
          </div>
          
          {/* Articles Grid - Responsive Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3 sm:gap-4">
            {sideArticles.map((article, index) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group cursor-pointer"
              >
                <Link href={`/article/${article.id}`} className="block h-full">
                  <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all duration-300 p-3 sm:p-4 border-l-4 border-blue-500 h-full min-h-[80px] sm:min-h-[100px]">
                    <div className="flex gap-3 h-full">
                      
                      {/* Article Image - Responsive Size */}
                      <div className="relative w-12 h-12 sm:w-16 sm:h-16 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                        <Image
                          src={getImageUrl(article)}
                          alt={article.summary}
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 48px, 64px"
                        />
                      </div>

                      {/* Article Content - Responsive */}
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h3 className="text-xs sm:text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors mb-1 leading-tight">
                            {truncateText(article.summary, 100)}
                          </h3>
                          
                          <div className="flex flex-wrap items-center gap-1 sm:gap-2 text-xs text-gray-500">
                            <span className="truncate max-w-20 sm:max-w-24">
                              {article.citation_source}
                            </span>
                            <span className="hidden sm:inline">•</span>
                            <span className="hidden sm:inline whitespace-nowrap">
                              {formatDistanceToNow(new Date(article.created_at), { addSuffix: true })}
                            </span>
                          </div>
                        </div>

                        {/* Confidence Indicator - Responsive */}
                        {article.confidence_score && (
                          <div className="mt-1 sm:mt-2">
                            <div className="w-full bg-gray-200 rounded-full h-1">
                              <div
                                className="h-1 rounded-full bg-gradient-to-r from-green-400 to-green-600"
                                style={{ width: `${article.confidence_score * 100}%` }}
                              />
                            </div>
                            <span className="text-xs text-green-600 font-medium mt-1 hidden sm:inline">
                              {Math.round(article.confidence_score * 100)}% reliable
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>

          {/* View All Link - Responsive */}
          <Link
            href="/trending"
            className="block text-center py-2 sm:py-3 text-blue-600 hover:text-blue-700 font-medium text-xs sm:text-sm border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
          >
            <span className="sm:hidden">More →</span>
            <span className="hidden sm:inline">View All Trending →</span>
          </Link>
        </div>
      </div>
    </section>
  );
}