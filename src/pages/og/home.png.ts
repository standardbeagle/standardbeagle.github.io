import { ogPng, png } from '../../lib/og';
export async function GET() {
  return png(await ogPng({ eyebrow: 'Open-source developer tools', title: 'Tools for developers who work alongside AI agents', subtitle: 'BeagleTerm, MCP servers, code search and database APIs' }));
}
