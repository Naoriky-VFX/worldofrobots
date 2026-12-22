# Progresso do Mundo dos Robôs

Onde paramos, para continuar na próxima sessão. A visão inteira do projeto está em [VISAO-MUNDO-DOS-ROBOS.md](VISAO-MUNDO-DOS-ROBOS.md).

## Otimização de 22/12/2026 (noite): 2D e Cartoon mais leves (a mais recente: comece por aqui)

- **Causas medidas** (Edge headless, perfil de CPU, contagem de chamadas de canvas):
  1. 2D no zoom: cada passo de escala refazia o tile de alta resolução na CPU (`raster2D` = 64-68% do perfil, quadros
     de até 388 ms). Agora (`12-pixel.js`, `camAndando`) com a câmera em zoom/arrasto usa o tile que já cobre a vista;
     refaz nítido quando para. Seguir robô não conta como andar.
  2. 2D parado de longe: `spriteCache` com limite 580 e limpeza total (7-15 `getImageData` por quadro); virou LRU de
     2048. `overlayMaps` (mapas antigos do Geralt/Engenhocas) fazia ~33 mil `fillRect` por quadro; agora desenha numa
     folha do tamanho da tela e só refaz quando a vista muda ou a cada 1/15 s de longe (`12-campus.js`). De longe o
     composto do 2D se refaz a 30 Hz. `raster2D` pula o padrão de textura quando o material não tem.
  3. Cartoon: o cache do fundo era descartado a cada passo de zoom; agora vale durante o movimento com folga maior e se
     refaz nítido ao parar (`cartoon/90-cena.js`).
- Resultado com 30 agentes: 2D parado de longe 10,3 → 95,2 fps; zoom 8 → 102 fps (máx. 388 → 57 ms); Cartoon zoom
  máx. 149 → 118 ms. Memória após GC: 2D 141 → 150 MB, Cartoon e 3D iguais.
- **Limite que sobrou:** o 2D continua desenhado na CPU e na vista Projetos ainda gasta ~10 ms por quadro (3D ~4 ms).
  O Cartoon ainda tem um tranco ao parar o zoom (refaz o fundo nítido).
- **Geralt:** Rafael Lucas (interpretação) e Raka Docinho (emoções), trocados pelo coordenador. Theo → "Heitor"
  espera o dono.

## Correção de 22/12/2026 (tarde): salas por pasta, salão que cresce

- **Sala = pasta onde o subagente trabalha** (`server/model/workdir.ts`): o transcript solta o sinal `paths` com os
  caminhos absolutos de cada ferramenta (Read/Edit/Write/Glob/Grep, `cd` e caminhos no Bash/PowerShell). O projeto é o
  1º nível abaixo da pasta-mãe do cwd da sessão. Maioria dos últimos 12 caminhos: 2 votos para sair da sala de quem
  criou; para trocar de novo, 4 votos e folga de 2. temp, scratchpad, AppData, `.claude*`, BACKUPS e node_modules não
  contam. O ajudante sem caminho próprio segue quem o criou; o `parentAgentId` do meta.json liga o 2º nível quando o
  Agent não está na janela lida. A conversa principal não muda.
- **Salão que cresce** (`cidade/src/08-salao.js`, desenho em `08-city.js` e `cartoon/05-sul.js`): até 6 = 1 lote;
  acima, filas inteiras de 2 lotes (12 = 2, 18 e 24 = 4, 30 e 36 = 6). Áreas sem rua no meio: A (filas 0-1), B (filas
  2-7, lateral), C (cada fila do norte). Coordenador na mesa da frente, no meio; ajudantes em volta (`salaoOrdem`).
- **Geralt sem lote** (`salaoEquipes`): robô com lugar no Império não ganha lote; sala sem ninguém não ocupa lote.
- **Placas:** Neurônia IA (ex-Sede sul), Robótica Aurora (ex-Projetos), Sinapse Labs (ex-Galeria, área de trabalho
  do Geralt) e AutoMente Automação (ex-Novos bots). Os atalhos de câmera "Projetos" e "Bots" ficaram com o nome antigo.
- **Geralt:** Med (pesquisa), Bigode (memória), Efenex (saída), Naoriky (regras).
- **Subagente com nome de pessoa:** `Office.addSub` sempre sorteia pelo `NameStore` (chave = id do subagente); o tipo
  fica em `role` e a descrição em `title`.
- **Nome fixo por sessão:** `~/.mundo-dos-robos/apelidos.json` (local, fora do GitHub). A conversa principal do dono
  está lá como "Claudinho".
- Testes: `server/model/workdir.test.ts` e `cidade/salao.test.ts` (o vitest agora inclui `cidade/*.test.ts`).
- **Pergunta em aberto do coordenador:** tornar o cabeçalho "Geralt 17" clicável (câmera no Império + cartão do Geralt).

## Pausa de 22/12/2026

### Pronto (21 e 22/12, tudo no GitHub, último commit d575875)

