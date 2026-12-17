# Agent Team MCP

[Русская версия](README.ru.md) · [MIT](LICENSE) · [![Agent Team MCP on Glama](https://glama.ai/mcp/servers/zorizavod/agent-team-mcp/badges/score.svg)](https://glama.ai/mcp/servers/zorizavod/agent-team-mcp)

Give a coding agent a review procedure, a handoff between roles and a concrete definition of the result. This local CLI and stdio MCP server generate Markdown in English or Russian. Once installed they work offline, without an account, API key or Otdano.

## Try a team

Use Node.js 22.12+ and npm. Run from a GitHub tag, with no global install.

```sh
npx -y github:zorizavod/agent-team-mcp#v1.0.0 list
npx -y github:zorizavod/agent-team-mcp#v1.0.0 render code-review-qa --client claude --out review-kit
```

Open `review-kit/roles/2.md` to see the QA handoff. Copy the skill folder into your project and merge the relevant instructions with your existing rules. Ask your agent to review a diff against the acceptance criteria and return a failing example plus an adjacent control case.

| Team ID | What the team hands back |
| --- | --- |
| `code-review-qa` | Review verdict with reproduction steps and coverage gaps |
| `prod-5xx-watcher` | Draft alert comparing error rates across two windows |
| `github-bug-triage` | Prioritized issues with suspected duplicates and related PRs |
| `weekly-metrics-review` | Funnel rates, percentage point changes and data quality checks |
| `release-changelog-prep` | Release notes, migration risks and a go or hold recommendation |

Every kit includes `AGENTS.md`, numbered role briefs under `roles/` and a skill in the client directory. The CLI prints a JSON file map unless you specify a **new** output directory. Its parent must exist. Defaults are English and Codex.

| `--client` | Project instructions | Skill path |
| --- | --- | --- |
| `codex` | `AGENTS.md` | `.agents/skills/<id>/SKILL.md` |
| `claude` | `CLAUDE.md` | `.claude/skills/<id>/SKILL.md` |
| `gemini` | `GEMINI.md` | `.gemini/skills/<id>/SKILL.md` |

## Install locally and test

```sh
git clone --branch v1.0.0 https://github.com/zorizavod/agent-team-mcp.git
cd agent-team-mcp
npm ci --ignore-scripts
npm test
node cli.js render weekly-metrics-review --lang ru --client gemini
```

## Connect an MCP client

From the checkout, choose one of these commands. The absolute path keeps the server independent of your project's working directory.

```sh
# Claude Code
claude mcp add --transport stdio agent-team -- node "$PWD/cli.js" serve
# Codex
codex mcp add agent-team -- node "$PWD/cli.js" serve
```

For Gemini CLI, merge this entry into `~/.gemini/settings.json`, replacing the example path.

```json
{
  "mcpServers": {
    "agent-team": {
      "command": "node",
      "args": ["/absolute/path/agent-team-mcp/cli.js", "serve"]
    }
  }
}
```

## MCP tools

| Tool | Example arguments | Text response |
| --- | --- | --- |
| `list_teams` | `{"lang":"en"}` | JSON array of IDs and titles |
| `render_team` | `{"id":"github-bug-triage","lang":"ru","client":"gemini"}` | JSON object mapping relative paths to Markdown |

Both tools are read-only. They return instructions. Your client supplies the actual work context and decides what to save or run. The server never reads a repository, schedules monitoring, contacts GitHub or starts agents.

## Glama

[View Agent Team MCP on Glama](https://glama.ai/mcp/servers/zorizavod/agent-team-mcp) to browse the tools and check the current quality score. You can also explore [MCP Inspector](https://glama.ai/mcp/inspector).

## По-русски

[Установка и примеры на русском](README.ru.md). Добавьте `--lang ru`, чтобы получить инструкции и роли на русском языке.

### Запустить эту команду в 1 клик в Otdano (локальные агенты за 0 ₽)

[Открыть Otdano](https://otdano.ru/?utm_source=github&utm_medium=oss) · [Подключить локального агента](https://otdano.ru/docs/cli?utm_source=github&utm_medium=oss)

Пока прямой импорт недоступен, перенесите задания из `roles/` в рабочее пространство вручную. Для локальной генерации файлов достаточно CLI из этого репозитория.
