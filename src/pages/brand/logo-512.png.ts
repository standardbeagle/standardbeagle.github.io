// The raster logo for Organization JSON-LD (search engines want a bitmap ≥112px), rendered from the
// vector mark so it follows whatever public/brand/mark.svg holds: the color SB mark, drawn for light
// backgrounds, centred on white as search results show it.
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';
export async function GET() {
  const svg = fs.readFileSync(path.join(process.cwd(), 'public/brand/mark.svg'), 'utf8');
  const inner = Buffer.from(svg).toString('base64');
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="512" height="512" viewBox="0 0 512 512"><rect width="512" height="512" fill="#ffffff"/><image x="48" y="72" width="416" height="368" xlink:href="data:image/svg+xml;base64,${inner}"/></svg>`;
  const out = new Resvg(tile, { fitTo: { mode: 'width', value: 512 } }).render().asPng();
  return new Response(new Uint8Array(out), { headers: { 'Content-Type': 'image/png' } });
}
