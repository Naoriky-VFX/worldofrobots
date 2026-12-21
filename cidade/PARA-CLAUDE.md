# Cidade Viva 4.0 · Continuidade da integração

## Objetivo

Manter o BSPA e o Geralt em bairros distintos de uma única cidade. Agentes de projeto continuam ligados às salas e aos estados reais. Bots de IA mantêm família, função e objeto. O anfitrião Geralt é o avatar local de cabelo castanho, óculos e fones. Ele circula sem ocupar um posto nem receber trabalho. Preservar a expansão de bairros, as fantasias, as brincadeiras com parceiros e a prioridade do trabalho.

### O que precisa ser preservado nesta fusão

Abra `Cidade-Viva-2D.html`, `Cidade-Viva-2D-Cartoon-HD.html` e `Cidade-Viva-3D.html`. Use `referencia/Geralt-Mapa-Aberto.html` como controle visual. Os visores compartilham o mesmo modelo de mundo. O pacote inclui ambos os mapas históricos e a expansão urbana. As cópias de integração A e B são anteriores a essa fusão.

- `montar.cjs` seleciona o renderizador e `traduzir.cjs` incorpora a base do Geralt. O 2D usa o atlas e as funções de desenho originais em `geralt/`. O BSPA foi recomposto com a arte V2 de `base2d/`. Mantenha as licenças.
- `src/09-uniao.js` e `09-terreno.js` ligam os bairros à cidade. `12-campus.js` cuida do desenho 2D e `11-districts.js` e `11-salas.js` cuidam do volume 3D. Verifique as seis áreas do Geralt, a recepção, a copa, os banheiros, o lounge e as salas de projeto do BSPA nos três temas.
- `09-vias.js` planeja rotas a partir de obstáculos e entradas. `10-world.js` controla deslocamentos e uso dos postos. Se mudar uma parede, alinhe a geometria de colisão, a abertura e a faixa de passagem. Refaça os testes nos dois sentidos. Reserve espaço para as laterais da fantasia e mantenha livre a área de desembarque.
- `06-park.js` e `11-actors.js` contêm parte do desenho das atrações e das reações. Compare as cabines, a entrada pela porta, os braços, a fumaça de raiva e a reação de vitória com `12-pixel.js` e `12-campus.js`.
- No console do visor, use `window.CidadeRobos.atividades()` para consultar as cenas. No modo demonstração, `window.CidadeRobos.cena('g_entrega')` acompanha a ida ao juiz, `cena('g_jokenpo')` inicia a partida e `cena('wheel')` acompanha a roda-gigante. Chame os três métodos pelo mesmo objeto. Cada cena reorganiza o elenco deliberadamente. Use os atalhos de câmera para inspecionar um deslocamento contínuo.
- As duas salas do escritório são referências da composição original. Projetos reais ganham endereço nos terrenos expansíveis. Os agentes reconhecidos do Geralt usam `G.postos`. Compare o contrato de IDs com o ramo em produção antes de ativar a fonte real.

### Revisão do futebol

A simulação compartilhada está em `src/09-futebol.js`. `PartidaFC` avança em passos de 25 ms e usa coordenadas relativas ao centro original do gramado. O desenho, o placar e os moradores recebem o mesmo estado. A abertura é reproduzível. A semente muda a cada nova partida da sessão. A escolha de passe considera apoio, adversários, direção, distância e a linha do penúltimo defensor. O chute usa a posição do goleiro e o corredor disponível. O gol depende da travessia completa da bola e das dimensões da meta.

Os primeiros 22 lugares de `specials` em `foot` correspondem a duas equipes de onze. Os 16 seguintes são torcedores. O lado da equipe independe da metade defendida. `matchInfo.foot.turn` identifica o time 0 (Azul) ou 1 (Vermelho), e `vencedor` fica sem valor até o fim ou em empate. O console expõe `window.CidadeRobos.placares().foot`. `posse` é o índice do ocupante no campo ou -1 quando a bola está em trânsito ou parada. Os nomes se resolvem pelo morador do posto.

