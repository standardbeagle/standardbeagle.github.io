export const SITE = {
  url: 'https://dev.standardbeagle.com',
  name: 'Standard Beagle',
  github: 'https://github.com/standardbeagle',
  // Google froze this host on 2026-08-18 and it was withdrawn from Google with a googlebot-only
  // noindex (2026-09-25), keeping it in Bing and the other engines. The rebuild keeps that decision:
  // set GOOGLE_NOINDEX=0 at build time to let Google index the host again.
  googleNoindex: (import.meta.env.GOOGLE_NOINDEX ?? process.env.GOOGLE_NOINDEX ?? '1') !== '0',
  // Brand assets: one place, so the new logo set drops in by replacing files under public/brand/.
  logo: {
    lockup: '/brand/lockup.svg',
    mark: '/brand/mark.svg',
    raster: '/brand/logo-512.png',
  },
} as const;

export const abs = (path: string) => new URL(path, SITE.url).toString();

export const CATEGORIES = {
  terminal: { label: 'Terminal', blurb: 'A desktop terminal built for long-running work and coding agents.' },
  'agent-infra': { label: 'Agent infrastructure', blurb: 'Process supervision, task running and plumbing for AI coding agents.' },
  mcp: { label: 'MCP servers and tools', blurb: 'Model Context Protocol servers, an orchestrator, and a client for testing them.' },
  shell: { label: 'Shells', blurb: 'Bash that runs on Windows, for people and for agents.' },
  database: { label: 'Databases and APIs', blurb: 'APIs and clients for the databases you already run.' },
  library: { label: 'Libraries', blurb: 'Small libraries we use in our own tools.' },
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_ORDER: Category[] = ['terminal', 'agent-infra', 'mcp', 'shell', 'database', 'library'];
