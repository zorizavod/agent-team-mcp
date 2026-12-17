import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { render, list } from './teams.js';

const cli = fileURLToPath(new URL('./cli.js', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8' });

test('all teams have localized instructions, skills and separate role briefs', () => {
  const ids = list('en').map(t => t.id);
  assert.equal(ids.length, 5);
  for (const lang of ['en', 'ru']) {
    for (const id of ids) {
      for (const [client, root, file] of [
        ['claude', '.claude', 'CLAUDE.md'], ['gemini', '.gemini', 'GEMINI.md'], ['codex', '.agents', 'AGENTS.md']
      ]) {
        const files = render(id, lang, client);
        assert.equal(files[file], files['AGENTS.md']);
        const skill = files[root + '/skills/' + id + '/SKILL.md'];
        assert.ok(skill.startsWith('---\nname: ' + id + '\ndescription: '));
        assert.ok(skill.endsWith(files[file]));
        assert.ok(files['roles/1.md'] && files['roles/2.md']);
        for (const text of Object.values(files)) {
          assert.equal(/[а-яА-Я]/.test(text), lang === 'ru');
          assert.doesNotMatch(text, /[\u0451\u0401]/);
        }
      }
    }
  }
});

test('CLI previews and exports the same files, refusing collisions and invalid input', t => {
  const dir = mkdtempSync(join(tmpdir(), 'agent-team-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const out = join(dir, 'generated');
  const args = ['render', 'code-review-qa', '--lang', 'ru', '--client', 'claude'];
  const preview = JSON.parse(run(...args).stdout);
  const result = run(...args, '--out', out);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(run('render', 'github-bug-triage', '--out', out).status, 1);
  for (const [path, text] of Object.entries(preview)) {
    assert.equal(readFileSync(join(out, path), 'utf8'), text);
  }
  assert.equal(run('render', '../bad').status, 1);
  assert.equal(run('list', '--lang', 'xx').status, 1);
  assert.equal(run('render', 'code-review-qa', '--client', 'constructor').status, 1);
});

test('real stdio session negotiates tools, validates input and matches CLI', { timeout: 30000 }, async t => {
  const client = new Client({ name: 'test', version: '1' });
  t.after(() => client.close());
  await client.connect(new StdioClientTransport({ command: process.execPath, args: [cli, 'serve'] }));
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map(tool => tool.name).sort(), ['list_teams', 'render_team']);
  assert.ok(tools.every(tool => tool.annotations.readOnlyHint));
  const call = (name, args) => client.callTool({ name, arguments: args });
  assert.deepEqual(JSON.parse((await call('list_teams', {})).content[0].text), list('en'));
  const id = 'prod-5xx-watcher';
  assert.equal((await call('render_team', { id: 'missing' })).isError, true);
  assert.equal((await call('render_team', { id, lang: 'unknown' })).isError, true);
  const answer = await call('render_team', { id, lang: 'ru', client: 'gemini' });
  assert.deepEqual(JSON.parse(answer.content[0].text),
    JSON.parse(run('render', id, '--lang', 'ru', '--client', 'gemini').stdout));
});