A navegação em `09-vias.js` reserva o gramado e acessa a arquibancada pelo corredor traseiro. `10-z-moradores.js` direciona reservas para a lateral, fora do campo. Na pausa, o titular sai, o árbitro dá o sinal pelo placar, os vínculos são trocados fora das quatro linhas e o reserva entra perto do meio. A identidade de quem sai permanece na cidade. A escala do atleta é 0,425 e a volta à escala urbana é gradual.

O formato local usa dois tempos de 48 segundos de bola em jogo, troca de lado e até uma substituição por equipe a cada partida. A autorização aparece como mensagem do placar. O escopo não inclui um árbitro físico, aplicação completa da regra de impedimento, faltas, cartões, VAR ou todas as reposições oficiais.

A referência para as trocas foi a [Regra 3 da IFAB](https://www.theifab.com/laws/latest/the-players/). As [regras de saída](https://www.theifab.com/laws/latest/the-start-and-restart-of-play/) e de [validação do gol](https://www.theifab.com/laws/latest/determining-the-outcome-of-a-match/) orientaram o placar e o reinício. Para o apoio ao portador, consulte a [sessão de movimentação sem bola da FIFA](https://www.fifatrainingcentre.com/en/practice/talent-coach-programme/sessions/support-and-off-the-ball-movements.php). As reações de alegria e frustração fazem parte da direção de animação.

### Alterações anteriores preservadas

- Mantenha a simulação comum no código de origem. A montagem em `montar-cartoon.cjs` lê a edição 2D recém-gerada, acrescenta os desenhos de `cartoon/` em ordem numérica e aplica o estilo de `cartoon/tema.css`. `CartoonCity` estende `PixelCity`. A interface pública continua em `window.CidadeRobos`. O tema adicional também expõe `window.MundoDosRobosCartoon`.
- No 2D padrão, `src/12-pixel.js` calcula a resolução em função da escala em tela, reutiliza uma área ao redor do quadro e limita o custo em telas grandes. `src/12-nitidez.js` desenha as bolas na posição calculada pelos jogos. Mantenha a profundidade relativa a jogadores e redes. `src/12-campus.js`, `geralt/clube.js` e `geralt/lazer.js` aplicam o desenho em HD nas salas históricas.
- A correção de câmera é comum aos três temas. Em `src/ilha.css`, mantenha o mapa limitado à largura disponível, inclusive se a barra de destinos for maior do que o painel. Em `src/15-viewer.js`, `takeCamera()` inicia o arrasto na câmera visível e interrompe o acompanhamento automático. A captura do ponteiro continua sobre os nomes. O deslocamento considera a escala do painel.
- Regere os três HTMLs a partir da raiz extraída, na ordem da seção 3. Edite o código-fonte, pois a montagem substitui as três páginas geradas.

### Referências usadas

- `Naoriky-VFX/worldofrobots`, referência `df682efad5c54232005b8c5d76e5917ba52f7118` e pacote visual V2.
- `Naoriky-VFX/BOT-GERALT`, ramo `claudinho/projeto-melhoria`, referência `2f984eda60991424e0538b3cf70aa1d5b3fd3af2`. Conferir a versão vigente de `static/admin/robos/estudio/`, em particular `geralt.js` e `figurinos.js`.
- A lista de referência tem cinco modelos BSPA e 17 funções do Geralt. Os dados de trabalho em produção vêm da fonte ativa. A população ambiente é local. O mesmo agente pode existir em vários projetos com identidades próprias.

Este pacote foi produzido fora dos repositórios. Compare com o ramo atual. Preserve os ajustes posteriores de rede, permissões, mapa, localização e cache. A entrega separa duas formas de aproveitamento.

## 1. Arte para o cliente que já existe

Se a Etapa A aprovada está presente, use apenas o complemento `integracao/Etapa-B.zip`. Se faltar, compare também `integracao/Etapa-A-V2.zip` antes de aplicar B. Extraia os dois em locais separados, leia os dois `MUDANCAS.md` e mescle as mudanças de `trabalho/client/src/art/` em `client/src/art/`. Ao encontrar código mais novo, preserve-o e adapte os acréscimos. Não copie `base2d/shared/` para o servidor. Essa pasta serve à montagem e aos testes isolados.

O cliente precisa chamar os novos desenhos e ligar os assentos e os estados às ações. Somente aplicar o complemento de arte não instala a cidade inteira.

## 2. Cidade ampliada em 2D padrão, 2D Cartoon HD e 3D

Os três HTMLs são visores independentes. Para oferecer os três na aplicação, exponha uma escolha de visual e monte apenas o visor ativo. Preserve a identificação de quem está em foco na troca e mantenha o mapa anterior disponível até homologar a nova experiência.

- `src/01-geometry.js`, `04-island.js` a `08-city.js` definem geometria, atores de referência, prédios, ruas, zoológico e atrações. `08-fashion.js` contém o catálogo de figurinos.
- `09-activities.js` e `10-world.js` coordenam destinos, caminhos de pedestres, reações, entrada e saída, calendário de duplas e ocupação de salas. Os controladores usam segundos e coordenadas do mundo. Priorize o estado real e nunca derive progresso de tarefas das animações.
- `02-light.js`, `03-render.js` e `11-actors.js` desenham o modo WebGL 2. `12-pixel.js` projeta o cenário numa grade de pixels, usa Canvas 2D e desenha os robôs com o módulo de arte. O 2D não requer WebGL.
- `15-viewer.js` implementa câmera, seleção e API do documento. Os textos locais estão em português. Ao migrá-los ao cliente, integre-os com `tr` e as traduções do repositório, seguindo o `AGENTS.md` e registrando as mudanças no `CHANGELOG`.

### Dados do aplicativo

A opção indicada para uma aba do próprio cliente é reutilizar a instância autorizada de `OfficeStore` existente em `client/src/net/store.ts`. Abra o visor na mesma origem e, quando estiver pronto, chame a função abaixo. Para evitar a aparição momentânea do elenco local, prepare o primeiro estado antes de mostrar o visor.

```js
const cidade = iframe.contentWindow.CidadeRobos
const desligar = cidade.ligar(store)
// Ao desmontar a aba, use desligar() se o retorno for uma função.
```

A função espera `store.snapshot` e `store.on('snapshot', callback)` com retorno de uma função de remoção. Para um único carregamento, use `cidade.snapshot(officeSnapshot)`. Também é possível servir o HTML diretamente na mesma origem com `?fonte=app`. Esse modo abre uma única leitura SSE em `/api/stream` e escuta eventos `snapshot`. Use apenas uma dessas alternativas por visor. Sem fonte válida, a tela informa ausência de conexão. O modo local de demonstração não envia eventos, não abre conexões e não cadastra agentes.

| Entrada | Uso |
| --- | --- |
| `rooms[].id` e `name` | Uma sala por projeto ou bot visível. Mantenha IDs distintos mesmo para títulos iguais. |
| `familias[].roomId`, `tipo`, `nome` e `cor` | Identidade do bairro e do prédio de bot. |
| `agents[].id`, `roomId`, `name`, `kind`, `provider` e `account` | Associação do agente e escolha do modelo BSPA. |
| `familia`, `funcao`, `objeto`, `botCor` e `look` | Particularidades da família de bot e arte. Identificadores `bot:geralt:<função>` usam o elenco correspondente. |
| `status` | Trabalho em `working` ou `shell`, espera em `waiting`, ausência em `offline` e lazer possível em `idle` ou `done`. |

O servidor continua responsável por autorização, filtragem pública e do dono, acesso aos projetos, persistência e ingestão de eventos. Forneça somente dados autorizados àquela sessão. Nunca inclua caminhos privados, prompts, chaves, mensagens ou relatórios em uma fala pública. O visor não é uma fronteira de autorização. O adaptador de bots já existente continua responsável pela comunicação com o Geralt. Não ligue o simulador aos endpoints de gravação.

### Agenda, lotação e limites

- O primeiro estado real substitui os postos demonstrativos pelo elenco do aplicativo. O anfitrião e os moradores continuam na cidade. Os postos são agrupados em alas de até seis lugares. A fileira inicial comporta quatro prédios de projeto e quatro de bots em duas colunas por bairro. Após os terrenos iniciais, a expansão avança pelas laterais e depois pelo norte, preservando o endereço dos bairros. A distribuição dura durante a sessão e depende da ordem de chegada. Para manter o endereço depois de recarregar, associe os terrenos ao cadastro persistente do projeto.
- Duplas livres ocupam uma atração por vez. Ao chegar trabalho, a indicação de atividade tem prioridade imediata. Durante uma viagem, volta de brinquedo ou banho, a animação usa a saída da atração ou o desembarque antes da caminhada de volta. O serviço deve continuar executando o trabalho independentemente do tempo de animação.
- Os diálogos são locais e combinam frases curtas por atividade. A entrega ao juiz é uma cena demonstrativa. Para sincronizá-la a entregas reais, mapeie a sequência efetiva de origem e destino fornecida pelo aplicativo. O visor não deduz uma entrega de um simples estado de trabalho.
- Os percursos usam pontos de passagem. Há reservas nas atrações, mas os cruzamentos de pedestres ainda podem se sobrepor. Não foi feito teste de carga com centenas de agentes ou com expansão indefinida. O 2D recria a base quando muda a planta, o que pode produzir uma pausa breve. O sistema de rua e de atração dos HTMLs não substitui as regras de navegação do servidor.

### API disponível

`listar()`, `areas()`, `visitar(nome)`, `seguir(nomeOuIndice)`, `soltar()`, `pausar(booleano)`, `luz(0 | 1 | 2)` e `salas()` consultam ou ajustam o visor. `evento({ id, fala, atividade, emocao, segundos, focar })` mostra uma indicação local e temporária. IDs textuais correspondem à identidade recebida. `cena('pool')` e `simular('Minha equipe', false)` são exclusivas da demonstração. Em `simular`, o segundo parâmetro identifica um bot quando vale `true`.

### Revisão do futebol

A simulação compartilhada está em `src/09-futebol.js`. `PartidaFC` avança em passos de 25 ms e usa coordenadas relativas ao centro original do gramado. O desenho, o placar e os moradores recebem o mesmo estado. A abertura é reproduzível. A semente muda a cada nova partida da sessão. A escolha de passe considera apoio, adversários, direção, distância e a linha do penúltimo defensor. O chute usa a posição do goleiro e o corredor disponível. O gol depende da travessia completa da bola e das dimensões da meta.

Os primeiros 22 lugares de `specials` em `foot` correspondem a duas equipes de onze. Os 16 seguintes são torcedores. O lado da equipe independe da metade defendida. `matchInfo.foot.turn` identifica o time 0 (Azul) ou 1 (Vermelho), e `vencedor` fica sem valor até o fim ou em empate. O console expõe `window.CidadeRobos.placares().foot`. `posse` é o índice do ocupante no campo ou -1 quando a bola está em trânsito ou parada. Os nomes se resolvem pelo morador do posto.

A navegação em `09-vias.js` reserva o gramado e acessa a arquibancada pelo corredor traseiro. `10-z-moradores.js` direciona reservas para a lateral, fora do campo. Na pausa, o titular sai, o árbitro dá o sinal pelo placar, os vínculos são trocados fora das quatro linhas e o reserva entra perto do meio. A identidade de quem sai permanece na cidade. A escala do atleta é 0,425 e a volta à escala urbana é gradual.

O formato local usa dois tempos de 48 segundos de bola em jogo, troca de lado e até uma substituição por equipe a cada partida. A autorização aparece como mensagem do placar. O escopo não inclui um árbitro físico, aplicação completa da regra de impedimento, faltas, cartões, VAR ou todas as reposições oficiais.

A referência para as trocas foi a [Regra 3 da IFAB](https://www.theifab.com/laws/latest/the-players/). As [regras de saída](https://www.theifab.com/laws/latest/the-start-and-restart-of-play/) e de [validação do gol](https://www.theifab.com/laws/latest/determining-the-outcome-of-a-match/) orientaram o placar e o reinício. Para o apoio ao portador, consulte a [sessão de movimentação sem bola da FIFA](https://www.fifatrainingcentre.com/en/practice/talent-coach-programme/sessions/support-and-off-the-ball-movements.php). As reações de alegria e frustração fazem parte da direção de animação.

### Alterações anteriores preservadas

| Arquivo em `src/` | Responsabilidade |
| --- | --- |
| `08-horizonte.js` | Aeroporto, curva do voo, retorno ao hangar, porto, marina e embarcações. O aeroporto ocupa uma nova faixa entre o centro urbano e os dois bairros existentes. |
| `09-transporte.js` | Quatro circulares, sete pontos, pedidos, embarque por ordem, descentralização das viagens e circulação de carros e caminhões. |
| `09-futebol.js` e `09-times.js` | Equipes, goleiros, rotação no vôlei, arquibancadas e placares. O identificador histórico `tennis` agora representa vôlei de quadra. |
| `09-natureza.js` | Oito pescadores, fases da captura, caixas, animais de rua e os dois felinos do zoológico. |
| `09-diversao.js` | Minigolfe, sinuca, pôquer, jogo nas telas, tênis de mesa. O resultado, a posição dos objetos e as reações são calculados na mesma linha do tempo. |
| `10-z-moradores.js` e `10-world.js` | Reservas de lugares, trocas de participantes, rotinas sociais, contratação e volta ao trabalho. |
| `12-hd.js`, `12-campus.js` e `12-pixel.js` | Desenho de perto em 2D, opção retrô, detalhes do mapa na área visível e recorte por profundidade. |
| `14-passeios.js` e `15-viewer.js` | Cenas, acompanhamento, busca, atalhos, contratos da API e leitura dos estados do aplicativo. |

Na abertura local há 142 robôs e um anfitrião. Dos 120 moradores, 34 estão em campo e na quadra, 28 nas arquibancadas, oito na pesca, quatro no pôquer e dois no banco de reservas. A escala muda conforme os substitutos chegam. Os demais fazem compras, usam o transporte ou participam de outras atividades, inclusive com agentes livres. O elenco é simulado por regras locais. A quantidade de modelos de IA ativos continua sendo decidida pelo aplicativo.

**Emprego e identidade.** `r.uid` identifica o morador e `r.job` identifica o vínculo. O ambiente já é populado antes do primeiro estado externo. Ao conectar a fonte, o cadastro inicial conhecido é mantido e um novo ID de agente em estados posteriores pode contratar um morador. Uma sala vazia reserva o prédio até haver agentes. IDs conhecidos de nódulos usam a tabela `idsGeralt`. Um novo `bot:geralt:<id>` pode receber um morador. Se não houver uma pessoa disponível, a cidade pode ganhar outro habitante. O desaparecimento do ID no estado completo libera o vínculo. O histórico e a escolha de morador são locais à sessão. Se o servidor emitir mudanças parciais, reconstrua o estado completo antes de chamar `snapshot`.

**Transporte.** Um passageiro segue até o meio-fio, sinaliza e vai até a porta da parada reservada. O sinalizador `hidden` retira corpo, nome e fala dos três visores durante a viagem. A câmera usa a posição do ônibus. A saída começa na porta de destino. Se uma tarefa separar uma dupla, `solo` preserva a viagem de quem já embarcou. O agente a pé pode voltar ao trabalho por conta própria. Novos empregos de demonstração alternam turnos e intervalos. Com a fonte do aplicativo ligada, os estados do trabalho são definidos externamente.

**Consulta.** Além dos métodos anteriores, use `moradores()`, `voos()`, `paradas()`, `contratacoes()` e `placares()`. Há 41 lugares para a câmera e 72 opções em Cenas. Cada janela independente tem seu próprio relógio. Para uma troca de visual sem reiniciar os passeios, extraia a simulação comum para uma instância do cliente e alterne somente a camada de desenho.

```js
const mapa = window.CidadeRobos
mapa.cena('bus')
mapa.moradores().filter(p => p.noOnibus)
mapa.simularNodulo('Memória espacial')
mapa.contratacoes()[0]
```

## 3. Como verificar

Use Node 24 na raiz extraída. O empacotador e a simulação usam recursos do Node. Os testes de controles e de desenho usam `@napi-rs/canvas`, versão 0.1.100 no ambiente de teste. Instale essa dependência somente para rodar esses testes. Nenhuma dependência é necessária para abrir os HTMLs.

```bash
node --no-warnings montar.cjs
node montar-cartoon.cjs
node --no-warnings --experimental-transform-types check/art.mjs
node --no-warnings check/viva.cjs 2D
node --no-warnings check/viva.cjs 3D
node --no-warnings check/turnos.cjs
node --no-warnings check/vias.cjs
node --no-warnings --expose-gc check/controls.cjs 2D
node --no-warnings --expose-gc check/controls.cjs 3D
node --no-warnings --expose-gc check/visual2.cjs
node --no-warnings testes/paridade.cjs
node --no-warnings testes/futebol.cjs 3100
node --no-warnings --expose-gc testes/arte.cjs
node --no-warnings --expose-gc testes/arrasto.cjs 2D
node --no-warnings --expose-gc testes/arrasto.cjs 3D
CARTOON=1 node --no-warnings --expose-gc testes/arrasto.cjs 2D
CARTOON=1 node --no-warnings --expose-gc testes/controles.cjs 2D
```

As duas últimas linhas usam a sintaxe do Bash. No PowerShell, defina `$env:CARTOON="1"` antes dessas duas chamadas, retire o prefixo `CARTOON=1` das linhas e execute `Remove-Item Env:CARTOON` ao terminar.

- `futebol` roda os três HTMLs compilados e compara os eventos. Com o argumento 3100, foram 3.101 amostras por tema, seis gols, cinco trocas, oito defesas e duas partidas concluídas por tema. O teste confere a ocupação do campo, o lado que reage, o ponto de contato dos passes, o placar, o retorno ao centro e a ordem de cada troca.
- `arrasto` testa 50 gestos por tema com uma interface simulada, inclusive em painel redimensionado, nos dois sentidos, durante o acompanhamento de um personagem e após o cancelamento de um gesto. O teste exige que a câmera acompanhe o movimento sem alterar a escala. Valide também em navegador real no painel de destino.
- `paridade` compara os estados da simulação 2D padrão e Cartoon HD em 521 instantes com a mesma semente. `arte` gera dois quadros de cada uma das 65 atividades em Cartoon HD.
- `viva` mede 1.701 instantes por visual antes das verificações individuais das 65 atividades. Com a semente de teste, em 204 segundos ocorreram 50 embarques, 37 desembarques e 13 viagens em curso em cada visual. As verificações conferem parada, porta, posição e ocultação. Também cobrem o ciclo dos cinco aviões, os jogos, uma convocação durante uma viagem, a contratação em cinco postos locais e o vínculo de um novo nódulo com estados repetidos.
- `turnos` acompanha cinco contratados por 378 segundos simulados. Confere o início do trabalho, os passeios e o retorno.
- `vias` percorre 8.580 trajetos na planta demonstrativa, incluindo os dois sentidos entre 65 atividades e ligações com postos. São 8.834.676 amostras do centro dos trajetos, sem bloqueio ou violação nas paredes verificadas. O teste no sul exclui 1,15 unidade nas pontas e a saída aquática do toboágua. Não cobre todas as combinações de móveis, silhuetas, pedestres, trânsito e terrenos futuros.
- `art` verifica 130 casos da arte de base. `visual2` desenha 130 quadros de 65 atividades em Canvas nativo, incluindo os modos HD e Retrô. `controls` usa DOM e WebGL simulados para a interface, a expansão dos terrenos e a conexão a uma fonte de teste. O vídeo de futebol traz cortes dos três visores, com o placar composto para a gravação. O vídeo de passeio mostra o Cartoon HD. O script `testes/filme.cjs` emite quadros RGBA de 1280 × 720 a 24 fps na saída padrão para codificação.
- Os jogos são simulações de curta duração com jogadas e resultados programados ou calculados. Não há uma partida oficial completa com arbitragem, nem simulação de física geral. As conversas são locais. O movimento de pedestres pode coincidir em corredores estreitos.

## 4. Antes de publicar

Valide o navegador de destino com WebGL 2 e Canvas 2D, tanto no computador quanto em um aparelho móvel. Meça tempo de quadro e memória ao alternar zoom e criar vários lotes. O teste automatizado com Canvas nativo consome bastante memória nessas mudanças e libera as superfícies entre lotes. Isso não mede o consumo do navegador. O visor redesenha a base ao expandir a planta, o que pode causar uma breve pausa.

Teste no ramo de destino a autorização, os perfis público e privado, reconexões, atualização de papéis durante viagens, persistência, criação e remoção de projetos e troca de visual. Execute as verificações de tipos, os testes e a compilação do projeto. O servidor real e o desempenho no navegador do usuário ainda precisam ser homologados.

