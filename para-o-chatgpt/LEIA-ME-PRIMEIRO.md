# Pacote de visual do Mundo dos Robôs

Olá! Você vai cuidar do **visual** de um projeto novo, o **Mundo dos Robôs**. Você já fez um trabalho parecido: o **"Mapa Aberto" dos robôs do Geralt** (referência em `referencia/geralt/`). O dono gostou muito dele.

**O pedido do dono:** quer **o visual do mundo do Geralt, com ainda mais melhorias visuais**. Mais profundidade, brilho, luz, detalhe e vida em cada canto, sempre no mesmo estilo e na mesma família visual.

O Geralt já é bonito. **A meta é superar o Geralt**, não copiar. Ideias do que "mais bonito" quer dizer aqui (use as que couberem e proponha outras):
- **Luz de verdade:** brilho das telas e do neon refletindo no chão e nas mesas, luminárias com halo, cantos com sombra suave.
- **Materiais mais ricos:** vidro com reflexo, metal com brilho especular, madeira com veio, tecido com textura, água com reflexo e espuma.
- **Robôs mais expressivos:** olhos que piscam, mudam de forma conforme a pose (feliz, concentrado, cansado), pequenos LEDs no corpo e sombra de contato no chão.
- **Vida no ambiente:** plantas balançando levemente, telas com conteúdo animado, neon que pulsa, partículas leves (vapor do café, bolhas da piscina, confete quando alguém ganha).
- **Profundidade:** contorno e sombra que separam bem o primeiro plano do fundo, e camadas (o que está na frente cobre o que está atrás).
- **Variedade:** salas e prédios com personalidade própria, sem parecerem repetidos, sempre pela semente.
- **Coesão:** robôs, móveis e salas parecendo do mesmo mundo, com uma paleta única e bem pensada.

Tudo isso respeitando as regras da seção 8, principalmente a de ficar leve (o mundo roda no celular).

**Só o visual é seu.** A mecânica (quem anda para onde, salas, botões, dados) é feita por outra pessoa, o Claudinho. Leia tudo antes de começar: o mundo tem regras que não aparecem num print.

---

## 1. O que é o Mundo dos Robôs

Uma cidade em pixel art top-down 3/4 onde **agentes e bots de IA reais** aparecem como robôs. Eles **trabalham em muitos projetos ao mesmo tempo** e **se divertem num mundo cheio de brinquedos** quando param. Navega-se arrastando o mapa e usando zoom.

A cidade tem três bairros:
1. **Bairro BSPA (trabalho).** Cada projeto em que uma IA de programação (Claude, Codex, Antigravity, OpenCode) está trabalhando vira **uma sala**.
2. **Bairro dos Bots.** Cada **bot de IA** (por exemplo o Geralt, um bot de WhatsApp) tem **um prédio próprio**, e cada parte do "cérebro" dele é um robô.
3. **Parque.** Brinquedos de todos: parque de diversões, clube de piscina, bar, quadras, fliperamas e o lounge.

O código vem do projeto open source **mundo-dos-robos** (licença MIT, em `trabalho/LICENSE`). É o mesmo de onde você partiu para fazer o Geralt.

## 2. O mais importante: nada é fixo, tudo nasce na hora

**Este mundo não é um desenho pronto.** Tudo é desenhado por código, pixel por pixel, quando é preciso:

- **Projeto novo vira sala nova.** Uma IA começa a trabalhar numa pasta e aparece uma sala nova; quando todos saem, ela apaga. O número de salas muda o tempo todo, sem limite fixo.
- **Cada sala é sorteada por uma semente (seed).** Tema de cores (`theme.ts`), piso, tapete e variações dos móveis saem dela. Projetos diferentes têm cara diferente, no mesmo estilo.
- **Sala cheia ganha ala extra** ("Projeto · 2", "· 3"…), com a semente do projeto mais o número da ala.
- **Bot novo vira prédio novo.** Qualquer bot que se conectar ganha o prédio e a turma dele, com cores e funções que **não sabemos de antemão**.
- **Cada robô é desenhado na hora** por `renderCharacter` (`character/render.ts`), a partir da aparência dele. Podem ser 40 robôs ou mais na tela, de várias famílias.
- **Todo robô usa todos os brinquedos.** Robôs do BSPA, do Geralt e de bots que ainda nem existem: todos têm o mesmo corpo e as mesmas poses.

