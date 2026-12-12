import type { Episode } from '../types';

// Canonical identity of the show, shared by meta tags, JSON-LD, llms.txt and the sitemap.
// Keep in sync with astro.config.mjs `site`.
export const SITE_URL = 'https://monkcast.com';

export const SHOW = {
  name: 'The MonkCast',
  description:
    'The MonkCast is the podcast from RedMonk, the developer-focused industry analyst firm. RedMonk analysts talk with the leaders and practitioners shaping software about AI, open source, cloud, DevOps, security, observability, developer experience and more.',
  // Search results cut descriptions off around 155 characters
  metaDescription:
    "RedMonk's podcast for developers. Analysts talk with the people shaping software about AI, open source, cloud, DevOps, security and developer experience.",
  url: SITE_URL,
  rssUrl: 'https://api.riverside.fm/hosting/tBthkY3f.rss',
  sameAs: [
    'https://podcasts.apple.com/us/podcast/the-monkcast/id1712805847',
    'https://open.spotify.com/show/1lzmSLf4O2trpJApYOBeVC',
    'https://www.youtube.com/playlist?list=PL3BD98E8oOJlqtze7Cyf196PnvB3z12A4',
    'https://redmonk.com/?series=conversations',
  ],
};

export const REDMONK = {
  '@type': 'Organization',
  '@id': 'https://redmonk.com/#organization',
  name: 'RedMonk',
  url: 'https://redmonk.com',
  description: 'The developer-focused industry analyst firm.',
  sameAs: [
    'https://x.com/redmonk',
    'https://www.linkedin.com/company/2857523',
    'https://bsky.app/profile/redmonk.com',
  ],
};

export const HOSTS = [
  {
    name: "Stephen O'Grady",
    jobTitle: 'Co-founder and Principal Analyst',
    sameAs: ['https://twitter.com/sogrady', 'https://bsky.app/profile/sogrady.org', 'https://www.linkedin.com/in/sogrady/'],
  },
  {
    name: 'James Governor',
    jobTitle: 'Co-founder and Principal Analyst',
    sameAs: ['https://twitter.com/monkchips', 'https://bsky.app/profile/monkchips.com', 'https://www.linkedin.com/in/jamesgovernor/'],
  },
  {
    name: 'Rachel Stephens',
    jobTitle: 'Research Director',
    sameAs: ['https://twitter.com/rstephensme', 'https://bsky.app/profile/rstephens.me', 'https://www.linkedin.com/in/rachelstephens/'],
  },
  {
    name: 'Kate Holterhoff',
    jobTitle: 'Senior Industry Analyst',
    sameAs: ['https://x.com/KateHolterhoff', 'https://bsky.app/profile/kateholterhoff.bsky.social', 'https://www.linkedin.com/in/kateholterhoff/'],
  },
];

const SERIES_ID = `${SITE_URL}/#podcast`;

export function episodeUrl(episode: Pick<Episode, 'guid'>): string {
  return `${SITE_URL}/episodes/${episode.guid}`;
}

// Strip HTML and collapse whitespace so descriptions are clean plain text.
export function plainText(html: string | undefined, maxLength?: number): string {
  const text = (html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
  if (!maxLength || text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).replace(/\s+\S*$/, '')}…`;
}

// itunes:duration arrives as seconds ("1834") or clock time ("30:34", "1:02:10").
export function isoDuration(duration: string | undefined): string | undefined {
  if (!duration) return undefined;
  const parts = duration.split(':').map(Number);
  if (parts.some(Number.isNaN)) return undefined;
  const seconds = parts.reduce((total, part) => total * 60 + part, 0);
  if (!seconds) return undefined;
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s ? `${s}S` : ''}`;
}

export function podcastSeriesJsonLd(image?: string) {
  return [
    REDMONK,
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SHOW.name,
      url: SITE_URL,
      publisher: { '@id': REDMONK['@id'] },
    },
    {
      '@type': 'PodcastSeries',
      '@id': SERIES_ID,
      name: SHOW.name,
      description: SHOW.description,
      url: SITE_URL,
      image,
      webFeed: SHOW.rssUrl,
      inLanguage: 'en',
      genre: ['Technology', 'Software Development'],
      publisher: { '@id': REDMONK['@id'] },
      author: { '@id': REDMONK['@id'] },
      sameAs: SHOW.sameAs,
      actor: HOSTS.map((host) => ({
        '@type': 'Person',
        name: host.name,
        jobTitle: host.jobTitle,
        worksFor: { '@id': REDMONK['@id'] },
        sameAs: host.sameAs,
      })),
    },
  ];
}

export function podcastEpisodeJsonLd(episode: Episode, image?: string) {
  const url = episodeUrl(episode);
  const published = episode.pubDate ? new Date(episode.pubDate) : undefined;
  return [
    {
      '@type': 'PodcastEpisode',
      '@id': `${url}#episode`,
      url,
      name: episode.title,
      description: plainText(episode.summary || episode.contentSnippet || episode.content, 500),
      datePublished: published && !Number.isNaN(published.getTime()) ? published.toISOString() : undefined,
      episodeNumber: episode.episodeNumber || undefined,
      timeRequired: isoDuration(episode.duration),
      image,
      inLanguage: 'en',
      partOfSeries: {
        '@type': 'PodcastSeries',
        '@id': SERIES_ID,
        name: SHOW.name,
        url: SITE_URL,
      },
      publisher: REDMONK,
      sameAs: episode.redmonkUrl ? [episode.redmonkUrl] : undefined,
      associatedMedia: episode.enclosure?.url
        ? {
            '@type': 'MediaObject',
            contentUrl: episode.enclosure.url,
            encodingFormat: episode.enclosure.type || 'audio/mpeg',
          }
        : undefined,
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: SHOW.name, item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Episodes', item: `${SITE_URL}/episodes/page/1` },
        { '@type': 'ListItem', position: 3, name: episode.title, item: url },
      ],
    },
  ];
}
