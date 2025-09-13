import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { Article } from '@/types/article';

interface CategoryFilter {
  id: string;
  label: string;
  active: boolean;
  count: number;
}

interface NewsState {
  // Category Management
  categories: CategoryFilter[];
  activeCategory: string;
  
  // Articles Data
  articles: Article[];
  featuredArticles: Article[];
  trendingArticles: Article[];
  
  // UI State
  loading: boolean;
  error: string | null;
  searchQuery: string;
  viewMode: 'grid' | 'list' | 'magazine';
  
  // Pagination & Infinite Scroll
  currentPage: number;
  hasMore: boolean;
  totalCount: number;
  
  // User Preferences
  bookmarkedArticles: string[];
  readArticles: string[];
  
  // Actions
  setActiveCategory: (categoryId: string) => void;
  setArticles: (articles: Article[]) => void;
  addArticles: (articles: Article[]) => void;
  setFeaturedArticles: (articles: Article[]) => void;
  setTrendingArticles: (articles: Article[]) => void;
  updateCategoryCount: (categoryId: string, count: number) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSearchQuery: (query: string) => void;
  setViewMode: (mode: 'grid' | 'list' | 'magazine') => void;
  toggleBookmark: (articleId: string) => void;
  markAsRead: (articleId: string) => void;
  resetPagination: () => void;
  incrementPage: () => void;
  setHasMore: (hasMore: boolean) => void;
  initializeCategories: () => void;
}

export const useNewsStore = create<NewsState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial State
        categories: [],
        activeCategory: 'all',
        articles: [],
        featuredArticles: [],
        trendingArticles: [],
        loading: false,
        error: null,
        searchQuery: '',
        viewMode: 'magazine',
        currentPage: 1,
        hasMore: true,
        totalCount: 0,
        bookmarkedArticles: [],
        readArticles: [],

        // Actions
        setActiveCategory: (categoryId) => {
          console.log('🎯 Setting active category:', categoryId);
          set((state) => ({
            activeCategory: categoryId,
            articles: [], // Clear articles when switching categories
            currentPage: 1,
            hasMore: true,
            categories: state.categories.map(cat => ({
              ...cat,
              active: cat.id === categoryId
            }))
          }));
        },

        setArticles: (articles) => {
          console.log('📰 Setting articles:', articles.length);
          set({ articles, currentPage: 1 });
        },

        addArticles: (newArticles) => {
          console.log('➕ Adding articles:', newArticles.length);
          set((state) => ({
            articles: [...state.articles, ...newArticles]
          }));
        },

        setFeaturedArticles: (articles) => {
          console.log('⭐ Setting featured articles:', articles.length);
          set({ featuredArticles: articles });
        },

        setTrendingArticles: (articles) => {
          console.log('🔥 Setting trending articles:', articles.length);
          set({ trendingArticles: articles });
        },

        updateCategoryCount: (categoryId, count) => {
          console.log(`📊 Updating ${categoryId} count:`, count);
          set((state) => ({
            categories: state.categories.map(cat =>
              cat.id === categoryId ? { ...cat, count } : cat
            )
          }));
        },

        setLoading: (loading) => set({ loading }),
        setError: (error) => set({ error }),
        setSearchQuery: (searchQuery) => set({ searchQuery }),
        setViewMode: (viewMode) => set({ viewMode }),

        toggleBookmark: (articleId) => {
          set((state) => ({
            bookmarkedArticles: state.bookmarkedArticles.includes(articleId)
              ? state.bookmarkedArticles.filter(id => id !== articleId)
              : [...state.bookmarkedArticles, articleId]
          }));
        },

        markAsRead: (articleId) => {
          set((state) => ({
            readArticles: state.readArticles.includes(articleId)
              ? state.readArticles
              : [...state.readArticles, articleId]
          }));
        },

        resetPagination: () => {
          set({ currentPage: 1, hasMore: true, articles: [] });
        },

        incrementPage: () => {
          set((state) => ({ currentPage: state.currentPage + 1 }));
        },

        setHasMore: (hasMore) => set({ hasMore }),

        initializeCategories: () => {
          const defaultCategories: CategoryFilter[] = [
            { id: 'all', label: 'All News', active: true, count: 0 },
            { id: 'politics', label: 'Politics', active: false, count: 0 },
            { id: 'world', label: 'World', active: false, count: 0 },
            { id: 'economy', label: 'Economy', active: false, count: 0 },
            { id: 'technology', label: 'Science & Tech', active: false, count: 0 },
            { id: 'business', label: 'Business', active: false, count: 0 },
            { id: 'travel', label: 'Travel', active: false, count: 0 },
            { id: 'climate', label: 'Climate', active: false, count: 0 },
            { id: 'lifestyle', label: 'Lifestyle', active: false, count: 0 },
            { id: 'food', label: 'Food', active: false, count: 0 },
            { id: 'sports', label: 'Sports', active: false, count: 0 },
          ];
          
          set({ categories: defaultCategories });
        },
      }),
      {
        name: 'news-store',
        partialize: (state) => ({
          bookmarkedArticles: state.bookmarkedArticles,
          readArticles: state.readArticles,
          viewMode: state.viewMode,
          activeCategory: state.activeCategory,
        }),
      }
    ),
    { name: 'news-store' }
  )
);