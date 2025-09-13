'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Menu, X, Bell, User, Moon, Sun, Grid3X3, List, Newspaper, Filter } from 'lucide-react';
import { useNewsStore } from '@/stores/newsStore';
import { cn } from '@/lib/utils';
import CategoryDropdown from '../navigation/CategoryDropDown';

interface HeaderProps {
  className?: string;
}

export default function Header({ className = '' }: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);

  const { 
    setSearchQuery: setGlobalSearchQuery, 
    viewMode, 
    setViewMode,
    activeCategory 
  } = useNewsStore();

  // Primary navigation categories (always visible)
  const primaryCategories = [
    { id: 'all', label: 'All', href: '/' },
    { id: 'politics', label: 'Politics', href: '/politics' },
    { id: 'world', label: 'World', href: '/world' },
    { id: 'business', label: 'Business', href: '/business' },
    { id: 'technology', label: 'Technology', href: '/technology' },
    { id: 'sports', label: 'Sports', href: '/sports' },
  ];

  // View mode options
  const viewModeOptions = [
    { id: 'magazine', label: 'Magazine', icon: Newspaper },
    { id: 'grid', label: 'Grid', icon: Grid3X3 },
    { id: 'list', label: 'List', icon: List },
  ] as const;

  // Handle scroll effect
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle search
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setGlobalSearchQuery(searchQuery.trim());
      setIsSearchOpen(false);
      console.log('🔍 Search query:', searchQuery);
    }
  };

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  return (
    <>
      <header className={cn(
        'sticky top-0 z-50 transition-all duration-300',
        scrolled 
          ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-200' 
          : 'bg-white border-b border-gray-200',
        className
      )}>
        {/* Top Header Bar */}
        <div className="bg-gray-900 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-10 text-xs">
              <div className="flex items-center gap-4">
                <span className="hidden md:inline">📧 Subscribe to our newsletter</span>
                <span className="hidden lg:inline">📱 Download our app</span>
              </div>
              <div className="flex items-center gap-2">
                <span>harshx7x</span>
                <span>•</span>
                <span>{new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex items-center">
              <Link 
                href="/" 
                className="text-2xl md:text-3xl font-bold tracking-wider text-gray-900 hover:text-red-600 transition-colors"
              >
                NEWSLETTER
              </Link>
            </div>

            {/* Desktop Navigation - Primary Categories */}
            <nav className="hidden lg:flex items-center space-x-6">
              {primaryCategories.map((category) => (
                <Link
                  key={category.id}
                  href={category.href}
                  className={cn(
                    'text-sm font-medium transition-colors cursor-pointer hover:text-red-600',
                    activeCategory === category.id
                      ? 'text-red-600 border-b-2 border-red-600 pb-1'
                      : 'text-gray-600'
                  )}
                >
                  {category.label}
                </Link>
              ))}
              
              {/* More Categories Dropdown */}
              <CategoryDropdown />
            </nav>

            {/* Right Side Actions */}
            <div className="flex items-center space-x-2 md:space-x-4">
              
              {/* View Mode Toggle - Desktop */}
              <div className="hidden md:flex items-center bg-gray-100 rounded-lg p-1">
                {viewModeOptions.map((option) => {
                  const IconComponent = option.icon;
                  const isActive = viewMode === option.id;
                  
                  return (
                    <button
                      key={option.id}
                      onClick={() => setViewMode(option.id)}
                      className={cn(
                        'flex items-center gap-1 px-2 cursor-pointer py-1 rounded-md text-xs font-medium transition-all duration-200',
                        isActive
                          ? 'bg-white text-gray-900 shadow-sm'
                          : 'text-gray-600 hover:text-gray-900'
                      )}
                      title={option.label}
                    >
                      <IconComponent size={12} />
                      <span className="hidden xl:inline">{option.label}</span>
                    </button>
                  );
                })}
              </div>

             
              
              {/* Search Button */}
              <button
                onClick={() => setIsSearchOpen(true)}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                aria-label="Search"
              >
                <Search size={18} />
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="hidden md:block p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                aria-label="Toggle dark mode"
              >
                {isDarkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>

              {/* Notifications */}
              <button
                className="hidden md:block p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer relative"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>

              {/* User Menu */}
              <button
                className="hidden md:block p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                aria-label="User menu"
              >
                <User size={18} />
              </button>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                aria-label="Mobile menu"
              >
                {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile/Tablet Navigation */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-t border-gray-200"
            >
              <div className="px-4 py-4">
                {/* Primary Categories - Mobile */}
                <div className="space-y-1 mb-4">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Categories
                  </div>
                  {primaryCategories.map((category) => (
                    <Link
                      key={category.id}
                      href={category.href}
                      className={cn(
                        'block px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer',
                        activeCategory === category.id
                          ? 'bg-red-50 text-red-600 border-l-4 border-red-600'
                          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
                      )}
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      {category.label}
                    </Link>
                  ))}
                </div>

                {/* More Categories - Mobile */}
                <div className="space-y-1 mb-4">
                  <CategoryDropdown isMobile />
                </div>

                {/* View Mode - Mobile */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    View Mode
                  </div>
                  <div className="flex gap-2">
                    {viewModeOptions.map((option) => {
                      const IconComponent = option.icon;
                      const isActive = viewMode === option.id;
                      
                      return (
                        <button
                          key={option.id}
                          onClick={() => setViewMode(option.id)}
                          className={cn(
                            'flex items-center gap-1 cursor-cell px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200',
                            isActive
                              ? 'bg-gray-900 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          )}
                        >
                          <IconComponent size={14} />
                          <span>{option.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* User Actions - Mobile */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="grid grid-cols-2 gap-2">
                    <button className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                      <Bell size={16} />
                      Notifications
                    </button>
                    <button 
                      onClick={() => setIsDarkMode(!isDarkMode)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                    >
                      {isDarkMode ? <Sun size={16} /> : <Moon size={16} />}
                      {isDarkMode ? 'Light' : 'Dark'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Enhanced Search Overlay */}
      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center pt-20"
            onClick={() => setIsSearchOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <Search className="w-6 h-6 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search breaking news, politics, business..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 text-lg font-medium text-gray-900 placeholder-gray-400 bg-transparent border-none outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setIsSearchOpen(false)}
                    className="p-2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Quick Categories */}
                <div className="mb-4">
                  <div className="text-sm text-gray-500 mb-2">Quick search in:</div>
                  <div className="flex flex-wrap gap-2">
                    {primaryCategories.slice(1).map((category) => (
                      <button
                        key={category.id}
                        type="button"
                        onClick={() => {
                          setSearchQuery(`${searchQuery} in:${category.label}`);
                        }}
                        className="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors cursor-pointer"
                      >
                        {category.label}
                      </button>
                    ))}
                  </div>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-500">
                    Press Enter to search • Esc to close
                  </div>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors cursor-pointer font-medium"
                  >
                    SEARCH
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}