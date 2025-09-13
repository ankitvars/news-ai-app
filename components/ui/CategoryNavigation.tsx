'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight, TrendingUp, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNewsStore } from '@/stores/newsStore';
import { useCategoryStats } from '@/hooks/useCategoryStats';
import { cn } from '@/lib/utils';

interface CategoryNavigationProps {
  className?: string;
  showStats?: boolean;
}

export default function CategoryNavigation({
  className = '',
  showStats = true
}: CategoryNavigationProps) {
  const router = useRouter();
  const pathname = usePathname();
  
  const {
    categories,
    activeCategory,
    searchQuery,
    setActiveCategory,
    initializeCategories
  } = useNewsStore();

  const { categoryStats, metadata } = useCategoryStats();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    initializeCategories();
  }, [initializeCategories]);

  const updateScrollButtons = () => {
    const container = scrollContainerRef.current;
    if (container) {
      const { scrollLeft, scrollWidth, clientWidth } = container;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 1);
    }
  };

  const scrollLeft = () => {
    scrollContainerRef.current?.scrollBy({ left: -300, behavior: 'smooth' });
  };

  const scrollRight = () => {
    scrollContainerRef.current?.scrollBy({ left: 300, behavior: 'smooth' });
  };

  const handleCategoryClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    const targetPath = categoryId === 'all' ? '/' : `/${categoryId}`;
    if (pathname !== targetPath) {
      router.push(targetPath);
    }
  };

  const enhancedCategories = categories.map(category => {
    const stats = categoryStats?.[category.id];
    return {
      ...category,
      count: stats?.count || 0,
      trending: (stats?.recentCount ?? 0) > 10,
      hasData: (stats?.count || 0) > 0
    };
  });

  useEffect(() => {
    updateScrollButtons();
    const container = scrollContainerRef.current;
    
    if (container) {
      container.addEventListener('scroll', updateScrollButtons);
      return () => container.removeEventListener('scroll', updateScrollButtons);
    }
  }, [categories]);

  return (
    <section className={cn('bg-white border-b border-gray-200', className)}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative py-4">
          
          {/* Left Scroll Button */}
          <AnimatePresence>
            {canScrollLeft && (
              <motion.button
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                onClick={scrollLeft}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-600 hover:text-gray-900 p-2 rounded-full shadow-lg transition-all duration-200"
              >
                <ChevronLeft size={16} />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Category Scroll Container */}
          <div
            ref={scrollContainerRef}
            className="flex items-center space-x-2 overflow-x-auto hide-scrollbar scroll-smooth px-8"
            onScroll={updateScrollButtons}
          >
            {enhancedCategories.map((category) => {
              const isActive = activeCategory === category.id;
              
              return (
                <motion.button
                  key={category.id}
                  onClick={() => handleCategoryClick(category.id)}
                  className={cn(
                    'flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-all duration-200',
                    isActive
                      ? 'bg-red-600 text-white shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                  )}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span>{category.label}</span>
                  
                  {category.hasData && (
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-xs font-medium',
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-gray-100 text-gray-600'
                      )}
                    >
                      {category.count.toLocaleString()}
                    </span>
                  )}

                  {category.trending && (
                    <TrendingUp
                      size={12}
                      className={isActive ? 'text-green-300' : 'text-green-500'}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Right Scroll Button */}
          <AnimatePresence>
            {canScrollRight && (
              <motion.button
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                onClick={scrollRight}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white/90 backdrop-blur-sm border border-gray-200 text-gray-600 hover:text-gray-900 p-2 rounded-full shadow-lg transition-all duration-200"
              >
                <ChevronRight size={16} />
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Stats Bar */}
        {showStats && metadata && (
          <div className="pb-3 border-t border-gray-100 pt-3">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <Clock size={12} />
                  Updated {new Date().toLocaleTimeString()}
                </span>
                <span>{metadata.totalArticles.toLocaleString()} articles</span>
                <span>{metadata.activeCategories} active categories</span>
              </div>
              
              {searchQuery && (
                <span className="text-gray-700">
                  Results for "{searchQuery}"
                </span>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}