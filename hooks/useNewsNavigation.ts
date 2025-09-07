'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { NewsCategory } from '@/types/rss';
import { validateNewsCategory, getDefaultCategory } from '@/lib/category-utils';

export function useNewsNavigation() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const currentCategory = validateNewsCategory(searchParams.get('category')) || getDefaultCategory();
  
  const navigateToCategory = (category: NewsCategory) => {
    const params = new URLSearchParams(searchParams);
    params.set('category', category);
    router.push(`/?${params.toString()}`);
  };
  
  const navigateToSearch = (query: string, category?: NewsCategory) => {
    const params = new URLSearchParams();
    params.set('q', query);
    if (category) params.set('category', category);
    router.push(`/search?${params.toString()}`);
  };
  
  return {
    currentCategory,
    navigateToCategory,
    navigateToSearch
  };
}