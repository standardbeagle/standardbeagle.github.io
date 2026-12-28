// Post-build checks on dist/: every page has exactly one h1, a unique title and description, a
// canonical URL, alt text on every image, and every internal link resolves to a built file (or to a
// project site this host serves, which this build cannot see). Fails the build on any finding.
import fs from 'node:fs';
import path from 'node:path';
import { projects } from '../src/lib/projects.mjs';

const dist = path.resolve('dist');
const pages = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (p.endsWith('.html')) pages.push(p);
  }
})(dist);
const problems = [];
const titles = new Map();
const descs = new Map();
const projectPrefixes = projects.map((p) => p.path.split('/').slice(0, 2).join('/') + '/');
for (const file of pages) {
  const rel = '/' + path.relative(dist, file).replaceAll('\\', '/');
  if (rel.startsWith('/googl')) continue; // the verification file is not a page
  const html = fs.readFileSync(file, 'utf8');
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) problems.push(`${rel}: ${h1} <h1>`);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) problems.push(`${rel}: no title`);
  else if (titles.has(title)) problems.push(`${rel}: title duplicates ${titles.get(title)}`);
  else titles.set(title, rel);
  if (title && title.length > 70) problems.push(`${rel}: title is ${title.length} chars`);
  if (!desc) problems.push(`${rel}: no description`);
  else if (descs.has(desc)) problems.push(`${rel}: description duplicates ${descs.get(desc)}`);
  else descs.set(desc, rel);
  if (desc && (desc.length < 70 || desc.length > 170)) problems.push(`${rel}: description is ${desc.length} chars`);
  const noindex = /<meta name="robots" content="noindex/.test(html);
  if (!noindex && !/<link rel="canonical" href="https:\/\/dev\.standardbeagle\.com\//.test(html)) problems.push(`${rel}: no canonical`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) problems.push(`${rel}: img without alt: ${m[0].slice(0, 80)}`);
  for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const href = m[1];
    if (projectPrefixes.some((p) => href.startsWith(p))) continue;
    const target = href.endsWith('/') ? path.join(dist, href, 'index.html') : path.join(dist, href);
    if (!fs.existsSync(target)) problems.push(`${rel}: broken link ${href}`);
  }
}
for (const f of ['CNAME', 'robots.txt', '.well-known/ai-catalog.json', 'sitemap.xml', 'sitemap-index.xml', 'sitemap-sites.xml', 'googlea98a65695e331336.html',
  '941ab5d89b8b298e70264fa3115b1484.txt', '404.html', 'favicon.ico', 'favicon.svg', 'brand/logo-512.png', 'og/home.png'])
  if (!fs.existsSync(path.join(dist, f))) problems.push(`missing host file: ${f}`);
if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`check-dist: ${pages.length} pages OK`);
