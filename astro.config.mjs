// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { projectSitemaps } from './src/lib/project-sitemaps.mjs';

// dev.standardbeagle.com is one host shared by this user site and every project Pages site
// (/agnt/, /beagle-term/, …). This site owns the root and the host-wide files; it must never emit a
// path a project site serves, or the two would fight over it. Tool pages therefore live under /tools/.
export default defineConfig({
  site: 'https://dev.standardbeagle.com',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'always' },
  prefetch: false,
  integrations: [
    sitemap({
      // The root's own pages go in sitemap-0.xml; the index (sitemap-index.xml, mirrored at the
      // historic /sitemap.xml) also lists every project's own sitemap, so one URL covers the host.
      customSitemaps: ['https://dev.standardbeagle.com/sitemap-sites.xml', ...(await projectSitemaps())],
      filter: (page) => !page.includes('/404'),
    }),
    {
      // /sitemap.xml is the URL already submitted to the search engines and named in robots.txt; keep it
      // as an exact copy of the index the sitemap integration writes (this hook runs after it).
      name: 'sitemap-xml-alias',
      hooks: {
        'astro:build:done': async ({ dir }) => {
          const { copyFile } = await import('node:fs/promises');
          await copyFile(new URL('sitemap-index.xml', dir), new URL('sitemap.xml', dir));
        },
      },
    },
  ],
});
