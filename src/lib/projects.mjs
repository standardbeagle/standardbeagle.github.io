// Every project Pages site served under dev.standardbeagle.com, checked 2026-12-12 (each answered 200).
// `path` is the project site's own home; `sitemaps` is what it published that day (fallback only —
// project-sitemaps.mjs reads the live ones at build time). Add a project here when its Pages site goes
// live, and never before: a hub pointing at 404s is worse than no hub, because it is trusted.
export const projects = [
  { path: '/beagle-term/guide/', sitemaps: ['https://dev.standardbeagle.com/beagle-term/guide/sitemap-0.xml'] },
  // /beagle-term/ is BeagleTerm's landing page (the repo homepage); it answered 404 on 2026-12-12 and is being
  // fixed in standardbeagle/beagle-term (docs PR). Linked deliberately so the hub is right once that lands.
  { path: '/beagle-term/', sitemaps: ['https://dev.standardbeagle.com/beagle-term/sitemap.xml'] },
  { path: '/agnt/', sitemaps: ['https://dev.standardbeagle.com/agnt/sitemap.xml'] },
  { path: '/slop-mcp/', sitemaps: ['https://dev.standardbeagle.com/slop-mcp/sitemap.xml'] },
  { path: '/slop/', sitemaps: ['https://dev.standardbeagle.com/slop/sitemap.xml'] },
  { path: '/lci-cpp/', sitemaps: ['https://dev.standardbeagle.com/lci-cpp/sitemap-0.xml'] },
  { path: '/BifrostQL/', sitemaps: ['https://dev.standardbeagle.com/BifrostQL/sitemap-0.xml'] },
  { path: '/tman/', sitemaps: ['https://dev.standardbeagle.com/tman/sitemap.xml'] },
  { path: '/mcp-tui/', sitemaps: ['https://dev.standardbeagle.com/mcp-tui/sitemap-0.xml'] },
  { path: '/ps-bash/', sitemaps: ['https://dev.standardbeagle.com/ps-bash/sitemap-0.xml'] },
  { path: '/caveman-mcp/', sitemaps: [] },
  { path: '/standardbeagle-tools/', sitemaps: ['https://dev.standardbeagle.com/standardbeagle-tools/sitemap.xml'] },
  { path: '/feedforge/', sitemaps: ['https://dev.standardbeagle.com/feedforge/sitemap.xml'] },
  { path: '/ageSchemaClient/', sitemaps: ['https://dev.standardbeagle.com/ageSchemaClient/sitemap.xml'] },
  { path: '/beagle-core/', sitemaps: [] },
  { path: '/claude-go/', sitemaps: ['https://dev.standardbeagle.com/claude-go/sitemap-0.xml'] },
  { path: '/dart-query/', sitemaps: ['https://dev.standardbeagle.com/dart-query/sitemap-0.xml'] },
  { path: '/mcp-clip/', sitemaps: ['https://dev.standardbeagle.com/mcp-clip/sitemap-0.xml'] },
];
