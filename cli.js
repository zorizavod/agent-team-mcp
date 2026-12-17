#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { list, render } from './teams.js';

const help = `agent-team-mcp serve                       MCP over stdio (default)
agent-team-mcp list [--lang en|ru]
agent-team-mcp render ID [--lang en|ru] [--client codex|claude|gemini] [--out NEW_DIR]
Defaults: en, codex, JSON to stdout. --out creates a fresh directory.`;

async function main([command = 'serve', ...args]) {
  if (['--help', '-h', 'help'].includes(command)) return console.log(help);
  if (command === 'serve' && !args.length) return import('./server.js');
  const options = { lang: { type: 'string', default: 'en' } };
  if (command === 'render') {
    options.client = { type: 'string', default: 'codex' };
    options.out = { type: 'string' };
  }
  const { positionals, values: { lang, client, out } } =
    parseArgs({ args, options, allowPositionals: true });
  if (!['en', 'ru'].includes(lang)) throw new Error(help);
  if (command === 'list' && !positionals.length) {
    for (const item of list(lang)) console.log(item.id + '\t' + item.title);
    return;
  }
  if (command !== 'render' || positionals.length !== 1) throw new Error(help);
  const files = render(positionals[0], lang, client);
  if (out === undefined) return console.log(JSON.stringify(files, null, 2));

  // Claim a new directory before writing anything, including client-specific files.
  await mkdir(out);
  for (const [name, content] of Object.entries(files)) {
    const file = join(out, name);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, content, { flag: 'wx' });
    console.log(file);
  }
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
