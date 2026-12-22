<h1 align="center">World of Robots</h1>

<p align="center">
  <b>An animated city where every AI agent on your computer becomes a robot resident, in real time.</b>
</p>

<p align="center"><b>English</b> · <a href="README.pt-BR.md">Português</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/node-%E2%89%A522.12-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Version 1.0.0" src="https://img.shields.io/badge/version-1.0.0-f2a65a" />
  <img alt="MIT license" src="https://img.shields.io/badge/license-MIT-4fa3ff" />
  <img alt="Interface in Portuguese, English, Spanish and French" src="https://img.shields.io/badge/interface-PT%20%C2%B7%20EN%20%C2%B7%20ES%20%C2%B7%20FR-a98bff" />
</p>

<p align="center">
  <img src="docs/screenshots/cidade-cartoon.png" width="820" alt="World of Robots Cartoon HD city, with colorful robots working in the buildings and walking the streets" />
</p>

---

You leave Claude Code running in one project, Codex in another, Antigravity in a third… and lose track of who is
doing what. **World of Robots** (Mundo dos Robôs) shows it all in a single city: each agent is a robot with its own
color and head, which goes to the project's room when it works, raises its hand when it needs you, and goes out for a
walk when it stops.

Everything runs on your computer. World of Robots only reads the session files the agents themselves write to disk; it
never opens password, token or credential files.

## Contents

