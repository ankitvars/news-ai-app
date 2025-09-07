import { Suspense } from 'react';
import { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import NewsContent from '@/components/news/NewsContent';
import TrendingHeadlines from '@/components/news/TrendingHeadlines';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { getNewsByCategory } from '@/lib/rss-parserv2';
import { NewsArticle, NewsCategory } from '@/types/rss';
import { ParsedNewsArticle } from '@/types/rss';
import { validateNewsCategory, getDefaultCategory } from '@/lib/category-utils';

export const metadata: Metadata = {
  title: 'Newsletter - Latest News & Headlines',
  description: 'Stay updated with the latest news from trusted sources worldwide',
};

interface PageProps {
  searchParams: Promise<{ category?: string }>;
}

// ✅ FIXED: Properly await searchParams in Next.js 15
async function NewsPage({ searchParams }: PageProps) {
  const resolvedSearchParams = await searchParams;
const categoryParam = resolvedSearchParams?.category;
  const category: NewsCategory = validateNewsCategory(categoryParam) || getDefaultCategory();

  // ✅ GRACEFUL ERROR HANDLING
  let articles: ParsedNewsArticle[];
  let trendingArticles: NewsArticle[];

  try {
    [articles, trendingArticles] = await Promise.all([
      getNewsByCategory(category as any, 20),
      getNewsByCategory('general', 10), // For trending
    ]);
  } catch (error) {
    console.error('Failed to load news:', error);
    articles = [];
    trendingArticles = [];
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Suspense fallback={<LoadingSpinner />}>
              <NewsContent articles={articles} category={category} />
            </Suspense>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Suspense fallback={<LoadingSpinner />}>
              <TrendingHeadlines headlines={trendingArticles} />
            </Suspense>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default NewsPage;