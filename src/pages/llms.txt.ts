import { fetchPodcastFeed, PODCAST_RSS_URL } from '../services/rss';
import { episodeUrl, HOSTS, plainText, SHOW, SITE_URL } from '../utils/structuredData';
import type { Podcast } from '../types';

// llms.txt (https://llmstxt.org): a plain-Markdown summary of the site for AI assistants.
const LATEST_COUNT = 50;

export async function GET() {
  const podcast = (await fetchPodcastFeed(PODCAST_RSS_URL)) as Podcast;
  const episodes = (podcast?.episodes || []).filter((episode) => episode?.guid && episode?.title);

  const episodeLines = episodes.slice(0, LATEST_COUNT).map((episode) => {
    const date = episode.pubDate ? new Date(episode.pubDate).toISOString().slice(0, 10) : '';
    const summary = plainText(episode.summary || episode.contentSnippet, 220);
    const transcript = episode.redmonkUrl ? ` Video and transcript: ${episode.redmonkUrl}` : '';
    return `- [${episode.title}](${episodeUrl(episode)})${date ? ` (${date})` : ''}: ${summary}${transcript}`;
  });

  const body = `# ${SHOW.name}

> ${SHOW.description}

The MonkCast is produced by RedMonk (https://redmonk.com). Episodes are long-form conversations between RedMonk analysts and engineers, founders, maintainers and developer advocates. ${episodes.length} episodes have been published. Every episode page on this site has show notes; full video and a transcript for each episode are published on redmonk.com.

## Hosts

${HOSTS.map((host) => `- ${host.name}, ${host.jobTitle}, RedMonk`).join('\n')}

## Key pages

- [Home](${SITE_URL}/): about the show, latest episodes and hosts
- [All episodes](${SITE_URL}/episodes/page/1): the complete episode archive
- [Media kit](${SITE_URL}/media-kit): audience, reach and sponsorship information
- [Podcast RSS feed](${SHOW.rssUrl})

## Listen and watch

${SHOW.sameAs.map((url) => `- ${url}`).join('\n')}

## Latest episodes

${episodeLines.join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
