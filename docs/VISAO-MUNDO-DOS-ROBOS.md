# Mundo dos Robôs: visão do projeto

Aprovado em conversa com o dono (Naoriky) em 20/12/2026. Este documento guia todo o trabalho, tanto o desenho (ChatGPT) quanto a mecânica (Claudinho).

## A ideia em uma frase
Seus agentes e bots de IA trabalham em todos os seus projetos ao mesmo tempo, e se divertem num mundo cheio de brinquedos quando param.

## Ponto de partida
- Cópia do Escritório BSPA (`PROJETO BSPA/escritorio/mundo-dos-robos-bspa`), feita em 20/12/2026. Ele vem do **mundo-dos-robos** (licença MIT, de Márcio Junior). A licença e o crédito ficam sempre no projeto.
- O escritório antigo (bspa.programer.site, porta 4747) e a página de robôs do Geralt **continuam no ar** até este mundo ficar pronto e aprovado.
- Pasta e git próprios. O projeto BSPA (público) continua sendo só o método e o kit.

## O mundo
Uma cidade só, que se navega arrastando com o mouse e usando zoom, com três bairros.

1. **Bairro BSPA (trabalho).** Funciona como o escritório de hoje:
   - um agente começa a trabalhar numa pasta e abre uma sala para ela;
   - sala cheia abre uma ala extra ("Projeto · 2");
   - todos saíram, a sala apaga.
2. **Bairro dos Bots.** Cada bot de IA tem um **prédio próprio** com a turma dele. Cada parte do bot é um robô. O Geralt é o primeiro, com 17 robôs; o financeiro é o teste do conector.
3. **Parque (de todos).** O que já existe no escritório, mais o que vem do Geralt, mais o que é novo:
   - **Já existe:** TV, videogame, fliperama, pingue-pongue, copa, conversa, espelho e jokenpô.
   - **Vem do Geralt:** estúdio, laboratório, observatório, clube e a Praça do Jokenpô.
   - **Novo:** parque de brinquedos (montanha-russa, roda-gigante, carrossel), clube de piscina (robôs nadando e boiando, espreguiçadeiras, guarda-sol, roupa de praia: biquíni para as robozinhas, bermuda para os robozinhos), barzinho (sucos e drinques), quadra de tênis, quadra de futsal e uma sala cheia de fliperamas.
   - O estilo é fofo, de desenho, porque o mapa pode ser público.

## Duas famílias de robôs (e as que vierem)
- **Família BSPA:** as equipes, com as cores fixas: líder `#F2A65A`, Codex `#5FD3B0`, Antigravity `#A98BFF`, ajudante `#9DB3C6`, OpenCode `#4FA3FF`.
- **Famílias dos bots:** cada robô tem a cor e o **objeto da função** dele (lupa, livro, microfone, calculadora…).
- **Nomes nunca se repetem no mundo inteiro.** Existe uma lista única dos nomes em uso, e quem chega novo pega um nome livre.
- Todos usam o mesmo corpo e as mesmas poses. Por isso **qualquer robô novo já sabe usar todos os brinquedos**.

## Trabalho e diversão (regra fixa)
- **Trabalhando:** o robô fica no posto (na mesa da sala do projeto, ou no prédio do bot).
- **Parado:** vai ao parque. No BSPA isso é esperando cota, tarefa entregue ou sem tarefa. Nos bots, é quando aquela parte não está em uso.
- **Voltou o trabalho:** larga o brinquedo e volta para o posto. O mapa nunca mente sobre quem está trabalhando.
- **Brinquedos são de todos**, incluindo os que já existem hoje no BSPA. As famílias se misturam (um robô do Codex joga futsal com a Fabiana do Geralt).
- Cada brinquedo tem **lotação**, e as partidas têm **fila e vez**: quem esperou mais joga primeiro.

## Botões (canto superior direito)
`[ Mundo ] [ Engenhocas ] [ Geralt ] [ Financeiro … ]`

- **Botão de família:** mostra tudo daquela família (menus, números, lista e atividade), e a câmera vai até o bairro ou o prédio dela. Cada família ganha as melhorias da outra:
  - o BSPA ganha Tour, botões por sala, controle de nomes, Pausar e a câmera que acompanha a ação;
  - o Geralt ganha o replay do dia, as estatísticas, a busca com filtros e o Seguir com atalho.
