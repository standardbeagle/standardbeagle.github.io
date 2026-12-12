import { ogPng, png } from '../../lib/og';
export async function GET() {
  return png(await ogPng({ eyebrow: 'All tools', title: 'Developer tools for AI coding agents and MCP', subtitle: 'Terminal, MCP servers, agent infrastructure, shells and database APIs' }));
}
