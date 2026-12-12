// Open Graph images, rendered at build time (satori → SVG → resvg → PNG). 1200×630, the size every
// network crops to. The mark comes from public/brand/, so the brand set replaces it with no code change.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const font400 = fs.readFileSync(path.join(root, 'src/fonts/inter-latin-400-normal.woff'));
const font700 = fs.readFileSync(path.join(root, 'src/fonts/inter-latin-700-normal.woff'));
// The brand lockup (mark + wordmark, paths only), so the card carries the real logo.
const lockupSvg = fs.readFileSync(path.join(root, 'public/brand/lockup.svg'), 'utf8');
const lockup = `data:image/svg+xml;base64,${Buffer.from(lockupSvg).toString('base64')}`;

const h = (type: string, style: object, children?: unknown, extra: object = {}) => ({ type, props: { style, children, ...extra } });

export async function ogPng({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const tree = h('div', {
    width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: '64px 72px', background: '#070b08', color: '#e7efe9', fontFamily: 'Inter',
    backgroundImage: 'linear-gradient(rgba(93,255,148,0.06) 1px, transparent 1px)', backgroundSize: '100% 6px',
  }, [
    h('div', { display: 'flex', alignItems: 'center', gap: '20px' }, [
      h('img', { width: '406px', height: '100px' }, undefined, { src: lockup, width: 406, height: 100 }),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', gap: '18px' }, [
      h('div', { fontSize: '26px', color: '#ffc857', textTransform: 'uppercase', letterSpacing: '0.08em' }, eyebrow),
      h('div', { fontSize: title.length > 40 ? '64px' : '84px', fontWeight: 700, color: '#5dff94', lineHeight: 1.05,
        textShadow: '0 0 18px rgba(93,255,148,0.55)' }, title),
      ...(subtitle ? [h('div', { fontSize: '32px', color: '#c4d3c8', lineHeight: 1.3, maxWidth: '1000px' }, subtitle)] : []),
    ]),
    h('div', { fontSize: '24px', color: '#a3b4a8' }, 'dev.standardbeagle.com'),
  ]);
  const svg = await satori(tree as any, {
    width: 1200, height: 630,
    fonts: [{ name: 'Inter', data: font400, weight: 400 }, { name: 'Inter', data: font700, weight: 700 }],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

export const png = (buf: Buffer | Uint8Array) =>
  new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/png' } });
