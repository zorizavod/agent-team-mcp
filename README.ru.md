# Agent Team MCP

[English](README.md) · [Лицензия MIT](LICENSE)

Соберите для проекта инструкции, навык и отдельные задания для каждой роли. После установки CLI и MCP-сервер работают локально, без ключей и регистрации.

## Быстрый старт

Нужны Node.js от 22.12 и npm. Создайте комплект для ревью кода и откройте задание тестировщика в `review-kit/roles/2.md`.

```sh
npx -y github:zorizavod/agent-team-mcp#v1.0.0 list --lang ru
npx -y github:zorizavod/agent-team-mcp#v1.0.0 render code-review-qa --lang ru --client codex --out review-kit
```

Скопируйте каталог навыка в проект, согласуйте инструкции с правилами проекта и передайте агенту изменения кода и критерии приемки. Попросите привести пример сбоя и соседний случай, в котором поведение должно сохраниться.

| Команда | Что подготовят агенты |
| --- | --- |
| `code-review-qa` | Вывод по ревью, шаги воспроизведения и пробелы проверки |
| `prod-5xx-watcher` | Черновик оповещения со сравнением долей ошибок за два интервала |
| `github-bug-triage` | Очередь задач с приоритетами, возможными дублями и связанными PR |
| `weekly-metrics-review` | Сверку конверсий по неделям с проверкой данных |
| `release-changelog-prep` | Описание выпуска, риски миграций и решение о готовности |

Без `--out` команда выводит JSON с именами и содержимым файлов. Для записи укажите новую папку внутри существующей. По умолчанию выбраны Codex и английский язык.

В каждом комплекте есть `AGENTS.md` и задания в `roles/`. Параметр `--client` определяет расположение навыка и имя файла инструкций для клиента.

| Клиент | Инструкции | Навык |
| --- | --- | --- |
| `codex` | `AGENTS.md` | `.agents/skills/<id>/SKILL.md` |
| `claude` | `CLAUDE.md` | `.claude/skills/<id>/SKILL.md` |
| `gemini` | `GEMINI.md` | `.gemini/skills/<id>/SKILL.md` |

## Локальная установка и проверка

```sh
git clone --branch v1.0.0 https://github.com/zorizavod/agent-team-mcp.git
cd agent-team-mcp
npm ci --ignore-scripts
npm test
node cli.js render prod-5xx-watcher --lang ru --client gemini
```

## Подключение по MCP

Из папки пакета выполните команду для своего клиента.

```sh
# Claude Code
claude mcp add --transport stdio agent-team -- node "$PWD/cli.js" serve
# Codex
codex mcp add agent-team -- node "$PWD/cli.js" serve
```

Для Gemini CLI добавьте сервер в `~/.gemini/settings.json`. Замените пример пути на абсолютный путь к файлу.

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

Вызовите `list_teams` с `{"lang":"ru"}`, затем `render_team` с `{"id":"release-changelog-prep","lang":"ru","client":"claude"}`. Сервер вернет JSON с текстами файлов. Сохранение остается за клиентом. Сервер сам не читает репозиторий, не запускает агентов и не следит за продом.

### Запустить эту команду в 1 клик в Otdano (локальные агенты за 0 ₽)

[Открыть Otdano](https://otdano.ru/?utm_source=github&utm_medium=oss) · [Подключить локального агента](https://otdano.ru/docs/cli?utm_source=github&utm_medium=oss)

Пока прямой импорт недоступен, перенесите задания из `roles/` в рабочее пространство вручную. Для локальной генерации файлов достаточно CLI из этого репозитория.
