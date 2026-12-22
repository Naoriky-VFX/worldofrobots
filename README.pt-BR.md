<h1 align="center">Mundo dos Robôs</h1>

<p align="center">
  <b>Uma cidade animada onde cada agente de IA do seu computador vira um robô morador, em tempo real.</b>
</p>

<p align="center"><a href="README.md">English</a> · <b>Português</b> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <img alt="Node.js 22.12+" src="https://img.shields.io/badge/node-%E2%89%A522.12-5fa04e?logo=node.js&logoColor=white" />
  <img alt="Versão 1.0.0" src="https://img.shields.io/badge/vers%C3%A3o-1.0.0-f2a65a" />
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-4fa3ff" />
  <img alt="Interface em português, inglês, espanhol e francês" src="https://img.shields.io/badge/interface-PT%20%C2%B7%20EN%20%C2%B7%20ES%20%C2%B7%20FR-a98bff" />
</p>

<p align="center">
  <img src="docs/screenshots/cidade-cartoon.png" width="820" alt="Cidade Cartoon HD do Mundo dos Robôs, com robôs coloridos trabalhando nos prédios e passeando pelas ruas" />
</p>

---

Você deixa o Claude Code num projeto, o Codex em outro, o Antigravity num terceiro… e perde a noção de quem está
fazendo o quê. O **Mundo dos Robôs** mostra tudo numa cidade só: cada agente é um robô com cor e cabeça próprias, que
vai para a sala do projeto quando trabalha, levanta a mão quando precisa de você e sai para passear quando para.

Tudo roda no seu computador. O Mundo dos Robôs só lê as sessões que os próprios agentes gravam no disco; nunca abre
arquivos de senha, token ou credencial.

## Sumário

