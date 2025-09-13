'use client';

import { useEffect, Suspense } from 'react';
import { motion } from 'framer-motion';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CategoryNavigation from '@/components/ui/CategoryNavigation';
import NewsList from '@/components/ui/NewsList';
import HeroSection from '@/components/sections/HeroSection';
import TrendingSidebar from '@/components/sections/TrendingSidebar';
import { useNewsStore } from '@/stores/newsStore';
import ErrorBoundary from '@/components/error/ErrorBoundary';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: {
      duration: 0.6,
      ease: "easeOut",
      staggerChildren: 0.1
    }
  }
};

const sectionVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { 
    opacity: 1, 
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" }
  }
};

export default function HomePage() {
  const { initializeCategories, loading } = useNewsStore();

  useEffect(() => {
    console.log('🏠 HomePage initialized');
    initializeCategories();
  }, [initializeCategories]);

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <Header />

        {/* Main Content */}
        <motion.main 
          variants={pageVariants}
          initial="initial"
          animate="animate"
          className="min-h-screen"
        > 
          {/* Content Layout - Newsletter Style */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Main Content Area (3/4 width) */}
              <div className="lg:col-span-3 space-y-12">
                
                {/* Hero Section - Featured Article */}
                <motion.section variants={sectionVariants}>
                  <Suspense fallback={<LoadingSpinner text="Loading featured news..." />}>
                    <HeroSection />
                  </Suspense>
                </motion.section>

                {/* Latest News Grid */}
                <motion.section variants={sectionVariants}>
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        📰 Latest News
                      </h2>
                      <span className="text-sm text-gray-500">
                        Updated {new Date().toLocaleTimeString()}
                      </span>
                    </div>
                    
                    <Suspense fallback={<LoadingSpinner text="Loading latest news..." />}>
                      <NewsList
                        showControls={false}
                        enableInfiniteScroll={true}
                        limit={12}
                      />
                    </Suspense>
                  </div>
                </motion.section>

                {/* Category-based News Sections */}
                <motion.section variants={sectionVariants}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Politics Section */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 border-l-4 border-red-500 pl-3">
                        Politics
                      </h3>
                      <Suspense fallback={<LoadingSpinner size="sm" />}>
                        <NewsList
                          category="politics"
                          limit={4}
                          showControls={false}
                          enableInfiniteScroll={false}
                        />
                      </Suspense>
                    </div>

                    {/* Technology Section */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 border-l-4 border-blue-500 pl-3">
                        Technology
                      </h3>
                      <Suspense fallback={<LoadingSpinner size="sm" />}>
                        <NewsList
                          category="technology"
                          limit={4}
                          showControls={false}
                          enableInfiniteScroll={false}
                        />
                      </Suspense>
                    </div>

                  </div>
                </motion.section>

                {/* Business & World News */}
                <motion.section variants={sectionVariants}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    
                    {/* Business Section */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 border-l-4 border-green-500 pl-3">
                        Business
                      </h3>
                      <Suspense fallback={<LoadingSpinner size="sm" />}>
                        <NewsList
                          category="business"
                          limit={4}
                          showControls={false}
                          enableInfiniteScroll={false}
                        />
                      </Suspense>
                    </div>

                    {/* World News Section */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-bold text-gray-900 border-l-4 border-purple-500 pl-3">
                        World
                      </h3>
                      <Suspense fallback={<LoadingSpinner size="sm" />}>
                        <NewsList
                          category="world"
                          limit={4}
                          showControls={false}
                          enableInfiniteScroll={false}
                        />
                      </Suspense>
                    </div>
                  </div>
                </motion.section>
              </div>

              {/* Sidebar (1/4 width) */}
              <div className="lg:col-span-1">
                <motion.aside variants={sectionVariants} className="sticky top-24 space-y-8">
                  {/* Newsletter Signup */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      📧 Daily Newsletter
                    </h3>
                    <p className="text-gray-600 text-sm mb-4">
                      Get the most important news delivered to your inbox every morning.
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

                  {/* Popular Categories */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      🔥 Popular Categories
                    </h3>
                    <div className="space-y-2">
                      {['Politics', 'Technology', 'Business', 'World', 'Sports'].map((category) => (
                        <a
                          key={category}
                          href={`/${category.toLowerCase()}`}
                          className="block text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 px-2 py-1 rounded transition-colors"
                        >
                          {category}
                        </a>
                      ))}
                    </div>
                  </div>

                  {/* Social Media Links */}
                  <div className="bg-white rounded-xl shadow-md p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">
                      🌐 Follow Us
                    </h3>
                    <div className="flex space-x-3">
                      <a href="#" className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm hover:bg-blue-700 transition-colors">
                        f
                      </a>
                      <a href="#" className="w-8 h-8 bg-sky-500 rounded-full flex items-center justify-center text-white text-sm hover:bg-sky-600 transition-colors">
                        t
                      </a>
                      <a href="#" className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center text-white text-sm hover:bg-gray-900 transition-colors">
                        in
                      </a>
                    </div>
                  </div>

                </motion.aside>
              </div>

            </div>
          </div>
        </motion.main>

        {/* Footer */}
        <Footer />
      </div>
    </ErrorBoundary>
  );
}