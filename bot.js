// Бот: ищет взятия (особенно короля), не подставляет фигуры, покупает армию, строит пешки, бежит от обвала.
import * as E from './public/engine.js';

export function botAction(S, id, rnd = Math.random) {
  const p = E.player(S, id), cfg = S.cfg;
  if (S.minePend && S.minePend.pid === id) {   // стоим на мине: подставить самую дешёвую соседнюю фигуру, если она дешевле
    const on = S.pieces.find(o => o.id === S.minePend.piece), opts = S.minePend.opts.map(i => S.pieces.find(o => o.id === i)).filter(Boolean).sort((a, b) => E.VALUE[a.kind] - E.VALUE[b.kind]);
    return { type: 'mineswap', with: on && opts[0] && E.VALUE[opts[0].kind] < E.VALUE[on.kind] ? opts[0].id : null };
  }
  const mine = E.piecesOf(S, id);
  const warned = S.warn.map(w => w.ring);
  const foe = o => !E.ally(S, o, id);
  const hm = S.heli && S.heli.mark;
  const danger = (x, y) => warned.some(r => E.ringOf(S, x, y) <= r) || E.inStrike(S, x, y) || (S.meteors || []).some(m => m.x === x && m.y === y && m.at <= S.round + 1) || (hm && Math.abs(hm[0] - x) <= 1 && Math.abs(hm[1] - y) <= 1) || (S.fire && S.fire.mark && S.fire.mark[0] === x && S.fire.mark[1] === y);
  const urgent = (x, y) => S.warn.some(w => E.ringOf(S, x, y) <= w.ring && w.dropRound - S.round <= 2);
  // клетки, которые бьют враги
  const attacked = new Set();
  for (const o of S.pieces) if (foe(o.owner)) for (const [x, y] of E.legalMoves(S, o)) attacked.add(x + ',' + y);
  const enemyKings = S.pieces.filter(o => o.kind === 0 && foe(o.owner));
  const dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const king = E.kingOf(S, id);
  const kingNow0 = () => E.kingOf(S, id);

  let best = { type: 'pass' }, bs = -5;
  const BUILD_T = ['build', 'house', 'silo', 'mortar', 'aa', 'bag', 'tower', 'lab', 'barracks', 'mine', 'turret', 'mg', 'wire', 'flamer', 'depot', 'forge'];
  const consider = (a, s) => {
    if (S.together && BUILD_T.includes(a.type)) { const k = E.kingOf(S, id); if (k && Math.max(Math.abs(k.x - a.x), Math.abs(k.y - a.y)) <= 1) s -= 30; }   // не замуровывать своего короля
    s += rnd() * 3; if (s > bs) { bs = s; best = a; } };
  const onPadXY = (x, y) => S.evac && Math.max(Math.abs(x - S.evac.x), Math.abs(y - S.evac.y)) <= 1;

  const zs = (S.monsters || []).filter(m => m.kind === 'zombie' || m.kind === 'bear');
  if (S.together && p.king) {   // вместе против орды: вернуть союзника, ставить турели и пулемёт
    const dead = S.players.find(q => !q.alive && q.cause !== 'left');
    if (dead && p.blocks >= cfg.reviveCost) consider({ type: 'revive', id: dead.id }, 80);
    for (const [type, score] of [['mg', 44], ['turret', 40]]) if (E.canStruct(S, id, type) && E.countOf(S, id, type) < (type === 'mg' ? 2 : 4)) { const t = E.targetsFor(S, id, type).filter(([x, y]) => !kingNow0() || dist({ x, y }, kingNow0()) > 1); if (!t.length) continue; t.sort((a, b) => dist({ x: a[0], y: a[1] }, S.fort) - dist({ x: b[0], y: b[1] }, S.fort)); const [x, y] = t[Math.floor(rnd() * Math.min(4, t.length))]; consider({ type, x, y }, score - E.countOf(S, id, type) * 4); }
    if (p.blocks >= cfg.ztReloadCost) for (const g of S.structs || []) if (E.canReload(S, id, g) && g.ammo <= 2) consider({ type: 'reload', st: g.id }, 55);
    const near = (t, d) => t.filter(([x, y]) => dist({ x, y }, S.fort) <= d);
    const put = (type, score, d = 3) => { if (!E.canStruct(S, id, type)) return; const t = near(E.targetsFor(S, id, type), d).filter(([x, y]) => !kingNow0() || dist({ x, y }, kingNow0()) > 1); if (t.length) { const [x, y] = t[Math.floor(rnd() * t.length)]; consider({ type, x, y }, score); } };
    if (E.countOf(S, id, 'flamer') < 1) put('flamer', 42);
    if (E.structsOf(S, id, 'turret').length + E.structsOf(S, id, 'mg').length >= 2 && E.countOf(S, id, 'depot') < 1) put('depot', 36);
    if (S.round >= 3 && E.countOf(S, id, 'wire') < 3 && p.blocks >= 40) put('wire', 26, 4);
    for (const c of (S.structs || []).filter(o => o.type === 'car')) {   // машины: починить, сесть, ехать к зомби
      if (c.broken && (S.parts || 0) >= cfg.carParts[c.car] && mine.some(o => dist(o, c) === 1)) consider({ type: 'car_fix', car: c.id }, 46);
      if (!c.broken && !c.crew) { const d = mine.find(o => o.kind !== 0 && dist(o, c) === 1); if (d) consider({ type: 'car_in', car: c.id, piece: d.id }, 40); }
      if (c.crew && c.crew.owner === id) {
        if (c.fuel <= 0 && p.blocks >= cfg.refuelCost) consider({ type: 'refuel', car: c.id }, 35);
        const zz = zs.filter(z => z.kind === 'zombie'); if (zz.length) { const t = zz.reduce((a, b) => (dist(a, c) < dist(b, c) ? a : b)); for (const [x, y] of E.carMoves(S, c)) consider({ type: 'drive', car: c.id, x, y }, 20 + (dist(c, t) - dist({ x, y }, t)) * 4); }
      }
    }
    if ((S.parts || 0) >= cfg.upParts) for (const g of S.structs || []) if (E.ally(S, g.owner, id) && E.UPGRADES[g.type] && !g.up) { const ks = Object.keys(E.UPGRADES[g.type]); consider({ type: 'upgrade', st: g.id, path: ks[Math.floor(rnd() * ks.length)] }, 50); break; }
    if (E.countOf(S, id, 'forge') < 1 && (S.parts || 0) >= 1 && p.blocks >= 60) put('forge', 24);
    if ((S.parts || 0) >= cfg.armorParts) for (const f of (S.structs || []).filter(o => o.type === 'forge' && E.ally(S, o.owner, id))) for (const pc of mine) if (!pc.armor && dist(pc, f) === 1) consider({ type: 'armor', forge: f.id, piece: pc.id }, pc.kind === 0 ? 48 : 30);
  }
  const zombieNear = (x, y) => zs.filter(z => { if (z.x === x && z.y === y) return false; const dx = Math.abs(z.x - x), dy = Math.abs(z.y - y);
    if (S.together) return z.zt === 'jumper' ? (dx === 1 && dy === 2) || (dx === 2 && dy === 1) : z.zt !== 'spitter' && Math.max(dx, dy) <= 1;
    return Math.max(dx, dy) <= (z.kind === 'bear' || z.z === 5 ? 1 : 2); }).length;
  for (const pc of mine) {
    const val = E.VALUE[pc.kind];
    const hereAtt = attacked.has(pc.x + ',' + pc.y);
    for (const [x, y, cap] of E.legalMoves(S, pc)) {
      if (cap && S.together && E.shieldBlocks(E.zombieAt(S, x, y), pc.x, pc.y)) continue;   // в щит не бьём
      let s = 0;
      if (cap) {
        const t = E.pieceAt(S, x, y), w = t ? null : E.pawnAt(S, x, y), st = E.structAt(S, x, y);
        if (st) s += st.type === 'silo' ? 30 : 16;
        if (t) s += t.kind === 0 ? (E.player(S, t.owner).king ? 1000 : 20) : E.VALUE[t.kind] * 12;
        if (w) s += 8 + w.level * 3;
        { const zm = E.zombieAt(S, x, y); if (zm) s += (zm.kind === 'bear' ? 45 : zm.kind === 'boar' ? 35 : 28) + (pc.kind === 0 ? 10 : 0); }   // зомби бить выгодно и безопасно
      }
      if (S.together) {
        if (pc.kind !== 0 && S.evac && S.round >= S.evac.at - 4) s += (onPadXY(pc.x, pc.y) ? 60 : 0) - (onPadXY(x, y) ? 80 : 0);   // площадку — королям
        if (pc.kind === 0 && S.evac && S.round >= S.evac.at - 3) s += (dist(pc, S.evac) - dist({ x, y }, S.evac)) * 40 + (dist({ x, y }, S.evac) <= 1 ? 200 : dist(pc, S.evac) <= 1 ? -300 : 0);   // эвакуация: королю на площадку
        else if (pc.kind === 0 && S.fort) s += (dist(pc, S.fort) - dist({ x, y }, S.fort)) * 3;   // королю безопаснее у крепости
        const zm = cap && E.zombieAt(S, x, y); if (zm) s += 40;
        if (zm) s += zm.zt === 'boom' ? -val * 14 - 40 : zm.zt === 'boss' ? 30 : zm.zt === 'mute' ? 15 : 0;
        const zz = zs.filter(z => z.kind === 'zombie');
        if (pc.kind !== 0 && zz.length) { const t = zz.reduce((a, b) => (dist(a, S.fort) < dist(b, S.fort) ? a : b)); s += (dist(pc, t) - dist({ x, y }, t)) * 2; }
      }
      // зомби рядом — укусят: особенно бережём короля
      const zr = zombieNear(x, y); if (zr && !(cap && E.zombieAt(S, x, y) && zr === 1)) s -= (pc.kind === 0 ? 60 : val * 6) * zr;
      const zh = zombieNear(pc.x, pc.y); if (zh && !zr) s += (pc.kind === 0 ? 50 : val * 5);
      if (attacked.has(x + ',' + y)) s -= val * 10;
      if (hereAtt && !attacked.has(x + ',' + y)) s += val * 9;
      if (danger(x, y)) s -= 400;
      if (danger(pc.x, pc.y) && !danger(x, y)) s += 120 + (urgent(pc.x, pc.y) ? val * 15 : 0);
      s += E.ringOf(S, x, y) * (S.warn.length ? 2 : 0.2);
      if (pc.kind !== 0 && enemyKings.length) {
        const k = enemyKings.reduce((a, b) => (dist(a, pc) < dist(b, pc) ? a : b));
        s += (dist(pc, k) - dist({ x, y }, k)) * 1.2;
      } else if (pc.kind !== 0) s += (E.ringOf(S, x, y) - E.ringOf(S, pc.x, pc.y)) * 0.8;   // никого не видно — идём к центру
      if (pc.kind === 0 && !cap) s -= 3;   // король без нужды не гуляет
      // города: подтягиваем фигуры к чужим и ничьим городам
      if (pc.kind !== 0 && (S.cities || []).length) {
        const cs = S.cities.filter(c => c.owner !== id && S.cells[c.y * S.size + c.x]);
        if (cs.length) { const c = cs.reduce((a, b) => (dist(a, pc) < dist(b, pc) ? a : b)); if (dist(pc, c) <= 7) s += (dist(pc, c) - dist({ x, y }, c)) * 1.0 + (dist({ x, y }, c) <= 1 ? 4 : 0); }
      }
      for (const l of S.loot || []) { if (l.x === x && l.y === y) s += 30; else if (pc.kind !== 0 && dist(pc, l) <= 5) s += (dist(pc, l) - dist({ x, y }, l)) * 2; }
      // аирдроп: лежащий ящик забираем, к падающему подтягиваемся
      for (const d of S.drops || []) {
        if (d.landed && d.x === x && d.y === y) s += 45;
        else if (pc.kind !== 0 && dist(pc, d) <= 6) s += (dist(pc, d) - dist({ x, y }, d)) * (d.landed ? 2.5 : 0.8);
      }
      consider({ type: 'move', piece: pc.id, x, y }, s);
    }
  }
  if (p.king) {
    const safe = ([x, y]) => !attacked.has(x + ',' + y) && !danger(x, y);
    const have = k => mine.filter(o => o.kind === k).length;
    const kingNow = E.kingOf(S, id);
    const threat = kingNow && S.pieces.some(o => foe(o.owner) && o.kind !== 0 && dist(o, kingNow) <= 4);
    // цель накоплений: сначала ферзь, потом ладьи, потом слоны
    const goal = S.together ? (have(2) < 2 ? 2 : have(3) < 1 ? 3 : have(4) < 1 ? 4 : 1) : have(4) < 1 ? 4 : have(3) < 2 ? 3 : have(2) < 2 ? 2 : 1;
    const bt = E.buyTargets(S, id).filter(safe);
    if (bt.length && mine.length < cfg.maxPieces) {
      const spot = bt[Math.floor(rnd() * bt.length)];
      if (p.blocks >= cfg.buy[goal]) consider({ type: 'buy', kind: goal, x: spot[0], y: spot[1] }, 45 + goal * 5);
      else if (threat && have(1) + have(2) < 2) {
        const k = p.blocks >= cfg.buy[2] ? 2 : p.blocks >= cfg.buy[1] ? 1 : 0;
        if (k) consider({ type: 'buy', kind: k, x: spot[0], y: spot[1] }, 38);
      }
    }
    // дешёвые пешки в начале партии
    if (bt.length && mine.length < cfg.maxPieces - 1 && S.round <= 6 && have(5) < 2 && p.blocks >= cfg.buy[5] && p.blocks < cfg.buy[goal]) { const spot = bt[Math.floor(rnd() * bt.length)]; consider({ type: 'buy', kind: 5, x: spot[0], y: spot[1] }, 22); }
    // дом, когда фермы упёрлись в лимит
    if (E.pawnsOf(S, id).length >= E.farmCap(S, id) && E.canStruct(S, id, 'house') && p.blocks >= cfg.houseCost + 10) { const ht = E.buildTargets(S, id).filter(safe); if (ht.length) { const [x, y] = ht[Math.floor(rnd() * ht.length)]; consider({ type: 'house', x, y }, 21); } }
    // экономика: фермы, пока их меньше трёх, и только если это не съедает накопления надолго
    if (E.pawnsOf(S, id).length < 3 && p.blocks >= cfg.pawnCost && p.blocks < cfg.buy[goal]) {
      const pt = E.targetsFor(S, id, 'build').filter(safe).filter(([x, y]) => E.ringOf(S, x, y) > S.nextRing + 1);
      if (pt.length) { const [x, y] = pt[Math.floor(rnd() * pt.length)]; consider({ type: 'build', x, y }, 24); }
    }
    const up = E.pawnsOf(S, id).filter(w => w.level < 4 && p.blocks >= E.pawnUpCost(S, w) && (w.level < 3 || p.blocks - E.pawnUpCost(S, w) >= cfg.buy[goal] / 2));
    if (up.length && S.round < 14) consider({ type: 'upgrade_pawn', pawn: up[0].id }, 18);
  }
  // ракеты: залп по видимому вражескому королю
  for (const silo of [...E.structsOf(S, id, 'silo'), ...E.structsOf(S, id, 'mortar')]) {
    if (!E.siloReady(S, silo)) continue;
    if (silo.type === 'mortar' && (S.strikes || []).some(o => o.silo === silo.id)) continue;
    for (const k of enemyKings) {
      if (!E.inRange(S, silo, k.x, k.y)) continue;
      const own = S.pieces.filter(o => E.ally(S, o.owner, id) && Math.abs(o.x - k.x) <= 1 && Math.abs(o.y - k.y) <= 1).length;
      const ownC = silo.type === 'mortar' ? S.pieces.filter(o => E.ally(S, o.owner, id) && Math.abs(o.x - k.x) + Math.abs(o.y - k.y) <= 1).length : own;
      consider({ type: 'launch', silo: silo.id, x: k.x, y: k.y }, (silo.type === 'mortar' ? 60 : 70) - ownC * 40);
    }
  }
  if (p.king && S.round >= 4) {
    const spots = E.buildTargets(S, id).filter(([x, y]) => !attacked.has(x + ',' + y) && !danger(x, y));
    const pick = () => spots[Math.floor(rnd() * spots.length)];
    if (spots.length && E.canStruct(S, id, 'silo') && mine.length >= 3) { const [x, y] = pick(); consider({ type: 'silo', x, y }, 34); }
    if (spots.length && E.canStruct(S, id, 'mortar') && mine.length >= 3 && S.round >= 6) { const [x, y] = pick(); consider({ type: 'mortar', x, y }, 22); }
    if (spots.length && E.canStruct(S, id, 'bag') && p.blocks >= S.cfg.bagCost + 25 && S.round >= 6) { const [x, y] = pick(); consider({ type: 'bag', x, y }, 30); }
    const enemySilo = (S.structs || []).some(o => (o.type === 'silo' || o.type === 'mortar') && foe(o.owner));
    if (spots.length && E.canStruct(S, id, 'aa') && (enemySilo || (S.strikes || []).length) && E.structsOf(S, id, 'aa').length < 1) { const [x, y] = pick(); consider({ type: 'aa', x, y }, 72); }
  }
  // новые постройки: судно, банк и вклад, башня, мина, казарма
  if (p.king && S.round >= 3) {
    const place = (type, score, filter = () => true) => {
      if (!E.canStruct(S, id, type)) return;
      const t = E.targetsFor(S, id, type).filter(([x, y]) => !danger(x, y)).filter(filter);
      if (t.length) { const [x, y] = t[Math.floor(rnd() * t.length)]; consider({ type, x, y }, score); }
    };
    if ((S.fish || []).length) place('boat', 22);
    if (S.round >= 4) place('lab', 17);
    if (kingNow0()) place('tower', 20, ([x, y]) => dist({ x, y }, kingNow0()) <= 2);
    if (S.pieces.some(o => foe(o.owner) && kingNow0() && dist(o, kingNow0()) <= 5)) place('mine', 24);
    if (S.round >= 5) place('barracks', 19);
  }
  // суда плывут к свободной рыбной точке
  for (const b of E.boatsOf(S, id)) {
    if (E.fishAt(S, b.x, b.y)) continue;
    const spots = (S.fish || []).filter(([fx, fy]) => !(S.boats || []).some(o => o !== b && o.x === fx && o.y === fy));
    if (!spots.length) continue;
    const dd = (x, y) => Math.min(...spots.map(([fx, fy]) => Math.max(Math.abs(fx - x), Math.abs(fy - y))));
    const here = dd(b.x, b.y);
    for (const [x, y] of E.boatMoves(S, b)) { const d = dd(x, y); if (d < here) consider({ type: 'boat_move', boat: b.id, x, y }, 14 + (d === 0 ? 10 : 0)); }
  }
  void king;
  return best;
}

/** Что бот хочет исследовать в лаборатории (бесплатное действие перед ходом), или null. */
export function botResearch(S, id) {
  const p = E.player(S, id); if (!p || p.research || !E.structsOf(S, id, 'lab').length) return null;
  const has = k => (p.tech || {})[k], R = S.cfg.research;
  const order = ['fert', 'art', 'acad', 'amph'].filter(k => !has(k) && p.blocks >= R[k][0] + 15);
  if (order.includes('art') && !E.structsOf(S, id, 'silo').length && !E.structsOf(S, id, 'mortar').length) order.splice(order.indexOf('art'), 1);
  if (order.includes('acad') && !E.structsOf(S, id, 'barracks').length) order.splice(order.indexOf('acad'), 1);
  return order[0] || null;
}