- [O que tem](#o-que-tem)
- [Agentes suportados](#agentes-suportados)
- [Instalação](#instalação)
- [Atualizar](#atualizar)
- [Conectar bots próprios](#conectar-bots-próprios)
- [Privacidade](#privacidade)
- [Configuração avançada](#configuração-avançada)
- [Desenvolvimento](#desenvolvimento)
- [Licença](#licença)

## O que tem

**Três cidades e o escritório.** O seletor no topo troca o mapa:

| Tema | Como é |
| --- | --- |
| **Cidade Cartoon HD** (padrão) | Cidade em desenho, com ruas, prédios e moradores. |
| **Cidade 2D** | A mesma cidade em pixel art. |
| **Cidade 3D** | A cidade em 3D, com câmera livre. |
| **Escritório clássico** | Uma sala por projeto, vista de cima. |

<p align="center">
  <img src="docs/screenshots/cidade-2d.png" width="49%" alt="Cidade 2D em pixel art" />
  <img src="docs/screenshots/cidade-3d.png" width="49%" alt="Cidade 3D" />
</p>

Nas cidades, cada agente real assume o emprego de um morador. Clicar num robô faz a câmera seguir ele, e trocar de
tema continua seguindo o mesmo robô.

**Famílias no topo.** Os botões `Mundo | Engenhocas | <seus bots>` filtram a tela:

- **Mundo:** todos os robôs juntos, com um cartão de números por família.
- **Engenhocas:** os agentes de programação (Claude Code, Codex, Antigravity…).
- **Bots próprios:** cada bot conectado ganha o seu botão e o seu prédio (por exemplo, o "Império do Geralt", um bot
  de WhatsApp com uma equipe de robôs, um por parte do bot).

**Cartão do agente.** Ao clicar num robô: o que ele está fazendo agora, a pasta, o modelo, os subagentes, a última
ferramenta usada e quanto tempo está na tarefa.

<p align="center">
  <img src="docs/screenshots/cartao-agente.png" width="420" alt="Cartão de um agente com a atividade atual, a pasta, o modelo e os subagentes" />
</p>

**Painel.** Lista lateral de robôs com busca, linha de atividade, uso das contas do Claude Code (sessão de 5 horas e
semana), notificações quando um agente precisa de você, Tour (a câmera passa de robô em robô) e o modo visitante.

<p align="center">
  <img src="docs/screenshots/painel.png" width="820" alt="Painel com a lista de robôs, a atividade e o uso das contas" />
</p>

**Modo visitante.** Em **Configurações**, cada família pode ficar como "Visitantes veem" ou "Só você vê". Dá para
mandar links pessoais (`?convite=`) que mostram só uma família e podem ser cancelados a qualquer hora.

## Agentes suportados

Cada agente é detectado sozinho, sem configurar nada, a partir dos arquivos de sessão que ele mesmo grava. Os
subagentes aparecem com a cabeça pequena, na cor do agente principal.

| Agente | Cor | De onde o Mundo dos Robôs lê | Desligar |
| --- | --- | --- | --- |
| Claude Code | ![#F2A65A](https://img.shields.io/badge/-F2A65A-F2A65A) laranja | sessões e transcripts de cada conta (`~/.claude*`) | — |
| Codex | ![#5FD3B0](https://img.shields.io/badge/-5FD3B0-5FD3B0) menta | sessões do Codex (`~/.codex*`) | `HABBLAUD_CODEX=0` |
| Antigravity | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavanda | `~/.gemini/antigravity*/conversations` | `HABBLAUD_ANTIGRAVITY=0` |
| Grok Build | ![#A98BFF](https://img.shields.io/badge/-A98BFF-A98BFF) lavanda | sessões do Grok (`~/.grok*`) | `HABBLAUD_GROK=0` |
| OpenCode | ![#4FA3FF](https://img.shields.io/badge/-4FA3FF-4FA3FF) azul | `~/.local/share/opencode/opencode.db` | `HABBLAUD_OPENCODE_LOCAL=0` |
| Kilo Code | ![#F5D547](https://img.shields.io/badge/-F5D547-F5D547) amarelo | `~/.local/share/kilo/kilo.db` | `HABBLAUD_KILO=0` |
| Cline | ![#EDEFF5](https://img.shields.io/badge/-EDEFF5-EDEFF5) branco | `~/.cline/data/db/sessions.db` (Cline 4+) e o globalStorage do editor | `HABBLAUD_CLINE=0` |
| Roo Code | ![#FF6FB5](https://img.shields.io/badge/-FF6FB5-FF6FB5) rosa | tarefas no globalStorage do VS Code, Cursor, Windsurf e VSCodium | `HABBLAUD_ROO=0` |
| GitHub Copilot CLI | ![#A3E635](https://img.shields.io/badge/-A3E635-A3E635) verde-limão | `~/.copilot/session-state/<id>/events.jsonl` | `HABBLAUD_COPILOT=0` |
| Hermes | ![#E5484D](https://img.shields.io/badge/-E5484D-E5484D) vermelho | `state.db` (só as tabelas `sessions` e `messages`) | `HABBLAUD_HERMES=0` |
| Kiro | ![#C04CF0](https://img.shields.io/badge/-C04CF0-C04CF0) magenta | `data.sqlite3` (só a tabela `conversations_v2`) | `HABBLAUD_KIRO=0` |
| DeepSeek Harness | ![#5B6CFF](https://img.shields.io/badge/-5B6CFF-5B6CFF) anil | `~/.dsh/sessions` | `HABBLAUD_DSH=0` |
| Ajudante / subagente | ![#9DB3C6](https://img.shields.io/badge/-9DB3C6-9DB3C6) cinza | — | — |

As cores e cabeças ficam numa tabela única, em [`shared/visual-agentes.ts`](shared/visual-agentes.ts).

Outras ferramentas podem entrar mandando eventos para `POST /api/external/events` (há um exemplo de linha de comando
em `scripts/agent-event.mjs`).

## Instalação

**Requisitos:** Windows 10/11, macOS ou Linux; **Node.js 22.12 ou mais novo** e npm; Git.

```bash
git clone https://github.com/Naoriky-VFX/worldofrobots.git
cd worldofrobots
npm ci
npm run build
npm start
```

Abra **http://localhost:4747** (a porta padrão; para trocar, use `HABBLAUD_PORT`). Depois, abra qualquer agente
suportado num projeto e veja o robô dele chegar.

**Opcional:**

- `npm run mod:install`: instala o plugin do Claude Code que manda o uso das contas (5 horas e semana) e mostra
  embaixo do prompt quem está esperando por você. `npm run mod:uninstall` tira.
- `npm run codex:install`: liga os eventos do Codex em tempo real (quem precisa de você, fim de turno). Depois,
  aprove os hooks novos dentro do Codex, em `/hooks`.
- `npm run docker:up`: roda em Docker, reiniciando sozinho com o Docker. No container entram só o Claude Code e o
  Codex; para os outros agentes, use o modo Node acima.
- **Windows, sempre ligado:** `servico-mundo-dos-robos.bat` sobe o servidor na porta 4748, com dados em
  `%USERPROFILE%\.mundo-dos-robos`, e volta sozinho se cair. Coloque um atalho dele na pasta Inicialização.
- **Linux e WSL:** `npm run service:install` instala como serviço do usuário.

## Atualizar

**Pelo próprio Mundo dos Robôs:** em **Configurações › Sobre**, o botão **Atualizar agora** busca a versão mais nova
do nosso GitHub ([Naoriky-VFX/worldofrobots](https://github.com/Naoriky-VFX/worldofrobots)) e reinicia.

**Pela linha de comando:**

```bash
git pull
npm ci
npm run build
```

Depois, reinicie o servidor (`npm start` ou o serviço). O que entrou em cada versão está no
[`CHANGELOG.md`](CHANGELOG.md).

## Conectar bots próprios

Qualquer bot (de WhatsApp, Discord, atendimento…) pode entrar no mundo com um prédio e uma turma de robôs, uma por
parte do bot. São só duas chamadas HTTP, feitas **do mesmo computador**:

1. **Olá** (`POST /api/bots/ola`): apresenta o bot (nome, cor, quem vê) e a turma (nome, função e objeto de cada
   robô). Mande ao ligar e a cada 60 segundos; é também o sinal de vida.
2. **Evento** (`POST /api/bots/evento`): diz o que uma parte está fazendo: `trabalhando`, `parado` ou `erro`, com um
   rótulo genérico opcional ("pesquisou", "calculou a simulação").

```json
{ "bot": "financeiro", "robo": "pre-analise", "evento": "trabalhando", "rotulo": "calculou a simulação" }
```

Sem olá nem evento por 3 minutos, o bot é dado como desligado: os robôs saem e o botão fica cinza. Bots marcados como
`"visivel": "dono"` (o padrão) aparecem só para você.

**Regra de privacidade:** o bot manda só rótulos genéricos, nunca texto de conversa, nome, telefone, documento ou
valor. O guia completo, com todos os campos e objetos, está em
[`docs/CONECTOR-DE-BOTS.md`](docs/CONECTOR-DE-BOTS.md). `HABBLAUD_BOTS=0` desliga o conector.

## Privacidade

- **Tudo local.** O servidor só aceita conexões do próprio computador, por padrão. Não há telemetria nem conta.
- **Só leitura.** Os detectores leem as sessões e as ferramentas usadas; nunca abrem arquivos de credencial
  (`auth.json`, `.env`, `secrets.json`, `.credentials.yaml`, tabelas de conta), e nunca gravam nas pastas dos agentes.
- **Segredos mascarados.** Tokens e senhas com formato conhecido viram `***` antes de chegar à tela.
- **Visitantes veem menos.** A porta de visitantes (`HABBLAUD_PUBLICO_PORTA`) é só leitura e sempre filtrada: sem
  e-mail, pasta, uso das contas nem detalhes. Terminal, mensagens, aprovações e Novo agente existem só para o dono,
  pelo próprio computador.
- **A única chamada para fora** é a verificação de versão nova no GitHub (a cada 6 horas, sem enviar nada sobre as
  sessões). `HABBLAUD_UPDATE_CHECK=0` desliga.

## Configuração avançada

Tudo funciona sem configurar nada. Se precisar, use variáveis de ambiente:

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `HABBLAUD_PORT` | `4747` | Porta do servidor. |
| `HABBLAUD_HOST` | `127.0.0.1` | Interface onde o servidor escuta. Fora do computador local, terminal e mensagens ficam desligados. |
| `HABBLAUD_DATA_DIR` | `~/.habblaud` | Onde ficam os dados do Mundo dos Robôs (nomes, salas, linha do tempo). |
| `HABBLAUD_CLAUDE_DIRS` | detecção automática | Pastas das contas do Claude Code, separadas por vírgula. |
| `HABBLAUD_CODEX_DIRS` | detecção automática | Pastas do Codex, separadas por vírgula. |
| `HABBLAUD_ACCOUNTS` | — | JSON para dar nome, letra ou cor a cada conta. |
| `HABBLAUD_LANG` | idioma do sistema | Idioma dos textos do servidor: `pt-BR`, `en`, `es` ou `fr`. |
| `HABBLAUD_BOTS` | ligado | `0` desliga o conector de bots. |
| `HABBLAUD_GERALT` / `HABBLAUD_GERALT_URL` | ligado / `http://127.0.0.1:8765` | Adaptador do bot Geralt. |
| `HABBLAUD_EXTERNAL` / `HABBLAUD_EXTERNAL_TTL` | ligado / `30` | Eventos de ferramentas externas e minutos até o robô sair sozinho. |
| `HABBLAUD_PUBLICO_PORTA` | desligado | Liga a porta de visitantes (ex.: `4749`). |
| `HABBLAUD_PUBLICO_HOST` / `HABBLAUD_PUBLICO_URL` | `127.0.0.1` / — | Onde a porta de visitantes escuta e o endereço público usado nos links. |
| `HABBLAUD_TERMINAL` | ligado (só local) | `0` desliga terminal, mensagens e editor de personagem. |
| `HABBLAUD_PTY` | desligado | `1` liga o terminal interativo e o Novo agente. |
| `HABBLAUD_PUSH` | ligado | `0` desliga as notificações. |
| `HABBLAUD_TIMELINE` | ligado | `0` desliga a gravação da linha do tempo do dia. |
| `HABBLAUD_UPDATE_CHECK` | ligado | `0` desliga a verificação de versão nova. |
| `HABBLAUD_OPENCODE_URL` | desligado | Endereço de um `opencode serve`, para ler o OpenCode ao vivo pelo servidor dele. |
| `HABBLAUD_DEMO` | desligado | `1` abre com robôs de demonstração. |

## Desenvolvimento

```bash
npm run dev           # servidor com recarga automática
npm run dev:client    # interface (Vite)
npm test              # testes (Vitest)
npm run typecheck     # tipos
npm run i18n:check    # textos nos 4 idiomas
```

A cidade fica em `cidade/` e é montada por `npm run build:cidade`. Novas versões: suba a versão no `package.json`,
escreva a seção no `CHANGELOG.md` e rode `npm run release`.

## Licença

[MIT](LICENSE). Este projeto não é afiliado à Anthropic, OpenAI, Google, GitHub nem a nenhum dos outros fabricantes
de agentes citados; os nomes são marcas dos seus donos e aparecem aqui só para dizer com o que o Mundo dos Robôs
funciona.

---

<sub>Baseado inicialmente no [Habblaud](https://github.com/marmottajr/habblaud), de Márcio Junior (MIT).</sub>
