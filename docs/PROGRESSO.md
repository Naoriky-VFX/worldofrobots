# Progresso do Mundo dos Robôs

Onde paramos, para continuar na próxima sessão. A visão inteira do projeto está em [VISAO-MUNDO-DOS-ROBOS.md](VISAO-MUNDO-DOS-ROBOS.md).

## Pausa de 20/12/2026

### Pronto (último commit: 506f750, já no GitHub)

- **Botões das famílias** no alto: `Mundo | Agentes de IA | Geralt | …`. Cada botão mostra quantos robôs a família tem, e um ponto verde quando alguém está trabalhando. No celular os botões viram uma lista de escolha. O mapa escurece as salas das outras famílias.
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
  - porta dos visitantes (`HABBLAUD_PUBLICO_PORTA`): só leitura e sempre filtrada, sem e-mail, pasta, uso das contas nem detalhes.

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

O site que está no ar (bspa.programer.site, porta 4747) ainda manda aos visitantes os dados sem filtro, incluindo e-mails e pastas. O dono decidiu deixar assim até o mundo novo entrar no ar. Nessa troca, o Caddy tem que apontar para a porta dos visitantes e **nunca** para a porta do dono. Também é preciso definir `HABBLAUD_PUBLICO_URL` com o endereço público que vai aparecer nos links.

### Como testar sem mexer no escritório que está no ar

```bash
HABBLAUD_PORT=4790 HABBLAUD_DATA_DIR=<pasta de teste> HABBLAUD_PUBLICO_PORTA=4791 HABBLAUD_NO_OPEN=1 node dist/server/index.js
```

- A porta 4790 é a do dono, e a 4791 a dos visitantes.
- Antes de rodar: `npm run -s build`.
- Para conferir: `npm run -s typecheck`, `npx vitest run` e `npm run -s i18n:check`.
