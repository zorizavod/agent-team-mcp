import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { clients, teams, list, render } from './teams.js';
import pkg from './package.json' with { type: 'json' };

const server = new McpServer({ name: 'agent-team-mcp', version: pkg.version });
const lang = z.enum(['en', 'ru']).default('en');
const annotations = { readOnlyHint: true, openWorldHint: false };
function reply(data) {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
}

server.registerTool('list_teams', {
  description: 'List built-in agent teams with stable IDs and localized titles.',
  inputSchema: { lang },
  annotations
}, ({ lang }) => reply(list(lang)));

server.registerTool('render_team', {
  description: 'Return a JSON map of relative paths to Markdown for one team. No files are written.',
  inputSchema: {
    id: z.enum(Object.keys(teams)),
    lang,
    client: z.enum(Object.keys(clients)).default('codex')
  },
  annotations
}, ({ id, lang, client }) => reply(render(id, lang, client)));

await server.connect(new StdioServerTransport());
