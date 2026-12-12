// Open Graph images, rendered at build time (satori → SVG → resvg → PNG). 1200×630, the size every
// network crops to. The mark comes from public/brand/, so the brand set replaces it with no code change.
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
// The brand's own faces (standardbeagle.com): Montserrat 900 for the title, Nunito for the rest.
const nunito400 = fs.readFileSync(path.join(root, 'src/fonts/nunito-latin-400-normal.woff'));
const nunito700 = fs.readFileSync(path.join(root, 'src/fonts/nunito-latin-700-normal.woff'));
const montserrat900 = fs.readFileSync(path.join(root, 'src/fonts/montserrat-latin-900-normal.woff'));
// The brand lockup (mark + wordmark, paths only), so the card carries the real logo.
const lockupSvg = fs.readFileSync(path.join(root, 'public/brand/lockup.svg'), 'utf8');
const lockup = `data:image/svg+xml;base64,${Buffer.from(lockupSvg).toString('base64')}`;

const h = (type: string, style: object, children?: unknown, extra: object = {}) => ({ type, props: { style, children, ...extra } });

export async function ogPng({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  const tree = h('div', {
    width: '1200px', height: '630px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    padding: '56px 72px 64px', background: '#08312a', color: '#f1faf7', fontFamily: 'Nunito',
    borderTop: '14px solid #00ac91',
  }, [
    h('div', { display: 'flex', alignItems: 'center', gap: '20px' }, [
      h('img', { width: '406px', height: '100px' }, undefined, { src: lockup, width: 406, height: 100 }),
    ]),
    h('div', { display: 'flex', flexDirection: 'column', gap: '18px' }, [
      h('div', { fontSize: '26px', fontWeight: 700, color: '#f5a524', textTransform: 'uppercase', letterSpacing: '0.08em' }, eyebrow),
      h('div', { fontFamily: 'Montserrat', fontSize: title.length > 40 ? '62px' : '82px', fontWeight: 900, color: '#ffffff', lineHeight: 1.05 }, title),
      ...(subtitle ? [h('div', { fontSize: '32px', color: '#d6ebe3', lineHeight: 1.3, maxWidth: '1000px' }, subtitle)] : []),
    ]),
    h('div', { fontSize: '24px', fontWeight: 700, color: '#a8c9bd' }, 'dev.standardbeagle.com'),
  ]);
  const svg = await satori(tree as any, {
    width: 1200, height: 630,
    fonts: [
      { name: 'Nunito', data: nunito400, weight: 400 }, { name: 'Nunito', data: nunito700, weight: 700 },
      { name: 'Montserrat', data: montserrat900, weight: 900 },
    ],
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}

export const png = (buf: Buffer | Uint8Array) =>
  new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/png' } });