Por isso **o visual tem que funcionar para qualquer quantidade de salas, prédios e robôs, para qualquer semente e qualquer cor**. Não desenhe pensando num print específico.

## 3. As famílias de robôs

### Família BSPA (`appearance.bspa`, de 0 a 4). As cores são fixas, são a identidade de cada equipe.

| `bspa` | Equipe | Cor | Detalhe que identifica |
|---|---|---|---|
| 0 | Líder (Claude) | `#F2A65A` laranja | estrela na antena |
| 1 | Codex | `#5FD3B0` verde-água | visor na testa |
| 2 | Antigravity | `#A98BFF` roxo | antena que flutua |
| 3 | Ajudante (subagente) | `#9DB3C6` cinza-azulado | menor |
| 4 | OpenCode | `#4FA3FF` azul | duas antenas |

Desejável: robôs da mesma equipe hoje saem idênticos. Varie pequenos detalhes por robô (adesivo, número no peito, forma do visor, luz dos olhos), sorteados pelos campos que já variam por semente (`accessory`, `hairStyle`, `topStyle`, `lanyard`). A cor e o detalhe da equipe continuam reconhecíveis de longe.

### Famílias dos bots (`appearance.familia = 'bot'`). Robô com a cor e o **objeto da função** dele.

O primeiro é o **Geralt**. Os robôs dele, em `referencia/geralt/atlas.png`, são o modelo de robô que queremos. A turma:

| Nome | Função | Cor | Objeto |
|---|---|---|---|
| Theo | Percepção | `#00cfea` | `antena` (receptor de sinal) |
| Vitória | Interpretação | `#397cff` | `cartoes` |
| Leandro | Juiz de cena | `#cd8856` | `claquete` |
| Bianca | Iniciativa | `#9edd21` | `seta` |
| Elias | Juiz da conversa | `#ac65ff` | `balao` (balão de fala) |
| Fabiana | Emoções | `#ff459b` | `coracao` |
| Lucas | Memória e estudo | `#ffca05` | `livro` |
| Marina | Pesquisa | `#24df7c` | `lupa` |
| Wagner | Juiz Horadrim | `#ff3b51` | `carimbo` |
| Cecília | Lições | `#eaf5ff` | `lousa` |
| Alice | Geração | `#ff821d` | `cubo_luz` |
| Joaquim | Revisor universal | `#0debbb` | `prancheta` |
| Rafaela | Fala | `#ff9380` | `microfone` |
| Yuri | Reflexão noturna | `#858dfb` | `lua` |
| Paula | Regras e notas | `#9cb8d3` | `fichario` |
| Heitor | Etnografia | `#d97706` | `lupa` |
| Caio | Aprender com a galera | `#14b8a6` | `caderninho` |

**Bots que ainda não existem** (por exemplo um bot de financiamento imobiliário) escolhem a cor e o objeto deste catálogo. Por isso desenhe também estes objetos: `calculadora`, `pasta` (de documentos), `envelope`, `cofre`, `grafico`, `engrenagem`, `escudo`, `fone`, `chave`, `relogio`, e `nenhum` (sem objeto). A cor pode ser **qualquer uma**, então o robô tem que ficar bonito e legível com qualquer cor (`ramp` de `core/color.ts` gera os tons).

## 4. Referência de estilo

