'use client';

import { useCategoryStats } from '@/hooks/useCategoryStats';
import { cn } from '@/lib/utils';
import { useNewsStore } from '@/stores/newsStore';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Gamepad2, Heart, Music, Plane, TreePine, UtensilsCrossed } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface CategoryDropdownProps {
  isMobile?: boolean;
}

export default function CategoryDropdown({ isMobile = false }: CategoryDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { activeCategory } = useNewsStore();
  const { categoryStats } = useCategoryStats();

  // Secondary categories (in dropdown)
  const secondaryCategories = [
    { 
      id: 'travel', 
      label: 'Travel', 
      href: '/travel', 
      icon: Plane,
      description: 'Destinations, tips & adventures'
    },
    { 
      id: 'climate', 
      label: 'Climate', 
      href: '/climate', 
      icon: TreePine,
      description: 'Environment & sustainability'
    },
    { 
      id: 'lifestyle', 
      label: 'Lifestyle', 
      href: '/lifestyle', 
      icon: Heart,
      description: 'Health, wellness & culture'
    },
    { 
      id: 'food', 
      label: 'Food', 
      href: '/food', 
      icon: UtensilsCrossed,
      description: 'Culinary news & reviews'
    },
    { 
      id: 'entertainment', 
      label: 'Entertainment', 
      href: '/entertainment', 
      icon: Music,
      description: 'Movies, music & celebrities'
    },
    { 
      id: 'gaming', 
      label: 'Gaming', 
      href: '/gaming', 
      icon: Gamepad2,
      description: 'Video games & esports'
    },
  ];

  if (isMobile) {
    return (
      <div className="space-y-1">
        <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          More Categories
        </div>
        {secondaryCategories.map((category) => {
          const IconComponent = category.icon;
          const stats = categoryStats?.[category.id];
          
          return (
            <Link
              key={category.id}
              href={category.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer',
                activeCategory === category.id
                  ? 'bg-red-50 text-red-600 border-l-4 border-red-600'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              )}
            >
              <IconComponent size={16} />
              <div className="flex-1">
                <div className="font-medium">{category.label}</div>
                <div className="text-xs text-gray-500">{category.description}</div>
              </div>
              {stats?.count && stats.count > 0 && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                  {stats.count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-1 text-sm font-medium transition-colors cursor-pointer hover:text-red-600',
          isOpen ? 'text-red-600' : 'text-gray-600'
        )}
      >
        More
        <ChevronDown 
          size={14} 
          className={cn(
            'transition-transform duration-200 cursor-pointer',
            isOpen && 'rotate-180'
          )} 
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute top-full left-0 mt-2 w-80 bg-white border border-gray-200 rounded-xl shadow-lg p-4 z-50"
          >
            <div className="grid grid-cols-1 gap-1">
              {secondaryCategories.map((category) => {
                const IconComponent = category.icon;
                const stats = categoryStats?.[category.id];
                
                return (
                  <Link
                    key={category.id}
                    href={category.href}
                    className={cn(
                      'flex items-center gap-3 p-3 rounded-lg transition-colors hover:bg-gray-50 group',
                      activeCategory === category.id && 'bg-red-50 border border-red-200'
                    )}
                    onClick={() => setIsOpen(false)}
                  >
                    <div className={cn(
                      'w-8 h-8 rounded-lg flex items-center justify-center',
                      activeCategory === category.id
                        ? 'bg-red-100 text-red-600'
                        : 'bg-gray-100 text-gray-600 group-hover:bg-gray-200'
                    )}>
                      <IconComponent size={16} />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className={cn(
                        'font-medium text-sm',
                        activeCategory === category.id ? 'text-red-600' : 'text-gray-900'
                      )}>
                        {category.label}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {category.description}
                      </div>
                    </div>

                    {stats?.count && stats.count > 0 && (
                      <div className="flex flex-col items-end">
                        <span className={cn(
                          'text-xs px-2 py-1 rounded-full font-medium',
                          activeCategory === category.id
                            ? 'bg-red-100 text-red-600'
                            : 'bg-gray-100 text-gray-600'
                        )}>
                          {stats.count.toLocaleString()}
                        </span>
                        {stats.recentCount > 0 && (
                          <span className="text-xs text-green-500 mt-1">
                            +{stats.recentCount} today
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Click outside to close */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}