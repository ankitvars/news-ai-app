import { NextRequest, NextResponse } from 'next/server';
import { getNewsByCategory } from '@/lib/rss-parserv2';
import { NewsCategory } from '@/types/rss';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') as NewsCategory || 'world';
  const limit = Math.min(parseInt(searchParams.get('limit') || '20'), 100);
  const page = Math.max(parseInt(searchParams.get('page') || '1'), 1);

  try {
    console.log(`Fetching news for category: ${category}, limit: ${limit}, page: ${page}`);
    
    const articles = await getNewsByCategory(category, limit * page);
    const startIndex = (page - 1) * limit;
    const paginatedArticles = articles.slice(startIndex, startIndex + limit);

    return NextResponse.json({
      status: 'ok',
      totalResults: articles.length,
      articles: paginatedArticles,
      pagination: {
        page,
        limit,
        total: articles.length,
        hasMore: startIndex + limit < articles.length
      }
    });
  } catch (error) {
    console.error('News API Error:', error);
    return NextResponse.json(
      { 
        status: 'error', 
        message: 'Failed to fetch news',
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}