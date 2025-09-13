import './globals.css'
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { RouteErrorBoundary } from '@/components/error/ErrorBoundary';

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Newsletter - Latest News & Headlines',
  description: 'Stay updated with the latest news from trusted sources worldwide',
  keywords: 'news, headlines, breaking news, world news, politics, technology',
  authors: [{ name: 'harshx7x' }],
  openGraph: {
    title: 'Newsletter - Latest News',
    description: 'Comprehensive news coverage from global sources',
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Newsletter - Latest News',
    description: 'Stay informed with the latest headlines',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <RouteErrorBoundary>
          {children}
        </RouteErrorBoundary>
      </body>
    </html>
  )
}