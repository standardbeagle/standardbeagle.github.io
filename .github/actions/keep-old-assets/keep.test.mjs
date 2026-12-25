// Deploys small sites one after another through a local server that serves the deploy before.
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, before, beforeEach, test } from 'node:test';
import { MANIFEST, parseManifest, run } from './keep.mjs';

const DAY = 86_400_000, T0 = Date.parse('2026-01-01T00:00:00Z');
let root, server, url, live, broken, count = 0;
before(async () => {
  root = await mkdtemp(join(tmpdir(), 'keep-'));
  server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname.slice(1);
    if (broken) return res.writeHead(503).end();
    try { res.end(await readFile(join(live, path))); } catch { res.writeHead(404).end(); }
  });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  url = `http://127.0.0.1:${server.address().port}/`;
});
after(async () => { server.close(); await rm(root, { recursive: true }); });
beforeEach(() => { live = join(root, 'nothing'); broken = false; });

async function deploy(files, day, options = {}) {
  const siteDir = join(root, `deploy-${++count}`), lines = [];
  for (const [path, text] of Object.entries(files)) {
    await mkdir(dirname(join(siteDir, path)), { recursive: true });
    await writeFile(join(siteDir, path), text);
  }
  await run({ siteDir, siteUrl: url, assetsDir: 'assets', days: 14, maxMb: 20, now: T0 + day * DAY, pause: 1, log: (l) => lines.push(l), ...options });
  live = siteDir;
  return { lines, assets: (await readdir(join(siteDir, 'assets/js'))).sort() };
}

test('a replaced file stays 14 days after the deploy that replaced it, over several deploys', async () => {
  await deploy({ 'assets/js/a.1.js': 'one' }, 0);
  assert.deepEqual((await deploy({ 'assets/js/a.2.js': 'two' }, 30)).assets, ['a.1.js', 'a.2.js']);
  assert.deepEqual((await deploy({ 'assets/js/a.3.js': 'three' }, 44)).assets, ['a.1.js', 'a.2.js', 'a.3.js']);
  assert.deepEqual((await deploy({ 'assets/js/a.3.js': 'three' }, 45)).assets, ['a.2.js', 'a.3.js']);
  assert.equal(await readFile(join(live, 'assets/js/a.2.js'), 'utf8'), 'two');
});

test('a file that comes back is current again and its time starts anew', async () => {
  await deploy({ 'assets/js/a.1.js': 'one' }, 0);
  await deploy({ 'assets/js/a.2.js': 'two' }, 1);
  await deploy({ 'assets/js/a.1.js': 'one' }, 10);
  assert.deepEqual((await deploy({ 'assets/js/a.3.js': 'three' }, 20)).assets, ['a.1.js', 'a.2.js', 'a.3.js']);
  assert.deepEqual((await deploy({ 'assets/js/a.3.js': 'three' }, 30)).assets, ['a.1.js', 'a.3.js']);
});

test('over the size limit the files replaced longest ago go first, with a warning', async () => {
  const half = 'x'.repeat(600 * 1024);
  await deploy({ 'assets/js/a.1.js': half }, 0, { maxMb: 1 });
  await deploy({ 'assets/js/a.2.js': `${half}2` }, 1, { maxMb: 1 });
  const { assets, lines } = await deploy({ 'assets/js/a.3.js': 'three' }, 2, { maxMb: 1 });
  assert.deepEqual(assets, ['a.2.js', 'a.3.js']);
  assert.ok(lines.some((l) => l.startsWith('::warning::over the limit')));
});

test('a changed or missing old file is left out with a warning', async () => {
  await deploy({ 'assets/js/a.1.js': 'one', 'assets/js/b.1.js': 'b' }, 0);
  await writeFile(join(live, 'assets/js/a.1.js'), 'changed');
  await rm(join(live, 'assets/js/b.1.js'));
  const { assets, lines } = await deploy({ 'assets/js/a.2.js': 'two' }, 1);
  assert.deepEqual(assets, ['a.2.js']);
  assert.equal(lines.filter((l) => l.startsWith('::warning::')).length, 2);
});

test('a site that does not answer ends the step instead of dropping the old files', async () => {
  await deploy({ 'assets/js/a.1.js': 'one' }, 0);
  broken = true;
  await assert.rejects(deploy({ 'assets/js/a.2.js': 'two' }, 1), /HTTP 503/);
});

test('a build without script files ends the step', async () => {
  await assert.rejects(deploy({ 'assets/js/readme.txt': 'x' }, 0), /no script or style files/);
});

test('a list that points outside the assets folder is refused', () => {
  const f = { size: 1, sha256: '0'.repeat(64), replaced: null };
  const read = (path, entry = f) => parseManifest(JSON.stringify({ files: { [path]: entry } }), 'assets');
  read('assets/js/a.1.js');
  for (const path of ['assets/../x.js', '/assets/a.js', 'other/a.js', 'assets//a.js', 'assets/a.html', 'assets\\a.js', 'assets/%2e%2e/a.js'])
    assert.throws(() => read(path), new RegExp(MANIFEST.replace('.', '\\.')), path);
  assert.throws(() => read('assets/a.js', { ...f, size: -1 }));
});
