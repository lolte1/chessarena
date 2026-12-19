import * as E from '../public/engine.js';
import { botAction } from '../bot.js';
let games = 0, rounds = 0, bad = 0, causes = {}, acts = {}, draws = 0, maxR = 0, maxPieces = 0;
const N = +process.argv[2] || 300, MODE = process.argv[3] || 'ffa';
for (let k = 0; k < N; k++) {
  const n = MODE === 'ffa' ? 2 + (k % 11) : 2 + (k % 7);
  const opts = MODE === 'ffa' ? {} : { teams: true, rts: MODE === 'rts' };
  const S = E.newGame(Array.from({ length: n }, (_, i) => ({ id: 'p' + i, name: 'n' + i, color: '#fff', team: i % 2 })), opts, 1000 + k);
  E.beginTurn(S, []);
  let guard = 0;
  while (!S.over && guard++ < 5000) {
    const p = E.current(S);
    if (MODE !== 'ffa' && Math.random() < 0.05) { const al = S.players.find(q => q.id !== p.id && E.canGive(S, p.id, q.id)); if (al && p.blocks > 2) { const g = E.give(S, p.id, al.id, 2); if (!g.ok) { bad++; console.log('GIVE', g.err); } acts.give = (acts.give || 0) + 1; } }
    const a = botAction(E.viewFor(S, p.id), p.id, Math.random);
    const r = E.act(S, p.id, a);
    if (!r.ok) { bad++; console.log('BAD', a, r.err); E.act(S, p.id, { type: 'pass' }); continue; }
    acts[a.type] = (acts[a.type] || 0) + 1;
    const seen = new Set(); for (const c of S.cities || []) if (c.owner) acts.cityOwned = (acts.cityOwned || 0) + 1;
    for (const o of [...S.pieces, ...S.pawns, ...S.walls, ...S.structs]) {
      const key = o.x + ',' + o.y;
      const onWater = E.isWater(S, o.x, o.y) && (S.sinking || []).some(k => k.x === o.x && k.y === o.y);
      if (seen.has(key) || (!E.cellOn(S, o.x, o.y) && !onWater) || (!E.player(S, o.owner).alive && !(S.teams && S.pawns.includes(o)))) { bad++; console.log('INV', k, key, o); }
      seen.add(key);
    }
    for (const q of S.players) { if (q.blocks < 0) { bad++; console.log('NEG', q); } if (q.alive && !E.piecesOf(S, q.id).length) { bad++; console.log('ALIVE NO PIECES', k); } if (q.king !== !!E.kingOf(S, q.id)) { bad++; console.log('KING FLAG', k, q); } }
    maxPieces = Math.max(maxPieces, S.pieces.length);
  }
  if (!S.over) { bad++; console.log('NOT OVER', k, n, S.round); }
  games++; rounds += S.round; maxR = Math.max(maxR, S.round); if (!S.winner) draws++;
  for (const p of S.players) if (p.cause) causes[p.cause] = (causes[p.cause] || 0) + 1;
  const places = S.players.map(p => p.place).sort((a, b) => a - b);
  if (S.winner && places[0] !== 1) { bad++; console.log('PLACES', places); }
}
console.log({ games, avgRounds: +(rounds / games).toFixed(1), maxR, draws, bad, causes, acts, maxPieces });
