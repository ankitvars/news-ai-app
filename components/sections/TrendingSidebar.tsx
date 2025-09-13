'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { TrendingUp, Clock, Eye } from 'lucide-react';

export default function TrendingSidebar() {
  const trendingArticles = [
    {
      id: '1',
      title: 'U.S. drones suspected Chinese spy balloon over the Pacific',
      source: 'CNN Politics',
      timeAgo: '2 hours ago',
      views: '156k'
    },
    {
      id: '2', 
      title: 'Mystery Portrait May Be a Raphael, Artificial Intelligence Suggests',
      source: 'Art News',
      timeAgo: '4 hours ago',
      views: '89k'
    },
    {
      id: '3',
      title: 'LeBron James Keeps the World Watching',
      source: 'Sports',
      timeAgo: '6 hours ago',
      views: '234k'
    },
    {
      id: '4',
      title: 'Russia-Ukraine war live: searing Ukraine in the north',
      source: 'World News',
      timeAgo: '1 hour ago',
      views: '445k'
    },
    {
      id: '5',
      title: 'NASA and DARPA are working on a nuclear-powered rocket that could',
      source: 'Science',
      timeAgo: '8 hours ago',
      views: '67k'
    }
  ];

  return (
    <div className="space-y-4">
      {trendingArticles.map((article, index) => (
        <motion.article
          key={article.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className="group"
        >
          <Link href={`/article/${article.id}`}>
            <div className="flex gap-3 p-2 -m-2 rounded-lg hover:bg-gray-50 transition-colors">
              
              {/* Article Number */}
              <div className="flex-shrink-0 w-6 h-6 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {index + 1}
              </div>

              {/* Article Image */}
              <div className="relative w-12 h-12 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200 flex items-center justify-center">
                <span className="text-gray-400 text-xs">📰</span>
              </div>

              {/* Article Content */}
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium text-gray-900 line-clamp-2 group-hover:text-red-600 transition-colors">
                  {article.title}
                </h4>
                
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                  <div className="flex items-center gap-1">
                    <Clock size={10} />
                    <span>{article.timeAgo}</span>
                  </div>
                  
                  <div className="flex items-center gap-1">
                    <Eye size={10} />
                    <span>{article.views}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-400 truncate">
                    {article.source}
                  </span>
                  <span className="text-xs text-green-600 font-medium">
                    95%
                  </span>
                </div>
              </div>
            </div>
          </Link>
        </motion.article>
      ))}
    </div>
  );
}