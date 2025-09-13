'use client';

import { useState, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Share2, 
  Bookmark, 
  BookmarkCheck, 
  Clock, 
  User, 
  TrendingUp, 
  ExternalLink,
  Facebook,
  Twitter,
  Linkedin,
  Copy,
  Eye,
  ThumbsUp,
  MessageCircle,
  Flag,
  Download,
  Volume2,
  VolumeX,
  Maximize,
  ChevronRight,
  Star,
  AlertTriangle
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import { Article } from '@/types/article';
import { useNewsStore } from '@/stores/newsStore';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import RelatedArticles from '@/components/sections/RelatedArticles';
import ArticleProgress from '@/components/ui/ArticleProgress';
import SocialShare from '@/components/ui/SocialShare';
import ErrorBoundary from '@/components/error/ErrorBoundary';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

interface ArticleDetailPageProps {
  articleId: string;
}

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" }
  },
  exit: { 
    opacity: 0, 
    y: -20,
    transition: { duration: 0.3 }
  }
};

export default function ArticleDetailPage({ articleId }: ArticleDetailPageProps) {
  const router = useRouter();
  const { bookmarkedArticles, toggleBookmark, markAsRead } = useNewsStore();
  
  // Article state
  const [article, setArticle] = useState<Article | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // UI state
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [isReading, setIsReading] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [estimatedReadTime, setEstimatedReadTime] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [textToSpeechActive, setTextToSpeechActive] = useState(false);

  // Fetch article data
  useEffect(() => {
    const fetchArticle = async () => {
      try {
        console.log('📖 Fetching article:', articleId);
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/articles/${articleId}`);
        
        if (!response.ok) {
          throw new Error(response.status === 404 ? 'Article not found' : 'Failed to fetch article');
        }

        const data = await response.json();
        
        if (!data.article) {
          throw new Error('Article data not available');
        }

        setArticle(data.article);
        setIsBookmarked(bookmarkedArticles.includes(data.article.id));
        
        // Calculate reading time (avg 200 words per minute)
        const wordCount = data.article.perspective_text.split(/\s+/).length;
        setEstimatedReadTime(Math.ceil(wordCount / 200));
        
        // Mark as read
        markAsRead(data.article.id);
        
        console.log('✅ Article loaded successfully');
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : 'Failed to fetch article';
        console.error('❌ Article fetch error:', errorMessage);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    if (articleId) {
      fetchArticle();
    }
  }, [articleId, bookmarkedArticles, markAsRead]);

  // Reading progress tracking
  useEffect(() => {
    if (!article) return;

    const handleScroll = () => {
      const articleElement = document.getElementById('article-content');
      if (!articleElement) return;

      const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
      const articleTop = articleElement.offsetTop;
      const articleHeight = articleElement.offsetHeight;
      
      const progress = Math.min(
        Math.max((scrollTop - articleTop) / (articleHeight - clientHeight), 0),
        1
      );
      
      setReadingProgress(progress * 100);
      setIsReading(progress > 0.1 && progress < 0.9);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [article]);

  // Bookmark handler
  const handleBookmark = () => {
    if (article) {
      toggleBookmark(article.id);
      setIsBookmarked(!isBookmarked);
      console.log('🔖 Article bookmark toggled');
    }
  };

  // Share handlers
  const handleShare = (platform: string) => {
    if (!article) return;
    
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const text = article.summary;
    
    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
        break;
      case 'linkedin':
        window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`);
        break;
      case 'copy':
        navigator.clipboard.writeText(url);
        break;
    }
    
    setShowShareMenu(false);
    console.log('🔗 Article shared via:', platform);
  };

  // Text-to-speech
  const toggleTextToSpeech = () => {
    if (!article) return;
    
    if (textToSpeechActive) {
      speechSynthesis.cancel();
      setTextToSpeechActive(false);
    } else {
      const utterance = new SpeechSynthesisUtterance(article.perspective_text);
      utterance.rate = 0.8;
      utterance.onend = () => setTextToSpeechActive(false);
      speechSynthesis.speak(utterance);
      setTextToSpeechActive(true);
    }
  };

  // Utility functions
  const getConfidenceColor = (score: number) => {
    if (score >= 0.8) return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    if (score >= 0.6) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const getImageUrl = (article: Article) => {
    return article.image_url || '/placeholder-article.jpg';
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="space-y-8 animate-pulse">
            {/* Back button skeleton */}
            <div className="h-8 w-24 bg-gray-200 rounded"></div>
            
            {/* Title skeleton */}
            <div className="space-y-4">
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            </div>
            
            {/* Meta info skeleton */}
            <div className="flex gap-4">
              <div className="h-4 bg-gray-200 rounded w-32"></div>
              <div className="h-4 bg-gray-200 rounded w-24"></div>
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </div>
            
            {/* Image skeleton */}
            <div className="h-64 md:h-96 bg-gray-200 rounded-xl"></div>
            
            {/* Content skeleton */}
            <div className="space-y-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded w-full"></div>
              ))}
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !article) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              {error === 'Article not found' ? 'Article Not Found' : 'Something Went Wrong'}
            </h1>
            <p className="text-gray-600 text-lg max-w-md mx-auto">
              {error || 'The requested article could not be loaded. Please try again later.'}
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.back()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors"
              >
                <ArrowLeft size={16} />
                Go Back
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-2 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Home
              </Link>
            </div>
          </motion.div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* Progress Bar */}
        <ArticleProgress progress={readingProgress} />
        
        <Header />

        <motion.main
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="relative"
        >
          {/* Breadcrumb Navigation */}
          <div className="bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <nav className="flex items-center gap-2 text-sm text-gray-500">
                <Link href="/" className="hover:text-gray-700 transition-colors">
                  Home
                </Link>
                <ChevronRight size={14} />
                <Link 
                  href={`/${article.category || 'news'}`}
                  className="hover:text-gray-700 transition-colors capitalize"
                >
                  {article.category || 'News'}
                </Link>
                <ChevronRight size={14} />
                <span className="text-gray-900 font-medium truncate">
                  {article.summary.length > 50 ? 
                    article.summary.substring(0, 50) + '...' : 
                    article.summary
                  }
                </span>
              </nav>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Main Article Content */}
              <article className="lg:col-span-3">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                  
                  {/* Article Header */}
                  <header className="p-8 pb-0">
                    {/* Back Button */}
                    <button
                      onClick={() => router.back()}
                      className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors group"
                    >
                      <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                      <span>Back to news</span>
                    </button>

                    {/* Category Badge */}
                    {article.category && (
                      <div className="mb-4">
                        <Link
                          href={`/${article.category}`}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium hover:bg-blue-200 transition-colors"
                        >
                          <span className="capitalize">{article.category}</span>
                          <ExternalLink size={12} />
                        </Link>
                      </div>
                    )}

                    {/* Article Title */}
                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight mb-6">
                      {article.summary}
                    </h1>

                    {/* Article Meta */}
                    <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 mb-6">
                      <div className="flex items-center gap-2">
                        <User size={16} />
                        <span className="font-medium">{article.citation_source || 'Unknown Source'}</span>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Clock size={16} />
                        <time dateTime={article.created_at}>
                          {format(new Date(article.created_at), 'MMM dd, yyyy • h:mm a')}
                        </time>
                      </div>

                      <div className="flex items-center gap-2">
                        <Eye size={16} />
                        <span>{estimatedReadTime} min read</span>
                      </div>

                      {article.confidence_score && (
                        <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${getConfidenceColor(article.confidence_score)}`}>
                          <Star size={14} />
                          <span className="font-medium">
                            {Math.round(article.confidence_score * 100)}% confidence
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between border-t border-gray-200 pt-6">
                      <div className="flex items-center gap-4">
                        <button
                          onClick={handleBookmark}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                            isBookmarked
                              ? 'bg-yellow-50 text-yellow-700 border border-yellow-200'
                              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                          }`}
                        >
                          {isBookmarked ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                          <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                        </button>

                        <button
                          onClick={toggleTextToSpeech}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-50 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                          {textToSpeechActive ? <VolumeX size={16} /> : <Volume2 size={16} />}
                          <span>{textToSpeechActive ? 'Stop' : 'Listen'}</span>
                        </button>
                      </div>

                      <div className="relative">
                        <button
                          onClick={() => setShowShareMenu(!showShareMenu)}
                          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-lg transition-colors"
                        >
                          <Share2 size={16} />
                          <span>Share</span>
                        </button>

                        <AnimatePresence>
                          {showShareMenu && (
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute right-0 top-full mt-2 bg-white border border-gray-200 rounded-lg shadow-lg p-2 z-10 min-w-48"
                            >
                              <button
                                onClick={() => handleShare('twitter')}
                                className="flex items-center gap-3 w-full px-3 py-2 text-left hover:bg-gray-50 rounded-md transition-colors"
                              >
                                <Twitter size={16} className="text-blue-500" />
                                <span>Twitter</span>
                              </button>
                              <button
                                onClick={() => handleShare('facebook')}
                                className="flex items-center gap-3 w-full px-3 py-2 text-left hover:bg-gray-50 rounded-md transition-colors"
                              >
                                <Facebook size={16} className="text-blue-600" />
                                <span>Facebook</span>
                              </button>
                              <button
                                onClick={() => handleShare('linkedin')}
                                className="flex items-center gap-3 w-full px-3 py-2 text-left hover:bg-gray-50 rounded-md transition-colors"
                              >
                                <Linkedin size={16} className="text-blue-700" />
                                <span>LinkedIn</span>
                              </button>
                              <button
                                onClick={() => handleShare('copy')}
                                className="flex items-center gap-3 w-full px-3 py-2 text-left hover:bg-gray-50 rounded-md transition-colors"
                              >
                                <Copy size={16} className="text-gray-600" />
                                <span>Copy link</span>
                              </button>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </header>

                  {/* Article Image */}
                  {article.image_url && (
                    <div className="relative h-64 md:h-96 m-8 rounded-xl overflow-hidden group">
                      <Image
                        src={getImageUrl(article)}
                        alt={article.summary}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                        priority
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 75vw, 60vw"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    </div>
                  )}

                  {/* Article Content */}
                  <div id="article-content" className="p-8">
                    <div className="prose prose-lg max-w-none">
                      <div className="text-gray-800 leading-relaxed space-y-6 text-lg">
                        {article.perspective_text.split('\n\n').map((paragraph, index) => (
                          <p key={index} className="mb-6">
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    </div>

                    {/* Citation */}
                    {article.citation_snippet && (
                      <div className="mt-8 p-6 bg-blue-50 border-l-4 border-blue-500 rounded-r-xl">
                        <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                          <ExternalLink size={16} />
                          Source Citation
                        </h3>
                        <blockquote className="text-gray-700 italic mb-4 text-lg">
                          "{article.citation_snippet}"
                        </blockquote>
                        <div className="flex items-center justify-between text-sm text-gray-600">
                          <span className="font-medium">— {article.citation_source}</span>
                          {article.citation_score && (
                            <span className="flex items-center gap-1">
                              <Star size={14} />
                              Source reliability: {Math.round(article.citation_score * 100)}%
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Article Flags */}
                    {article.flags && (
                      <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 text-red-700">
                          <Flag size={16} />
                          <span className="font-medium">Content Notice</span>
                        </div>
                        <p className="text-red-600 text-sm mt-1">{article.flags}</p>
                      </div>
                    )}

                    {/* Article Meta Footer */}
                    <div className="mt-12 pt-8 border-t border-gray-200">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Article Information</h4>
                          <div className="space-y-1">
                            <div><span className="font-medium">Article ID:</span> {article.article_uuid}</div>
                            <div><span className="font-medium">Published:</span> {format(new Date(article.created_at), 'PPP')}</div>
                            {article.category && (
                              <div><span className="font-medium">Category:</span> {article.category}</div>
                            )}
                          </div>
                        </div>
                        
                        {(article.citation_id || article.citation_score) && (
                          <div>
                            <h4 className="font-medium text-gray-900 mb-2">Source Information</h4>
                            <div className="space-y-1">
                              {article.citation_id && (
                                <div><span className="font-medium">Citation ID:</span> {article.citation_id}</div>
                              )}
                              {article.citation_score && (
                                <div><span className="font-medium">Source Score:</span> {Math.round(article.citation_score * 100)}%</div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>

              {/* Sidebar */}
              <aside className="lg:col-span-1">
                <div className="sticky top-24 space-y-6">
                  
                  {/* Social Share Widget */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                      <Share2 size={16} />
                      Share Article
                    </h3>
                    <SocialShare 
                      url={typeof window !== 'undefined' ? window.location.href : ''}
                      title={article.summary}
                    />
                  </div>

                  {/* Related Articles */}
                  <Suspense fallback={<LoadingSpinner size="sm" text="Loading related..." />}>
                    <RelatedArticles 
                      currentArticleId={article.id}
                      category={article.category}
                    />
                  </Suspense>

                  {/* Newsletter Signup */}
                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl shadow-md p-6 border border-blue-100">
                    <h3 className="font-bold text-gray-900 mb-3">
                      📧 Stay Updated
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      Get the latest news delivered to your inbox.
                    </p>
                    <form className="space-y-3">
                      <input
                        type="email"
                        placeholder="Enter your email"
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                      >
                        Subscribe
                      </button>
                    </form>
                  </div>

                </div>
              </aside>
            </div>
          </div>
        </motion.main>

        <Footer />

        {/* Click outside to close share menu */}
        {showShareMenu && (
          <div
            className="fixed inset-0 z-5"
            onClick={() => setShowShareMenu(false)}
          />
        )}
      </div>
    </ErrorBoundary>
  );
}