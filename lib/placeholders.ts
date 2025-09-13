export const PLACEHOLDER_IMAGES = {
  article: '/images/placeholder-article.jpg',
  news: '/images/placeholder-news.jpg',
  profile: '/images/placeholder-profile.jpg',
  category: '/images/placeholder-category.jpg',
} as const;

export function getPlaceholderImage(type: keyof typeof PLACEHOLDER_IMAGES): string {
  return PLACEHOLDER_IMAGES[type] || PLACEHOLDER_IMAGES.news;
}

// Generate placeholder URLs for different sizes
export function generatePlaceholderUrl(
  width: number, 
  height: number, 
  text: string = 'Newsletter',
  bgColor: string = '1f2937',
  textColor: string = 'ffffff'
): string {
  return `https://via.placeholder.com/${width}x${height}/${bgColor}/${textColor}?text=${encodeURIComponent(text)}`;
}