- **Versão 1.0.0 lançada** (21/12): logo pixel "MUNDO DOS ROBÔS", botão "Atualizar agora", visual por tema (pixel, gel, vidro), README em 4 idiomas com prints.
- **Repositório público.** Nenhuma chave ou senha sobe: `.gitignore` reforçado e trava local `.git/hooks/pre-commit`.
- **Nome próprio em tudo** (22/12, decisão do dono: zero "Habblaud" no projeto):
  - variáveis `MUNDO_*`, pasta de dados `~/.mundo-dos-robos`, plugins `mundo-dos-robos`, `mundo-dos-robos-permissoes`, `mundo-dos-robos-mensagens` e `mundo-dos-robos-codex`;
  - o serviço online antigo foi apagado;
  - README sem crédito no rodapé e sem o endereço `localhost`; o texto da release 1.0.0 foi corrigido;
  - a origem fica só na linha de copyright do `LICENSE` (exigência da licença MIT, não aparece na tela);
  - a arte do Geralt, a Cartoon e a 3D são nossas: sem licença de arte.
- **Computador do dono migrado:**
  - a porta 4748 vai pelo `"env": {"MUNDO_PORT": "4748"}` das 3 contas do Claude;
  - os plugins antigos saíram e os novos entraram nas 3 contas;
  - o hook do Codex aponta para `mod/mundo-dos-robos-codex/hook.mjs`;
  - a pasta `~/.habblaud` continua sendo usada pelo escritório 4747. Não mexer.
- **Touca de Natal na cabeça** (22/12, dono): em `cidade/src/15-z-epoca.js` os 2D (pixel e Cartoon) usavam a aba a .28 entre o nome e o corpo, que cai no visor; agora `.16` e tamanho `.7` (medido nos prints: alto da cabeça a ~.14). O 3D continua `.3`. Vale também para o chapéu de bruxa.
- **Mapa se renova sozinho** (22/12, dono): `client/src/world/cidade-viva.ts` confere a cada minuto a etiqueta (ETag) da página da cidade com HEAD; mudou ou 3 h aberta -> recarrega só o iframe quando a aba está escondida ou sem gesto há 1 min, e volta a seguir o selecionado. Testado no Chrome: mudando a página no servidor, recarregou sozinho em 1 min e voltou ligada aos dados reais.
- **Teleporte para o trabalho** (22/12, pedido do dono: os robôs demoravam ou nem chegavam à sala com o mapa aberto por horas): `cidade/src/10-z-teleporte.js` (regra: chamado 1,1 s com balão, some 0,8 s, chega 1 s; só com dados reais, fora do modo demonstração; brinquedo é largado na hora) e `cidade/src/15-z-teleporte.js` (desenho em camada por cima, igual nos 3 temas: anel escaneando, feixe na cor do robô, 0/1 subindo, raio caindo, onda no chão, flash). A chegada de carro (`carro:true` em 15-z-ponte.js) e o passeio continuam a pé. Testado no Cartoon com eventos reais do Geralt (POST /api/bots/evento). Os testes `check/turnos.cjs` e `testes/paridade.cjs` já falhavam antes (o módulo de idioma usa `Node.prototype`, que não existe fora do navegador).
- **Cidade:** Natal e Halloween, idioma, sons, chegada de carro, movimento e Layout das salas (Completo, Compacto, Individual) funcionam nas 3 cidades. A mancha clara da 3D foi corrigida.
- **Agentes ligados no mapa:** Claude Code (3 contas), Codex (hooks aprovados) e Antigravity (modo WAL corrigido; o cartão diz "uso não informado").
- **Modo visitante ligado:** a porta 4749 é só leitura e filtrada e entra no `servico-mundo-dos-robos.bat`.
  - Hoje escuta só no próprio computador (`127.0.0.1`).
  - Testado: as rotas do dono estão bloqueadas, sem e-mail, pastas nem nome de usuário.

### ⭐ PRIMEIRA COISA AO VOLTAR

