export const SITE = {
  url: 'https://dev.standardbeagle.com',
  name: 'Standard Beagle',
  github: 'https://github.com/standardbeagle',
  // A googlebot-only noindex (2026-09-25, after Google froze the host on 2026-08-18) withdrew the
  // host from Google. The rebuild lifts it (decided 2026-12-12): Google may index the site again.
  // GOOGLE_NOINDEX=1 at build time puts the googlebot noindex back.
  googleNoindex: (import.meta.env.GOOGLE_NOINDEX ?? process.env.GOOGLE_NOINDEX ?? '0') === '1',
  // Brand assets: one place, so the new logo set drops in by replacing files under public/brand/.
  logo: {
    lockup: '/brand/lockup.svg',
    lockupLight: '/brand/lockup-light.svg',
    mark: '/brand/mark.svg',
    raster: '/brand/logo-512.png',
  },
} as const;

export const abs = (path: string) => new URL(path, SITE.url).toString();

export const CATEGORIES = {
  terminal: { label: 'Terminal', more: 'terminals', blurb: 'A desktop terminal built for long-running work and coding agents.' },
  'agent-infra': { label: 'Agent infrastructure', more: 'agent infrastructure', blurb: 'Process supervision, task running and plumbing for AI coding agents.' },
  mcp: { label: 'MCP servers and tools', more: 'MCP servers and tools', blurb: 'Model Context Protocol servers, an orchestrator, and a client for testing them.' },
  shell: { label: 'Shells', more: 'shells', blurb: 'Bash that runs on Windows, for people and for agents.' },
  database: { label: 'Databases and APIs', more: 'database tools and APIs', blurb: 'APIs and clients for the databases you already run.' },
  library: { label: 'Libraries', more: 'libraries', blurb: 'Small libraries we use in our own tools.' },
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_ORDER: Category[] = ['terminal', 'agent-infra', 'mcp', 'shell', 'database', 'library'];

export const fmtDate = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
