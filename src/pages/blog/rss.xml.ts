import rss from '@astrojs/rss';
import { getCollection } from 'astro:content';
export async function GET() {
  const posts = (await getCollection('blog')).sort((a, b) => +b.data.date - +a.data.date);
  return rss({
    title: 'Standard Beagle changelog',
    description: 'Releases and announcements for Standard Beagle developer tools.',
    site: 'https://dev.standardbeagle.com',
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.date, link: `/blog/${p.id}/` })),
  });
}
