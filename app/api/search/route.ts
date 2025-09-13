import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Article } from '@/types/article';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = (page - 1) * limit;

    if (!q) {
      return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
    }

    const searchQuery = `%${q}%`;
    const articles = await query<Article>(
      `SELECT 
        id, 
        article_uuid, 
        perspective_text, 
        summary, 
        confidence_score, 
        flags, 
        citation_id, 
        citation_snippet, 
        citation_source, 
        citation_score, 
        created_at
      FROM articles_flat2 
      WHERE 
        perspective_text ILIKE $1 OR 
        summary ILIKE $1 OR 
        citation_snippet ILIKE $1 OR
        citation_source ILIKE $1
      ORDER BY 
        confidence_score DESC, 
        created_at DESC 
      LIMIT $2 OFFSET $3`,
      [searchQuery, limit, offset]
    );

    // Get total count
    const countResult = await query<{ count: string }>(
      `SELECT COUNT(*) FROM articles_flat2 
       WHERE 
         perspective_text ILIKE $1 OR 
         summary ILIKE $1 OR 
         citation_snippet ILIKE $1 OR
         citation_source ILIKE $1`,
      [searchQuery]
    );
    const totalResults = parseInt(countResult[0]?.count || '0');

    return NextResponse.json({
      articles,
      totalResults,
      currentPage: page,
      totalPages: Math.ceil(totalResults / limit),
      hasNext: offset + limit < totalResults,
      hasPrev: page > 1,
      query: q
    });
  } catch (error) {
    console.error('Search error:', error);
    return NextResponse.json(
      { error: 'Search failed', details: (error as Error).message },
      { status: 500 }
    );
  }
}