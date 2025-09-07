import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { NewsArticle, NewsCategory } from '@/types/rss';

interface NewsState {
  // Bookmarks
  bookmarkedArticles: string[];
  toggleBookmark: (articleId: string) => void;
  
  // Read articles
  readArticles: string[];
  markAsRead: (articleId: string) => void;
  
  // User preferences
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: string;
    categories: NewsCategory[];
    autoRefresh: boolean;
    notifications: boolean;
  };
  updatePreferences: (prefs: Partial<NewsState['preferences']>) => void;
  
  // Search history
  searchHistory: string[];
  addSearchTerm: (term: string) => void;
  clearSearchHistory: () => void;
  
  // Recently viewed
  recentlyViewed: string[];
  addToRecentlyViewed: (articleId: string) => void;
}

export const useNewsStore = create<NewsState>()(
  persist(
    (set, get) => ({
      // Bookmarks
      bookmarkedArticles: [],
      toggleBookmark: (articleId: string) =>
        set((state) => ({
          bookmarkedArticles: state.bookmarkedArticles.includes(articleId)
            ? state.bookmarkedArticles.filter((id) => id !== articleId)
            : [...state.bookmarkedArticles, articleId],
        })),

      // Read articles
      readArticles: [],
      markAsRead: (articleId: string) =>
        set((state) => ({
          readArticles: state.readArticles.includes(articleId)
            ? state.readArticles
            : [...state.readArticles, articleId],
        })),

      // User preferences
      preferences: {
        theme: 'system',
        language: 'en',
        categories: ['world', 'technology', 'business'],
        autoRefresh: true,
        notifications: false,
      },
      updatePreferences: (prefs) =>
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        })),

      // Search history
      searchHistory: [],
      addSearchTerm: (term: string) =>
        set((state) => ({
          searchHistory: [
            term,
            ...state.searchHistory.filter((t) => t !== term),
          ].slice(0, 10), // Keep only last 10 searches
        })),
      clearSearchHistory: () => set({ searchHistory: [] }),

      // Recently viewed
      recentlyViewed: [],
      addToRecentlyViewed: (articleId: string) =>
        set((state) => ({
          recentlyViewed: [
            articleId,
            ...state.recentlyViewed.filter((id) => id !== articleId),
          ].slice(0, 20), // Keep only last 20 articles
        })),
    }),
    {
      name: 'news-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        bookmarkedArticles: state.bookmarkedArticles,
        readArticles: state.readArticles,
        preferences: state.preferences,
        searchHistory: state.searchHistory,
        recentlyViewed: state.recentlyViewed,
      }),
    }
  )
);

// Selector hooks for better performance
export const useBookmarks = () => useNewsStore((state) => state.bookmarkedArticles);
export const usePreferences = () => useNewsStore((state) => state.preferences);
export const useSearchHistory = () => useNewsStore((state) => state.searchHistory);