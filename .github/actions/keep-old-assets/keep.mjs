// Keeps the hashed script and style files of earlier deploys in a new build. See README.md beside this file.
import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, relative, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

export const MANIFEST = 'kept-assets.json';
const DAY = 86_400_000;
const KEPT_TYPES = /\.(js|mjs|css)$/;

/**
 * Decides what the new deploy carries. `live` is the list the previous deploy published, `built` the files of
 * this build ({path: {size, sha256}}). A file is current (replaced: null) or was replaced at some time.
 */
export function plan(live, built, now, days, maxBytes) {
  const old = Object.entries(live)
    .filter(([path]) => !(path in built))
    .map(([path, f]) => ({ path, size: f.size, sha256: f.sha256, replaced: f.replaced ?? new Date(now).toISOString() }))
    .sort((a, b) => Date.parse(b.replaced) - Date.parse(a.replaced) || (a.path < b.path ? -1 : 1));
  const keep = [], expired = [], overLimit = [];
  let bytes = 0;
  for (const f of old) {
    if (now - Date.parse(f.replaced) > days * DAY) expired.push(f);
    else if (overLimit.length || bytes + f.size > maxBytes) overLimit.push(f);
    else { keep.push(f); bytes += f.size; }
  }
  return { keep, expired, overLimit, bytes };
}

/** Reads the published list and refuses one that could write outside the assets folder. */
export function parseManifest(text, assetsDir) {
  const { files } = JSON.parse(text);
  if (!files || typeof files !== 'object') throw new Error(`${MANIFEST} has no "files"`);
  for (const [path, f] of Object.entries(files)) {
    const safe = path.startsWith(`${assetsDir}/`) && KEPT_TYPES.test(path) && !/[\\?#%]/.test(path)
      && path.split('/').every((part) => part && part !== '.' && part !== '..');
    const valid = Number.isSafeInteger(f?.size) && f.size >= 0 && /^[0-9a-f]{64}$/.test(f.sha256)
      && (f.replaced === null || !Number.isNaN(Date.parse(f.replaced)));
    if (!safe || !valid) throw new Error(`${MANIFEST}: bad entry ${JSON.stringify(path)}`);
  }
  return files;
}

const sha256 = (data) => createHash('sha256').update(data).digest('hex');

async function readBuilt(siteDir, assetsDir) {
  const built = {};
  for (const e of await readdir(join(siteDir, assetsDir), { recursive: true, withFileTypes: true })) {
    if (!e.isFile() || !KEPT_TYPES.test(e.name)) continue;
    const full = join(e.parentPath ?? e.path, e.name);
    const data = await readFile(full);
    built[relative(siteDir, full).split(sep).join('/')] = { size: data.length, sha256: sha256(data) };
  }
  if (!Object.keys(built).length) throw new Error(`no script or style files in ${join(siteDir, assetsDir)}`);
  return built;
}

/** The body, or null for a 404. Any other failure is tried three times and then ends the step. */
async function get(url, pause) {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30_000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (attempt === 3) throw new Error(`${url}: ${e.message}`);
      await new Promise((done) => setTimeout(done, pause * attempt));
    }
  }
}

export async function run({ siteDir, siteUrl, assetsDir, days, maxMb, now = Date.now(), log = console.log, pause = 5000 }) {
  if (!(days > 0) || !(maxMb > 0)) throw new Error('days and max-mb must be numbers above 0');
  const base = siteUrl.endsWith('/') ? siteUrl : `${siteUrl}/`;
  const fresh = `?deploy=${now}`; // a new address, so the answer comes from the site and not from an edge cache
  const built = await readBuilt(siteDir, assetsDir);
  const text = await get(base + MANIFEST + fresh, pause);
  if (text === null) log(`No ${MANIFEST} on the site yet: nothing to keep, this deploy starts the list.`);
  const live = text === null ? {} : parseManifest(text.toString('utf8'), assetsDir);
  const { keep, expired, overLimit } = plan(live, built, now, days, maxMb * 1024 * 1024);

  const files = Object.fromEntries(Object.entries(built).map(([path, f]) => [path, { ...f, replaced: null }]));
  let bytes = 0;
  const todo = [...keep];
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let f; (f = todo.shift()); ) {
      const data = await get(base + f.path + fresh, pause);
      if (data === null || sha256(data) !== f.sha256) {
        log(`::warning::${f.path} is ${data === null ? 'gone from' : 'different on'} the site and is not kept`);
        continue;
      }
      const target = join(siteDir, f.path);
      await mkdir(dirname(target), { recursive: true });
      await writeFile(target, data, { flag: 'wx' });
      files[f.path] = { size: f.size, sha256: f.sha256, replaced: f.replaced };
      bytes += f.size;
    }
  }));
  if (overLimit.length) log(`::warning::over the limit of ${maxMb} MB: ${overLimit.length} old files are not kept`);
  await writeFile(join(siteDir, MANIFEST), JSON.stringify({ files }, null, 1) + '\n');
  const kept = Object.keys(files).length - Object.keys(built).length;
  log(`${Object.keys(built).length} current files, ${kept} old files kept (${(bytes / 1048576).toFixed(2)} of ${maxMb} MB), `
    + `${expired.length} older than ${days} days dropped.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const e = process.env;
  await run({ siteDir: e.SITE_DIR, siteUrl: e.SITE_URL, assetsDir: e.ASSETS_DIR, days: Number(e.KEEP_DAYS), maxMb: Number(e.MAX_MB) });
}
