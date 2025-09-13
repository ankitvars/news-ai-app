'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Clock, TrendingUp } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Article } from '@/types/article';

interface RelatedArticlesProps {
  currentArticleId: string;
  category?: string;
}

export default function RelatedArticles({ currentArticleId, category }: RelatedArticlesProps) {
  const [relatedArticles, setRelatedArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRelatedArticles = async () => {
      try {
        setLoading(true);
        
        const params = new URLSearchParams({
          category: category || 'all',
          limit: '5',
          exclude: currentArticleId
        });

        const response = await fetch(`/api/articles/related?${params}`);
        const data = await response.json();
        
        if (data.articles) {
          setRelatedArticles(data.articles);
        }
      } catch (error) {
        console.error('Failed to fetch related articles:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchRelatedArticles();
  }, [currentArticleId, category]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="h-6 bg-gray-200 rounded mb-4 animate-pulse"></div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3">
              <div className="w-16 h-16 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3 animate-pulse"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (relatedArticles.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5 text-blue-500" />
        Related Articles
      </h3>
      
      <div className="space-y-4">
        {relatedArticles.map((article, index) => (
          <Link
            key={article.id}
            href={`/article/${article.id}`}
            className="block group"
          >
            <article className="flex gap-3 p-2 -m-2 rounded-lg hover:bg-gray-50 transition-colors">
              <div className="relative w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden">
                <Image
                  src={article.image_url || '/placeholder-news.jpg'}
                  alt={article.summary}
                  fill
                  className="object-cover"
                  sizes="64px"
                />
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors mb-1">
                  {article.summary}
                </h4>
                
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Clock size={10} />
                  <span>{formatDistanceToNow(new Date(article.created_at), { addSuffix: true })}</span>
                </div>
                
                {article.confidence_score && (
                  <div className="mt-1">
                    <div className="w-full bg-gray-200 rounded-full h-1">
                      <div
                        className="h-1 rounded-full bg-green-500"
                        style={{ width: `${article.confidence_score * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </article>
          </Link>
        ))}
      </div>
      
      <Link
        href={`/${category || 'news'}`}
        className="block mt-4 text-center py-2 text-blue-600 hover:text-blue-700 font-medium text-sm border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
      >
        View More in {category || 'News'} →
      </Link>
    </div>
  );
}