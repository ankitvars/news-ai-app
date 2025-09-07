'use client';

import Image from 'next/image';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { TrendingUp, Clock, ExternalLink } from 'lucide-react';
import { NewsArticle } from '@/types/rss';

interface TrendingHeadlinesProps {
  headlines: NewsArticle[];
  className?: string;
}

export default function TrendingHeadlines({ 
  headlines, 
  className = '' 
}: TrendingHeadlinesProps) {
  if (!headlines?.length) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-6 ${className}`}>
        <div className="flex items-center mb-4">
          <TrendingUp className="w-5 h-5 text-emerald-600 mr-2" />
          <h2 className="text-lg font-bold text-gray-900">Trending Headlines</h2>
        </div>
        <p className="text-gray-500 text-center py-8">
          No trending headlines available
        </p>
      </div>
    );
  }

  console.log("Headlines+++++++++++++", headlines);
  return (
    <div className={`bg-white rounded-lg shadow-md ${className}`}>
      {/* Header matching your design */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <div className="flex items-center">
          <TrendingUp className="w-5 h-5 text-emerald-600 mr-2" />
          <h2 className="text-lg font-bold text-gray-900">Trending Headlines</h2>
        </div>
        <Link 
          href="/trending" 
          className="text-sm text-emerald-600 hover:text-emerald-700 font-medium"
        >
          View All
        </Link>
      </div>

      {/* Headlines List */}
      <div className="divide-y divide-gray-100">
        {headlines.map((headline, index) => (
          <article 
            key={headline.id}
            className="group hover:bg-gray-50 transition-colors"
          >
            <Link
              href={headline.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-4"
            >
              <div className="flex gap-3">
                {/* Small thumbnail */}
                <div className="relative w-16 h-16 rounded-md overflow-hidden flex-shrink-0 bg-gray-200">
                  <Image
                    src={headline.urlToImage || '/images/placeholder-news.jpg'}
                    alt={headline.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-200"
                    sizes="64px"
                  />
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 group-hover:text-emerald-600 transition-colors line-clamp-2 mb-1">
                    {headline.title}
                  </h3>
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="font-medium">{headline.source.name}</span>
                    <span>•</span>
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      <time dateTime={headline.publishedAt}>
                        {formatDistanceToNow(new Date(headline.publishedAt), { 
                          addSuffix: true 
                        })}
                      </time>
                    </div>
                  </div>

                  {/* Trending rank indicator */}
                  <div className="flex items-center justify-between mt-2">
                    <span className="inline-flex items-center px-2 py-1 bg-emerald-100 text-emerald-800 text-xs font-medium rounded">
                      #{index + 1} Trending
                    </span>
                    <ExternalLink className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </div>

      {/* View More Button */}
      {headlines.length > 5 && (
        <div className="p-4 border-t border-gray-200">
          <Link
            href="/trending"
            className="block w-full text-center py-2 px-4 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium rounded-md transition-colors"
          >
            View More Trending
          </Link>
        </div>
      )}
    </div>
  );
}