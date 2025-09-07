import { RSSSourcesConfig, NewsCategory } from '@/types/rss';

export const RSS_SOURCES: RSSSourcesConfig = {
  ALJAZEERA: {
    name: "Al Jazeera",
    feeds: {
      topStories: "https://www.aljazeera.com/xml/rss/all.xml",
      world: "https://www.aljazeera.com/xml/rss/all.xml",
    },
  },
  BBC: {
    name: "BBC News",
    region: "UK",
    language: "en",
    reliability: "high",
    feeds: {
      topStories: "http://feeds.bbci.co.uk/news/rss.xml",
      world: "http://feeds.bbci.co.uk/news/world/rss.xml",
      technology: "http://feeds.bbci.co.uk/news/technology/rss.xml",
      business: "http://feeds.bbci.co.uk/news/business/rss.xml",
      politics: "http://feeds.bbci.co.uk/news/politics/rss.xml",
      health: "http://feeds.bbci.co.uk/news/health/rss.xml",
      science: "http://feeds.bbci.co.uk/news/science_and_environment/rss.xml",
      entertainment:
        "http://feeds.bbci.co.uk/news/entertainment_and_arts/rss.xml",
    },
  },
  NYT: {
    name: "The New York Times",
    region: "US",
    language: "en",
    reliability: "high",
    feeds: {
      homepage: "https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml",
      world: "https://rss.nytimes.com/services/xml/rss/nyt/World.xml",
      technology: "https://rss.nytimes.com/services/xml/rss/nyt/Technology.xml",
      business: "https://rss.nytimes.com/services/xml/rss/nyt/Business.xml",
      politics: "https://rss.nytimes.com/services/xml/rss/nyt/Politics.xml",
      health: "https://rss.nytimes.com/services/xml/rss/nyt/Health.xml",
      science: "https://rss.nytimes.com/services/xml/rss/nyt/Science.xml",
      sports: "https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml",
      travel: "https://rss.nytimes.com/services/xml/rss/nyt/Travel.xml",
      food: "https://rss.nytimes.com/services/xml/rss/nyt/DiningandWine.xml",
    },
  },
  TOI: {
    name: "Times of India",
    region: "IN",
    language: "en",
    reliability: "medium",
    feeds: {
      topStories: "https://timesofindia.indiatimes.com/rssfeedstopstories.cms",
      india: "https://timesofindia.indiatimes.com/rssfeeds/296589292.cms",
      world: "https://timesofindia.indiatimes.com/rssfeeds/-2128936835.cms",
      business: "https://timesofindia.indiatimes.com/rssfeeds/1898055.cms",
      technology: "https://timesofindia.indiatimes.com/rssfeeds/5880659.cms",
      sports: "https://timesofindia.indiatimes.com/rssfeeds/4719148.cms",
      entertainment:
        "https://timesofindia.indiatimes.com/rssfeeds/1081479906.cms",
      lifestyle: "https://timesofindia.indiatimes.com/rssfeeds/2886704.cms",
    },
  },
  CNN: {
    name: "CNN",
    region: "US",
    language: "en",
    reliability: "high",
    feeds: {
      topStories: "http://rss.cnn.com/rss/edition.rss",
      world: "http://rss.cnn.com/rss/edition_world.rss",
      technology: "http://rss.cnn.com/rss/edition_technology.rss",
      business: "http://rss.cnn.com/rss/money_latest.rss",
      politics: "http://rss.cnn.com/rss/edition_politics.rss",
      health: "http://rss.cnn.com/rss/edition_health.rss",
      entertainment: "http://rss.cnn.com/rss/edition_entertainment.rss",
      sports: "http://rss.cnn.com/rss/edition_sport.rss",
      travel: "http://rss.cnn.com/rss/edition_travel.rss",
    },
  },
  GUARDIAN: {
    name: "The Guardian",
    region: "UK",
    language: "en",
    reliability: "high",
    feeds: {
      international: "https://www.theguardian.com/international/rss",
      world: "https://www.theguardian.com/world/rss",
      technology: "https://www.theguardian.com/technology/rss",
      business: "https://www.theguardian.com/business/rss",
      politics: "https://www.theguardian.com/politics/rss",
      environment: "https://www.theguardian.com/environment/rss",
      science: "https://www.theguardian.com/science/rss",
      sports: "https://www.theguardian.com/sport/rss",
      culture: "https://www.theguardian.com/culture/rss",
      lifestyle: "https://www.theguardian.com/lifeandstyle/rss",
      travel: "https://www.theguardian.com/travel/rss",
      food: "https://www.theguardian.com/food/rss",
    },
  },
  REUTERS: {
    name: "Reuters",
    region: "Global",
    language: "en",
    reliability: "high",
    feeds: {
      topStories: "https://feeds.reuters.com/reuters/topNews",
      world: "https://feeds.reuters.com/reuters/worldNews",
      business: "https://feeds.reuters.com/reuters/businessNews",
      technology: "https://feeds.reuters.com/reuters/technologyNews",
      politics: "https://feeds.reuters.com/reuters/politicsNews",
      sports: "https://feeds.reuters.com/reuters/sportsNews",
      entertainment: "https://feeds.reuters.com/reuters/entertainment",
      health: "https://feeds.reuters.com/reuters/healthNews",
    },
  },
} as const;

