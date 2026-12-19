// Случайные карты в случайные цели: проверка, что движок не падает и инварианты держатся
import * as E from '../public/engine.js';
import { botAction } from '../bot.js';
const N = +process.argv[2] || 30; let bad = 0, played = {}, errs = {};
for (let g = 0; g < N; g++) {
  const np = 2 + (g % 5);
  const S = E.newGame(Array.from({ length: np }, (_, i) => ({ id: 'p' + i, name: 'n' + i, color: '#fff' })), { cards: 8, chaos: g % 3 === 0, zombie: g % 4 === 1 }, 100 + g);
  let k = 0;
  while (!S.over && k++ < 1500) {
    const p = E.current(S);
    // карты: до 2 за ход
    for (let t = 0; t < 2 && p.cards.length && Math.random() < 0.6; t++) {
      const idx = Math.floor(Math.random() * p.cards.length), key = p.cards[idx];
      const tg = E.cardTargets(S, p.id, key);
      const a = { idx };
      if (tg) { if (!tg.length) continue; [a.x, a.y] = tg[Math.floor(Math.random() * tg.length)]; }
      if (E.CARDS[key].t === 'portal') { const t2 = E.cardTargets(S, p.id, key, [a.x, a.y]); if (!t2.length) continue; [a.x2, a.y2] = t2[Math.floor(Math.random() * t2.length)]; }
      let r; try { r = E.playCard(S, p.id, a); } catch (e) { bad++; console.log('THROW', key, e.stack.split('\n').slice(0, 3).join(' | ')); break; }
      if (r.ok) played[key] = (played[key] || 0) + 1; else errs[r.err] = (errs[r.err] || 0) + 1;
      if (S.over) break;
    }
    if (S.over) break;
    let r; try { r = E.act(S, p.id, botAction(E.viewFor(S, p.id), p.id, Math.random)); } catch (e) { bad++; console.log('ACT THROW', e.stack.split('\n').slice(0, 3).join(' | ')); break; }
    if (!r.ok) { const r2 = E.act(S, p.id, { type: 'pass' }); if (!r2.ok) { bad++; break; } }
    // инварианты
    const occ = new Map();
    for (const o of [...S.pieces, ...S.pawns, ...S.monsters]) { const key = o.y * S.size + o.x; if (!S.over && occ.has(key) && !(S.pieces.includes(o) && S.boats?.some(b => b.x === o.x && b.y === o.y))) { bad++; if (bad < 8) console.log('OVERLAP', S.pieces.includes(o) ? 'piece' : S.pawns.includes(o) ? 'pawn' : o.kind, occ.get(key), o.x, o.y); } occ.set(key, S.pieces.includes(o) ? 'piece' : o.kind || 'pawn'); }
  }
}
console.log({ bad, played, errs });
