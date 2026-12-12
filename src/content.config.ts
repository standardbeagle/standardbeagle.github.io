import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One JSON file per tool, written from the tool's own README, docs site and package manifests.
// Every install command carries `verified_by`: how it was checked to exist under that exact name.
const tools = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/tools' }),
  schema: z.object({
    slug: z.string(),
    name: z.string(),
    order: z.number().default(100),
    featured: z.boolean().default(false),
    repo: z.string(),
    docsUrl: z.string().nullable(),
    homeUrl: z.string().optional(),        // the project's own landing page on this host, when it is not the docs
    license: z.string().nullable(),
    language: z.string(),
    category: z.enum(['terminal', 'agent-infra', 'mcp', 'shell', 'database', 'library']),
    tagline: z.string(),
    title: z.string().optional(),
    h1Sub: z.string().optional(),          // descriptor shown in the h1 after the name
    packageVersion: z.string().optional(), // what the install command delivers, when it differs from the tag
    heroImage: z.boolean().default(true),  // false: screenshots go after the features, not in the lead          // page <title> override; defaults to "<name>: <primaryKeyword>"
    metaDescription: z.string(),
    primaryKeyword: z.string(),
    secondaryKeywords: z.array(z.string()).default([]),
    keywordNotes: z.string().optional(),
    pitch: z.array(z.string()),
    features: z.array(z.object({ title: z.string(), text: z.string() })),
    install: z.array(z.object({ label: z.string(), command: z.string().nullable(), verified_by: z.string() })),
    installNote: z.string().optional(),
    quickstart: z.string().nullable().optional(),
    quickstartLabel: z.string().optional(),
    quickstartNote: z.string().optional(),
    quickstartIntro: z.string().optional(),   // shown above the first-run code, for what a reader must know before copying
    quickstartParts: z.array(z.object({ label: z.string(), code: z.string() })).optional(), // several files: one Copy each
    quickInstall: z.string().optional(),      // hero command when the first install entry alone is not enough
    quickInstallLabel: z.string().optional(),
    requirements: z.string().nullable().optional(),
    platforms: z.string().optional(),
    screenshots: z.array(z.object({ file: z.string(), source: z.string(), alt: z.string(), caption: z.string().optional() })).default([]),
    latestRelease: z.object({ tag: z.string(), date: z.string() }).nullable().optional(),
    related: z.array(z.string()).default([]),
    cautions: z.string().optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/blog' }),
  schema: z.object({
    cta: z.array(z.object({ label: z.string(), href: z.string() })).optional(), // buttons under the lead
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    tools: z.array(z.string()).default([]),
  }),
});

export const collections = { tools, blog };
