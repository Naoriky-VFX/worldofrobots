// Temas de sala (puros): tons médios para destacar o contorno sob luz noturna. Sementes consecutivas (slots vizinhos)
// recebem temas diferentes; a ordem da lista alterna famílias de cor de propósito.
import type { RoomTheme } from './api';

const THEMES: readonly RoomTheme[] = [
  { carpet: '#55819C', carpet2: '#466F8B', wall: { base: '#699DB8', trim: '#304F70', pattern: 'plain' }, accent: '#36CDBF', deskVariant: 'white', chairVariant: 'blue' },
  { carpet: '#AD786F', carpet2: '#9E6561', wall: { base: '#F0AF8D', trim: '#924F53', pattern: 'stripes' }, accent: '#F58A49', deskVariant: 'wood', chairVariant: 'black' },
  { carpet: '#519184', carpet2: '#457A79', wall: { base: '#8BC8AD', trim: '#366065', pattern: 'wood_panel' }, accent: '#1BBD92', deskVariant: 'wood', chairVariant: 'green' },
  { carpet: '#7867A2', carpet2: '#675A8F', wall: { base: '#AB9BDD', trim: '#4E427D', pattern: 'plain' }, accent: '#9C72FF', deskVariant: 'white', chairVariant: 'gray' },
  { carpet: '#98677B', carpet2: '#87546D', wall: { base: '#D49295', trim: '#753F59', pattern: 'plain' }, accent: '#FF626D', deskVariant: 'wood', chairVariant: 'red' },
  { carpet: '#50949F', carpet2: '#457C90', wall: { base: '#85C8CB', trim: '#365674', pattern: 'stripes' }, accent: '#27BBE0', deskVariant: 'white', chairVariant: 'green' },
  { carpet: '#5A728D', carpet2: '#4F6380', wall: { base: '#91A3C4', trim: '#384764', pattern: 'brick' }, accent: '#F7AD43', deskVariant: 'dark', chairVariant: 'black' },
  { carpet: '#946585', carpet2: '#805475', wall: { base: '#C687B6', trim: '#653D75', pattern: 'stripes' }, accent: '#F5579C', deskVariant: 'white', chairVariant: 'black' },
  { carpet: '#507AAA', carpet2: '#436B99', wall: { base: '#83ABE0', trim: '#2B5287', pattern: 'wood_panel' }, accent: '#5385EB', deskVariant: 'wood', chairVariant: 'blue' },
  { carpet: '#89707A', carpet2: '#745A6C', wall: { base: '#C0968A', trim: '#683D55', pattern: 'wood_panel' }, accent: '#DE804A', deskVariant: 'dark', chairVariant: 'gray' },
];

export const THEME_COUNT = THEMES.length;

export function roomTheme(seed: number): RoomTheme {
  const n = THEMES.length;
  const t = THEMES[((Math.floor(seed) % n) + n) % n];
  return { ...t, wall: { ...t.wall } };
}
