# Novidades

O que entrou em cada versão do Mundo dos Robôs. Cada versão tem a sua seção aqui, e o texto dela vira as notas da
[release no GitHub](https://github.com/Naoriky-VFX/worldofrobots/releases) (`npm run release`), que o Mundo dos Robôs
abre em **Configurações › Sobre › Ver o que mudou**.

O formato segue o [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/), e os números seguem o
[versionamento semântico](https://semver.org/lang/pt-BR/): correção sobe o último número (1.0.**1**), novidade sobe o
do meio (1.**1**.0).

O histórico anterior ao fork não faz parte deste repositório (veja o crédito no fim do README).

## [Não lançado]

- **Cidade 2D e Cartoon mais leves, sem perder qualidade:** mesma resolução, nitidez, detalhe e animações. No 2D
  com 30 agentes, a cidade vista de longe parada foi de ~10 para ~95 quadros por segundo e o zoom de ~8 para ~100
  (o maior tranco caiu de 388 para 57 ms). O 2D parou de redesenhar a imagem de alta resolução a cada passo do zoom
  (usa a que já tem enquanto a câmera anda e refaz nítida quando para), guarda os bonecos já desenhados em vez de
  jogar tudo fora a cada 580, desenha os mapas antigos do Geralt e das Engenhocas uma vez e reaproveita, e de longe
  atualiza as animações 30 vezes por segundo. O Cartoon não refaz mais o fundo inteiro a cada passo do zoom.
- **Mais nomes no Geralt:** Interpretação agora é **Rafael Lucas** e Emoções **Raka Docinho**.

- **Cada subagente na sala do projeto onde trabalha:** o subagente (e o ajudante dele, de 2º nível) vai para a sala da
  pasta em que está mexendo de verdade, descoberta pelos caminhos que ele usa (arquivos lidos e editados, buscas,
  `cd` e caminhos nos comandos). O projeto é a pasta logo abaixo da pasta-mãe da conversa que o criou. Vale a maioria
  dos últimos caminhos, com folga para não pular de sala a cada arquivo; pastas temporárias, de backup e dos próprios
  agentes não contam. Sem saber, ele fica na sala de quem o criou, como antes. A conversa principal continua na sala
  da pasta dela.
- **Salão que cresce com a equipe:** acima de 6 agentes a sala ocupa os lotes vizinhos e vira um salão só, sem parede
  no meio e com o nome uma vez (12 = 2 lotes lado a lado, 24 = bloco de 4, 36 = 6). Acabaram as salas "Nome · 2",
  "· 3" espalhadas. O coordenador senta na mesa da frente, no meio, e os ajudantes em volta. Cabem 30 agentes ou mais
  num projeto; se a área encher, o salão vai inteiro para a área seguinte. Quando a equipe diminui, o salão encolhe.
  Nas 3 cidades.
- **Sem lotes vazios do Geralt:** quem já tem lugar no prédio próprio (o Geralt no Império) não ganha lote, e lote
  vazio fica sem nome.
- **Empresas fictícias nas placas:** "Sede sul" virou **Neurônia IA**, "Projetos" **Robótica Aurora**, "Galeria"
  (a área de trabalho do Geralt) **Sinapse Labs** e "Novos bots" **AutoMente Automação**, iguais nos 4 idiomas.
- **Todo subagente ganha nome de pessoa:** em vez de "General Purpose 2", "3", "4", cada subagente (Claude Code,
  Codex e as outras fontes) ganha um nome da lista, único entre os vivos e gravado, igual depois de reiniciar. O tipo
  ("Explore", "General Purpose") e a tarefa continuam no cartão e na lista como função.
- **Nomes novos no Geralt:** Pesquisa agora é **Med**, Memória **Bigode**, Fala **Efenex** e Regras **Naoriky**.
- **Nome fixo por conversa:** o arquivo local `apelidos.json` na pasta de dados (fora do GitHub) fixa o nome do robô
  de uma sessão: `{ "sessoes": { "<id da sessão>": "Nome" } }`. Vale depois de reiniciar o servidor.

- **Touca de Natal e chapéu de bruxa na cabeça:** nos mapas 2D (pixel e Cartoon) os chapéus de época caíam na cara
  dos robôs; agora ficam em cima da cabeça e do tamanho dela. O 3D já estava certo.

- **O mapa se renova sozinho:** a cada minuto o aplicativo confere se a cidade tem versão nova; tendo, ou com o mapa
  aberto há mais de 3 horas, recarrega só o mapa numa hora calma (aba escondida ou sem mexer há 1 minuto) e volta a
  seguir o robô que estava seguido. Acabou o F5 e a cidade que “se perdia” depois de horas aberta.
- **Teleporte para o trabalho:** chegou trabalho e o robô está fora da mesa (no parque, num brinquedo, num ônibus ou
  preso no caminho)? Ele para, fala no balão que foi chamado, vira dados num feixe da cor dele e reaparece sentado na
  mesa com um raio caindo do céu, em uns 3 segundos. Vale para os agentes e para os robôs dos bots, nas 3 cidades. O
  passeio continua a pé, e a chegada de carro do agente novo também.
- **Nomes próprios em tudo:** as variáveis de ambiente passam a ser `MUNDO_*` (ex.: `MUNDO_PORT`, `MUNDO_DATA_DIR`),
  a pasta de dados padrão é `~/.mundo-dos-robos`, os plugins do Claude Code são `mundo-dos-robos`,
  `mundo-dos-robos-permissoes` e `mundo-dos-robos-mensagens` (comando `/mundo-dos-robos`), o hook do Codex fica em
  `mod/mundo-dos-robos-codex/` e o Docker usa o projeto, a imagem e o volume `mundo-dos-robos`. Depois de atualizar,
  renomeie as variáveis e rode de novo `npm run mod:install` (e `npm run codex:install`, se usar o Codex).
- **Saiu o serviço online herdado** (que vinha desligado): a conta, o prédio no mapa online, a cena da cidade online
  e as rotas `/api/world/*`. Nada mais sai do computador para ele.
- **Natal e Halloween na cidade** (2D, Cartoon HD e 3D): neve, árvore com presentes, luzinhas e gorros no Natal;
  abóboras, morcegos, céu arroxeado e chapéus de bruxa no Halloween. Segue a opção "Tema" das configurações.
- **Cidade no idioma do app:** placas, botões, áreas e as falas mais comuns em inglês, espanhol e francês.
- **Sons na cidade:** teclado quando um agente escreve ou roda comandos, "Chegadas" (ex-Elevador) quando um agente
  entra ou sai, e rodas e rua como ambiente baixo.
- **Chegada de carro na cidade:** o agente novo chega de carro, que para perto do prédio dele.
- **Movimento dos robôs** (Calmo, Normal, Agitado) muda a velocidade e as pausas dos passeios na cidade.
- **Antigravity:** quem estava trabalhando aparecia parado (o Antigravity grava em modo WAL); o cartão da conta não
  mostra mais o botão "Ativar", porque ele não informa o uso do plano.
- **Layout das salas vale na cidade:** Completo (um prédio por projeto), Compacto (projetos dividem prédio, placa
  "A + B") e Individual (cada agente principal com sua equipe num prédio próprio).
- **Cidade 3D sem a mancha clara** no mar e no aeroporto: a luz lilás vale só dentro das salas do Império do Geralt.

## [1.0.0] - 2026-12-21

Primeira versão do Mundo dos Robôs: uma cidade animada onde cada agente de IA do computador vira um robô morador, em
tempo real.

### A cidade

- **Cidade Viva em 3 temas, mais o escritório.** O seletor no topo troca o mapa entre a Cidade Cartoon HD (padrão), a
  Cidade 2D (pixel art), a Cidade 3D e o Escritório clássico. A cidade fica em `cidade/` e é montada por
  `npm run build:cidade`; `?visual=` no endereço abre direto num tema.
- **Agentes reais como moradores.** Cada agente assume o emprego de um morador da cidade. Clicar num robô faz a câmera
  segui-lo, e a troca de tema continua seguindo o mesmo robô.
- **Painéis no tema da cidade:** placa de fliperama na 2D, adesivo na Cartoon e vidro na 3D. Cartão do agente, lista,
  atividade e uso das contas continuam por cima do mapa.
- **Placas com os nomes das famílias** nos 3 temas: "Engenhocas" para os agentes de programação e "Império do Geralt"
  para o bot do Geralt (placas do chão, letreiros, atalhos da câmera e nomes das atividades).

### Agentes que entram sozinhos

Cada um é detectado pelos arquivos de sessão que ele mesmo grava, só leitura, sem nunca abrir credenciais. Todos podem
ser desligados por uma variável `MUNDO_*=0`.

- **Claude Code** (todas as contas do computador), **Codex** e **Grok Build**.
- **Antigravity** (IDE e CLI): conversas em `~/.gemini/antigravity*/conversations`; o navegador entra como subagente.
- **OpenCode** (app, CLI e extensão): `~/.local/share/opencode/opencode.db`, sem configurar servidor; só sessões e
  ferramentas, nunca as tabelas de conta.
- **Kilo Code** (CLI e extensão): `~/.local/share/kilo/kilo.db`, pelo mesmo leitor do OpenCode.
- **Cline** (4+, extensão e CLI) e **Roo Code**: `~/.cline/data/db/sessions.db` e as tarefas no globalStorage do VS Code,
  Cursor, Windsurf e VSCodium; nunca `secrets.json`.
- **GitHub Copilot CLI** e agente do VS Code: `~/.copilot/session-state/<id>/events.jsonl`, lido aos pedaços.
- **Hermes** (Nous Research; CLI, app e gateway): `state.db`, só as tabelas `sessions` e `messages`.
- **Kiro CLI**: `data.sqlite3`, só a tabela `conversations_v2`, nunca `auth_kv`.
- **DeepSeek Harness** (`dsh`, CLI e app): `~/.dsh/sessions`, nunca `.credentials.yaml`.

### Cada agente com a sua cor

- Carcaça própria e uma das 5 cabeças por agente: Claude Code (laranja), Codex (menta), Antigravity (lavanda),
  OpenCode (azul), DeepSeek Harness (anil), Kilo Code (amarelo), Cline (branco), Roo Code (rosa), GitHub Copilot
  (verde-limão), Hermes (vermelho) e Kiro (magenta). Os subagentes ficam com a cabeça pequena na cor do agente.
- Tabela única em `shared/visual-agentes.ts`, usada pelo escritório, pelos 3 temas da cidade e pelo retrato do cartão
  e da lista (que antes saía sempre com a cabeça e a cor do Claude).

### Famílias e bots próprios

- **Botões de família no topo:** `Mundo | Engenhocas | <bots>`. Cada botão mostra quantos robôs a família tem e um
  ponto verde quando alguém trabalha; o mapa escurece as salas das outras famílias. No celular, viram uma lista.
- **Conector de bots** (`POST /api/bots/ola` e `POST /api/bots/evento`, só do próprio computador): qualquer bot ganha
  prédio, botão e uma turma de robôs, cada um com nome, função, cor e objeto. Sem sinal de vida por 3 minutos, o bot é
  dado como desligado. Guia em `docs/CONECTOR-DE-BOTS.md`. `MUNDO_BOTS=0` desliga.
- **Adaptador do Geralt:** lê o servidor público (anônimo) do bot Geralt e põe a equipe dele no mundo, sem mudar nada
  no bot.
- **Robôs de bot** com a cor do bot no mapa e no feed, e cartão sem as ações de sessão (terminal, mensagem, editar,
  dispensar).

### Menus, visitantes e privacidade

- **Tour** (a câmera passa de robô em robô, primeiro quem está trabalhando) e **Nomes** (liga e desliga os nomes).
- **Quem vê o mundo:** em Configurações, cada família fica como "Visitantes veem" ou "Só você vê"; links pessoais
  (`?convite=`) mostram só uma família e podem ser cancelados a qualquer hora.
- **Porta de visitantes** (`MUNDO_PUBLICO_PORTA`): só leitura e sempre filtrada, sem e-mail, pasta, uso das contas
  nem detalhes.
- O serviço online herdado vem **desligado**: o botão "Mundo" agora é o do Mundo dos Robôs.

### Nome, versão e instalação

- **Nome próprio na tela:** "Mundo dos Robôs" (em inglês "World of Robots", em espanhol "Mundo de los Robots", em
  francês "Monde des Robots") nos avisos, menus, ajuda, notificações e plugins do Claude Code.
- **Logotipo "MUNDO DOS ROBÔS"** em pixels no topo e na tela de abertura; numeração própria a partir da v1.0.0; o
  "Sobre", os plugins e o `package.json` apontam para github.com/Naoriky-VFX/worldofrobots.
- **Atualizar agora:** em Configurações › Sobre, quando sai uma versão nova, o botão baixa do nosso GitHub, monta e
  reinicia sozinho (só o dono, pelo próprio computador; se algo falhar, volta para a versão anterior).
- **Serviço no Windows:** `servico-mundo-dos-robos.bat` sobe o Mundo dos Robôs na porta 4748, com dados em
  `~/.mundo-dos-robos`, e volta sozinho se cair.

[Não lançado]: https://github.com/Naoriky-VFX/worldofrobots/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Naoriky-VFX/worldofrobots/releases/tag/v1.0.0
