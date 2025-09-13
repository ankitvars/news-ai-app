import { Metadata } from 'next';
import HomePage from '@/components/pages/HomePage';

export const metadata: Metadata = {
  title: 'Newsletter - Latest News & Headlines',
  description: 'Stay updated with the latest news from trusted sources worldwide. Get breaking news, politics, business, technology, and more from trusted global sources.',
  keywords: ['news', 'headlines', 'breaking news', 'politics', 'business', 'technology', 'world news'],
  authors: [{ name: 'harshx7x', url: 'https://github.com/harshx7x' }],
  openGraph: {
    title: 'Newsletter - Latest News & Headlines',
    description: 'Your trusted source for global news and analysis',
    type: 'website',
    locale: 'en_US',
    url: 'https://your-domain.com',
    siteName: 'Newsletter',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Newsletter - Latest News'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Newsletter - Latest News',
    description: 'Stay informed with the latest headlines',
    creator: '@harshx7x',
    images: ['/twitter-image.jpg']
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'your-google-verification-code',
  },
};

export default function Page() {
  return <HomePage />;
}