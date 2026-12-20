# Escritório BSPA (robozinhos)

## Iniciar no Windows
Extraia o ZIP inteiro. Com Node.js 22.12 ou superior instalado, abra INICIAR-BSPA.cmd. Mantenha a janela aberta e visite http://127.0.0.1:4747. Ctrl+C encerra o servidor. Se a porta já estiver ocupada, escolha outra com HABBLAUD_PORT. O programa original pode detectar sessões locais das ferramentas compatíveis. Consulte README.pt-BR.md para configurações e privacidade.

## Conectar o BSPA
O escritório acompanha sessões reais. O BSPA precisa emitir eventos para tarefas que não aparecem nos coletores nativos. No diretório extraído, em outro terminal, substitua a pasta e os identificadores abaixo pelos dados da tarefa. Não envie credenciais. Use um ID por agente e mantenha a equipe e a pasta durante toda a sessão.

    node scripts/bspa.mjs lider projeto01 start --cwd "D:\MeuProjeto" --title "Coordenação"
    node scripts/bspa.mjs t2 front01 start --cwd "D:\MeuProjeto" --title "Interface"
    node scripts/bspa.mjs t2 front01 activity --cwd "D:\MeuProjeto" --kind test --text "Validando interface"
    node scripts/bspa.mjs t2 front01 idle --cwd "D:\MeuProjeto"
    node scripts/bspa.mjs t2 front01 end --cwd "D:\MeuProjeto"
    node scripts/bspa.mjs lider projeto01 end --cwd "D:\MeuProjeto"

Para automatizar, faça o orquestrador executar esses comandos nos pontos de início, atividade, espera (waiting --text), pausa e fim. Há também a API POST /api/external/events documentada no README.pt-BR.md. O envio é local e unidirecional. Agentes externos não fornecem histórico de tokens ou terminal. Evite duplicar uma sessão já detectada.

## Personagens
lider • laranja #F2A65A, estrela. Padrão para Claude.
t2 • verde-água #5FD3B0, visor. Padrão para Codex.
t3 • roxo #A98BFF, antena suspensa. Padrão para OpenCode e Grok.
aux • cinza-azulado #9DB3C6, cabeça reduzida. Padrão para subagentes.
Olhos #60F5FF, brilho #EBFFFF, visor #102335, estrela #FFDE79. Contornos e sombras seguem o motor original. O editor de aparência original permanece, mas os robôs usam cores por equipe.

As alas adicionais surgem automaticamente na simulação. No modo completo, o 7º e o 13º agentes ativos abrem novas alas. No individual são três por sala. O painel mantém o agrupamento original do projeto. Não há agentes fictícios na abertura.

## Código e dependências
Fontes originais sob licença MIT. Alterações centrais em client/src/art/character/render.ts e client/src/world/sim/bspa.ts. O arquivo bspa-test.ts testa poses e distribuição. A compilação incluída usa Vite 8.3.5 e Rolldown, fontes de sistema e não inclui o terminal interativo opcional. Para obter Pixelify Sans e suporte ao terminal com as dependências originais, em uma máquina com acesso ao npm execute npm ci e npm run build. O terminal também depende de node-pty compatível. Use npm start após compilar.