// ✅ TYPE-SAFE FEED URL RETRIEVAL
export function getFeedUrl(
  sourceId: keyof typeof RSS_SOURCES,
  category: NewsCategory
): string | null {
  const source = RSS_SOURCES[sourceId];
  if (!source) return null;

  const feeds = source.feeds;
  
  // Prioritized feed selection logic
  switch (category) {
    case 'world':
      return feeds.world || feeds.international || feeds.topStories || feeds.homepage || null;
    
    case 'politics':
      return feeds.politics || feeds.topStories || feeds.homepage || null;
    
    case 'business':
      return feeds.business || feeds.topStories || feeds.homepage || null;
    
    case 'technology':
      return feeds.technology || feeds.science || feeds.topStories || feeds.homepage || null;
    
    case 'sports':
      return feeds.sports || feeds.topStories || feeds.homepage || null;
    
    case 'entertainment':
      return feeds.entertainment || feeds.culture || feeds.lifestyle || feeds.topStories || feeds.homepage || null;
    
    case 'health':
      return feeds.health || feeds.science || feeds.topStories || feeds.homepage || null;
    
    case 'science':
      return feeds.science || feeds.technology || feeds.topStories || feeds.homepage || null;
    
    case 'travel':
      return feeds.travel || feeds.lifestyle || feeds.topStories || feeds.homepage || null;
    
    case 'food':
      return feeds.food || feeds.lifestyle || feeds.topStories || feeds.homepage || null;
    
    case 'lifestyle':
      return feeds.lifestyle || feeds.culture || feeds.topStories || feeds.homepage || null;
    
    case 'climate':
      return feeds.environment || feeds.science || feeds.topStories || feeds.homepage || null;
    
    case 'general':
    default:
      return feeds.topStories || feeds.homepage || feeds.international || feeds.world || null;
  }
}

// ✅ GET ALL AVAILABLE FEEDS FOR A CATEGORY
export function getFeedsForCategory(category: NewsCategory): Array<{
  sourceId: string;
  sourceName: string;
  feedUrl: string;
  reliability: 'high' | 'medium' | 'low';
}> {
  const availableFeeds: Array<{
    sourceId: string;
    sourceName: string;
    feedUrl: string;
    reliability: 'high' | 'medium' | 'low';
  }> = [];

  Object.entries(RSS_SOURCES).forEach(([sourceId, source]) => {
    const feedUrl = getFeedUrl(sourceId as keyof typeof RSS_SOURCES, category);
    if (feedUrl) {
      availableFeeds.push({
        sourceId,
        sourceName: source.name,
        feedUrl,
        reliability: source.reliability || 'medium'
      });
    }
  });

  // Sort by reliability (high first)
  return availableFeeds.sort((a, b) => {
    const reliabilityOrder = { high: 3, medium: 2, low: 1 };
    return reliabilityOrder[b.reliability] - reliabilityOrder[a.reliability];
  });
}

// ✅ GET SOURCE METADATA
export function getSourceMetadata(sourceId: keyof typeof RSS_SOURCES) {
  return RSS_SOURCES[sourceId] || null;
}

// ✅ LIST ALL AVAILABLE CATEGORIES
export function getAvailableCategories(): NewsCategory[] {
  const categoriesSet = new Set<NewsCategory>();
  
  Object.values(RSS_SOURCES).forEach(source => {
    Object.keys(source.feeds).forEach(feedKey => {
      // Map feed keys to categories
      switch (feedKey) {
        case 'world':
        case 'international':
          categoriesSet.add('world');
          break;
        case 'politics':
          categoriesSet.add('politics');
          break;
        case 'business':
          categoriesSet.add('business');
          break;
        case 'technology':
          categoriesSet.add('technology');
          break;
        case 'sports':
          categoriesSet.add('sports');
          break;
        case 'entertainment':
        case 'culture':
          categoriesSet.add('entertainment');
          break;
        case 'health':
          categoriesSet.add('health');
          break;
        case 'science':
        case 'environment':
          categoriesSet.add('science');
          break;
        case 'travel':
          categoriesSet.add('travel');
          break;
        case 'food':
          categoriesSet.add('food');
          break;
        case 'lifestyle':
          categoriesSet.add('lifestyle');
          break;
        default:
          categoriesSet.add('general');
      }
    });
  });
  
  return Array.from(categoriesSet);
}