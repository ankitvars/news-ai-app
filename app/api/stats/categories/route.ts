import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db';

interface CategoryStatsRow {
  category: string;
  article_count: number;
  avg_confidence: number;
  flagged_count: number;
  last_updated: string;
  recent_count: number;
}

interface CategoryStats {
  count: number;
  avgConfidence: number;
  flaggedCount: number;
  lastUpdated: string;
  topSources: string[];
  recentCount: number;
  qualityScore: number;
  activityLevel: 'inactive' | 'low' | 'medium' | 'high';
}

export async function GET(req: NextRequest) {
  const startTime = Date.now();
  
  try {
    console.log('📊 Fetching category statistics from CockroachDB...');

    // Simplified query that works with CockroachDB's strict typing
    const statsQuery = `
      SELECT 
        CASE 
          WHEN citation_source IS NULL OR citation_source = '' THEN 'general'
          ELSE citation_source
        END as category,
        COUNT(*) as article_count,
        COALESCE(AVG(confidence_score), 0.5) as avg_confidence,
        COUNT(CASE WHEN flags IS NOT NULL AND flags != '' THEN 1 END) as flagged_count,
        MAX(created_at) as last_updated,
        COUNT(CASE WHEN created_at >= NOW() - INTERVAL '24 hours' THEN 1 END) as recent_count
      FROM articles_flat 
      WHERE created_at >= NOW() - INTERVAL '30 days'
        AND created_at IS NOT NULL
      GROUP BY 
        CASE 
          WHEN citation_source IS NULL OR citation_source = '' THEN 'general'
          ELSE citation_source
        END
      ORDER BY COUNT(*) DESC
      LIMIT 20;
    `;

    console.log('🔍 Executing simplified query...');
    
    const results = await query<CategoryStatsRow>(statsQuery);
    
    const queryTime = Date.now() - startTime;
    console.log(`📈 Query executed successfully in ${queryTime}ms`);
    console.log(`📰 Found ${results.length} source categories`);

    // Transform and aggregate results by logical categories
    const categoryStats: { [key: string]: CategoryStats } = {};
    
    // Initialize default categories
    const defaultCategories = [
      'politics', 'world', 'economy', 'technology', 'business', 
      'travel', 'climate', 'lifestyle', 'food', 'sports', 'general'
    ];

    defaultCategories.forEach(category => {
      categoryStats[category] = {
        count: 0,
        avgConfidence: 0.5,
        flaggedCount: 0,
        lastUpdated: new Date().toISOString(),
        topSources: [],
        recentCount: 0,
        qualityScore: 0,
        activityLevel: 'inactive'
      };
    });

    // Process results and map to categories
    results.forEach((row, index) => {
      try {
        const sourceCategory = mapSourceToCategory(row.category?.toLowerCase() || 'general');
        const count = Number(row.article_count) || 0;
        const avgConfidence = Number(row.avg_confidence) || 0.5;
        const flaggedCount = Number(row.flagged_count) || 0;
        const recentCount = Number(row.recent_count) || 0;

        // Aggregate data for mapped categories
        if (categoryStats[sourceCategory]) {
          const existing = categoryStats[sourceCategory];
          const totalCount = existing.count + count;
          
          categoryStats[sourceCategory] = {
            count: totalCount,
            avgConfidence: totalCount > 0 
              ? (existing.avgConfidence * existing.count + avgConfidence * count) / totalCount
              : 0.5,
            flaggedCount: existing.flaggedCount + flaggedCount,
            lastUpdated: new Date(row.last_updated) > new Date(existing.lastUpdated) 
              ? row.last_updated 
              : existing.lastUpdated,
            topSources: [...existing.topSources, row.category].filter(Boolean).slice(0, 5),
            recentCount: existing.recentCount + recentCount,
            qualityScore: 0, // Will calculate after aggregation
            activityLevel: 'inactive' // Will calculate after aggregation
          };
        }

        console.log(`📂 Mapped ${row.category} -> ${sourceCategory}: ${count} articles`);
      } catch (rowError) {
        console.error(`❌ Error processing row ${index}:`, rowError);
      }
    });

    // Calculate quality scores and activity levels
    Object.keys(categoryStats).forEach(category => {
      const stats = categoryStats[category];
      stats.qualityScore = calculateQualityScore(stats.avgConfidence, stats.flaggedCount, stats.count);
      stats.activityLevel = getActivityLevel(stats.recentCount, stats.count);
    });

    const responseTime = Date.now() - startTime;
    const totalArticles = Object.values(categoryStats).reduce((sum, stats) => sum + stats.count, 0);
    const activeCategories = Object.values(categoryStats).filter(stats => stats.count > 0).length;

    console.log(`✅ Category stats prepared in ${responseTime}ms`);
    console.log(`📊 Total: ${totalArticles} articles across ${activeCategories} categories`);

    return NextResponse.json({
      stats: categoryStats,
      responseTime,
      cached: false,
      timestamp: new Date().toISOString(),
      metadata: {
        totalCategories: Object.keys(categoryStats).length,
        totalArticles,
        avgGlobalConfidence: totalArticles > 0 
          ? Object.values(categoryStats).reduce((sum, stats) => sum + (stats.avgConfidence * stats.count), 0) / totalArticles 
          : 0.5,
        activeCategories,
        highQualityCategories: Object.values(categoryStats).filter(stats => stats.qualityScore > 0.7).length,
        dataFreshness: '30 days'
      }
    });

  } catch (error) {
    console.error('❌ Category stats error:', error);
    
    // Return safe fallback data
    const fallbackStats = createFallbackStats();
    
    return NextResponse.json({
      stats: fallbackStats,
      responseTime: Date.now() - startTime,
      cached: false,
      timestamp: new Date().toISOString(),
      error: 'Using fallback data due to database error',
      metadata: {
        totalCategories: Object.keys(fallbackStats).length,
        totalArticles: 0,
        avgGlobalConfidence: 0.5,
        activeCategories: 0,
        highQualityCategories: 0,
        dataFreshness: 'fallback'
      }
    });
  }
}

