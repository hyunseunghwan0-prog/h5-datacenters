import { useState, useEffect } from 'react';

const RSS_SOURCES = [
  'https://www.datacenterknowledge.com/rss.xml',
  'https://www.datacenterdynamics.com/rss/',
  'https://datacentremagazine.com/rss.xml',
];

const API_BASE = 'https://api.rss2json.com/v1/api.json?rss_url=';
const ITEMS_PER_SOURCE = 10;

function matchesAsset(text, city, state) {
  if (!text) return false;
  const lower = text.toLowerCase();
  const keywords = [city.toLowerCase(), state.toLowerCase(), 'data center', 'datacenter', 'colocation', 'colo'];
  return keywords.some(k => lower.includes(k));
}

export function useNewsFeed(asset) {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    if (!asset) return;
    const today = new Date().toISOString().split('T')[0];
    const cacheKey = `h5_news_${asset.id}_${today}`;
    const cached = localStorage.getItem(cacheKey);

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setArticles(parsed.articles);
        setLastUpdated(parsed.timestamp);
        setLoading(false);
        return;
      } catch {}
    }

    setLoading(true);
    setError(null);

    Promise.all(
      RSS_SOURCES.map(url =>
        fetch(`${API_BASE}${encodeURIComponent(url)}&count=${ITEMS_PER_SOURCE}`)
          .then(r => r.json())
          .catch(() => ({ items: [] }))
      )
    ).then(results => {
      const allItems = results.flatMap(r => r.items || []);

      // Filter by asset city/state first
      const filtered = allItems.filter(item =>
        matchesAsset(item.title, asset.city, asset.state) ||
        matchesAsset(item.description, asset.city, asset.state)
      );

      // Fall back to general DC industry articles if not enough local ones
      const finalItems = filtered.length >= 3 ? filtered : allItems;

      const articles = finalItems
        .sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate))
        .slice(0, 15)
        .map(item => ({
          title: item.title,
          link: item.link,
          description: item.description?.replace(/<[^>]+>/g, '').slice(0, 200),
          date: item.pubDate ? item.pubDate.split('T')[0] : today,
          source: item.author || new URL(item.link || 'https://datacenterknowledge.com').hostname.replace('www.', ''),
          thumbnail: item.thumbnail || null,
          isLocal: matchesAsset(item.title, asset.city, asset.state),
        }));

      const timestamp = new Date().toLocaleTimeString();
      setArticles(articles);
      setLastUpdated(timestamp);
      setLoading(false);

      localStorage.setItem(cacheKey, JSON.stringify({ articles, timestamp }));
    }).catch(err => {
      setError('Failed to load news. Please check your connection.');
      setLoading(false);
    });
  }, [asset?.id]);

  return { articles, loading, error, lastUpdated };
}