0. Perguntar ao dono se o teleporte, a renovação sozinha do mapa e a touca de Natal (commits a4b3e2c, 0d64e05, f1c1b47) ficaram bons no mapa dele.
1. Perguntar ao dono se o modo visitante (http://localhost:4749/) ficou bom nas 3 cidades (2D, Cartoon, 3D), sem botões de dono.
2. Revisar os interruptores "visitantes veem" das famílias. A regra antiga dizia que o BSPA começa público, e essa família agora é Engenhocas.

### Esperando o dono

- **Codex:** rodar `codex`, depois `/hooks`, apertar **t** e sair com `/exit`. O caminho do hook mudou em 22/12, então a aprovação precisa ser refeita.
- **Claude Code:** abrir sessões novas para os plugins novos entrarem. Depois, conferir se o uso de 5h/semana aparece nos cartões.
- **Barra do topo:** o dono autorizou reorganizar, mas ainda não disse o que quer. A proposta foi: famílias perto do nome, seletor de mapa junto do zoom.
- **Pôr o mundo online:** apontar o site para a porta de visitantes 4749 (nunca a 4748), definir `MUNDO_PUBLICO_URL` e trocar o bspa.programer.site.

### Próximos passos (Claudinho)

1. **Ajustar os 4 testes da arte** em `client/src/art/art.test.ts`: variações de estilo, braços cruzados, cheer e laugh.
   - Eles falham desde a cópia do BSPA porque conferem desenhos de pessoas, mas os personagens viraram robôs.
   - Não é pacote faltando: o `@napi-rs/canvas` foi testado e não resolve.
2. Lançar a **1.0.1** com as mudanças de 22/12 (o CHANGELOG está em [Não lançado]). Atenção: quem atualizar no Windows recebe o aviso de atualizar à mão se o `package-lock` mudar.
3. Aviso quando um bot cair. Tour no celular (some em telas de até 600px).

### Lembretes

- A 4747 (escritório antigo, bspa.programer.site) não se mexe.
- Não mexer na arte da cidade (`cidade/`); as mudanças de código devem ser mínimas.
- Depois de cada implementação: commit e push.

---

## Histórico: pausa de 20/12/2026

### Pronto (último commit: 506f750, já no GitHub)

- **Botões das famílias** no alto: `Mundo | Engenhocas | Geralt | …`. Cada botão mostra quantos robôs a família tem, e um ponto verde quando alguém está trabalhando. No celular os botões viram uma lista de escolha. O mapa escurece as salas das outras famílias.
- **Tour e Nomes:** o Tour leva a câmera de robô em robô (primeiro quem está trabalhando), e Nomes liga e desliga os nomes.
- **Robôs de bot:** não têm terminal, mensagem, edição de personagem nem botão de dispensar.
- **Conector no bot do financeiro** (projeto de cliente, autorizado pelo dono):
  - vem desligado de fábrica e só liga com `MUNDO_DOS_ROBOS=true` no `.env` do financeiro;
  - 7 robôs: Clara, Otávio, Helena, Rui, Íris, Bento e Luna;
  - a equipe de lá foi avisada nos documentos deles;
  - **sem commit lá**: aguarda o dono.
- **Quem vê o mundo** (em Configurações, só o dono vê):
  - um botão por família: "Visitantes veem" ou "Só você vê";
  - links pessoais (`?convite=`): mostram só a família escolhida e podem ser cancelados a qualquer hora;
  - porta dos visitantes (`MUNDO_PUBLICO_PORTA`): só leitura e sempre filtrada, sem e-mail, pasta, uso das contas nem detalhes.

### ⭐ PRIMEIRA COISA AO VOLTAR

A entrega do ChatGPT chegou em 20/12 e está em `para-o-chatgpt/Mundo-dos-Robos-Etapa-A-v2.zip` (124 KB). O zip fica fora do git por causa do `.gitignore`, então não apague o arquivo.

Quando o dono chamar:
1. Extrair o zip numa pasta separada e ler tudo.
2. Revisar o código antes de aplicar.
3. Conferir se os 4 testes da arte passaram.
4. Mostrar as fotos ao dono.
5. Só depois seguir com os próximos passos.

### Esperando

- **ChatGPT:** a entrega está pronta (veja acima). O pedido foi o pacote v2 (`para-o-chatgpt/pacote-visual-mundo-dos-robos-v2.zip`).
  - Revisar o código antes de aplicar.
  - Conferir se os 4 testes da arte que falham hoje passaram (variações de estilo, braços cruzados, cheer, laugh).
  - **Não mexer em `client/src/art/`** enquanto o ChatGPT trabalha.
- **Decisões do dono:**
  - ligar o conector no financeiro (`MUNDO_DOS_ROBOS=true`);
  - fazer o commit lá.

### Próximos passos (Claudinho)

1. Aviso quando um bot cair.
2. Tour no celular: hoje o botão some em telas de até 600px.
3. Revisar e aplicar a arte do ChatGPT quando chegar.

### Para lembrar na troca do site

O site que está no ar (bspa.programer.site, porta 4747) ainda manda aos visitantes os dados sem filtro, incluindo e-mails e pastas. O dono decidiu deixar assim até o mundo novo entrar no ar. Nessa troca, o Caddy tem que apontar para a porta dos visitantes e **nunca** para a porta do dono. Também é preciso definir `MUNDO_PUBLICO_URL` com o endereço público que vai aparecer nos links.

### Como testar sem mexer no escritório que está no ar

```bash
MUNDO_PORT=4790 MUNDO_DATA_DIR=<pasta de teste> MUNDO_PUBLICO_PORTA=4791 MUNDO_NO_OPEN=1 node dist/server/index.js
```

- A porta 4790 é a do dono, e a 4791 a dos visitantes.
- Antes de rodar: `npm run -s build`.
- Para conferir: `npm run -s typecheck`, `npx vitest run` e `npm run -s i18n:check`.