// Enhanced source to category mapping
function mapSourceToCategory(source: string): string {
  const categoryMap: { [key: string]: string } = {
    // Politics & Government
    'cnn': 'politics', 'fox news': 'politics', 'politico': 'politics',
    'washington post': 'politics', 'new york times': 'politics',
    'abc news': 'politics', 'nbc news': 'politics', 'cbs news': 'politics',
    
    // World News
    'bbc': 'world', 'bbc news': 'world', 'reuters': 'world',
    'associated press': 'world', 'ap news': 'world', 'guardian': 'world',
    'times of india': 'world', 'al jazeera': 'world', 'dw': 'world',
    
    // Business & Finance
    'bloomberg': 'business', 'wall street journal': 'business',
    'financial times': 'business', 'forbes': 'business',
    'cnbc': 'business', 'marketwatch': 'business', 'business insider': 'business',
    
    // Technology
    'techcrunch': 'technology', 'wired': 'technology', 'ars technica': 'technology',
    'the verge': 'technology', 'engadget': 'technology', 'zdnet': 'technology',
    'mashable': 'technology', 'gizmodo': 'technology',
    
    // Sports
    'espn': 'sports', 'sports illustrated': 'sports', 'bleacher report': 'sports',
    'sky sports': 'sports', 'fox sports': 'sports',
    
    // Lifestyle & Entertainment
    'vogue': 'lifestyle', 'elle': 'lifestyle', 'people': 'lifestyle',
    'entertainment weekly': 'lifestyle', 'variety': 'lifestyle',
    
    // Food & Cooking
    'food network': 'food', 'bon appetit': 'food', 'food & wine': 'food',
    'serious eats': 'food', 'epicurious': 'food',
    
    // Travel
    'lonely planet': 'travel', 'travel + leisure': 'travel',
    'conde nast traveler': 'travel', 'national geographic': 'travel'
  };

  // Exact match
  if (categoryMap[source]) return categoryMap[source];

  // Partial matching
  for (const [key, category] of Object.entries(categoryMap)) {
    if (source.includes(key) || key.includes(source)) return category;
  }

  // Keyword inference
  if (source.includes('politic') || source.includes('government')) return 'politics';
  if (source.includes('business') || source.includes('finance')) return 'business';
  if (source.includes('tech') || source.includes('digital')) return 'technology';
  if (source.includes('sport') || source.includes('game')) return 'sports';
  if (source.includes('world') || source.includes('international')) return 'world';
  if (source.includes('travel') || source.includes('tourism')) return 'travel';
  if (source.includes('food') || source.includes('recipe')) return 'food';
  if (source.includes('lifestyle') || source.includes('health')) return 'lifestyle';
  if (source.includes('climate') || source.includes('environment')) return 'climate';

  return 'general';
}

function calculateQualityScore(avgConfidence: number, flaggedCount: number, totalCount: number): number {
  if (totalCount === 0) return 0;
  const flaggedRatio = flaggedCount / totalCount;
  return Math.max(0, Math.min(1, avgConfidence - (flaggedRatio * 0.3)));
}

function getActivityLevel(recentCount: number, totalCount: number): 'inactive' | 'low' | 'medium' | 'high' {
  if (totalCount === 0) return 'inactive';
  const ratio = recentCount / totalCount;
  if (ratio > 0.4) return 'high';
  if (ratio > 0.2) return 'medium';
  if (ratio > 0.05) return 'low';
  return 'inactive';
}

function createFallbackStats(): { [key: string]: CategoryStats } {
  const categories = ['politics', 'world', 'economy', 'technology', 'business', 'travel', 'climate', 'lifestyle', 'food', 'sports'];
  const stats: { [key: string]: CategoryStats } = {};
  
  categories.forEach(category => {
    stats[category] = {
      count: 0, avgConfidence: 0.5, flaggedCount: 0,
      lastUpdated: new Date().toISOString(), topSources: [],
      recentCount: 0, qualityScore: 0, activityLevel: 'inactive'
    };
  });
  
  return stats;
}