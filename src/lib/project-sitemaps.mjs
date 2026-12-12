// The project sites' own sitemaps, for the root sitemap index.
//
// A sitemap index may not list another sitemap index, so a project that publishes one (Astro's
// sitemap-index.xml) is represented by the child sitemaps it lists, read at build time. The static
// list below is the fallback when the network is not reachable, and the record of what each project
// published when this was written. A project with no sitemap is still discovered through
// sitemap-sites.xml, which lists every project home page.
import { projects } from './projects.mjs';

const HOST = 'https://dev.standardbeagle.com';

async function fetchText(url) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) return null;
    const type = res.headers.get('content-type') ?? '';
    const body = await res.text();
    // GitHub Pages answers a missing file with the host's 404 page (HTML) — never mistake it for XML.
    if (!type.includes('xml') && !body.trimStart().startsWith('<?xml')) return null;
    return body;
  } catch {
    return null;
  }
}

export async function projectSitemaps() {
  if (process.env.SITEMAP_OFFLINE === '1') return projects.flatMap((p) => p.sitemaps ?? []);
  const out = [];
  for (const p of projects) {
    const base = `${HOST}${p.path}`;
    const index = await fetchText(`${base}sitemap-index.xml`);
    if (index) {
      const locs = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
      out.push(...locs);
      continue;
    }
    const single = await fetchText(`${base}sitemap.xml`);
    if (single) {
      // A Docusaurus sitemap.xml is a urlset; an index named sitemap.xml would be flattened the same way.
      if (single.includes('<sitemapindex')) {
        out.push(...[...single.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()));
      } else {
        out.push(`${base}sitemap.xml`);
      }
      continue;
    }
    out.push(...(p.sitemaps ?? []));
  }
  return [...new Set(out)];
}
