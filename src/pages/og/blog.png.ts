import { ogPng, png } from '../../lib/og';
export async function GET() {
  return png(await ogPng({ eyebrow: 'Changelog', title: 'Releases and news', subtitle: 'From Standard Beagle' }));
}
