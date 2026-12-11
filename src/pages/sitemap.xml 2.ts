import { fetchPodcastFeed, PODCAST_RSS_URL } from '../services/rss';
import { episodeUrl, SITE_URL } from '../utils/structuredData';
import type { Podcast } from '../types';

// Must match episodesPerPage in pages/episodes/page/[page].astro
const EPISODES_PER_PAGE = 12;

function isoDate(value: string | undefined): string | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function urlEntry(loc: string, lastmod?: string): string {
  return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
}

export async function GET() {
  const podcast = (await fetchPodcastFeed(PODCAST_RSS_URL)) as Podcast;
  const episodes = (podcast?.episodes || []).filter((episode) => episode?.guid && episode?.title);
  const latest = isoDate(episodes[0]?.pubDate);
  const totalPages = Math.ceil(episodes.length / EPISODES_PER_PAGE);

  const urls = [
    urlEntry(`${SITE_URL}/`, latest),
    urlEntry(`${SITE_URL}/media-kit`),
    ...Array.from({ length: totalPages }, (_, i) => urlEntry(`${SITE_URL}/episodes/page/${i + 1}`, i === 0 ? latest : undefined)),
    ...episodes.map((episode) => urlEntry(episodeUrl(episode), isoDate(episode.pubDate))),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
}