- **Mundo:** mostra todos ao mesmo tempo.
  - Barra de números: um cartão por família, na cor dela.
  - Lista lateral: uma seção recolhível por família, com uma busca só.
  - Atividade: tudo misturado, cada linha com uma etiqueta da família e filtros.
  - Mapa da cidade inteira, com botões "ir para" cada bairro e para o parque.
- **Bot novo:** o botão dele **surge sozinho** e o bot entra no Mundo. Bot desligado: o botão fica cinza ("desligado"). Muitos bots: os extras vão para "Mais bots ▾".
- **Projeto novo do BSPA não ganha botão:** vira sala dentro do BSPA.
- **Nomes que não se confundem:** o botão "Mundo" é diferente do "Visão geral", que hoje só afasta a câmera.

## Conector de bots (a parte inédita)
- **O bot se apresenta ao ligar:** nome, cor e a turma, com cada parte tendo nome, função e objeto.
- **Depois manda eventos anônimos:** "a parte X começou", "terminou", "deu erro".
- **Sinal de vida:** o bot avisa de tempos em tempos que continua ligado. Sem sinal, o prédio apaga e entra em alerta.
- **Porta de entrada:** a mesma API de eventos externos que já existe (`/api/external/events`), estendida para bots.
- **Geralt:** um adaptador do lado do mundo lê o que a página de robôs dele já fornece. **O código do Geralt não muda.**
- **Financeiro:** recebe o conector de verdade. Só com a autorização do dono na hora, porque é projeto de cliente.
- Funcionando, o conector entra na skill **bot-base-estrutura**, e todo bot novo nasce conectado.

## Segurança e privacidade (regras de ferro)
- **Nunca** vão para o mundo: texto de conversa, nome de cliente, número, CPF, valor, nome de grupo.
- Novo agente, Terminal, Mandar mensagem e Aprovações aparecem **só no modo dono**, nunca para visitante.
- **Visitante:**
  - o Geralt aparece anônimo, como já é hoje;
  - o BSPA aparece sem os caminhos das pastas;
  - os bots de cliente (como o financeiro) aparecem só no modo dono, ou como "um prédio trabalhando", sem detalhe.
- **Link do cliente:** mostra só o prédio do bot dele, com os números do dia, sem conteúdo.
- **No código público** vão o mapa e o conector. **Dados dos bots e dos clientes, nunca.**

## Extras do Claudinho (aprovados)
- **Alerta de bot caído:** o prédio apaga com alerta e você recebe um aviso.
- **Link do cliente**, descrito acima.

## Quem faz o quê
- **ChatGPT:** o código de desenho (pasta `client/src/art/`), ou seja:
  - robôs das duas famílias, poses novas e roupa de praia;
  - móveis e brinquedos novos, pisos, paredes e temas;
  - imagens de como os menus devem ficar.
  
  Tudo vai pelo pacote, com regras.
- **Claudinho:** tudo que faz funcionar:
  - a planta da cidade e os bairros;
  - o conector, o servidor e o adaptador do Geralt;
  - os botões e os menus;
  - as regras de quem vai aonde, as partidas e os nomes;
  - segurança e privacidade;
  - os testes;
  - **revisar e testar o código do ChatGPT antes de aplicar.**

## Ondas (nada fica de fora; só a ordem)
1. **Onda 1:**
   - visual novo (pacote do ChatGPT, etapa A);
   - botões Mundo, Engenhocas e Geralt;
   - família Geralt dentro do mundo, pelo adaptador;
   - conector, com o **financeiro entrando sozinho**.
2. **Onda 2:** alerta de bot caído e link do cliente.
3. **Onda 3:** parque e lazer (pacote do ChatGPT, etapa B). Começa pelos que têm significado: o laboratório como o nascimento do ajudante, o jokenpô entre equipes e a piscina para quem espera cota. Depois montanha-russa, roda-gigante, futsal, tênis, bar, fliperamas, clube, estúdio e observatório.
4. **Onda 4:** página pública, divulgação ("não encontramos nada igual", nunca "não existe") e aposentadoria das páginas antigas.

## Ainda em aberto
- O que o visitante vê dos bots de cliente: modo dono só, ou "prédio trabalhando". Por enquanto vale **só no modo dono**.
- Onde o mundo mora no ar: a ideia é os dois endereços (bspa e geralt) abrindo o mesmo mundo, cada um já com o seu botão selecionado.