- `referencia/geralt/geralt-mapa.jpg`: o mapa do Geralt. **É o visual que o dono quer, com mais melhorias.**
- `referencia/geralt/atlas.png`, `atlas.js` e `paleta.js`: a folha e as cores dos robôs do Geralt, com o **nosso tamanho exato (24 × 34)** e as mesmas poses.
- `referencia/geralt/cenas/`: o código das salas do Geralt (escritório, estúdio, laboratório, observatório, clube, lazer, jardim, jokenpô). Você fez esse código; use as soluções de luz, neon e cenografia de lá.
- `referencia/escritorio-hoje.jpg`, `robos-perto-1.png` e `robos-perto-2.png`: como o escritório BSPA está hoje.

**Atenção:** o Geralt usa um atlas pronto (PNG) e desenha as salas num canvas próprio. **Aqui não pode haver PNG**, e **o desenho tem que ser feito no `PixelBuf`** de `core/`, como o código de `trabalho/client/src/art/` já faz. Motivos: os robôs nascem na hora com qualquer cor, pose, item e roupa, e os sprites ficam em cache e são testados fora do navegador. Use o Geralt como **referência visual**, não como código a colar.

**Noite:** o mundo escurece as salas e acende as luzes por cima (isso fica fora do pacote). Se a base for escura demais, à noite vira um borrão. Use o neon e o brilho do Geralt com a base clara o bastante.

**Tom:** fofo, de desenho, alegre, porque o mapa pode ser público. A roupa de praia é de personagem de desenho.

## 5. O trabalho, em duas etapas

### Etapa A: o mundo de hoje com o visual novo (e as duas famílias)
- **Robôs** (`character/render.ts`, `robotHead` e `robotBody`, mais os braços, as pernas e os itens): no estilo do atlas do Geralt, com mais melhorias. Família BSPA com as cores e os detalhes da tabela, família bot com cor livre e objeto da função, e as variações por robô.
- **Salas, móveis, pisos, paredes, temas, telas, ícones e enfeites de época**: no estilo do Geralt Mapa Aberto, com mais melhorias.

### Etapa B: o lazer novo (só depois da etapa A aprovada)
- **Poses novas:** nadar, boiar, tomar sol, chutar, dançar, tênis, andar no brinquedo.
- **Roupa de praia:** biquíni para `look 'f'`, bermuda para `look 'm'`.
- **Itens novos:** suco, drinque, raquete, sorvete.
- **Pisos novos:** deque da piscina, quadra de tênis, quadra de futsal, caminho do parque, areia.
- **Água animada** da piscina e **linhas das quadras**.
- **Móveis novos:** piscina, bar, quadras e fliperamas variados.
- **Os três brinquedos grandes animados:** roda-gigante, carrossel e montanha-russa.

As adições do contrato estão na seção 6.

## 6. Adições ao contrato (`api.ts`): use exatamente estes nomes

O Claudinho programa a mecânica com estes nomes ao mesmo tempo que você desenha. **Não mude nenhum nome.** Se achar que precisa de algo a mais, **acrescente** e explique em `MUDANCAS.md`.

