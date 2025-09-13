import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';
import type { Article } from '@/types/article';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const search = searchParams.get('search');
    const offset = (page - 1) * limit;

    let queryText = `
      SELECT 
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
    `;
    
    const params: any[] = [];
    
    if (search) {
      queryText += ` WHERE 
        perspective_text ILIKE $1 OR 
        summary ILIKE $1 OR 
        citation_snippet ILIKE $1
      `;
      params.push(`%${search}%`);
      queryText += ` ORDER BY created_at DESC LIMIT $2 OFFSET $3`;
      params.push(limit, offset);
    } else {
      queryText += ` ORDER BY created_at DESC LIMIT $1 OFFSET $2`;
      params.push(limit, offset);
    }

    const articles = await query<Article>(queryText, params);

    // Get total count for pagination
    const countQuery = search 
      ? `SELECT COUNT(*) FROM articles_flat2 WHERE 
         perspective_text ILIKE $1 OR 
         summary ILIKE $1 OR 
         citation_snippet ILIKE $1`
      : `SELECT COUNT(*) FROM articles_flat2`;
    
    const countParams = search ? [`%${search}%`] : [];
    const countResult = await query<{ count: string }>(countQuery, countParams);
    const totalResults = parseInt(countResult[0]?.count || '0');

    return NextResponse.json({
      articles,
      totalResults,
      currentPage: page,
      totalPages: Math.ceil(totalResults / limit),
      hasNext: offset + limit < totalResults,
      hasPrev: page > 1
    });
  } catch (error) {
    console.error('Database error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch articles', details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      article_uuid,
      perspective_text,
      summary,
      confidence_score,
      flags,
      citation_id,
      citation_snippet,
      citation_source,
      citation_score
    } = body;

    const result = await query<Article>(
      `INSERT INTO articles_flat2 (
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
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())
      RETURNING *`,
      [
        article_uuid,
        perspective_text,
        summary,
        confidence_score,
        flags,
        citation_id,
        citation_snippet,
        citation_source,
        citation_score
      ]
    );

    return NextResponse.json({ article: result[0] }, { status: 201 });
  } catch (error) {
    console.error('Insert error:', error);
    return NextResponse.json(
      { error: 'Failed to create article', details: (error as Error).message },
      { status: 500 }
    );
  }
}