- [What's inside](#whats-inside)
- [Supported agents](#supported-agents)
- [Installation](#installation)
- [Updating](#updating)
- [Connecting your own bots](#connecting-your-own-bots)
- [Privacy](#privacy)
- [Advanced configuration](#advanced-configuration)
- [Development](#development)
- [License](#license)

## What's inside

**Three cities and the office.** The selector at the top switches the map:

| Theme | What it looks like |
| --- | --- |
| **Cartoon HD City** (default) | A cartoon city with streets, buildings and residents. |
| **2D City** | The same city in pixel art. |
| **3D City** | The city in 3D, with a free camera. |
| **Classic office** | One room per project, seen from above. |

<p align="center">
  <img src="docs/screenshots/cidade-2d.png" width="49%" alt="2D pixel-art city" />
  <img src="docs/screenshots/cidade-3d.png" width="49%" alt="3D city" />
</p>

In the cities, each real agent takes over a resident's job. Clicking a robot makes the camera follow it, and switching
themes keeps following the same robot.

**Families at the top.** The `World | Engenhocas | <your bots>` buttons filter the screen:

- **World:** every robot together, with one stats card per family.
- **Engenhocas** ("gadgets"): the coding agents (Claude Code, Codex, Antigravity…).
- **Your own bots:** each connected bot gets its own button and building (for example "Geralt's Empire", a WhatsApp
  bot with a team of robots, one per part of the bot).

**Agent card.** Click a robot to see what it is doing right now, the folder, the model, its subagents, the last tool
used and how long it has been on the task.

<p align="center">
  <img src="docs/screenshots/cartao-agente.png" width="420" alt="Agent card with the current activity, folder, model and subagents" />
</p>

**Dashboard.** A side list of robots with search, an activity feed, Claude Code account usage (5-hour session and
week), notifications when an agent needs you, Tour (the camera hops from robot to robot) and visitor mode.

<p align="center">
  <img src="docs/screenshots/painel.png" width="820" alt="Dashboard with the robot list, activity and account usage" />
</p>

**Visitor mode.** In **Settings**, each family can be set to "Visitors see" or "Only you see". You can send personal
links (`?convite=`) that show a single family and can be revoked at any time.

## Supported agents

Each agent is detected automatically, with no setup, from the session files it writes itself. Subagents show up with
the small head, in the main agent's color.

| Agent | Color | Where World of Robots reads from | Turn off |
| --- | --- | --- | --- |
| Claude Code | ![#F2A65A](https://img.shields.io/badge/-F2A65A-F2A65A) orange | sessions and transcripts of each account (`~/.claude*`) | — |
| Codex | ![#5FD3B0](https://img.shields.io/badge/-5FD3B0-5FD3B0) mint | Codex sessions (`~/.codex*`) | `HABBLAUD_CODEX=0` |
| Antigravity | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavender | `~/.gemini/antigravity*/conversations` | `HABBLAUD_ANTIGRAVITY=0` |
| Grok Build | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavender | Grok sessions (`~/.grok*`) | `HABBLAUD_GROK=0` |
| OpenCode | ![#4FA3FF](https://img.shields.io/badge/-4FA3FF-4FA3FF) blue | `~/.local/share/opencode/opencode.db` | `HABBLAUD_OPENCODE_LOCAL=0` |
| Kilo Code | ![#F5D547](https://img.shields.io/badge/-F5D547-F5D547) yellow | `~/.local/share/kilo/kilo.db` | `HABBLAUD_KILO=0` |
| Cline | ![#EDEFF5](https://img.shields.io/badge/-EDEFF5-EDEFF5) white | `~/.cline/data/db/sessions.db` (Cline 4+) and the editor's globalStorage | `HABBLAUD_CLINE=0` |
| Roo Code | ![#FF6FB5](https://img.shields.io/badge/-FF6FB5-FF6FB5) pink | tasks in the globalStorage of VS Code, Cursor, Windsurf and VSCodium | `HABBLAUD_ROO=0` |
| GitHub Copilot CLI | ![#A3E635](https://img.shields.io/badge/-A3E635-A3E635) lime | `~/.copilot/session-state/<id>/events.jsonl` | `HABBLAUD_COPILOT=0` |
| Hermes | ![#E5484D](https://img.shields.io/badge/-E5484D-E5484D) red | `state.db` (only the `sessions` and `messages` tables) | `HABBLAUD_HERMES=0` |
| Kiro | ![#C04CF0](https://img.shields.io/badge/-C04CF0-C04CF0) magenta | `data.sqlite3` (only the `conversations_v2` table) | `HABBLAUD_KIRO=0` |
| DeepSeek Harness | ![#5B6CFF](https://img.shields.io/badge/-5B6CFF-5B6CFF) indigo | `~/.dsh/sessions` | `HABBLAUD_DSH=0` |
| Helper / subagent | ![#9DB3C6](https://img.shields.io/badge/-9DB3C6-9DB3C6) gray | — | — |

Colors and heads live in a single table, [`shared/visual-agentes.ts`](shared/visual-agentes.ts).

Other tools can join by sending events to `POST /api/external/events` (there is a command-line example in
`scripts/agent-event.mjs`).

## Installation

**Requirements:** Windows 10/11, macOS or Linux; **Node.js 22.12 or newer** and npm; Git.

```bash
git clone https://github.com/Naoriky-VFX/worldofrobots.git
cd worldofrobots
npm ci
npm run build
npm start
```

Open **http://localhost:4747** (the default port; set `HABBLAUD_PORT` to change it). Then open any supported agent in
a project and watch its robot arrive.

**Optional:**

- `npm run mod:install`: installs the Claude Code plugin that reports account usage (5 hours and week) and shows, below
  the prompt, who is waiting for you. `npm run mod:uninstall` removes it.
- `npm run codex:install`: turns on real-time Codex events (who needs you, end of turn). Afterwards, approve the new
  hooks inside Codex, under `/hooks`.
- `npm run docker:up`: runs it in Docker, restarting along with Docker. Only Claude Code and Codex are visible inside
  the container; for the other agents, use the Node mode above.
- **Windows, always on:** `servico-mundo-dos-robos.bat` starts the server on port 4748, with data in
  `%USERPROFILE%\.mundo-dos-robos`, and restarts it if it crashes. Put a shortcut to it in the Startup folder.
- **Linux and WSL:** `npm run service:install` installs it as a user service.

## Updating

**From World of Robots itself:** in **Settings › About**, the **Update now** button fetches the latest version from our
GitHub ([Naoriky-VFX/worldofrobots](https://github.com/Naoriky-VFX/worldofrobots)) and restarts.

**From the command line:**

```bash
git pull
npm ci
npm run build
```

Then restart the server (`npm start` or the service). What changed in each version is in
[`CHANGELOG.md`](CHANGELOG.md).

## Connecting your own bots

Any bot (WhatsApp, Discord, customer service…) can join the world with a building and a team of robots, one per part
of the bot. It takes two HTTP calls, made **from the same computer**:

1. **Hello** (`POST /api/bots/ola`): introduces the bot (name, color, who can see it) and the team (name, role and
   object of each robot). Send it at startup and every 60 seconds; it is also the heartbeat.
2. **Event** (`POST /api/bots/evento`): says what a part is doing: `trabalhando` (working), `parado` (idle) or `erro`
   (error), with an optional generic label ("searched", "ran the simulation").

```json
{ "bot": "financeiro", "robo": "pre-analise", "evento": "trabalhando", "rotulo": "calculou a simulação" }
```

With no hello or event for 3 minutes, the bot is considered off: its robots leave and its button turns gray. Bots
marked `"visivel": "dono"` (the default) are shown only to you.

**Privacy rule:** the bot sends only generic labels, never conversation text, names, phone numbers, IDs or amounts.
The full guide, with every field and object, is in [`docs/CONECTOR-DE-BOTS.md`](docs/CONECTOR-DE-BOTS.md) (in
Portuguese). `HABBLAUD_BOTS=0` turns the connector off.

## Privacy

- **Everything local.** By default the server only accepts connections from the same computer. No telemetry, no
  account.
- **Read-only.** The detectors read sessions and the tools used; they never open credential files (`auth.json`,
  `.env`, `secrets.json`, `.credentials.yaml`, account tables) and never write to the agents' folders.
- **Masked secrets.** Tokens and passwords in known formats become `***` before reaching the screen.
- **Visitors see less.** The visitor port (`HABBLAUD_PUBLICO_PORTA`) is read-only and always filtered: no e-mails,
  folders, account usage or details. Terminal, messages, approvals and New agent exist only for the owner, on the same
  computer.
- **The only outgoing call** is the new-version check on GitHub (every 6 hours, sending nothing about your sessions).
  `HABBLAUD_UPDATE_CHECK=0` turns it off.

## Advanced configuration

Everything works without configuration. If you need to, use environment variables:

| Variable | Default | Purpose |
| --- | --- | --- |
| `HABBLAUD_PORT` | `4747` | Server port. |
| `HABBLAUD_HOST` | `127.0.0.1` | Interface the server listens on. Outside the local computer, terminal and messages stay off. |
| `HABBLAUD_DATA_DIR` | `~/.habblaud` | Where World of Robots keeps its data (names, rooms, timeline). |
| `HABBLAUD_CLAUDE_DIRS` | auto-detected | Claude Code account folders, comma-separated. |
| `HABBLAUD_CODEX_DIRS` | auto-detected | Codex folders, comma-separated. |
| `HABBLAUD_ACCOUNTS` | — | JSON to give each account a name, letter or color. |
| `HABBLAUD_LANG` | system language | Language of server texts: `pt-BR`, `en`, `es` or `fr`. |
| `HABBLAUD_BOTS` | on | `0` turns off the bot connector. |
| `HABBLAUD_GERALT` / `HABBLAUD_GERALT_URL` | on / `http://127.0.0.1:8765` | Adapter for the Geralt bot. |
| `HABBLAUD_EXTERNAL` / `HABBLAUD_EXTERNAL_TTL` | on / `30` | External tool events, and minutes until the robot leaves on its own. |
| `HABBLAUD_PUBLICO_PORTA` | off | Turns on the visitor port (e.g. `4749`). |
| `HABBLAUD_PUBLICO_HOST` / `HABBLAUD_PUBLICO_URL` | `127.0.0.1` / — | Where the visitor port listens, and the public address used in links. |
| `HABBLAUD_TERMINAL` | on (local only) | `0` turns off terminal, messages and character editor. |
| `HABBLAUD_PTY` | off | `1` turns on the interactive terminal and New agent. |
| `HABBLAUD_PUSH` | on | `0` turns off notifications. |
| `HABBLAUD_TIMELINE` | on | `0` stops recording the day's timeline. |
| `HABBLAUD_UPDATE_CHECK` | on | `0` turns off the new-version check. |
| `HABBLAUD_OPENCODE_URL` | off | Address of an `opencode serve`, to read OpenCode live from its server. |
| `HABBLAUD_DEMO` | off | `1` starts with demo robots. |

## Development

```bash
npm run dev           # server with auto-reload
npm run dev:client    # interface (Vite)
npm test              # tests (Vitest)
npm run typecheck     # types
npm run i18n:check    # texts in the 4 languages
```

The city lives in `cidade/` and is assembled by `npm run build:cidade`. New versions: bump the version in
`package.json`, write its section in `CHANGELOG.md` and run `npm run release`.

## License

[MIT](LICENSE). This project is not affiliated with Anthropic, OpenAI, Google, GitHub or any of the other agent makers
mentioned; the names are trademarks of their owners and appear here only to say what World of Robots works with.

---

<sub>Initially based on [Habblaud](https://github.com/marmottajr/habblaud), by Márcio Junior (MIT).</sub>
