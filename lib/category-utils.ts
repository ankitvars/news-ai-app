import { NewsCategory } from '@/types/rss';

/**
 * All valid news categories - keep in sync with NewsCategory type
 */
export const VALID_CATEGORIES: readonly NewsCategory[] = [
  'general',
  'world',
  'politics',
  'business',
  'technology',
  'entertainment',
  'health',
  'science',
  'sports',
  'climate',
  'travel',
  'lifestyle',
  'economy',
  'food'
] as const;

/**
 * Type guard to check if a string is a valid NewsCategory
 */
export function isValidNewsCategory(value: unknown): value is NewsCategory {
  return typeof value === 'string' && 
         VALID_CATEGORIES.includes(value as NewsCategory);
}

/**
 * Safely validates and converts string to NewsCategory
 * Returns null if invalid
 */
export function validateNewsCategory(value: unknown): NewsCategory | null {
  if (isValidNewsCategory(value)) {
    return value;
  }
  return null;
}

/**
 * Gets default category for the app
 */
export function getDefaultCategory(): NewsCategory {
  return 'world';
}

/**
 * Gets category with fallback to default
 */
export function getCategoryWithFallback(value: unknown): NewsCategory {
  return validateNewsCategory(value) || getDefaultCategory();
}

/**
 * Category metadata for UI display
 */
export const CATEGORY_METADATA: Record<NewsCategory, {
  label: string;
  description: string;
  icon?: string;
  color?: string;
}> = {
  general: {
    label: 'Latest News',
    description: 'Breaking news and top stories',
    icon: '📰',
    color: 'bg-gray-500'
  },
  world: {
    label: 'World',
    description: 'International news and global events',
    icon: '🌍',
    color: 'bg-blue-500'
  },
  politics: {
    label: 'Politics',
    description: 'Political news and government updates',
    icon: '🏛️',
    color: 'bg-red-500'
  },
  business: {
    label: 'Business',
    description: 'Business news, markets, and economy',
    icon: '💼',
    color: 'bg-green-500'
  },
  technology: {
    label: 'Technology',
    description: 'Tech news, innovation, and digital trends',
    icon: '💻',
    color: 'bg-purple-500'
  },
  entertainment: {
    label: 'Entertainment',
    description: 'Movies, music, celebrities, and culture',
    icon: '🎬',
    color: 'bg-pink-500'
  },
  health: {
    label: 'Health',
    description: 'Health news, medical research, and wellness',
    icon: '🏥',
    color: 'bg-teal-500'
  },
  science: {
    label: 'Science',
    description: 'Scientific discoveries and research',
    icon: '🔬',
    color: 'bg-indigo-500'
  },
  sports: {
    label: 'Sports',
    description: 'Sports news, scores, and highlights',
    icon: '⚽',
    color: 'bg-orange-500'
  },
  climate: {
    label: 'Climate',
    description: 'Environmental news and climate change',
    icon: '🌱',
    color: 'bg-emerald-500'
  },
  travel: {
    label: 'Travel',
    description: 'Travel news, destinations, and tips',
    icon: '✈️',
    color: 'bg-sky-500'
  },
  lifestyle: {
    label: 'Lifestyle',
    description: 'Lifestyle trends and personal interests',
    icon: '🌟',
    color: 'bg-yellow-500'
  },
  economy: {
    label: 'Economy',
    description: 'Economic news and financial markets',
    icon: '📈',
    color: 'bg-cyan-500'
  },
  food: {
    label: 'Food',
    description: 'Food news, recipes, and culinary trends',
    icon: '🍽️',
    color: 'bg-amber-500'
  }
};

/**
 * Get category display metadata
 */
export function getCategoryMetadata(category: NewsCategory) {
  return CATEGORY_METADATA[category];
}

/**
 * Get all available categories for navigation
 */
export function getAllCategories(): Array<{
  value: NewsCategory;
  label: string;
  description: string;
  icon?: string;
  color?: string;
}> {
  return VALID_CATEGORIES.map(category => ({
    value: category,
    ...CATEGORY_METADATA[category]
  }));
}

/**
 * Format category for URL (kebab-case)
 */
export function formatCategoryForUrl(category: NewsCategory): string {
  return category.toLowerCase().replace(/\s+/g, '-');
}

/**
 * Parse category from URL parameter
 */
export function parseCategoryFromUrl(urlParam: string): NewsCategory | null {
  const normalized = urlParam.toLowerCase().replace(/-/g, '');
  return validateNewsCategory(normalized);
}

/**
 * Check if category has articles available
 */
export async function isCategoryAvailable(category: NewsCategory): Promise<boolean> {
  try {
    // This would typically check against your data source
    // For now, return true for all valid categories
    return VALID_CATEGORIES.includes(category);
  } catch {
    return false;
  }
}