```ts
// Etapa A
export type ObjetoRobo = 'antena' | 'cartoes' | 'claquete' | 'seta' | 'balao' | 'coracao' | 'livro' | 'lupa'
  | 'carimbo' | 'lousa' | 'cubo_luz' | 'prancheta' | 'microfone' | 'lua' | 'fichario' | 'caderninho'
  | 'calculadora' | 'pasta' | 'envelope' | 'cofre' | 'grafico' | 'engrenagem' | 'escudo' | 'fone' | 'chave'
  | 'relogio' | 'nenhum';
// Em Appearance (opcionais; ausentes = família BSPA, como hoje):
//   familia?: 'bspa' | 'bot';
//   botCor?: string;       // cor do corpo do robô de bot (hex, qualquer cor)
//   objeto?: ObjetoRobo;   // objeto da função; segurado/preso ao corpo nas poses em que a mão está livre

// Etapa B
// Pose += 'swim' (4: nadando, só cabeça e ombros fora d'água, braçadas) | 'float' (2: boiando de barriga para cima)
//       | 'sunbathe' (2: deitado na espreguiçadeira, dir 'down') | 'kick' (4: corre e chuta; a bola é do mundo)
//       | 'dance' (4) | 'tennis' (2: raquete, saque e golpe) | 'ride' (2: sentado no brinquedo, braços para cima)
// HeldItem += 'juice' | 'drink' | 'racket' | 'ice_cream'
// CharacterFrameRequest.costume += 'praia'   // biquíni (look 'f') ou bermuda (look 'm'), em todas as poses
// FloorKind += 'pool_deck' | 'court_tennis' | 'court_futsal' | 'park_path' | 'sand'
// FurnitureKind += (tamanho em tiles; s = assento)
//   'sun_lounger' 1x2 s, variants ['blue','orange','green','pink'] | 'beach_umbrella' 1x1 | 'pool_ladder' 1x1
//   'diving_board' 1x2 | 'bar_counter' 3x1 (pessoa ao sul, virada para cima) | 'bar_stool' 1x1 s
//   'bar_shelf' parede 2 | 'futsal_goal' 1x3, variants ['left','right'] | 'tennis_net' 1x1, variants ['h','post']
//   'scoreboard' parede 2, rects.board = placar | 'bot_station' 2x1 (posto de trabalho de robô de bot;
//    variant = cor hex do bot; rects.screen = tela)
//   'arcade' ganha variants ['classic','racing','dance','pinball','claw'] (sem variant = o de hoje)
// ArtModule (opcionais):
//   drawWater?(ctx, r: Rect, t: number, seed: number): void          // água animada, a cada quadro, barata
//   drawCourtLines?(ctx, kind: 'court_tennis' | 'court_futsal', r: Rect): void
//   RideKind = 'ferris_wheel' (8x9 tiles) | 'carousel' (5x5) | 'roller_coaster' (12x7)
//   drawRide?(ctx, kind: RideKind, x: number, y: number, t: number, layer: 'back' | 'front'): void
//   rideSeats?(kind: RideKind, t: number): { x: number; y: number; dir: Dir }[]  // onde ficam os assentos no instante t;
//                                                                               // o mundo desenha os robôs ('ride') entre 'back' e 'front'
```

## 7. O que tem no pacote

- `trabalho/client/src/art/`: **aqui você pode mexer.** É todo o visual:

| Arquivo | O que desenha |
|---|---|
| `api.ts` | **Contrato**: tipos, poses, itens, móveis, com a explicação de cada um. Leia primeiro. |
| `character/render.ts` | Os robôs. `robotHead` e `robotBody`; braços, pernas, poses e itens vêm do motor original. |
| `character/hair.ts`, `character/appearance.ts` | Moldes de cabeça e sorteio da aparência (herdados das pessoas). |
| `furniture/office.ts`, `common.ts`, `wall.ts`, `kit.ts` | Móveis das salas, da copa, do lounge, do banheiro e da recepção; itens de parede; kit de materiais. |
| `surfaces/floor.ts`, `walls.ts`, `rug.ts` | Pisos, paredes e tapetes. |
| `theme.ts` | Temas de cor das salas, pela semente. |
| `dynamic.ts` | Telas, kanban, janela e relógio, desenhados a cada quadro. |
| `icons.ts` | Ícones acima da cabeça. |
| `seasonal.ts` | Enfeites de época. |
| `core/` | Buffer de pixels, cores, sprites e cache. |
| `preview.ts` | Página de prévia que mostra tudo ampliado (acrescente nela o que criar). |
| `*.test.ts` | Testes automáticos. |

- `trabalho/shared/`: arquivos que a arte importa. **Só leitura.**
- `referencia/como-entram-salas-e-robos.ts`: o código que escolhe a equipe e abre as alas. **Só leitura.**
- `referencia/VISAO-MUNDO-DOS-ROBOS.md`: a visão completa do projeto, para contexto.

