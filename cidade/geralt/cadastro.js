import { equipe as classicos, postos } from './equipe.js';
import { modelos } from './atlas.js';
export const perfis = [
  'Sociável',
  'Estratégico',
  'Curioso',
  'Brincalhão',
  'Tranquilo',
  'Competitivo',
  'Gentil',
  'Criativo',
];
export const extras = ['Original', 'Antena', 'Fones', 'Flor', 'Óculos', 'Boné', 'Coroa', 'Laço', 'Estrela'];
export const trajes = [
  'Uniforme',
  'Terno',
  'Jaleco',
  'Colete',
  'Esportivo',
  'Explorador',
  'Casaco',
  'Tecnológico',
];
const bases = [
  'percepcao',
  'juiz-horadrim',
  'interpretacao',
  'licoes',
  'iniciativa',
  'pesquisa',
  'reflexao-noturna',
  'fala',
];
export const pronomes = ['Ele', 'Ela', 'Neutro'];
const nomes =
  'Fagner Lara Bento Nina Caio Júlia André Mel Ravi Sofia Ian Helena Tiago Luna Vicente Eva Davi Clara Tom Yara Enzo Lia Felipe Iris Nilo Amora Kai Beatriz Bruno Flora Hugo Isa Otávio Jade Alan Bia Joel Ceci Diego Rita Pedro Aline Artur Ayla Max Diana Léo Mônica Guto Carol Abel Maitê Andréa Heitor Estela Nico Camila Adriano Zoe Henrique Mia Vitor Dora Gustavo Ciro'.split(
    ' ',
  );
const nomesBase = [
  'Ele',
  'Ela',
  'Ele',
  'Ela',
  'Ele',
  'Ela',
  'Ele',
  'Ela',
  'Ele',
  'Ela',
  'Ela',
  'Ele',
  'Ela',
  'Ele',
  'Ela',
];
const normal = (v, max = 48) =>
  typeof v === 'string'
    ? v
        .replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ')
        .trim()
        .slice(0, max)
    : '';
const opcao = (a, x, y) => (a.includes(x) ? x : y);
export const idValido = (v) =>
  typeof v === 'string' &&
  /^[\p{L}\p{N}_][\p{L}\p{N}_.:-]{0,79}$/u.test(v) &&
  !['geralt','__proto__', 'prototype', 'constructor'].includes(v);
export function corNova(i) {
  const h = (i * 137.508 + 151) % 360,
    f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (0.61 - 0.335 * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
        .toString(16)
        .padStart(2, '0');
    };
  return '#' + f(0) + f(8) + f(4);
}
export function criarCadastro(perfisIniciais = []) {
  const equipe = [],
    porId = new Map();
  const formatar = (v, i, antes) => {
    const original = classicos[i],
      id = original?.id || v.id;
    const apelido = nomes[i - 15] || 'Robô ' + (i + 1);
    const nome = normal(v.nome, 22) || antes?.nome || original?.nome || apelido;
    const funcao = normal(v.funcao, 42) || antes?.funcao || original?.funcao || id.replace(/[_-]/g, ' ');
    const cor =
      typeof v.cor === 'string' && /^#[a-f\d]{6}$/i.test(v.cor)
        ? v.cor.toLowerCase()
        : antes?.cor || original?.cor || corNova(i);
    const traje = opcao(trajes, v.traje, antes?.traje || (original ? 'Uniforme' : trajes[1 + (i % 7)]));
    const modelo = traje === 'Uniforme' ? original?.modelo || modelos[0] : bases[trajes.indexOf(traje)];
    const acessorio = opcao(
      extras,
      v.acessorio,
      antes?.acessorio || (original ? 'Original' : extras[1 + (i % 8)]),
    );
    const perfil = opcao(perfis, v.perfil, antes?.perfil || perfis[i % perfis.length]);
    const pronome = opcao(pronomes, v.pronome, antes?.pronome || nomesBase[i] || (i % 2 ? 'Ele' : 'Ela'));
    const descricao =
      normal(v.descricao, 140) || antes?.descricao || original?.descricao || 'Atua no módulo de ' + funcao + '.';
    return {
      ...postos[i],
      id,
      indice: i,
      nome,
      funcao,
      modelo,
      cor,
      corPainel: original?.corPainel || cor,
      traje,
      acessorio,
      perfil,
      pronome,
      descricao,
      rotulo: nome + ' - ' + funcao,
      personalizado: !original || original.cor !== cor || traje !== 'Uniforme' || acessorio !== 'Original',
    };
  };
  function incluir(v, editar = false) {
    if (!v || !idValido(v.id)) throw Error('Use um ID válido, sem espaços, com até 80 caracteres.');
    const antes = porId.get(v.id);
    if (antes && !editar) throw Error('Esse ID já pertence a ' + antes.nome + '.');
    const i = antes?.indice ?? equipe.length;
    if (i >= postos.length) throw Error('Os 80 postos estão ocupados.');
    const robo = formatar(v, i, antes);
    if (antes) Object.assign(antes, robo);
    else {
      equipe.push(robo);
      porId.set(robo.id, robo);
    }
    return porId.get(v.id);
  }
  for (const v of classicos) incluir(v);
  const sincronizar = (dados) => {
    const novos = [],
      ignorados = [];
    const lista = Array.isArray(dados) ? dados : dados?.nos;
    for (const no of Array.isArray(lista) ? lista : []) {
      if (!idValido(no?.id)) {
        ignorados.push(no?.id);
        continue;
      }
      if (porId.has(no.id)) continue;
      if (equipe.length >= 80) {
        ignorados.push(no.id);
        continue;
      }
      const ficha = no.robo || {};
      novos.push(
        incluir({
          ...ficha,
          id: no.id,
          funcao: no.funcao || no.rotulo || no.nome || ficha.funcao || no.id,
          descricao: no.descricao || ficha.descricao,
        }).id,
      );
    }
    return { novos, ignorados };
  };
  const historico = new Set();
  if (!Array.isArray(perfisIniciais) || perfisIniciais.length > 80) throw Error('Lista de perfis inválida.');
  for (const v of perfisIniciais) {
    if (historico.has(v?.id)) throw Error('ID duplicado no cadastro.');
    historico.add(v?.id);
    incluir(v, true);
  }
  function exportar() {
    return equipe.map(({ id, nome, funcao, cor, traje, acessorio, perfil, pronome, descricao }) => ({
      id,
      nome,
      funcao,
      cor,
      traje,
      acessorio,
      perfil,
      pronome,
      descricao,
    }));
  }
  return { equipe, porId, incluir, sincronizar, exportar };
}
