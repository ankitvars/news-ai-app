import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Article } from '@/types/article';

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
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
       WHERE id = $1`,
      [params.id]
    );

    if (articles.length === 0) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    return NextResponse.json({ article: articles[0] });
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch article', details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const {
      perspective_text,
      summary,
      confidence_score,
      flags,
      citation_snippet,
      citation_source,
      citation_score
    } = body;

    const result = await query<Article>(
      `UPDATE articles_flat2 SET
        perspective_text = $1,
        summary = $2,
        confidence_score = $3,
        flags = $4,
        citation_snippet = $5,
        citation_source = $6,
        citation_score = $7
       WHERE id = $8
       RETURNING *`,
      [
        perspective_text,
        summary,
        confidence_score,
        flags,
        citation_snippet,
        citation_source,
        citation_score,
        params.id
      ]
    );

    if (result.length === 0) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    return NextResponse.json({ article: result[0] });
  } catch (error) {
    console.error('Update error:', error);
    return NextResponse.json(
      { error: 'Failed to update article', details: (error as Error).message },
      { status: 500 }
    );
  }
}