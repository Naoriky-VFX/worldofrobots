// (Mundo dos Robôs) Monta os 3 temas da Cidade Viva para o aplicativo: roda os montadores do GPT (montar.cjs e
// montar-cartoon.cjs) com a conversão de TypeScript do ts-node.cjs e copia as páginas para client/public/cidade/,
// (a cópia em cidade/ fica para os testes do GPT; as duas estão no .gitignore), de onde o Vite as leva para dist/client/cidade/ (servidas pelo próprio servidor, na mesma origem do /api/stream).
//
//   node cidade/montar-app.cjs      (também roda no `npm run build`)
//
// O código da cidade é do GPT (cidade/src, cidade/cartoon...); o que é do aplicativo fica em cidade/src/15-z-ponte.js.
'use strict';
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const raiz = __dirname;
const destino = path.join(raiz, '..', 'client', 'public', 'cidade');
const rodar = (arquivo) =>
  execFileSync(process.execPath, ['--no-warnings', '-r', path.join(raiz, 'ts-node.cjs'), path.join(raiz, arquivo)], { cwd: raiz, stdio: ['ignore', 'pipe', 'inherit'] }).toString().trim();

const saida = [rodar('montar.cjs'), rodar('montar-cartoon.cjs')].join('\n');
fs.mkdirSync(destino, { recursive: true });
const temas = { '2D': 'Cidade-Viva-2D.html', '3D': 'Cidade-Viva-3D.html', Cartoon: 'Cidade-Viva-2D-Cartoon-HD.html' };
for (const nome of Object.values(temas)) {
  fs.copyFileSync(path.join(raiz, nome), path.join(destino, nome));
}
console.log(saida.split('\n').map((l) => 'cidade: ' + l).join('\n'));