## 8. Regras (sem elas, o mundo quebra)

1. **Só mexa em arquivos dentro de `trabalho/client/src/art/`.**
2. **O contrato só cresce.** Não renomeie nem remova tipos, funções exportadas, poses, itens, móveis, variantes ou `rects`. Os nomes da seção 6 são obrigatórios.
3. **Tamanhos e encaixes:**
   - Tile de 16 px.
   - Robô de 24 × 34 px, com âncora (12, 31) no centro dos pés.
   - Sentado: o corpo desce 4 px (`SEAT_DROP`).
   - O número de quadros e a duração das poses existentes não mudam.
   - O tamanho em tiles e a âncora dos móveis existentes não mudam.
   - Os `rects` continuam apontando para o lugar certo, porque o mundo desenha por cima deles.
4. **As poses continuam legíveis:**
   - todas as poses × 4 direções × quadros × itens;
   - `right` é o espelho de `left`;
   - quem senta encaixa na cadeira e o encosto (`front`) passa na frente;
   - pipoca, café, jokenpô, videogame e pingue-pongue continuam visíveis.
5. **Tudo em código:** sem imagens, fontes novas, bibliotecas novas ou internet. Use o `PixelBuf` e o que existe em `core/`.
6. **Determinístico:** a mesma entrada gera sempre o mesmo desenho. Nada de `Math.random()` nem `Date` (só o `t` e a `seed` recebidos).
7. **Leve:**
   - sprites em cache;
   - o que roda a cada quadro (`dynamic.ts`, água, brinquedos) usa só `fillRect` com coordenadas inteiras, sem `getImageData` e sem criar canvas;
   - o mundo roda também no celular, com dezenas de robôs.
8. **Testes:**
   - os `*.test.ts` continuam passando;
   - se o visual novo exigir mudar um teste que confere pixels antigos, mude só o necessário, sem tirar a verificação do comportamento, e explique;
   - para o que for novo, acrescente testes no mesmo estilo (renderiza, tem o tamanho certo, é determinístico).
9. **Contorno, luz e sombra coerentes:** a luz vem de cima e da esquerda, e o robô nunca some contra o piso.

## 9. Como trabalhar e o que devolver

**Etapa A, passo 1 (antes de qualquer código): mostre uma proposta.**
- Uma imagem de referência com:
  - os 5 robôs BSPA e 4 robôs do Geralt, de frente, de costas e de lado, parados, andando e sentados digitando;
  - uma sala de projeto e o lounge com os móveis principais, em 24 × 34 e tile de 16.
- A paleta.
- A lista do que muda em cada arquivo.
- **Uma imagem de como os menus podem ficar** (barra de cima com os botões `Mundo | Robôs BSPA | Geralt`, lista lateral e cartão do robô). O Claudinho monta os menus; a imagem serve de guia.

Espere o "ok" do dono.

**Etapa A, passo 2:** faça as mudanças e devolva **um zip com a mesma estrutura** (`trabalho/client/src/art/...`), contendo:
- os arquivos alterados, inteiros e não trechos;
- um `MUDANCAS.md` com o que mudou em cada arquivo, qual teste mudou e por quê, e o que ficou de fora.

Pode devolver em partes (primeiro os robôs, depois os móveis, depois pisos, paredes e temas), com cada parte funcionando sozinha.

**Etapa B:** o mesmo processo (proposta com imagem, ok, depois o zip), só depois da etapa A aplicada.

Do lado do Claudinho, antes de aplicar:
- conferir o contrato;
- rodar a checagem de tipos, todos os testes e a compilação;
- abrir o mundo com dados de demonstração e tirar prints de perto e de longe, de dia e de noite, com várias salas e famílias.

Se algo quebrar, o erro exato volta para você corrigir.
