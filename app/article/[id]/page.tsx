import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ArticleDetailPage from '@/components/pages/ArticleDetailPage';

interface ArticlePageProps {
  params: { id: string };
}

// Generate metadata for SEO
export async function generateMetadata({ params }: ArticlePageProps): Promise<Metadata> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/articles/${params.id}`, {
      cache: 'force-cache',
      next: { revalidate: 3600 } // 1 hour
    });
    
    if (!response.ok) {
      return {
        title: 'Article Not Found | Newsletter',
        description: 'The requested article could not be found.'
      };
    }

    const data = await response.json();
    const article = data.article;

    return {
      title: `${article.summary} | Newsletter`,
      description: article.perspective_text.slice(0, 160) + '...',
      keywords: [
        article.category,
        article.citation_source,
        'news',
        'breaking news',
        'latest updates'
      ].filter(Boolean),
      authors: [{ name: article.citation_source || 'Newsletter' }],
      openGraph: {
        title: article.summary,
        description: article.perspective_text.slice(0, 160) + '...',
        type: 'article',
        publishedTime: article.created_at,
        authors: [article.citation_source || 'Newsletter'],
        images: article.image_url ? [
          {
            url: article.image_url,
            width: 1200,
            height: 630,
            alt: article.summary
          }
        ] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: article.summary,
        description: article.perspective_text.slice(0, 160) + '...',
        images: article.image_url ? [article.image_url] : [],
      },
      alternates: {
        canonical: `/article/${params.id}`
      }
    };
  } catch (error) {
    return {
      title: 'Article | Newsletter',
      description: 'Read the latest news and analysis on Newsletter.'
    };
  }
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return <ArticleDetailPage articleId={params.id} />;
}

// Generate static params for popular articles (optional)
export async function generateStaticParams() {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/articles?featured=true&limit=20`);
    const data = await response.json();
    
    return data.articles?.map((article: any) => ({
      id: article.id,
    })) || [];
  } catch (error) {
    return [];
  }
}