// Зомби режима «Зомби вместе» — шахматные фигуры своего цвета: тип видно по форме и цвету.
import { pieceSVG, PIECE_KEYS } from './pieces.js';
export const ZKIND = { walker: 5, brute: 3, boom: 1, mute: 2, shield: 3, jumper: 1, digger: 5, spitter: 2, fat: 0, boss: 4, ram: 3, mother: 4 };
export const ZCOL = { walker: '#5f8a3a', brute: '#8a6a3a', boom: '#d0662a', mute: '#8a5ac0', shield: '#6f8fa8', jumper: '#2fb8a0', digger: '#c9a227', spitter: '#a6d61a', fat: '#c98a9a', boss: '#b03434', ram: '#7a1f1f', mother: '#9a2a8a', nest: '#7f9a4a' };
export const zombieSVG = zt => zt === 'nest' ? pieceSVG('nest', ZCOL.nest) : pieceSVG(PIECE_KEYS[ZKIND[zt] ?? 5], ZCOL[zt] || ZCOL.walker);
