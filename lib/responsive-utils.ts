/**
 * Responsive utilities for consistent breakpoints and text handling
**/
  
// Consistent breakpoint values
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

// Text truncation utility
export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength).trim() + '...';
}

// Responsive text sizing
export function getResponsiveTextSize(variant: 'title' | 'subtitle' | 'body' | 'caption') {
  const sizes = {
    title: 'text-xl sm:text-2xl lg:text-3xl',
    subtitle: 'text-base sm:text-lg lg:text-xl',
    body: 'text-sm sm:text-base',
    caption: 'text-xs sm:text-sm',
  };
  
  return sizes[variant];
}

// Responsive spacing
export function getResponsiveSpacing(variant: 'tight' | 'normal' | 'loose') {
  const spacing = {
    tight: 'p-3 sm:p-4',
    normal: 'p-4 sm:p-6',
    loose: 'p-6 sm:p-8',
  };
  
  return spacing[variant];
}

// Image aspect ratio utilities
export function getImageAspectRatio(variant: 'hero' | 'card' | 'thumbnail') {
  const ratios = {
    hero: 'aspect-[16/10] sm:aspect-[16/9] lg:aspect-[16/10]',
    card: 'aspect-[4/3] sm:aspect-[16/9]',
    thumbnail: 'aspect-square',
  };
  
  return ratios[variant];
}