import * as E from '../public/engine.js';
import { botAction, botResearch } from '../bot.js';
let games = 0, rounds = 0, bad = 0, causes = {}, acts = {}, draws = 0, maxR = 0, maxPieces = 0;
const N = +process.argv[2] || 300, MODE = process.argv[3] || 'ffa';
for (let k = 0; k < N; k++) {
  const FFA = MODE === 'ffa' || MODE === 'chaos' || MODE === 'turbo' || MODE === 'zombie' || MODE === 'mini';
  const n = MODE === 'mini' ? 2 + (k % 5) : FFA ? 2 + (k % 11) : 2 + (k % 7);
  const opts = MODE === 'mini' ? { mini: true, chaos: k % 2 === 1 } : MODE === 'zombie' ? { zombie: true } : MODE === 'turbo' ? { turbo: true, chaos: true } : MODE === 'chaos' ? { chaos: true } : MODE === 'ffa' ? {} : { teams: true, rts: MODE === 'rts', chaos: MODE === 'tchaos' };
  const S = E.newGame(Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'n' + i, color: '#fff', team: i % 2 })), opts, 1000 + k);
  E.beginTurn(S, []);
  let guard = 0;
  while (!S.over && guard++ < 5000) {
    const p = E.current(S);
    if (MODE !== 'ffa' && Math.random() < 0.05) { const al = S.players.find(q => q.id !== p.id && E.canGive(S, p.id, q.id)); if (al && p.blocks > 2) { const g = E.give(S, p.id, al.id, 2); if (!g.ok) { bad++; console.log('GIVE', g.err); } acts.give = (acts.give || 0) + 1; } }
    const rk = botResearch(S, p.id); if (rk && E.research(S, p.id, rk).ok) acts['research_' + rk] = (acts['research_' + rk] || 0) + 1;
    const a = botAction(E.viewFor(S, p.id), p.id, Math.random);
    const r = E.act(S, p.id, a);
    if (!r.ok) { bad++; console.log('BAD', a, r.err); E.act(S, p.id, { type: 'pass' }); continue; }
    acts[a.type] = (acts[a.type] || 0) + 1;
    const seen = new Set(); for (const c of S.cities || []) if (c.owner) acts.cityOwned = (acts.cityOwned || 0) + 1;
    for (const o of [...S.pieces, ...S.pawns, ...S.walls, ...S.structs]) {
      const key = o.x + ',' + o.y; if (S.minePend && o.x === S.minePend.x && o.y === S.minePend.y) continue;   // фигура стоит на мине и ждёт решения
      const onWater = E.isWater(S, o.x, o.y) && ((S.sinking || []).some(k => k.x === o.x && k.y === o.y) || (S.pieces.includes(o) && E.carrierOf(S, o)));
      if (seen.has(key) || (!E.cellOn(S, o.x, o.y) && !onWater) || (!E.player(S, o.owner).alive && o.type !== 'mine' && !(S.teams && S.pawns.includes(o)))) { bad++; console.log('INV', k, key, o); }
      seen.add(key);
    }
    for (const q of S.players) { if (q.blocks < 0) { bad++; console.log('NEG', q); } if (q.alive && !E.piecesOf(S, q.id).length) { bad++; console.log('ALIVE NO PIECES', k); } if (q.king !== !!E.kingOf(S, q.id)) { bad++; console.log('KING FLAG', k, q); } }
    if (!S.over) for (const m of S.monsters || []) if (seen.has(m.x + ',' + m.y) || !S.cells[m.y * S.size + m.x]) { bad++; console.log('MON', k, a.type, JSON.stringify(m), 'cell', S.cells[m.y * S.size + m.x], 'obj', JSON.stringify([...S.pieces, ...S.pawns, ...S.walls, ...S.structs].filter(o => o.x === m.x && o.y === m.y)), JSON.stringify(r.events.map(e => e.type))); }
    for (const e of r.events) if (/chaos|meteor|monster|scp|lava|heli|hog|tornado|zombie/.test(e.type)) acts['ev_' + (e.kind && e.type === 'chaos' ? e.kind : e.type)] = (acts['ev_' + (e.kind && e.type === 'chaos' ? e.kind : e.type)] || 0) + 1;
    maxPieces = Math.max(maxPieces, S.pieces.length);
  }
  if (!S.over) { bad++; console.log('NOT OVER', k, n, S.round); }
  games++; rounds += S.round; maxR = Math.max(maxR, S.round); if (!S.winner) draws++;
  for (const p of S.players) if (p.cause) causes[p.cause] = (causes[p.cause] || 0) + 1;
  const places = S.players.map(p => p.place).sort((a, b) => a - b);
  if (S.winner && places[0] !== 1) { bad++; console.log('PLACES', places); }
}
console.log({ games, avgRounds: +(rounds / games).toFixed(1), maxR, draws, bad, causes, acts, maxPieces });
