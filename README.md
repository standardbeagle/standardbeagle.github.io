# standardbeagle.github.io

The user site for **dev.standardbeagle.com**: the hub for Standard Beagle's developer tools, and the
host-wide files that only this repository can serve. Built with [Astro](https://astro.build) and
deployed by `.github/workflows/deploy.yml` (Settings → Pages → Source must be **GitHub Actions**).

## Why this repository exists

Every Standard Beagle project site is a GitHub Pages **project** site, served as a subpath of this
one host: `/agnt/`, `/beagle-term/`, `/mcp-tui/`, and so on. Some things are read only from the
**domain root**, and the domain root belongs here:

| file | why it cannot live in a project repo |
| --- | --- |
| `robots.txt` | Crawlers read it only from `/robots.txt`. A copy at `/tman/robots.txt` is ignored. |
| `sitemap.xml` | The one URL submitted to search engines: a sitemap index of this site's pages, `sitemap-sites.xml` and every project's own sitemaps. |
| `.well-known/ai-catalog.json` | The catalogue for [Agentic Resource Discovery](https://agenticresourcediscovery.org/spec/) is read from the root. An entry points to the document in the project's own site, such as `/slop-mcp/server-card.json`. |
| `404.html` | The user site's 404 page is served for unmatched paths across the whole host, including paths under a project that has no 404 of its own. |

**Never emit a path a project site serves.** Tool pages live under `/tools/<slug>/`, never at
`/<repo>/`, which belongs to the project's own Pages site.

## Layout

```
public/                     copied as-is: CNAME, robots.txt, favicons, verification files, brand/
src/content/tools/*.json    one file per tool (pitch, features, verified install commands, keywords)
src/content/blog/*.md       changelog posts
src/lib/projects.mjs        every project Pages site on the host (404 page, sitemap-sites.xml)
src/lib/project-sitemaps.mjs  reads each project's sitemap at build time for the sitemap index
src/pages/                  home, /tools/, /tools/[slug]/, /blog/, 404, OG images, sitemap-sites.xml
scripts/check-dist.mjs      post-build checks (run by `npm run build`)
```

`npm run build` builds and then fails on: a page without exactly one `<h1>`, a duplicate or missing
title or description, a missing canonical, an image without alt text, a broken internal link, or a
missing host file.

## Adding a tool

1. Add `src/content/tools/<slug>.json` (the schema is in `src/content.config.ts`). Every install
   command needs `verified_by`: how you checked the package exists under that exact name and that
   the project documents the command. Never invent features or numbers; take them from the README.
2. If it has a Pages site, add it to `src/lib/projects.mjs`.

**Link only what actually serves.** A hub pointing at 404s is worse than no hub, because it is
trusted. Check before adding:

```sh
curl -s -o /dev/null -w '%{http_code}\n' -L https://dev.standardbeagle.com/<project>/
```

## Brand

Logo files live in `public/brand/` (`lockup.svg`, `mark.svg`). The OG images and the raster logo in
the Organization JSON-LD (`/brand/logo-512.png`) are rendered from `mark.svg` at build time, so a new
brand set is a file replacement.

## Google

The googlebot-only `noindex` added on 2026-09-25 (after Google froze the host) is lifted: Google may
index the site. Build with `GOOGLE_NOINDEX=1` to put it back.
