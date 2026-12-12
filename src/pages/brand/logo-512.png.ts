// The raster logo for Organization JSON-LD (search engines want a bitmap ≥112px), rendered from the
// vector mark so it follows whatever public/brand/mark.svg holds.
import { Resvg } from '@resvg/resvg-js';
import fs from 'node:fs';
import path from 'node:path';
export async function GET() {
  const svg = fs.readFileSync(path.join(process.cwd(), 'public/brand/mark.svg'), 'utf8');
  const out = new Resvg(svg, { fitTo: { mode: 'width', value: 512 } }).render().asPng();
  return new Response(new Uint8Array(out), { headers: { 'Content-Type': 'image/png' } });
}
