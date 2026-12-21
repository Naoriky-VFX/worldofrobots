// (Mundo dos Robôs) Conversão do TypeScript da arte para os montadores do GPT (montar.cjs e traduzir.cjs).
//
// Eles usam stripTypeScriptTypes(code, {mode: 'transform'}), que só existe no Node 24. No Node 26 o modo é só 'strip',
// que não aceita "parameter properties" (constructor(readonly w: number)) da arte. Aqui, quando o modo do Node falha,
// a conversão passa pelo esbuild (já é dependência do projeto) e as exportações voltam ao formato que os montadores
// leem ("export function x", "export const y"). Carregue com `node -r ./cidade/ts-node.cjs`.
'use strict';
const mod = require('node:module');
const original = mod.stripTypeScriptTypes;

function peloEsbuild(code) {
  const esbuild = require('esbuild');
  let out = esbuild.transformSync(code, { loader: 'ts', format: 'esm', target: 'es2022' }).code;
  const lista = /^export\s*\{([^}]*)\};?\s*$/m.exec(out);
  if (lista) {
    out = out.replace(lista[0], '');
    for (const nome of lista[1].split(',').map((s) => s.trim()).filter(Boolean)) {
      if (/\sas\s/.test(nome)) throw new Error('cidade/ts-node: export renomeado não suportado: ' + nome);
      const re = new RegExp('^(async function|function|class|const|let|var) ' + nome + '(?![\\w$])', 'm');
      if (!re.test(out)) throw new Error('cidade/ts-node: export não achado: ' + nome);
      out = out.replace(re, (m) => 'export ' + m.replace(/^var /, 'let '));
    }
  }
  return out;
}

mod.stripTypeScriptTypes = (code, opcoes) => {
  if (original) {
    try {
      return original(code, opcoes);
    } catch (err) {
      if (err?.code !== 'ERR_INVALID_ARG_VALUE' && err?.code !== 'ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX') throw err;
    }
  }
  return peloEsbuild(code);
};
