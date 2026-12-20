# Conector de bots do Mundo dos Robôs

Com este conector, um bot de IA (de WhatsApp, Discord, atendimento…) aparece sozinho no Mundo dos Robôs:
- ganha **um prédio** com a turma dele, em que cada parte do bot é um robô;
- ganha **um botão** na barra;
- entra no **Mundo**.

Os robôs dele trabalham quando a parte trabalha e vão ao parque quando ela fica parada.

São só duas mensagens HTTP para o mundo, no **mesmo computador** (`http://127.0.0.1:4747`). Chamadas de fora do computador são recusadas.

## Regra de ouro: privacidade

O bot manda **só o que cada parte fez, de forma genérica** ("pesquisou", "calculou a simulação", "conferiu os documentos").

**Nunca** manda texto de conversa, nome de pessoa, telefone, CPF, valor, nome de grupo nem nada que identifique alguém. O mundo corta os rótulos em 40 caracteres e mascara chaves, mas **a responsabilidade é do bot**.

## 1. Olá: apresenta o bot (e é o sinal de vida)

`POST /api/bots/ola`

```json
{
  "bot": "financeiro",
  "nome": "Financeiro",
  "cor": "#2563eb",
  "visivel": "dono",
  "robos": [
    { "id": "atendimento", "nome": "Clara", "look": "f", "funcao": "Atendente", "objeto": "balao" },
    { "id": "pre-analise", "nome": "Otávio", "look": "m", "funcao": "Analista de crédito", "objeto": "calculadora", "cor": "#16a34a" }
  ]
}
```

| Campo | Regra |
|---|---|
| `bot` | Slug do bot: letras minúsculas, números e hífen (`geralt`, `financeiro`). `bspa` é reservado. |
| `nome` | Nome do botão e do prédio (até 30 letras). |
| `cor` | Cor do bot em hex (`#2563eb`). |
| `visivel` | `dono` (padrão: só o dono vê, use para bots de cliente) ou `publico` (visitantes também veem). |
| `robos` | De 1 a 40 partes. |
| `robos[].id` | Slug da parte, único no bot. |
| `robos[].nome` | Nome do robô (até 24 letras). Se outro robô do mundo já usa o nome, este vira "Nome 2". |
| `robos[].look` | `f` ou `m` (padrão `m`). Define, por exemplo, biquíni ou bermuda na piscina. |
| `robos[].funcao` | O que a parte faz (até 40 letras). |
| `robos[].cor` | Opcional: cor própria do robô. Sem ela, usa a do bot. |
| `robos[].objeto` | Opcional: o objeto que o robô segura (lista abaixo). |

**Mande o olá ao ligar e depois a cada 60 segundos.** Sem olá nem evento por **3 minutos**, o mundo considera o bot desligado:
- os robôs saem;
- o prédio some;
- o botão fica cinza.

O próximo olá liga tudo de novo, com os mesmos nomes.

Se a turma mudar (uma parte nova, uma parte que saiu), basta mandar o olá com a lista nova.

**Objetos:** `antena`, `cartoes`, `claquete`, `seta`, `balao`, `coracao`, `livro`, `lupa`, `carimbo`, `lousa`, `cubo_luz`, `prancheta`, `microfone`, `lua`, `fichario`, `caderninho`, `calculadora`, `pasta`, `envelope`, `cofre`, `grafico`, `engrenagem`, `escudo`, `fone`, `chave`, `relogio`, `nenhum`.

## 2. Evento: o que uma parte está fazendo

`POST /api/bots/evento`

```json
{ "bot": "financeiro", "robo": "pre-analise", "evento": "trabalhando", "rotulo": "calculou a simulação" }
```

| `evento` | Efeito no mundo |
|---|---|
| `trabalhando` | O robô vai para o posto e trabalha. Sem novo evento em 20 segundos, volta a ficar parado sozinho. |
| `parado` | O robô termina e fica livre para ir ao parque. |
| `erro` | Aparece um aviso de erro no robô ("deu erro" ou o `rotulo`), e ele fica parado. |

O `rotulo` é opcional, até 80 caracteres (o mundo mostra 40).

**Cada evento também conta como sinal de vida.**

## Respostas

- `200 {"ok": true}`: deu certo.
- `400 {"error": "..."}`: dado inválido, evento antes do olá ou robô desconhecido. O erro diz o que corrigir.
- `403`: a chamada não veio do próprio computador.
- `404`: o conector está desligado (`HABBLAUD_BOTS=0`).

## Dicas para quem implementa no bot

- **O mundo é opcional.** Se ele estiver desligado, o bot ignora o erro e segue a vida. Nunca deixe o atendimento esperar pelo mundo: use timeout curto (1 ou 2 segundos) e não tente de novo.
- Mande o evento no **começo** de cada passo. Mande o `parado` no fim, se for fácil.
- Use rótulos fixos por parte (um dicionário no código), nunca o texto da conversa.

## Geralt

O Geralt **não usa o conector**: o mundo tem um adaptador (`server/bots/geralt.ts`) que lê o servidor público dele (`http://127.0.0.1:8765/p/robos/...`). Esse servidor já é anônimo, então nada no bot precisou mudar.

- `HABBLAUD_GERALT=0` desliga o adaptador.
- `HABBLAUD_GERALT_URL` troca o endereço.
