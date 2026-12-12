// Every project Pages site's home page on this host. Kept at its historic URL (it is listed in the
// sitemap index that search engines already have). Projects with no sitemap of their own are
// discovered through this file.
import { projects } from '../lib/projects.mjs';
const HOST = 'https://dev.standardbeagle.com';
export function GET() {
  const urls = projects.filter((p) => p.homeServes !== false).map((p) => `  <url><loc>${HOST}${p.path}</loc></url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
}
