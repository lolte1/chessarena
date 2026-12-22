// Правила «Шахматной арены» (v2: армия фигур). Общий модуль для сервера и браузера.
// Состояние партии S — обычный JSON-объект.

export const CFG = {
  size: 20, startBlocks: 20, turnIncome: 3,
  buy: [0, 10, 20, 30, 50, 5],       // цена: -, конь, слон, ладья, ферзь, пешка
  maxPieces: 999,                    // армия без ограничений (было 6 вместе с королём)
  pawnCost: 10, pawnUp: [10, 16, 24], pawnIncome: [2, 3, 4, 5], maxPawns: 4,   // «pawns» в состоянии — это фермы
  houseCost: 25, maxHouses: 3, housePawns: 2,                                    // дом: +2 к лимиту ферм
  cityIncome: 5, cityRadius: 2, cityKingDist: 6,                                 // город (один на карте), зона 5×5
  sellsPerTurn: 2, sellShare: 0.5, cardsStart: 0, cardsPerTurn: 2, cardChance: [45, 25, 15, 15], peaReward: 3, wolfReward: 5, creeperReward: 0, smokeRounds: 2, portalRounds: 3, cloneRounds: 3, shieldRounds: 2, holeRounds: 2, hookRange: 5, thorRange: 3,
  boarReward: 5, bearReward: 8, bearFlee: 2, zombieFirst: 6, zombieEvery: 4, zombieMin: 4, zombieReward: 1, chaosEvery: 5, meteorCount: 10, meteorBurn: 2, snailEvery: 2, scpRest: 2, lavaRounds: 3, heliRounds: 5, heliVision: 3, heliSpeed: 3, heliAAChance: 0.5, heliKill: 0.5, tornadoRounds: 3, hogWarn: 1,
  chinookChance: 0.1, chinookTimer: 6, dropFirst: 5, dropEvery: 9, dropFall: 3, dropCoins: 15, dropKinds: [1, 2, 3],   // аирдроп: ящик в зону города
  quarryIncome: 3, quarryRadius: 1, quarryKingDist: 3, quarries: 3,              // шахты (минимум 3), зона 3×3
  pawnReward: 5, kingLootShare: 0.5,
  wallCost: 8, maxWalls: 4, wallHp: 2,  // стены
  lakes: true,                          // озёра, каждый раз разные // награда за взятие
  doomTurns: 2,                      // сколько ходов живут фигуры после гибели короля
  shrink: true, shrinkStartRound: 8, shrinkEvery: 2, warnRounds: 3, minSize: 6,   // доска сужается до 6×6, дальше — пожар
  siloCost: 30, maxSilos: 1, siloRange: 12, siloCooldown: 3, salvo: 4,   // ракетная станция
  mortarCost: 15, maxMortars: 2, mortarCooldown: 1, mortarMiss: 0.2,        // гранатомёт (ключ mortar): 1 снаряд, крест, любая дальность
  layerCost: 35, maxLayers: 1, layerCooldown: 2, layerMines: 4, layerArea: 2,   // миномёт: 4 мины в квадрат 5×5, одна сразу с флажком
  aaCost: 20, maxAA: 999, aaRadius: 2, aaTwoChance: 0.85,                           // пушка ПВО
  bagCost: 50, maxBags: 1, bagsPerGame: 2,                              // спальный мешок
  satCost: 20, maxSats: 1, paraCost: 10, paraFall: 2, paraMax: 4, repairCity: 20, repairQuarry: 15,           // спутник 5G; починка руин                                               // спутник 5G
  towerCost: 35, maxTowers: 3, towerRadius: 2,                         // сторожевая башня
  bankCost: 25, maxBanks: 1, depositTurns: 2,                            // банк (больше не строится)
  labCost: 25, maxLabs: 1, artRange: 6, artSalvo: 5, artMortarMiss: 0.05, sapperReward: 10,   // лаборатория
  research: { amph: [0, 3], art: [0, 3], fert: [0, 3], acad: [0, 3] },   // [цена, своих ходов]: бесплатно, 3 круга, по одному за раз
  deposits: { wood: [15, 25], metal: [30, 42], sulfur: [50, 65] },
  // «Зомби вместе»
  turretCost: 25, maxTurrets: 999, turretRadius: 2, mgCost: 45, maxMGs: 999, mgRange: 5, mgHits: 3,
  wireCost: 8, maxWire: 999, wireHp: 3, flamerCost: 40, maxFlamers: 999, flamerStep: 15, flamerRange: 3, depotCost: 30, maxDepots: 999, forgeCost: 30, maxForges: 1, upParts: 2, armorParts: 1, vetStar: 5, vetPromote: 10,
  ramHp: 8, motherHp: 10, nestReward: 10, nestEvery: 2, nestWaves: [3, 6, 9], evacWait: 4, evacR: 1,
  carParts: { combine: 2, pickup: 2, tank: 3 }, carHp: { combine: 4, pickup: 4, tank: 8 }, carFuel: 5, refuelCost: 15, pickupRange: 3, tankEvery: 2, tankRange: 5,
  ztActions: 2, ztMul: 1.6, ztAmmo: 8, ztReloadCost: 8, ztStructHp: 3, spitRange: 3, turretStep: 10, mgStep: 20, ztCrateRot: 3, ztCrateDist: 7,
  fortHp: 30, ztWaves: 10, ztFirst: 4, ztEvery: 4, ztStartBonus: 30, ztReward: 1, ztBossReward: 20, ztBossHp: 8, ztCap: 60, reviveCost: 30,
  mineCost: 15, maxMines: 5,                                             // мина
  barracksCost: 40, maxBarracks: 1, barracksEvery: 3,                    // казарма
  boatCost: 25, maxBoats: 2, boatIncome: [0, 2, 4], fishIncome: 5,       // рыбацкое судно: доход только на рыбной точке (одна на озеро)
  scorchRounds: 3, maxRounds: 150,   // без сужения партия не может длиться бесконечно
  fogLiftRound: 10, rtsMaxPawns: 10, rtsIncomeMul: 1,                  // режим RTS
};
export const STRUCT = { silo: { name: 'Ракетная станция', cost: 'siloCost', max: 'maxSilos' }, mortar: { name: 'Гранатомёт', cost: 'mortarCost', max: 'maxMortars' }, layer: { name: 'Миномёт', cost: 'layerCost', max: 'maxLayers' }, aa: { name: 'Пушка ПВО', cost: 'aaCost', max: 'maxAA' }, bag: { name: 'Спальный мешок', cost: 'bagCost', max: 'maxBags' }, house: { name: 'Дом', cost: 'houseCost', max: 'maxHouses' },
  tower: { name: 'Сторожевая башня', cost: 'towerCost', max: 'maxTowers' }, lab: { name: 'Лаборатория', cost: 'labCost', max: 'maxLabs' },
  barracks: { name: 'Казарма', cost: 'barracksCost', max: 'maxBarracks' }, mine: { name: 'Мина', cost: 'mineCost', max: 'maxMines' }, turret: { name: 'Автотурель', cost: 'turretCost', max: 'maxTurrets' }, mg: { name: 'Пулемёт Браунинга', cost: 'mgCost', max: 'maxMGs' },
  wire: { name: 'Колючая проволока', cost: 'wireCost', max: 'maxWire' }, flamer: { name: 'Огнемёт', cost: 'flamerCost', max: 'maxFlamers' }, depot: { name: 'Склад патронов', cost: 'depotCost', max: 'maxDepots' }, forge: { name: 'Кузница', cost: 'forgeCost', max: 'maxForges' },
  boat: { name: 'Рыбацкое судно', cost: 'boatCost', max: 'maxBoats' }, sat: { name: 'Спутник 5G', cost: 'satCost', max: 'maxSats' } };
/** Улучшения построек в орде: по две ветки, стоят детали. */
export const UPGRADES = {
  turret: { shotgun: ['Дробовик', 'Бьёт всех зомби вплотную (до 3) одним выстрелом'], sniper: ['Снайпер', 'Дальность 4, урон 2'] },
  mg: { heavy: ['Тяжёлый', 'Урон 2, пробивает щит'], twin: ['Спаренный', 'Стреляет вперёд и назад'] },
  flamer: { long: ['Дальний', 'Пламя на 5 клеток'], wide: ['Веер', 'Пламя веером 3 клетки шириной'] },
  mortar: { big: ['Фугас', 'Накрывает весь крест из 5 клеток'], precise: ['Точный', 'Не мажет, боссу снимает 8'] },
};
export const GUNS = ['turret', 'mg', 'flamer'];
export const TECH_NAMES = { amph: 'Амфибии', art: 'Точная артиллерия', fert: 'Удобрения', acad: 'Военная академия' };
export const TECH_TEXT = { amph: 'Фигуры проходят сквозь воду (останавливаться на воде нельзя)', art: 'Станция: дальность +6 и 5 ракет; гранатомёт мажет в 5% вместо 20%', fert: 'Каждая твоя ферма приносит на 1 монету больше', acad: 'Казарма выпускает фигуру раз в 2 хода, и с шансом 20% это ладья' };
export const hasTech = (S, id, t) => !!(player(S, id)?.tech || {})[t];
export const DEPOSIT_NAMES = { wood: 'Дерево', metal: 'Металл', sulfur: 'Сера' };
export const TEAM_NAMES = ['Синие', 'Красные'];
export const TEAM_COLORS = ['#3e8ed0', '#e5484d'];
export const MODES = {
  bullet: { name: 'Пуля', base: 30000, inc: 1000, label: '30 с | +1', low: 10000 },
  blitz: { name: 'Блиц', base: 60000, inc: 2000, label: '1 мин | +2', low: 15000 },
  rapid: { name: 'Рапид', base: 90000, inc: 3000, label: '1,5 мин | +3', low: 20000 },
};
export const KINDS = ['king', 'knight', 'bishop', 'rook', 'queen', 'pawn'];
export const PIECE_NAMES = ['Король', 'Конь', 'Слон', 'Ладья', 'Ферзь', 'Пешка'];
export const PIECE_ACC = ['короля', 'коня', 'слона', 'ладью', 'ферзя', 'пешку'];
export const PIECE_SAN = ['Кр', 'К', 'С', 'Л', 'Ф', 'п'];
export const VALUE = [100, 3, 3, 5, 9, 1];
export const DIR4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
export const DIR8 = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
export const KNIGHT = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]];
const FILES = 'abcdefghijklmnopqrstuvwxyz';
export const sq = (x, y, n = 20) => FILES[x] + (n - y);

function mulberry32(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- доступ к состоянию ----------
export const player = (S, id) => S.players.find(p => p.id === id);
export const living = S => S.players.filter(p => p.alive);
export const withKing = S => S.players.filter(p => p.alive && p.king);
export const currentId = S => S.order[S.cur];
export const current = S => player(S, currentId(S));
const inGrid = (S, x, y) => x >= 0 && y >= 0 && x < S.size && y < S.size;
export const lavaOn = S => !!(S.lava && S.lava.from <= S.round && S.round < S.lava.until);
export const monsterAt = (S, x, y) => (S.monsters || []).find(m => m.x === x && m.y === y);
export const PREY = { zombie: 'zombieReward', boar: 'boarReward', bear: 'bearReward', pea: 'peaReward', wolf: 'wolfReward', creeper: 'creeperReward' };
/** Чудовище, которое фигура игрока me может взять (своих волков, горохострелы и криперов — нельзя). */
export const preyFor = (S, x, y, me) => { const z = zombieAt(S, x, y); return z && (!z.owner || hostile(S, z.owner, me)) ? z : null; };
/** Чудовища, которых можно взять фигурой: зомби, кабан, медведь. */
export const zombieAt = (S, x, y) => (S.monsters || []).find(m => PREY[m.kind] && m.x === x && m.y === y);
/** Клетка разбомблена: декор на ней пропадает навсегда. */
export const crater = (S, x, y) => { const i = y * S.size + x; if (!(S.craters ||= []).includes(i)) S.craters.push(i); };
export const crateAt = (S, x, y) => (S.drops || []).find(d => d.x === x && d.y === y);
const noCrate = S => ([x, y]) => !crateAt(S, x, y);
export const burningAt = (S, x, y) => !!(S.fire && S.fire.burn && S.fire.burn.x === x && S.fire.burn.y === y) || (S.flames || []).some(f => f.x === x && f.y === y);
export const bushAt = (S, x, y) => !!S.bush && S.bush.includes(y * S.size + x);
export const chinookLocked = (S, x, y) => (S.drops || []).some(d => d.chinook && d.opens > S.round && d.x === x && d.y === y);
export const cellOn = (S, x, y) => inGrid(S, x, y) && S.cells[y * S.size + x] === 1 && !burningAt(S, x, y) && !bushAt(S, x, y) && !chinookLocked(S, x, y);   // запертый ящик Чинука — как стена
export const pieceAt = (S, x, y) => S.pieces.find(o => o.x === x && o.y === y);
export const pawnAt = (S, x, y) => S.pawns.find(w => w.x === x && w.y === y);
export const piecesOf = (S, id) => S.pieces.filter(o => o.owner === id);
export const kingOf = (S, id) => S.pieces.find(o => o.owner === id && o.kind === 0);
export const pawnsOf = (S, id) => S.pawns.filter(w => w.owner === id);
export const ringOf = (S, x, y) => Math.min(x, y, S.size - 1 - x, S.size - 1 - y);
export const pawnIncomeOf = (S, w) => S.cfg.pawnIncome[w.level - 1] * (S.rts ? S.cfg.rtsIncomeMul : 1) * (S.cfg.farmMul || 1);
export const farmIncome = (S, id) => pawnsOf(S, id).reduce((a, w) => a + pawnIncomeOf(S, w), 0) + (hasTech(S, id, 'fert') ? pawnsOf(S, id).length : 0);
export const citiesOf = (S, id) => (S.cities || []).filter(c => c.owner === id && !c.ruined);
export const ruinAt = (S, x, y) => (S.cities || []).find(c => c.ruined && c.x === x && c.y === y);
export const siteAt = (S, x, y) => (S.cities || []).find(c => c.x === x && c.y === y);
/** Доход от ферм выбывших союзников (50%), который получает этот игрок. */
export const inheritOf = (S, id) => S.teams ? S.players.filter(q => !q.alive && q.heir === id).reduce((a, q) => a + farmIncome(S, q.id) * 0.5, 0) : 0;
export const boatsIncome = (S, id) => (S.boats || []).filter(b => b.owner === id).reduce((a, b) => a + boatIncome(S, b), 0);
export const siteIncome = (S, c) => c.kind === 'quarry' ? S.cfg.quarryIncome : S.cfg.cityIncome;
export const siteRadius = (S, c) => c.kind === 'quarry' ? S.cfg.quarryRadius : S.cfg.cityRadius;
export const repairCost = (S, c) => c.kind === 'quarry' ? S.cfg.repairQuarry : S.cfg.repairCity;
/** Руины можно восстановить, если в их зоне стоит твоя фигура и хватает монет. */
export function canRepair(S, pid, c) {
  const p = player(S, pid); if (!p || !p.alive || !c || !c.ruined || !S.cells[c.y * S.size + c.x]) return false;
  const r = siteRadius(S, c);
  return p.blocks >= repairCost(S, c) && S.pieces.some(o => o.owner === pid && Math.abs(o.x - c.x) <= r && Math.abs(o.y - c.y) <= r);
}
export const sitesIncome = (S, id) => citiesOf(S, id).reduce((a, c) => a + siteIncome(S, c), 0);
export const incomeOf = (S, id) => S.cfg.turnIncome + farmIncome(S, id) + sitesIncome(S, id) + inheritOf(S, id) + boatsIncome(S, id);
/** Сколько ферм можно поставить: база + 2 за каждый дом. */
export const farmCap = (S, id) => S.cfg.maxPawns + structsOf(S, id, 'house').length * S.cfg.housePawns;
export const wallAt = (S, x, y) => (S.walls || []).find(w => w.x === x && w.y === y);
export const wallsOf = (S, id) => (S.walls || []).filter(w => w.owner === id);
export const isWater = (S, x, y) => inGrid(S, x, y) && S.cells[y * S.size + x] === 2;
export const structAt = (S, x, y) => (S.structs || []).find(o => o.x === x && o.y === y);
export const structsOf = (S, id, type) => (S.structs || []).filter(o => o.owner === id && (!type || o.type === type));
/** Постройка на клетке, которую видит игрок me: чужие мины ему не видны. */
const structSeen = (S, x, y, me) => { const o = structAt(S, x, y); return o && o.type === 'mine' && !o.pub && me != null && !ally(S, o.owner, me) ? null : o; };
const empty = (S, x, y, me) => cellOn(S, x, y) && !monsterAt(S, x, y) && !pieceAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && !structSeen(S, x, y, me);
const ownerAt = (S, x, y, me) => (pieceAt(S, x, y) || pawnAt(S, x, y) || wallAt(S, x, y) || structSeen(S, x, y, me))?.owner;
export const boatAt = (S, x, y) => (S.boats || []).find(b => b.x === x && b.y === y);
export const boatsOf = (S, id) => (S.boats || []).filter(b => b.owner === id);
/** Сколько клеток от судна до ближайшей суши (1 — вплотную к берегу). */
export function shoreDist(S, x, y) {
  for (let r = 1; r < S.size; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const X = x + dx, Y = y + dy; if (inGrid(S, X, Y) && (S.cells[Y * S.size + X] === 1 || S.cells[Y * S.size + X] === 3)) return r;
  }
  return S.size;
}
export const fishAt = (S, x, y) => (S.fish || []).some(([fx, fy]) => fx === x && fy === y);
export const boatIncome = (S, b) => fishAt(S, b.x, b.y) && isWater(S, b.x, b.y) && !lavaOn(S) ? S.cfg.fishIncome : 0;
/** Судно, на котором стоит фигура (своё). */
export const carrierOf = (S, pc) => { if (!isWater(S, pc.x, pc.y)) return null; const b = boatAt(S, pc.x, pc.y); return b && b.owner === pc.owner ? b : null; };
/** Рыбные точки: по одной на каждое озеро от 3 клеток — клетка озера, ближайшая к центру арены. */
function makeFish(S, rnd) {
  const n = S.size, seen = new Uint8Array(n * n); S.fish = [];
  for (let i = 0; i < n * n; i++) {
    if (S.cells[i] !== 2 || seen[i]) continue;
    const comp = [], q = [i]; seen[i] = 1;
    while (q.length) { const j = q.pop(); comp.push(j); const x = j % n, y = (j / n) | 0; for (const [dx, dy] of DIR4) { const X = x + dx, Y = y + dy, k = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && !seen[k] && S.cells[k] === 2) { seen[k] = 1; q.push(k); } } }
    if (comp.length < 3) continue;
    const c = (n - 1) / 2; let best = Infinity, pick = [];
    for (const j of comp) { const d = Math.round(Math.hypot(j % n - c, ((j / n) | 0) - c) * 2); if (d < best) { best = d; pick = [j]; } else if (d === best) pick.push(j); }
    const j = pick[Math.floor(rnd() * pick.length)]; S.fish.push([j % n, (j / n) | 0]);
  }
}
/** Можно ли бить то, что принадлежит o: враг, или постройки выбывшего игрока (их могут ломать все). */
const hostile = (S, o, me) => o !== undefined && (!ally(S, o, me) || (o !== me && !player(S, o)?.alive));
/** Свои или союзники по команде. */
export const ally = (S, a, b) => a === b || (!!S.teams && a != null && b != null && player(S, a)?.team === player(S, b)?.team);
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
function rand(S) { let a = (S.rng = (S.rng + 0x6D2B79F5) | 0); let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }

// ---------- новая партия ----------
export function newGame(infos, opts = {}, seed = Date.now()) {
  const together = !!opts.together;
  if (together) { infos = infos.map(p => ({ ...p, team: 0 })); opts = { ...opts, teams: true, rts: false, chaos: false, zombie: false, cfg: { ...opts.cfg, shrink: false } }; }
  const teams = !!opts.teams, rts = teams && !!opts.rts, chaos = !!opts.chaos;
  const cfg = { ...CFG, ...(opts.cfg || {}) };
  if (opts.zombie) cfg.zombie = true;
  if (together) { cfg.together = true; cfg.maxRounds = 100000; cfg.startBlocks += cfg.ztStartBonus; cfg.turnIncome = 2; }
  if (opts.cards != null) cfg.cardsStart = Math.max(0, Math.min(15, opts.cards | 0));
  if (opts.turbo) { cfg.turbo = true; cfg.size = Math.round(cfg.size * 0.8 / 2) * 2; cfg.startBlocks += 30; cfg.farmMul = 3; }   // турбо: меньше карта, больше денег
  if (opts.mini) Object.assign(cfg, { mini: true, size: 8, minSize: 6, cityRadius: 1, quarries: 2, quarryExtra: 0, quarryKingDist: 2, quarryCityGap: 2, meteorCount: 4, heliVision: 2,
    lakeCount: [1, 2], lakeR: [0.9, 1.6], lakeKing: 0, lakeFrac: [0.06, 0.18] });   // мини: карта 8×8, сужение до 6×6
  const n = cfg.size, rnd = mulberry32(seed);
  if (rts) { cfg.shrink = false; cfg.maxPawns = cfg.rtsMaxPawns; }
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let order = shuffle(infos.map(p => p.id)), spawn = order;
  if (teams) {
    // ходы по очереди команд: синий, красный, синий, красный…
    const T = [0, 1].map(t => shuffle(infos.filter(p => (p.team | 0) === t).map(p => p.id)));
    if (rnd() < 0.5) T.reverse();
    order = []; for (let i = 0; i < Math.max(T[0].length, T[1].length); i++) for (const t of T) if (t[i]) order.push(t[i]);
    spawn = T;
  }
  const S = {
    cfg, size: n, round: 1, cur: 0, order, turnNo: 0, teams, rts,
    cells: new Array(n * n).fill(1), players: [], pieces: [], pawns: [], walls: [], structs: [], strikes: [], scorch: [], warn: [], boats: [], sinking: [], drops: [], monsters: [], flames: [], meteors: [],
    nextRing: 0, ringsTotal: Math.floor((n - cfg.minSize) / 2), chaos: chaos ? { bag: [...(opts.chaosOrder || [])], used: [] } : null,
    over: false, winner: null, winTeam: null, log: [], nid: 1, rng: (seed * 7919) | 0, mem: {}, decorSeed: (seed * 2654435761) >>> 0, craters: [], bananas: [], portals: [], smokes: [], holes: [], birdRounds: [4 + Math.floor(rnd() * 8), 14 + Math.floor(rnd() * 14)], bird: null,
  };
  const c = (n - 1) / 2, r = n * 0.36, off = rnd() * Math.PI * 2, taken = new Set();
  // места на окружности: в командном режиме союзники стоят рядом (шаг ~3,5 клетки), команды — друг напротив друга
  const angle = new Map();
  if (teams) spawn.forEach((ids, t) => ids.forEach((id, j) => angle.set(id, off + t * Math.PI + (j - (ids.length - 1) / 2) * Math.min(3.6 / r, Math.PI * 0.9 / Math.max(1, ids.length)))));
  else order.forEach((id, i) => angle.set(id, off + (i / order.length) * Math.PI * 2));
  if (together) order.forEach((id, i) => angle.set(id, off + (i / order.length) * Math.PI * 2));   // все вокруг крепости
  const rad = together ? Math.min(r, order.length > 6 ? 4 : 3) : r;
  order.forEach(id => {
    const info = infos.find(p => p.id === id), a = angle.get(id);
    let x = Math.round(c + Math.cos(a) * rad), y = Math.round(c + Math.sin(a) * rad);
    while (taken.has(x + ',' + y)) x = (x + 1) % n;
    taken.add(x + ',' + y);
    const ddx = c - x, ddy = c - y, fwd = Math.abs(ddx) >= Math.abs(ddy) ? (ddx > 0 ? 2 : 6) : (ddy > 0 ? 4 : 0);
    S.players.push({ id, name: info.name, color: info.color, team: teams ? (info.team | 0) : null, fwd, blocks: cfg.startBlocks, frac: 0, turns: 0, tech: {}, research: null, alive: true, king: true, doom: 0, place: 0, kills: 0, cause: null, stats: { captures: 0, lost: 0, earned: 0, bought: 0, built: 0, launched: 0, shot: 0, cards: 0, sold: 0, peak: cfg.startBlocks, brill: 0, best: 0 }, cards: [], cardUse: null });
    S.pieces.push({ id: S.nid++, owner: id, kind: 0, x, y });
  });
  if (cfg.cardsStart) for (const pl of S.players) for (let k = 0; k < cfg.cardsStart; k++) drawCard(S, pl, true);
  if (cfg.lakes) makeLakes(S, rnd);
  makeCities(S, rnd);
  makeFish(S, rnd);
  makeGrass(S, rnd, teams);
  if (together) {   // вместо центрального города — общая крепость
    S.together = true;
    const fc = S.cities.shift();
    S.fort = { x: fc.x, y: fc.y, hp: cfg.fortHp, max: cfg.fortHp };
    // сломанные машины: по одной каждого вида, подальше от крепости
    const free = (x, y) => cellOn(S, x, y) && S.cells[y * n + x] === 1 && !S.pieces.some(o => o.x === x && o.y === y) && !(S.grass || []).includes(y * n + x) && !S.structs.some(o => cheb([o.x, o.y], [x, y]) <= 2);
    for (const car of ['combine', 'pickup', 'tank']) {
      const c = []; for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const d = cheb([x, y], [S.fort.x, S.fort.y]); if (d >= 5 && d <= 8 && free(x, y)) c.push([x, y]); }
      if (!c.length) continue;
      const [x, y] = c[Math.floor(rnd() * c.length)];
      S.structs.push({ id: S.nid++, owner: order[0], type: 'car', car, x, y, dir: Math.floor(rnd() * 8), broken: true, dmg: 0, fuel: 0, crew: null, cd: 0 });
    }
  }
  return S;
}

/** Города: 3–4 штуки, не ближе 6 клеток к королям и 5 клеток друг к другу, вокруг суша. Клетка города — 3 (по ней не ходят). */
function makeCities(S, rnd) {
  const n = S.size, cfg = S.cfg, kings = S.pieces.filter(o => o.kind === 0);
  S.cities = [];
  const landAround = (x, y, r) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (S.cells[(y + dy) * n + x + dx] !== 1) return false; return true; };
  const put = (x, y, kind) => { if (kind === 'quarry') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (S.cells[(y + dy) * n + x + dx] === 2) S.cells[(y + dy) * n + x + dx] = 1;
    S.cells[y * n + x] = 3; S.cities.push({ id: S.nid++, x, y, owner: null, kind }); };
  // один город — всегда в центре; вокруг него в зоне 5×5 только суша
  { const x = Math.floor(n / 2) - (n % 2 ? 0 : (rnd() < 0.5 ? 1 : 0)), y = Math.floor(n / 2) - (n % 2 ? 0 : (rnd() < 0.5 ? 1 : 0)), r = cfg.cityRadius;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (inGrid(S, x + dx, y + dy) && S.cells[(y + dy) * n + x + dx] === 2) S.cells[(y + dy) * n + x + dx] = 1;
    put(x, y, 'city'); }
  const city = S.cities[0];
  // шахты: не ближе 3 клеток к королям и минимум на клетку дальше зоны города
  // ближе к центру; в командном режиме — парами, симметрично относительно центра (команды стоят на противоположных сторонах)
  const teams = S.players.some(p => p.team != null);
  const want = teams ? (cfg.mini ? 2 : 4) : cfg.quarries + (rnd() < (cfg.quarryExtra ?? 0.4) ? 1 : 0);
  const cx = (n - 1) / 2, cy = (n - 1) / 2, nq = () => S.cities.filter(c => c.kind === 'quarry').length;
  let kd = cfg.quarryKingDist;
  const ok = (x, y, minD, maxR) => x >= 1 && y >= 1 && x < n - 1 && y < n - 1 && Math.max(Math.abs(x - cx), Math.abs(y - cy)) <= maxR
    && !kings.some(k => cheb([k.x, k.y], [x, y]) < kd) && !(city && cheb([city.x, city.y], [x, y]) < (cfg.quarryCityGap ?? cfg.cityRadius + 2))
    && !S.cities.some(c => c.kind === 'quarry' && cheb([c.x, c.y], [x, y]) < minD) && (landAround(x, y, 1) || (cfg.mini && kd < cfg.quarryKingDist && S.cells[y * n + x] !== 3));
  const kdMin = cfg.mini ? 1 : cfg.quarryKingDist;   // в обычной карте дистанция до королей не снижается (раньше условие было всегда истинным — бесконечный цикл)
  for (; kd >= kdMin && nq() < want; kd--) for (let maxR = Math.ceil(n * 0.26); maxR <= n && nq() < want; maxR += 2) for (let minD = cfg.mini ? 3 : 4; minD >= 2 && nq() < want; minD--) for (let tries = 0; tries < 500 && nq() < want; tries++) {
    const x = Math.round(cx + (rnd() * 2 - 1) * maxR), y = Math.round(cy + (rnd() * 2 - 1) * maxR);
    if (!ok(x, y, minD, maxR)) continue;
    if (teams) { const mx = n - 1 - x, my = n - 1 - y; if (cheb([x, y], [mx, my]) < minD) continue; put(x, y, 'quarry'); if (!ok(mx, my, minD, maxR)) { S.cities.pop(); S.cells[y * n + x] = 1; continue; } put(mx, my, 'quarry'); }
    else put(x, y, 'quarry');
  }
}
export const cityZone = (S, c) => { const r = siteRadius(S, c), out = []; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if ((dx || dy) && inGrid(S, c.x + dx, c.y + dy)) out.push([c.x + dx, c.y + dy]); return out; };
/** Кто держит город: у кого в зоне 3×3 больше фигур. При равенстве или пустой зоне владелец не меняется. */
function updateCities(S, ev) {
  for (const c of S.cities || []) {
    if (c.ruined) continue;
    if (!S.cells[c.y * S.size + c.x]) { if (c.owner) c.owner = null; continue; }
    const cnt = {};
    const r = siteRadius(S, c);
    for (const o of S.pieces) if (Math.abs(o.x - c.x) <= r && Math.abs(o.y - c.y) <= r) cnt[o.owner] = (cnt[o.owner] || 0) + 1;
    // в командах союзники считаются вместе
    const side = id => S.teams ? 'T' + player(S, id)?.team : id, sides = {};
    for (const [id, k] of Object.entries(cnt)) { const sd = side(id); (sides[sd] ||= { n: 0, best: id, bn: 0 }); sides[sd].n += k; if (k > sides[sd].bn) { sides[sd].best = id; sides[sd].bn = k; } }
    const ranked = Object.values(sides).sort((a, b) => b.n - a.n);
    if (!ranked.length) continue;
    if (ranked[1] && ranked[1].n === ranked[0].n) {   // поровну — город становится ничьим
      if (c.owner) { const prev = c.owner; c.owner = null; ev.push({ type: 'city', city: c.id, x: c.x, y: c.y, owner: null, prev, kind: c.kind, income: 0 }); S.log.push({ round: S.round, id: prev, san: `${c.kind === 'quarry' ? '⛏' : '🏙'} ${sq(c.x, c.y, S.size)} ничей`, kind: 'city', sqs: [[c.x, c.y]] }); }
      continue;
    }
    const best = c.owner && side(c.owner) === side(ranked[0].best) ? c.owner : ranked[0].best;
    if (best === c.owner) continue;
    const prev = c.owner; c.owner = best;
    ev.push({ type: 'city', city: c.id, x: c.x, y: c.y, owner: best, prev, kind: c.kind, income: siteIncome(S, c) });
    S.log.push({ round: S.round, id: best, san: `${c.kind === 'quarry' ? '⛏' : '🏙'} ${sq(c.x, c.y, S.size)}`, kind: 'city', sqs: [[c.x, c.y]] });
  }
}

/** Озёра: несколько «клякс» воды. Не в центре, не у королей, доска остаётся связной. */
function makeLakes(S, rnd) {
  const n = S.size, kings = S.pieces.filter(o => o.kind === 0), cfg = S.cfg;
  const [c0, c1] = cfg.lakeCount || [5, 7], [r0, r1] = cfg.lakeR || [1.5, 3.7], kd = cfg.lakeKing ?? 2, [f0, f1] = cfg.lakeFrac || [0.13, 0.24];
  const forbidden = (x, y) => ringOf(S, x, y) >= 6 || (cfg.mini && ringOf(S, x, y) === 0) || kings.some(k => Math.max(Math.abs(k.x - x), Math.abs(k.y - y)) <= kd);
  for (let attempt = 0; attempt < (cfg.mini ? 300 : 30); attempt++) {
    const water = new Uint8Array(n * n);
    const count = c0 + Math.floor(rnd() * (c1 - c0 + 1));
    for (let i = 0; i < count; i++) {
      const cx = 1 + rnd() * (n - 2), cy = 1 + rnd() * (n - 2), rx = r0 + rnd() * (r1 - r0), ry = r0 + rnd() * (r1 - r0), rot = rnd() * Math.PI;
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * Math.cos(rot) + dy * Math.sin(rot)) / rx, v = (-dx * Math.sin(rot) + dy * Math.cos(rot)) / ry;
        if (u * u + v * v <= 1 + (rnd() - 0.5) * 0.5) water[y * n + x] = 1;
      }
    }
    // сглаживание: убираем одиночные клетки
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      let nb = 0; for (const [dx, dy] of DIR8) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && water[Y * n + X]) nb++; }
      if (water[y * n + x] && nb <= 1) water[y * n + x] = 0;
    }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (forbidden(x, y)) water[y * n + x] = 0;
    const total = water.reduce((a, b) => a + b, 0);
    if (total < n * n * f0 || total > n * n * f1) continue;
    // связность: от центра по суше должны доходить все короли
    const seen = new Uint8Array(n * n), q = [Math.floor(n / 2) * n + Math.floor(n / 2)]; seen[q[0]] = 1;
    while (q.length) { const i = q.pop(), x = i % n, y = (i / n) | 0; for (const [dx, dy] of DIR8) { const X = x + dx, Y = y + dy, j = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && !seen[j] && !water[j]) { seen[j] = 1; q.push(j); } } }
    if (!kings.every(k => seen[k.y * n + k.x])) continue;
    for (let i = 0; i < n * n; i++) if (water[i]) S.cells[i] = 2;
    return;
  }
}

// ---------- варианты ----------
/** Ходы фигуры: [[x, y, взятие?], ...]. */
export function legalMoves(S, pc, see) {
  const out = [], me = pc.owner;
  if (pc.stun > 0 && !see) return out;   // оглушена картой
  if (carrierOf(S, pc)) return boatPieceMoves(S, pc, see);
  const amph = hasTech(S, me, 'amph');
  const tryAt = (x, y) => {
    if (monsterAt(S, x, y)) { const mm = monsterAt(S, x, y); if (see || preyFor(S, x, y, me)) out.push([x, y, true]); else if (pc.kind === 0 && mm.kind === 'wolf' && mm.owner === me) out.push([x, y, false]); return 'stop'; }   // чудовищ взять нельзя (кроме зомби и зверей); король меняется местами со своим волком (see — «смотрит ли» фигура на клетку)
    // амфибии: по пустой воде проходят насквозь (но не останавливаются на ней)
    if (amph && isWater(S, x, y) && !lavaOn(S) && !boatAt(S, x, y) && !pieceAt(S, x, y)) return 'go';
    if (!cellOn(S, x, y)) {
      // в воде можно только взять судно (или фигуру на тонущем судне)
      if (isWater(S, x, y) && !lavaOn(S)) {
        const t = pieceAt(S, x, y) || boatAt(S, x, y);
        if (t && hostile(S, t.owner, me)) out.push([x, y, true]);
        else if (t && t.owner === me && !pieceAt(S, x, y) && pc.kind !== 5) out.push([x, y, false]);   // запрыгнуть на своё пустое судно
      }
      else if (ruinAt(S, x, y)) out.push([x, y, true]);   // разбомбленный город/шахту можно снести взятием
      else if (bushAt(S, x, y) && !burningAt(S, x, y)) out.push([x, y, true]);   // таинственный куст можно съесть
      return 'stop';
    }
    { const cr = crateAt(S, x, y); if (cr && cr.landed && !pieceAt(S, x, y)) { out.push([x, y, false]); return 'stop'; } }   // ящик аирдропа: встать на него можно, бить сквозь — нет
    const o = ownerAt(S, x, y, me);
    if (o !== undefined && !hostile(S, o, me)) return 'stop';
    if (o !== undefined) { out.push([x, y, true]); return S._passHidden && !see && !wallAt(S, x, y) && basicHidden(S, x, y, o, me) ? 'go' : 'stop'; }   // в спрятанного в кусте упираются (_passHidden — «как видит игрок», для поиска упора)
    out.push([x, y, false]); return 'go';
  };
  if (pc.kind === 0) { for (const [dx, dy] of DIR8) tryAt(pc.x + dx, pc.y + dy); return out; }
  if (pc.kind === 1) { for (const [dx, dy] of KNIGHT) tryAt(pc.x + dx, pc.y + dy); return out; }
  if (pc.kind === 5) return pawnPieceMoves(S, pc, see);
  const dirs = DIR8.filter((_, i) => pc.kind === 4 || (pc.kind === 2 ? i % 2 === 1 : i % 2 === 0));
  for (const [dx, dy] of dirs) { let x = pc.x + dx, y = pc.y + dy; while (tryAt(x, y) === 'go') { x += dx; y += dy; } }
  return out;
}
/** Фигура на судне: по воде ходит своим ходом (судно везёт её), на сушу — сходит на первую клетку берега. */
function boatPieceMoves(S, pc, see) {
  const out = [], me = pc.owner;
  const land = (x, y) => {
    if (!cellOn(S, x, y)) return;
    if (monsterAt(S, x, y)) { if (see || preyFor(S, x, y, pc.owner)) out.push([x, y, true]); return; }
    const o = ownerAt(S, x, y, me);
    if (o === undefined) out.push([x, y, false]); else if (hostile(S, o, me)) out.push([x, y, true]);
  };
  const water = (x, y) => isWater(S, x, y) && !boatAt(S, x, y) && !pieceAt(S, x, y);
  const step = (x, y) => { if (water(x, y)) { out.push([x, y, false]); return 'go'; } land(x, y); return 'stop'; };
  if (pc.kind === 0 || pc.kind === 5) { for (const [dx, dy] of DIR8) step(pc.x + dx, pc.y + dy); return out; }
  if (pc.kind === 1) { for (const [dx, dy] of KNIGHT) step(pc.x + dx, pc.y + dy); return out; }
  const dirs = DIR8.filter((_, i) => pc.kind === 4 || (pc.kind === 2 ? i % 2 === 1 : i % 2 === 0));
  for (const [dx, dy] of dirs) { let x = pc.x + dx, y = pc.y + dy; while (inGrid(S, x, y) && step(x, y) === 'go') { x += dx; y += dy; } }
  return out;
}
/** Направления пешки: до первого хода — все 4 стороны, потом только то, куда она пошла. */
export const pawnDirs = pc => pc.dir == null ? DIR4 : [DIR4[pc.dir]];
/** Пешка-фигура: вперёд на 1 (первый ход — до 2), бьёт по диагонали вперёд. */
function pawnPieceMoves(S, pc, see) {
  const out = [], seen = new Set();
  for (const [fx, fy] of pawnDirs(pc)) {
    const amphW = hasTech(S, pc.owner, 'amph') && isWater(S, pc.x + fx, pc.y + fy) && !lavaOn(S) && !boatAt(S, pc.x + fx, pc.y + fy) && !pieceAt(S, pc.x + fx, pc.y + fy);
    if (empty(S, pc.x + fx, pc.y + fy, pc.owner) || amphW) {
      if (!amphW) out.push([pc.x + fx, pc.y + fy, false]);
      if (empty(S, pc.x + 2 * fx, pc.y + 2 * fy, pc.owner)) out.push([pc.x + 2 * fx, pc.y + 2 * fy, false]);   // пешка всегда может пойти на 1 или 2 клетки
    }
    for (const [dx, dy] of fx === 0 ? [[-1, fy], [1, fy]] : [[fx, -1], [fx, 1]]) {
      const x = pc.x + dx, y = pc.y + dy, k = x + ',' + y;
      if (!seen.has(k) && bushAt(S, x, y) && !burningAt(S, x, y)) { seen.add(k); out.push([x, y, true]); continue; }   // куст — съесть
      if (seen.has(k) || !cellOn(S, x, y)) continue; seen.add(k);
      if (monsterAt(S, x, y)) { if (see || preyFor(S, x, y, pc.owner)) out.push([x, y, true]); continue; }
      const o = ownerAt(S, x, y, pc.owner); if (hostile(S, o, pc.owner) || ruinAt(S, x, y)) out.push([x, y, true]);
    }
  }
  return out;
}
/** Куда «смотрит» пешка после хода (dx, dy). Диагональное взятие до первого хода задаёт направление по вертикали. */
/** Куда смотрит купленная пешка, если сторону не выбрали (боты, старые премувы): к ближайшему вражескому королю, иначе к центру. */
function pawnAutoDir(S, x, y, id) {
  const ks = S.pieces.filter(o => o.kind === 0 && hostile(S, o.owner, id)).sort((a, b) => cheb([a.x, a.y], [x, y]) - cheb([b.x, b.y], [x, y]));
  const t = ks[0] ? [ks[0].x, ks[0].y] : [S.size / 2, S.size / 2], dx = t[0] - x, dy = t[1] - y;
  return Math.abs(dy) >= Math.abs(dx) ? (dy < 0 ? 0 : 2) : (dx > 0 ? 1 : 3);
}
function pawnDirAfter(dx, dy) { if (dy !== 0) return dy < 0 ? 0 : 2; return dx > 0 ? 1 : 3; }
/** Вилка конём: бьёт короля соперника и его ладью/слона/ферзя, а взять коня этот соперник не может. Возвращает id соперника. */
/** Достижение: копится в S.achQ, сервер забирает и записывает в профиль. Одно и то же — один раз за партию. */
function ach(S, id, key) {
  if (id == null) return;
  const g = (S.achGot ||= {}), k = id + ':' + key; if (g[k]) return;
  g[k] = 1; (S.achQ ||= []).push({ id, key });
}
/** Достижения, которые видно по состоянию партии. Вызывается после каждого действия. */
function achScan(S) {
  for (const p of S.players) {
    if (!p.alive) continue;
    if (p.blocks >= 300) ach(S, p.id, 'foreman');
    if (pawnsOf(S, p.id).length >= 10) ach(S, p.id, 'farmer');
    if ((p.kills || 0) >= 3) ach(S, p.id, 'serial');
    if ((p.stats.shot || 0) >= 3) ach(S, p.id, 'dome');
    if ((p.stats.nests || 0) >= 3) ach(S, p.id, 'nests');
  }
  if (!S.together && S.players.length >= 4) {   // «Монополист»: все живые города и шахты у одного игрока
    const sites = (S.cities || []).filter(c => !c.ruined && S.cells[c.y * S.size + c.x]);
    const o = sites.length >= 2 && sites[0].owner;
    if (o && sites.every(c => c.owner === o) && player(S, o)?.alive) ach(S, o, 'monopoly');
  }
  if (!S.over) return;
  if (S.together) {
    if (S.winTeam === 0) for (const p of S.players) { ach(S, p.id, 'evac'); if (S.fort && S.fort.hp >= S.fort.max && !S.fortHit) ach(S, p.id, 'fortress'); }
    return;
  }
  const winners = S.players.filter(p => S.teams ? S.winTeam != null && p.team === S.winTeam : S.winner === p.id);
  for (const p of winners) {
    if (S.players.length >= 2 && !(p.stats.captures || 0)) ach(S, p.id, 'pacifist');
    if (p.alive && piecesOf(S, p.id).length === 1 && kingOf(S, p.id)) ach(S, p.id, 'lasthero');
  }
}
export function knightFork(S, pc) {
  if (pc.kind !== 1) return null;
  const att = legalMoves(S, pc).filter(m => m[2]).map(([x, y]) => pieceAt(S, x, y)).filter(Boolean);
  const owners = [...new Set(att.map(o => o.owner))].filter(o => !ally(S, o, pc.owner));
  for (const o of owners) {
    const mine = att.filter(q => q.owner === o);
    if (!mine.some(q => q.kind === 0) || !mine.some(q => q.kind >= 2) || !player(S, o)?.king) continue;
    const hits = ([x, y, c]) => c && x === pc.x && y === pc.y;
    const canTake = piecesOf(S, o).some(q => legalMoves(S, q).some(hits));
    if (!canTake) return o;
  }
  return null;
}
/** Бьёт ли клетку фигуры кто-то из игрока by (или любой соперник, если by не задан). */
export function attackedBy(S, target, by) {
  if (!target) return false;
  const hits = ([x, y, c]) => c && x === target.x && y === target.y;
  for (const o of S.pieces) if (!ally(S, o.owner, target.owner) && (!by || o.owner === by) && legalMoves(S, o).some(hits)) return true;
  return false;
}
/** Клетки 3×3 вокруг точки удара. */
export const strikeArea = (S, x, y, mortar) => { const out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((!mortar || !dx || !dy) && inGrid(S, x + dx, y + dy)) out.push([x + dx, y + dy]); return out; };
export const inStrike = (S, x, y, by) => (S.strikes || []).some(st => (!by || st.owner === by) && Math.abs(st.x - x) <= 1 && Math.abs(st.y - y) <= 1 && (!st.mortar || st.x === x || st.y === y));
/** Короли под шахом прямо сейчас (атака фигурой или красная зона ракетного удара). */
export const kingsInCheck = S => S.pieces.filter(o => o.kind === 0 && player(S, o.owner)?.king && (attackedBy(S, o) || inStrike(S, o.x, o.y)));
/** Зона ПВО: квадрат 5×5 вокруг пушки. */
export const aaCovers = (S, aa, x, y) => Math.abs(aa.x - x) <= S.cfg.aaRadius && Math.abs(aa.y - y) <= S.cfg.aaRadius;
export const siloReady = (S, silo) => { const p = player(S, silo.owner); return !!p && p.turns >= silo.ready; };
export const siloWait = (S, silo) => Math.max(0, silo.ready - (player(S, silo.owner)?.turns ?? 0));
export const siloRangeOf = (S, id) => S.cfg.siloRange + (hasTech(S, id, 'art') ? S.cfg.artRange : 0);
export const inRange = (S, silo, x, y) => inGrid(S, x, y) && (silo.type === 'mortar' || cheb([silo.x, silo.y], [x, y]) <= siloRangeOf(S, silo.owner));
export const countOf = (S, pid, type) => type === 'boat' ? boatsOf(S, pid).length : structsOf(S, pid, type).length;
export function canStruct(S, pid, type, coins) {
  const p = player(S, pid), d = STRUCT[type];
  return !!p && !!d && p.king && (coins ?? p.blocks) >= structCost(S, pid, type) && countOf(S, pid, type) < S.cfg[d.max] && (type !== 'bag' || bagsLeft(S, pid) > 0) && targetsFor(S, pid, type).length > 0;
}
/** Цена постройки: в орде каждая следующая турель и пулемёт дороже. */
export function structCost(S, pid, type) {
  const step = S.together ? (type === 'turret' ? S.cfg.turretStep : type === 'mg' ? S.cfg.mgStep : type === 'flamer' ? S.cfg.flamerStep : 0) : 0;
  return S.cfg[STRUCT[type].cost] + (step ? step * countOf(S, pid, type) : 0);
}
/** Можно ли перезарядить турель или пулемёт: патронов меньше полного и своя фигура вплотную. */
export const canReload = (S, pid, g) => !!g && GUNS.includes(g.type) && g.ammo < S.cfg.ztAmmo && S.pieces.some(o => o.owner === pid && cheb([o.x, o.y], [g.x, g.y]) === 1);
/** Куда можно поставить постройку этого типа. На площадке эвакуации строить нельзя. */
export function targetsFor(S, pid, type) {
  const t0 = targetsFor0(S, pid, type);
  return S.evac ? t0.filter(([x, y]) => Math.max(Math.abs(x - S.evac.x), Math.abs(y - S.evac.y)) > S.cfg.evacR) : t0;
}
function targetsFor0(S, pid, type) {
  if ((type === 'turret' || type === 'mg') && !S.together) return [];
  if (S.together && ['aa', 'tower', 'house', 'bag', 'sat', 'lab'].includes(type)) return [];   // в орде не нужны
  if (!S.together && ['wire', 'flamer', 'depot', 'forge'].includes(type)) return [];
  if (type === 'build') return (S.together ? buildTargets(S, pid) : buyTargets(S, pid).filter(noCrate(S)));   // фермы — у короля, в орде ещё у ладьи и ферзя
  if (type === 'mine') {
    const set = new Map();
    for (const pc of piecesOf(S, pid)) if (pc.kind === 0 || pc.kind === 3 || (S.together && pc.kind === 4)) for (const [dx, dy] of DIR8) { const x = pc.x + dx, y = pc.y + dy; if (empty(S, x, y, pid)) set.set(x + ',' + y, [x, y]); }
    return [...set.values()].filter(noCrate(S));
  }
  if (type === 'boat') {
    if (lavaOn(S)) return [];
    const set = new Map();
    for (const pc of piecesOf(S, pid)) if (BUILDERS.includes(pc.kind)) for (const [dx, dy] of DIR8) { const x = pc.x + dx, y = pc.y + dy; if (isWater(S, x, y) && !boatAt(S, x, y) && !pieceAt(S, x, y)) set.set(x + ',' + y, [x, y]); }
    return [...set.values()];
  }
  const t = buildTargets(S, pid);
  if (type === 'tower') return t.filter(([x, y]) => !(S.structs || []).some(o => o.type === 'tower' && cheb([o.x, o.y], [x, y]) <= S.cfg.towerRadius));
  return t;
}
export const inTower = (S, t, x, y) => Math.abs(t.x - x) + Math.abs(t.y - y) <= S.cfg.towerRadius;   // зона — ромб
/** Ходы судна: на 1 клетку по свободной воде. */
export function boatMoves(S, b) {
  if (pieceAt(S, b.x, b.y) || lavaOn(S)) return [];
  return DIR8.map(([dx, dy]) => [b.x + dx, b.y + dy]).filter(([x, y]) => isWater(S, x, y) && !boatAt(S, x, y) && !pieceAt(S, x, y));
}
export const bagsLeft = (S, pid) => S.cfg.bagsPerGame - (player(S, pid)?.bags || 0);
/** Можно ли передать монеты союзнику: короли стоят вплотную. */
export function canGive(S, from, to) {
  if (!S.teams || from === to || !ally(S, from, to)) return false;
  const a = kingOf(S, from), b = kingOf(S, to), pa = player(S, from), pb = player(S, to);
  return !!(a && b && pa.king && pb.king && pa.alive && pb.alive && cheb([a.x, a.y], [b.x, b.y]) === 1);
}
export function buyTargets(S, pid) {
  const k = kingOf(S, pid); if (!k) return [];
  return DIR8.map(([dx, dy]) => [k.x + dx, k.y + dy]).filter(([x, y]) => empty(S, x, y, pid));
}
/** Постройки ставят только король, ладья и ферзь (не конь, слон или пешка). */
export const BUILDERS = [0, 3, 4];
export function buildTargets(S, pid) {
  const set = new Map();
  for (const pc of piecesOf(S, pid).filter(o => BUILDERS.includes(o.kind) && !carrierOf(S, o))) for (const [dx, dy] of DIR8) { const x = pc.x + dx, y = pc.y + dy; if (empty(S, x, y, pid)) set.set(x + ',' + y, [x, y]); }
  return [...set.values()].filter(noCrate(S));
}
export const pawnUpCost = (S, w) => S.cfg.pawnUp[w.level - 1];
export function canBuy(S, pid, kind, coins) {
  const p = player(S, pid);
  return !!p && p.king && kind >= 1 && kind <= 5 && (coins ?? p.blocks) >= S.cfg.buy[kind] && piecesOf(S, pid).length < S.cfg.maxPieces && buyTargets(S, pid).length > 0;
}
export function canBuild(S, pid) {
  const p = player(S, pid);
  return !!p && p.king && p.blocks >= S.cfg.pawnCost && pawnsOf(S, pid).length < farmCap(S, pid) && targetsFor(S, pid, 'build').length > 0;
}

// ---------- ход ----------
export function act(S, id, a) { const r = act0(S, id, a); if (r.ok) achScan(S); return r; }
function act0(S, id, a) {
  S._fallen = [];
  if (S.over) return { ok: false, err: 'Партия окончена' };
  const p = current(S);
  if (!p || p.id !== id) return { ok: false, err: 'Сейчас не ваш ход' };
  const cfg = S.cfg, ev = [], n = S.size;
  let san = '', sqs = [], movedPc = null;
  if (p.bonusTurn && a && !['build', 'upgrade_pawn', 'silo', 'mortar', 'layer', 'aa', 'bag', 'house', 'tower', 'lab', 'barracks', 'mine', 'boat', 'turret', 'mg', 'wire', 'flamer', 'depot', 'forge', 'pass'].includes(a.type)) return { ok: false, err: 'Время остановлено: сейчас можно только строить' };
  if (S.minePend && S.minePend.pid === id && a && a.type !== 'mineswap') {   // фигура стоит на мине — сначала решить, кто взорвётся
    if (a.type === 'pass') a = { type: 'mineswap' }; else return { ok: false, err: 'Сначала реши, кто подорвётся на мине' };
  }
  if (S.rts && a && a.type !== 'pass') S.mem[id] = [...visionOf(S, id)];   // что фигуры видели до хода — видно ещё ход
  switch (a && a.type) {
    case 'move': {
      let brilliant = false;
      const pc = S.pieces.find(o => o.id === a.piece && o.owner === id);
      if (!pc) return { ok: false, err: 'Это не твоя фигура' };
      let m = legalMoves(S, pc).find(([x, y]) => x === a.x && y === a.y);
      if (m) {   // чужая мина на пути: фигура не пролетает, а встаёт на неё
        const path = slidePath([pc.x, pc.y], [a.x, a.y]), k = path.findIndex(([x, y]) => enemyMine(S, x, y, id));
        if (k >= 0 && k < path.length - 1) { a = { ...a, x: path[k][0], y: path[k][1] }; m = [a.x, a.y, false]; }
        markOpen(S, id, k >= 0 ? path.slice(0, k + 1) : path);
      }
      if (!m) {
        // ход сквозь куст, где прячется враг: фигура упирается в него и встаёт перед ним
        const b = bumpMove(S, pc, a.x, a.y);
        if (!b) return { ok: false, err: 'Так эта фигура не ходит' };
        const from = [pc.x, pc.y]; movedPc = pc;
        const bp = slidePath(from, b.stop), bm = bp.findIndex(([x, y]) => enemyMine(S, x, y, id));
        if (bm >= 0) { b.stop = bp[bm]; b.at = bp[bm]; } else { const blk = pieceAt(S, ...b.at) || structAt(S, ...b.at) || pawnAt(S, ...b.at); if (blk) blk.reveal = S.round + 1; }
        markOpen(S, id, bm >= 0 ? bp.slice(0, bm + 1) : bp);
        pc.x = b.stop[0]; pc.y = b.stop[1];
        ev.push({ type: 'bump', id, piece: pc.id, kind: pc.kind, from, to: b.stop, at: b.at });
        if (pc.kind === 5 && (pc.x !== from[0] || pc.y !== from[1])) pc.moved = true;
        if (pc.x !== from[0] || pc.y !== from[1]) { if (!stepMine(S, pc, ev) && !tripMine(S, pc.x, pc.y, ev)) openCrate(S, pc.x, pc.y, ev); }
        san = `${PIECE_SAN[pc.kind]} ⟂ ${sq(b.at[0], b.at[1], n)}`; sqs = [from, b.stop];
        checkWin(S, ev);
        break;
      }
      const from = [pc.x, pc.y]; movedPc = pc;
      const tough = m[2] ? zombieAt(S, a.x, a.y) : null;
      if (tough && shieldBlocks(tough, pc.x, pc.y)) return { ok: false, err: 'Щит: бей сбоку или сзади' };
      if (tough && tough.kind === 'zombie' && (tough.hp || 1) > 1) {
        ev.push({ type: 'zombie_strike', id, piece: pc.id, from, to: [a.x, a.y] });
        hurtZ(S, tough, 1, p, ev); pc.reveal = S.round + 1;
        san = `${PIECE_SAN[pc.kind]} ⚔ ${sq(a.x, a.y, n)}`; sqs = [from, [a.x, a.y]]; checkWin(S, ev); break;
      }
      if (m[2] && hitWall(S, a.x, a.y, p, ev, { piece: pc.id, kind: pc.kind, from })) { san = `${PIECE_SAN[pc.kind]} ⚒ ${sq(a.x, a.y, n)}`; sqs = [from, [a.x, a.y]]; break; }
      let cap = null;
      const carrier = carrierOf(S, pc), evBefore = ev.length;
      if (m[2]) {
        cap = capture(S, a.x, a.y, p, ev, true);
        // взял фигуру на чужом судне — судно тоже достаётся (и тонет)
        if (isWater(S, a.x, a.y) && boatAt(S, a.x, a.y) && boatAt(S, a.x, a.y).owner !== id) capture(S, a.x, a.y, p, ev, true);
        cap.events = ev.length - evBefore;
        pc.reveal = S.round + 1;   // взявшая фигура видна всем до конца следующего круга, даже в кусте
        if (cap.info && cap.info.what === 'piece') {   // статистика: лучшая фигура партии и самая крупная добыча
          pc.caps = (pc.caps || 0) + 1;
          if (!S.mvp || pc.caps > S.mvp.caps) S.mvp = { id: pc.id, owner: id, kind: pc.kind, caps: pc.caps };
          if ((cap.info.reward || 0) > (p.stats.best || 0)) p.stats.best = cap.info.reward;
        }
      }
      if (pc.kind === 5 && !carrier) { if (pc.dir == null) pc.dir = pawnDirAfter(a.x - pc.x, a.y - pc.y); pc.moved = true; }
      const wolf = !m[2] && pc.kind === 0 ? (S.monsters || []).find(o => o.kind === 'wolf' && o.owner === id && o.x === a.x && o.y === a.y) : null;
      pc.x = a.x; pc.y = a.y;
      const killedZ = S.together && cap && cap.info && cap.info.what === 'zombie' && !S.monsters.some(m => m.id === cap.info.id);
      if (cap && cap.info && cap.info.what === 'piece' && grassAt(S, from[0], from[1])) ach(S, id, 'partisan');
      if (pc.kind === 0 && cap && cap.info && cap.info.what === 'piece' && cap.info.kind === 0 && (p.stats.kingByKing = (p.stats.kingByKing || 0) + 1) >= 2) ach(S, id, 'kingofkings');   // король взял двух королей
      const mvEv = { type: 'move', id, piece: pc.id, kind: pc.kind, from, to: [a.x, a.y], cap: cap ? cap.info : null, dir: pc.dir };
      ev.splice(ev.length - (cap ? cap.events : 0), 0, mvEv);
      if (wolf) { ev.push({ type: 'monster_move', monster: wolf.id, kind: 'wolf', from: [a.x, a.y], to: from, swap: true, state: 'guard' }); wolf.x = from[0]; wolf.y = from[1]; wolfMine(S, wolf, ev); }
      // «сакрифайс»: ладья/ферзь взяли фигуру слабее и встали под удар фигуры слабее себя — бриллиантовый ход
      if ((pc.kind === 3 || pc.kind === 4) && cap && cap.info.what === 'piece' && VALUE[cap.info.kind] < VALUE[pc.kind]
        && S.pieces.some(q => hostile(S, q.owner, id) && VALUE[q.kind] < VALUE[pc.kind] && legalMoves(S, q).some(([x, y, c]) => c && x === a.x && y === a.y))) { mvEv.brilliant = true; brilliant = true; p.stats.brill = (p.stats.brill || 0) + 1; ach(S, id, 'brilliant'); }
      // судно везёт фигуру: по воде — вместе с ней; сошла на берег — судно остаётся у берега
      if (carrier) {
        let to = null;
        if (isWater(S, a.x, a.y)) to = [a.x, a.y];
        else if (pc.kind !== 1 && pc.kind !== 0 && pc.kind !== 5) { const dx = Math.sign(a.x - from[0]), dy = Math.sign(a.y - from[1]), bx = a.x - dx, by = a.y - dy; if ((bx !== from[0] || by !== from[1]) && isWater(S, bx, by) && !boatAt(S, bx, by)) to = [bx, by]; }
        if (to) { carrier.x = to[0]; carrier.y = to[1]; ev.push({ type: 'boat_move', id, boat: carrier.id, from, to, carried: true, income: boatIncome(S, carrier) }); }
      }
      if (!carrier && !m[2] && isWater(S, a.x, a.y)) ev.push({ type: 'board', id, piece: pc.id, boat: boatAt(S, a.x, a.y)?.id, x: a.x, y: a.y });
      // взял судно — встал на него посреди воды: через ход оно утонет
      if (isWater(S, a.x, a.y) && m[2]) { S.sinking = (S.sinking || []).filter(o => o.x !== a.x || o.y !== a.y); S.sinking.push({ x: a.x, y: a.y, owner: id, born: p.turns }); ev.push({ type: 'boat_sinking', id, x: a.x, y: a.y, piece: pc.id }); }
      if (S._boom) { const [bx, by] = S._boom; S._boom = null; creeperBoom(S, bx, by, ev); }
      if (S._zboom) { const [bx, by] = S._zboom; S._zboom = null; zombieBoom(S, bx, by, ev); }
      if (S.pieces.includes(pc)) { bananaSlip(S, pc, from, ev); if (S.pieces.includes(pc)) portalJump(S, pc, ev); }
      if (S.pieces.includes(pc) && !stepMine(S, pc, ev) && !tripMine(S, pc.x, pc.y, ev)) openCrate(S, pc.x, pc.y, ev);
      if (killedZ && S.pieces.includes(pc)) vetKill(S, pc, ev);
      san = `${PIECE_SAN[pc.kind]} ${cap ? '× ' : ''}${sq(a.x, a.y, n)}${brilliant ? ' !!' : ''}`; sqs = [from, [a.x, a.y]];
      if (cap && cap.info.what === 'piece' && cap.info.kind === 0) san += ' ✝';
      pc.brilliant = brilliant;   // жертва тоже остаётся бриллиантовой до следующего хода фигуры
      if (!S.over && pc.kind === 1) {
        const victim = knightFork(S, pc);
        if (victim) { pc.brilliant = true; san += ' !!'; p.stats.brill = (p.stats.brill || 0) + 1; ev.push({ type: 'brilliant', id, piece: pc.id, x: pc.x, y: pc.y, victim }); ach(S, id, 'brilliant'); }
        const kings = new Set(legalMoves(S, pc).filter(m => m[2]).map(([x, y]) => pieceAt(S, x, y)).filter(o => o && o.kind === 0 && hostile(S, o.owner, id)).map(o => o.owner));
        if (kings.size >= 2) ach(S, id, 'germanfork');
      }
      checkWin(S, ev);
      break;
    }
    case 'buy': {
      const kind = +a.kind;
      if (!p.king) return { ok: false, err: 'Без короля покупать нельзя' };
      if (!(kind >= 1 && kind <= 5)) return { ok: false, err: 'Неизвестная фигура' };
      if (p.blocks < cfg.buy[kind]) return { ok: false, err: 'Не хватает монет' };
      if (piecesOf(S, id).length >= cfg.maxPieces) return { ok: false, err: `Не больше ${cfg.maxPieces} фигур` };
      if (!buyTargets(S, id).some(([x, y]) => x === a.x && y === a.y)) return { ok: false, err: 'Фигура появляется только рядом с королём' };
      p.blocks -= cfg.buy[kind]; p.stats.bought++;
      const pc = { id: S.nid++, owner: id, kind, x: a.x, y: a.y };
      if (kind === 5) pc.dir = a.dir >= 0 && a.dir <= 3 ? a.dir | 0 : pawnAutoDir(S, a.x, a.y, id);   // пешка сразу смотрит в выбранную сторону
      S.pieces.push(pc);
      ev.push({ type: 'buy', id, piece: { ...pc }, blocks: p.blocks });
      san = `+${PIECE_SAN[kind]} ${sq(a.x, a.y, n)}`; sqs = [[a.x, a.y]];
      if (!tripMine(S, a.x, a.y, ev)) openCrate(S, a.x, a.y, ev);
      break;
    }
    case 'build': {
      if (!p.king) return { ok: false, err: 'Без короля строить нельзя' };
      if (p.blocks < cfg.pawnCost) return { ok: false, err: 'Не хватает монет на ферму' };
      if (pawnsOf(S, id).length >= farmCap(S, id)) return { ok: false, err: `Не больше ${farmCap(S, id)} ферм — построй дом, чтобы ставить больше` };
      if (!targetsFor(S, id, 'build').some(([x, y]) => x === a.x && y === a.y)) return { ok: false, err: 'Ферму ставят рядом с королём' };
      p.blocks -= cfg.pawnCost; p.stats.built++;
      const w = { id: S.nid++, owner: id, x: a.x, y: a.y, level: 1 };
      S.pawns.push(w);
      ev.push({ type: 'build', id, pawn: { ...w }, blocks: p.blocks });
      san = `ферма ${sq(a.x, a.y, n)}`; sqs = [[a.x, a.y]];
      tripMine(S, a.x, a.y, ev);
      break;
    }
    case 'upgrade_pawn': {
      const w = S.pawns.find(o => o.id === a.pawn && o.owner === id);
      if (!w) return { ok: false, err: 'Это не твоя ферма' };
      if (w.level >= 4) return { ok: false, err: 'Ферма уже максимального уровня' };
      const cost = pawnUpCost(S, w);
      if (p.blocks < cost) return { ok: false, err: 'Не хватает монет' };
      p.blocks -= cost; w.level++;
      ev.push({ type: 'pawn_up', id, pawn: w.id, level: w.level, x: w.x, y: w.y, blocks: p.blocks });
      san = `ферма ${sq(w.x, w.y, n)} ↑${w.level}`; sqs = [[w.x, w.y]];
      break;
    }
    case 'silo': case 'mortar': case 'layer': case 'aa': case 'bag': case 'house': case 'tower': case 'lab': case 'barracks': case 'mine': case 'boat': case 'sat': case 'turret': case 'mg': case 'wire': case 'flamer': case 'depot': case 'forge': {
      const d = STRUCT[a.type];
      if (a.type === 'bag' && bagsLeft(S, id) <= 0) return { ok: false, err: `За партию можно поставить только ${cfg.bagsPerGame} мешка` };
      if (!p.king) return { ok: false, err: 'Без короля строить нельзя' };
      const price = structCost(S, id, a.type);
      if (p.blocks < price) return { ok: false, err: 'Не хватает монет' };
      if (countOf(S, id, a.type) >= cfg[d.max]) return { ok: false, err: `Не больше ${cfg[d.max]} шт.` };
      if (!targetsFor(S, id, a.type).some(([x, y]) => x === a.x && y === a.y)) return { ok: false, err: { mine: 'Мину ставят рядом с королём или ладьёй', boat: 'Судно спускают на воду рядом с королём, ладьёй или ферзём', tower: 'Слишком близко к другой башне' }[a.type] || 'Строить можно только рядом с королём, ладьёй или ферзём' };
      p.blocks -= price;
      if (a.type === 'boat') {
        const b = { id: S.nid++, owner: id, x: a.x, y: a.y };
        S.boats.push(b);
        ev.push({ type: 'boat', id, boat: { ...b }, blocks: p.blocks });
        san = `судно ${sq(a.x, a.y, n)}`; sqs = [[a.x, a.y]];
        break;
      }
      const st = { id: S.nid++, owner: id, type: a.type, x: a.x, y: a.y, ready: p.turns + (a.type === 'barracks' ? cfg.barracksEvery : 1) };
      if (a.type === 'bag') p.bags = (p.bags || 0) + 1;
      if (a.type === 'mg' || a.type === 'flamer') st.dir = dirAway(S, a.x, a.y);
      if (S.together && GUNS.includes(a.type)) st.ammo = cfg.ztAmmo;
      if (a.type === 'wire') st.hp = cfg.wireHp;
      S.structs.push(st);
      ev.push({ type: 'struct', id, struct: { ...st }, blocks: p.blocks });
      san = `${{ silo: '🚀', mortar: 'гранатомёт', layer: 'миномёт', aa: 'ПВО', bag: 'мешок', house: 'дом', tower: 'башня', lab: 'лаборатория', barracks: 'казарма', mine: 'мина', sat: '📡', turret: 'турель', mg: 'пулемёт', wire: 'проволока', flamer: 'огнемёт', depot: 'склад', forge: 'кузница' }[a.type]} ${sq(a.x, a.y, n)}`; sqs = [[a.x, a.y]];
      tripMine(S, a.x, a.y, ev);
      break;
    }
    case 'revive': {
      const q = player(S, a.id);
      if (!S.together || !q || q.alive || q.cause === 'left') return { ok: false, err: 'Этого игрока нельзя вернуть' };
      if (p.blocks < cfg.reviveCost) return { ok: false, err: `Нужно ${cfg.reviveCost} монет` };
      const spot = reviveSpot(S); if (!spot) return { ok: false, err: 'У крепости нет свободной клетки' };
      p.blocks -= cfg.reviveCost;
      q.alive = true; q.king = true; q.place = 0; q.cause = null; q.heir = null;
      const pc = { id: S.nid++, owner: q.id, kind: 0, x: spot[0], y: spot[1] }; S.pieces.push(pc);
      ev.push({ type: 'revive', id: q.id, by: id, piece: { ...pc }, blocks: p.blocks });
      san = `♔ возвращён ${sq(spot[0], spot[1], n)}`; sqs = [spot];
      break;
    }
    case 'reload': {
      const g = (S.structs || []).find(o => o.id === a.st);
      if (!S.together || !canReload(S, id, g)) return { ok: false, err: 'Перезарядить можно, когда своя фигура вплотную и патроны не полные' };
      if (p.blocks < cfg.ztReloadCost) return { ok: false, err: `Нужно ${cfg.ztReloadCost} монет` };
      p.blocks -= cfg.ztReloadCost; g.ammo = cfg.ztAmmo;
      ev.push({ type: 'reload', id, st: g.id, x: g.x, y: g.y, ammo: g.ammo, blocks: p.blocks });
      san = `перезарядка ${sq(g.x, g.y, n)}`; sqs = [[g.x, g.y]];
      break;
    }
    case 'car_fix': case 'car_in': case 'car_out': case 'drive': case 'refuel': {
      const r = carAct(S, p, a, ev); if (r.err) return { ok: false, err: r.err };
      san = r.san; sqs = r.sqs;
      break;
    }
    case 'upgrade': {   // улучшение постройки за детали команды
      const g = (S.structs || []).find(o => o.id === a.st);
      if (!S.together || !g || !ally(S, g.owner, id)) return { ok: false, err: 'Это не ваша постройка' };
      const tree = UPGRADES[g.type]; if (!tree || !tree[a.path]) return { ok: false, err: 'Такого улучшения нет' };
      if (g.up) return { ok: false, err: 'Уже улучшено' };
      if ((S.parts || 0) < cfg.upParts) return { ok: false, err: `Нужно ${cfg.upParts} детали` };
      S.parts -= cfg.upParts; g.up = a.path;
      ev.push({ type: 'upgrade', id, st: g.id, x: g.x, y: g.y, up: a.path, parts: S.parts });
      san = `⚙ ${tree[a.path][0]} ${sq(g.x, g.y, n)}`; sqs = [[g.x, g.y]];
      break;
    }
    case 'armor': {   // кузница: броня фигуре вплотную
      const f = (S.structs || []).find(o => o.id === a.forge && o.type === 'forge' && ally(S, o.owner, id));
      const pc = S.pieces.find(o => o.id === a.piece && o.owner === id);
      if (!S.together || !f || !pc || cheb([pc.x, pc.y], [f.x, f.y]) !== 1) return { ok: false, err: 'Нужна своя фигура вплотную к кузнице' };
      if (pc.armor) return { ok: false, err: 'Броня уже есть' };
      if ((S.parts || 0) < cfg.armorParts) return { ok: false, err: `Нужна ${cfg.armorParts} деталь` };
      S.parts -= cfg.armorParts; pc.armor = 1;
      ev.push({ type: 'armor', id, piece: pc.id, x: pc.x, y: pc.y, forge: f.id, parts: S.parts });
      san = `🛡 ${PIECE_SAN[pc.kind]} ${sq(pc.x, pc.y, n)}`; sqs = [[pc.x, pc.y]];
      break;
    }
    case 'mgdir': {
      const g = S.structs.find(o => o.id === a.mg && o.owner === id && (o.type === 'mg' || o.type === 'flamer'));
      if (!g || !Number.isInteger(a.dir) || a.dir < 0 || a.dir > 7) return { ok: false, err: 'Это не твой пулемёт' };
      if (g.dir === a.dir) return { ok: false, err: 'Он уже смотрит туда' };
      g.dir = a.dir;
      ev.push({ type: 'mg_turn', id, st: g.id, dir: a.dir });
      san = `пулемёт ↻ ${sq(g.x, g.y, n)}`; sqs = [[g.x, g.y]];
      break;
    }
    case 'deposit': {
      const bank = S.structs.find(o => o.id === a.bank && o.owner === id && o.type === 'bank');
      const dp = cfg.deposits[a.kind];
      if (!bank) return { ok: false, err: 'Нет банка' };
      if (!dp) return { ok: false, err: 'Неизвестный вклад' };
      if (bank.dep) return { ok: false, err: 'Вклад уже лежит в банке' };
      if (p.blocks < dp[0]) return { ok: false, err: 'Не хватает монет' };
      p.blocks -= dp[0];
      bank.dep = { kind: a.kind, cost: dp[0], pay: dp[1], at: p.turns + cfg.depositTurns };
      ev.push({ type: 'deposit', id, bank: bank.id, x: bank.x, y: bank.y, kind: a.kind, cost: dp[0], pay: dp[1], blocks: p.blocks, at: bank.dep.at });
      san = `вклад ${DEPOSIT_NAMES[a.kind]}`; sqs = [[bank.x, bank.y]];
      break;
    }
    case 'boat_move': {
      if (lavaOn(S)) return { ok: false, err: 'Вода стала лавой' };
      const b = (S.boats || []).find(o => o.id === a.boat && o.owner === id);
      if (!b) return { ok: false, err: 'Это не твоё судно' };
      if (pieceAt(S, b.x, b.y)) return { ok: false, err: 'На судне фигура — ходи фигурой' };
      if (!boatMoves(S, b).some(([x, y]) => x === a.x && y === a.y)) return { ok: false, err: 'Судно плавает на 1 клетку по свободной воде' };
      const from = [b.x, b.y]; b.x = a.x; b.y = a.y;
      ev.push({ type: 'boat_move', id, boat: b.id, from, to: [a.x, a.y], income: boatIncome(S, b) });
      san = `судно ${sq(a.x, a.y, n)}`; sqs = [from, [a.x, a.y]];
      break;
    }
    case 'launch': {
      const silo = S.structs.find(o => o.id === a.silo && o.owner === id && (o.type === 'silo' || o.type === 'mortar' || o.type === 'layer'));
      if (!silo) return { ok: false, err: 'Нет ракетной станции' };
      if (silo.type === 'layer') {   // миномёт: сразу 4 мины в квадрат 5×5, одна — с флажком, видна всем
        if (!siloReady(S, silo)) return { ok: false, err: `Миномёт перезаряжается: ещё ${siloWait(S, silo)} ${siloWait(S, silo) === 1 ? 'ход' : 'хода'}` };
        if (!inRange(S, silo, a.x, a.y)) return { ok: false, err: `Миномёт бьёт не дальше ${siloRangeOf(S, id)} клеток` };
        if (inEnemySmoke(S, a.x, a.y, id)) return { ok: false, err: 'В дыму не прицелиться' };
        const R = cfg.layerArea, free = [];
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          const x = a.x + dx, y = a.y + dy;
          if (cellOn(S, x, y) && !isWater(S, x, y) && !monsterAt(S, x, y) && !pieceAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && !structAt(S, x, y) && !crateAt(S, x, y) && !(S.cities || []).some(c => c.x === x && c.y === y)) free.push([x, y]);
        }
        if (!free.length) return { ok: false, err: 'Мины некуда положить: всё занято' };
        for (let i = free.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [free[i], free[j]] = [free[j], free[i]]; }
        const cells = free.slice(0, cfg.layerMines), pubI = Math.floor(rand(S) * cells.length);
        silo.ready = p.turns + cfg.layerCooldown;
        cells.forEach(([x, y], i) => S.structs.push({ id: S.nid++, owner: id, type: 'mine', x, y, laid: true, ...(i === pubI ? { pub: true } : {}) }));
        ev.push({ type: 'minelay', id, silo: silo.id, from: [silo.x, silo.y], x: a.x, y: a.y, cells, pub: cells[pubI] });
        san = `миномёт ${sq(a.x, a.y, n)}`; sqs = [[silo.x, silo.y], [a.x, a.y]];
        break;
      }
      const mortar = silo.type === 'mortar';
      if (!siloReady(S, silo)) return { ok: false, err: `${mortar ? 'Гранатомёт' : 'Станция'} перезаряжается: ещё ${siloWait(S, silo)} ${siloWait(S, silo) === 1 ? 'ход' : 'хода'}` };
      if (!inRange(S, silo, a.x, a.y)) return { ok: false, err: `Ракеты летят не дальше ${siloRangeOf(S, id)} клеток` };
      if (mortar && S.strikes.some(o => o.owner === id && o.silo === silo.id)) return { ok: false, err: 'Гранатомёт уже навёл удар' };
      if (inEnemySmoke(S, a.x, a.y, id)) return { ok: false, err: 'В дыму не прицелиться' };
      silo.ready = p.turns + (mortar ? cfg.mortarCooldown : cfg.siloCooldown);
      const st = { id: S.nid++, owner: id, from: [silo.x, silo.y], x: a.x, y: a.y, round: S.round, silo: silo.id, ...(mortar ? { mortar: true } : {}) };
      S.strikes.push(st); p.stats.launched++;
      ev.push({ type: 'launch', id, silo: silo.id, from: [silo.x, silo.y], x: a.x, y: a.y, strike: st.id, n: mortar ? 1 : salvoFor(S, id, a.x, a.y), mortar });
      san = `${mortar ? '💣' : '🚀'} ${sq(a.x, a.y, n)}`; sqs = [[silo.x, silo.y], [a.x, a.y]];
      break;
    }
    case 'repair': {   // восстановить разбомбленный город (20) или шахту (15)
      const c = (S.cities || []).find(o => o.id === a.city);
      if (!c || !c.ruined) return { ok: false, err: 'Здесь нечего чинить' };
      if (!canRepair(S, id, c)) return { ok: false, err: p.blocks < repairCost(S, c) ? 'Не хватает монет' : 'Нужна твоя фигура в зоне руин' };
      p.blocks -= repairCost(S, c); c.ruined = false; c.owner = null;
      ev.push({ type: 'repair', id, city: c.id, x: c.x, y: c.y, kind: c.kind, cost: repairCost(S, c), blocks: p.blocks });
      san = `🔧 ${c.kind === 'quarry' ? '⛏' : '🏙'} ${sq(c.x, c.y, n)}`; sqs = [[c.x, c.y]];
      break;
    }
    case 'para': {   // спутник 5G: вызов десанта (до 4 фигур на парашютах в квадрат 3×3)
      const sat = S.structs.find(o => o.id === a.sat && o.owner === id && o.type === 'sat');
      if (!sat) return { ok: false, err: 'Нет спутника' };
      if ((S.paras || []).some(o => o.owner === id)) return { ok: false, err: 'Твой десант ещё в воздухе' };
      const kinds = (Array.isArray(a.kinds) ? a.kinds : []).map(k => k | 0).filter(k => k >= 1 && k <= 5).slice(0, cfg.paraMax);
      if (!kinds.length) return { ok: false, err: 'Выбери фигуры для десанта' };
      if (piecesOf(S, id).length + kinds.length > cfg.maxPieces) return { ok: false, err: `Не больше ${cfg.maxPieces} фигур` };
      const cost = cfg.paraCost + kinds.reduce((t, k) => t + cfg.buy[k], 0);
      if (p.blocks < cost) return { ok: false, err: `Нужно ${cost} монет` };
      const spots = paraSpots(S, a.x | 0, a.y | 0);
      if (spots.length < kinds.length) return { ok: false, err: 'Мало места для высадки' };
      p.blocks -= cost; p.stats.bought += kinds.length;
      // самолёт заходит со стороны спутника; ПВО врагов на пути: одно — 50%, два и больше — 100%
      const tx = a.x | 0, ty = a.y | 0, dx = tx - sat.x, dy = ty - sat.y, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
      let ex = tx, ey = ty; while (inGrid(S, Math.round(ex - ux), Math.round(ey - uy))) { ex -= ux; ey -= uy; }
      const path = []; for (let t = 0, L = Math.hypot(tx - ex, ty - ey); t <= L; t += 0.5) { const c = [Math.round(ex + ux * t), Math.round(ey + uy * t)]; if (!path.some(q => q[0] === c[0] && q[1] === c[1])) path.push(c); }
      const aas = (S.structs || []).filter(o => o.type === 'aa' && hostile(S, o.owner, id) && path.some(([x, y]) => aaCovers(S, o, x, y)));
      const shot = aas.length >= 2 || (aas.length === 1 && rand(S) < 0.5);
      const from = [ex - ux * 2, ey - uy * 2], to = [tx + ux * (S.size + 2), ty + uy * (S.size + 2)];
      if (shot) {
        const aa = aas[0], at = path.find(([x, y]) => aaCovers(S, aa, x, y)), shooter = player(S, aa.owner);
        const reward = 10 + Math.floor(kinds.reduce((t, k) => t + cfg.buy[k], 0) / 2);
        if (shooter) { shooter.blocks += reward; shooter.stats.earned += reward; }
        ev.push({ type: 'para_plane', id, sat: sat.id, from, to, drop: [tx, ty], kinds, cost, blocks: p.blocks, shot: { by: aa.owner, aa: aa.id, at, reward, blocks: shooter ? shooter.blocks : 0 } });
        S.log.push({ round: S.round, id: aa.owner, san: `✈💥 десант сбит +${reward}`, kind: 'aa', sqs: [at] });
      } else {
        const cells = kinds.map((k, i) => [spots[i][0], spots[i][1], k]);
        const pid = S.nid++; (S.paras ||= []).push({ id: pid, owner: id, cells, land: S.round + cfg.paraFall });
        ev.push({ type: 'para_plane', para: pid, id, sat: sat.id, from, to, drop: [tx, ty], kinds, cost, blocks: p.blocks, cells, land: S.round + cfg.paraFall });
      }
      san = `✈ десант ${sq(tx, ty, n)}`; sqs = [[sat.x, sat.y], [tx, ty]];
      break;
    }
    case 'scan': {   // спутник 5G: просвечивает до 3 соседних клеток кустов до своего следующего хода и выжигает одну из них
      const sat = S.structs.find(o => o.id === a.sat && o.owner === id && o.type === 'sat');
      if (!sat) return { ok: false, err: 'Нет спутника' };
      const cells = (Array.isArray(a.cells) ? a.cells : []).slice(0, 3).map(c => [c[0] | 0, c[1] | 0]);
      if (!cells.length || new Set(cells.map(([x, y]) => x + ',' + y)).size !== cells.length) return { ok: false, err: 'Выбери кусты' };
      if (!cells.every(([x, y]) => inGrid(S, x, y) && grassAt(S, x, y))) return { ok: false, err: 'Можно выбрать только кусты' };
      const conn = [cells[0]]; for (let k = 0; k < cells.length; k++) for (const c of cells) if (!conn.includes(c) && conn.some(q => cheb(q, c) === 1)) conn.push(c);
      if (conn.length !== cells.length) return { ok: false, err: 'Кусты должны быть рядом друг с другом' };
      const idx = cells.map(([x, y]) => y * n + x), burn = cells[Math.floor(rand(S) * cells.length)];
      (S.scans ||= []).push({ id: S.nid++, owner: id, cells: idx, until: p.turns + 2 });
      ev.push({ type: 'scan', id, sat: sat.id, from: [sat.x, sat.y], cells, burn });
      burnGrass(S, burn[0], burn[1], ev);
      san = `📡 ${sq(cells[0][0], cells[0][1], n)}`; sqs = [[sat.x, sat.y], ...cells];
      break;
    }
    case 'mineswap': {   // фигура встала на мину: подставить соседнюю свою фигуру или принять взрыв
      const mp = S.minePend;
      if (!mp || mp.pid !== id) return { ok: false, err: 'Нечего решать' };
      S.minePend = null;
      const pc = S.pieces.find(o => o.id === mp.piece);
      const fr = a.with != null && mp.opts.includes(a.with) ? S.pieces.find(o => o.id === a.with && o.owner === id) : null;
      if (fr && pc) {
        const back = [fr.x, fr.y];
        fr.x = pc.x; fr.y = pc.y; pc.x = back[0]; pc.y = back[1];
        ev.push({ type: 'mine_swap', id, piece: pc.id, with: fr.id, a: [fr.x, fr.y], b: back });
      }
      tripMine(S, mp.x, mp.y, ev);
      san = fr ? `${PIECE_SAN[fr.kind]} ⇄ 💥 ${sq(mp.x, mp.y, n)}` : `💥 ${sq(mp.x, mp.y, n)}`; sqs = [[mp.x, mp.y]];
      break;
    }
    case 'pass': { const k = kingOf(S, id) || piecesOf(S, id)[0]; ev.push({ type: 'pass', id, x: k ? k.x : 0, y: k ? k.y : 0 }); san = 'пропуск'; break; }
    default: return { ok: false, err: 'Неизвестное действие' };
  }
  if (!S.over) {
    const checked = S.players.filter(q => !ally(S, q.id, id) && q.alive && q.king && (attackedBy(S, kingOf(S, q.id), id) || (a.type === 'launch' && inStrike(S, kingOf(S, q.id).x, kingOf(S, q.id).y, id))));
    if (checked.length) { san += '+'; ev.push({ type: 'check', id, kings: checked.map(q => ({ id: q.id, x: kingOf(S, q.id).x, y: kingOf(S, q.id).y })) }); }
  }
  if (a.type === 'move' && !S.over && rand(S) < (cfg.skelChance ?? 0.005)) { ev.push({ type: 'skeleton', id }); ach(S, id, 'skeleton'); }   // 0.5%: после хода пробегает скелет
  const entry = { round: S.round, id, san, kind: a.type, sqs };
  // ход в кусте: тем, кто фигуру не видит, — ни текста, ни жёлтых клеток последнего хода
  if (movedPc && (S.grass || []).length && S.pieces.includes(movedPc)) { const hid = S.players.filter(q => q.alive && !ally(S, q.id, id) && hiddenFrom(S, movedPc, q.id)).map(q => q.id); if (hid.length) entry.hid = hid; }
  S.log.push(entry);
  if (!S.together) for (const o of S.pieces) markOpen(S, o.owner, [[o.x, o.y]]);   // сапёр: клетки под фигурами открыты
  if (S.minePend && S.minePend.pid === id && !S.over) return { ok: true, events: ev };   // ждём решения по мине, ход не кончается
  if (!S.over) updateCities(S, ev);
  if (!S.over && (S.monsters || []).length) scpWatch(S, ev);
  if (S.together && !S.over && p.alive && a.type !== 'pass') {   // в орде у каждого два действия за ход
    p.acted = (p.acted || 0) + 1;
    if (p.acted < cfg.ztActions) { ev.push({ type: 'action_left', id, left: cfg.ztActions - p.acted }); return { ok: true, events: ev }; }
  }
  if (!S.over) endTurn(S, ev, p);
  return { ok: true, events: ev };
}

/** Удар по стене. true — стена устояла (фигура остаётся на месте и ход закончен). */
function hitWall(S, x, y, by, ev, who) {
  const w = wallAt(S, x, y);
  if (!w) return false;
  w.hp--;
  if (w.hp > 0) { ev.push({ type: 'wall_hit', id: by.id, wall: w.id, x, y, hp: w.hp, ...who }); return true; }
  return false;   // стена рухнет внутри capture(), фигура займёт клетку
}

/** Взятие на клетке (x, y). Возвращает описание и число добавленных событий. */
function capture(S, x, y, by, ev, fromMove) {
  const before = ev.length;
  const zb = zombieAt(S, x, y);
  if (zb && zb.kind === 'zombie') {
    const dmg = isBoss(zb) && !fromMove ? 4 : zb.hp || 1;
    const reward = by && dmg >= (zb.hp || 1) ? zReward(S, zb) : 0;
    const info = { what: zb.kind, id: zb.id, kind: zb.z, owner: null, x, y, reward, by: by ? by.id : null };
    hurtZ(S, zb, dmg, by, ev, fromMove);
    info.blocks = by ? by.blocks : 0;
    return { info, events: ev.length - before };
  }
  if (zb) {   // зомби/кабан/медведь, взятый фигурой, умирает насовсем
    S.monsters = S.monsters.filter(o => o !== zb);
    const reward = by ? S.cfg[PREY[zb.kind]] : 0; if (reward) { by.blocks += reward; by.stats.earned += reward; }
    const info = { what: zb.kind, id: zb.id, kind: zb.z, owner: null, x, y, reward, by: by ? by.id : null, blocks: by ? by.blocks : 0 };
    ev.push({ type: 'zombie_dead', monster: zb.id, mkind: zb.kind, x, y, by: info.by, reward, blocks: info.blocks });
    if (by && (zb.kind === 'bear' || zb.kind === 'boar')) S.log.push({ round: S.round, id: by.id, san: `${zb.kind === 'bear' ? '🐻 медведь' : '🐗 кабан'} +${reward}`, kind: 'chaos', sqs: [[x, y]] });
    if (zb.kind === 'creeper' && fromMove) S._boom = [x, y];   // крипера взяли — взорвётся вместе со взявшим
    return { info, events: ev.length - before };
  }
  if (bushAt(S, x, y)) {   // таинственный куст съеден фигурой
    S.bush = S.bush.filter(i => i !== y * S.size + x);
    const info = { what: 'bush', owner: null, x, y, reward: 0, by: by ? by.id : null };
    ev.push({ type: 'bush_eat', x, y, by: by ? by.id : null });
    return { info, events: ev.length - before };
  }
  const ru = ruinAt(S, x, y);
  if (ru) {   // руины сносятся, клетка снова обычная; монет не дают
    S.cities = S.cities.filter(o => o !== ru); S.cells[y * S.size + x] = 1;
    const info = { what: 'ruin', id: ru.id, kind: ru.kind, owner: null, x, y, reward: 0, by: by ? by.id : null, blocks: by ? by.blocks : 0 };
    ev.push({ type: 'captured', ...info });
    return { info, events: ev.length - before };
  }
  const pc = pieceAt(S, x, y), w = pc ? null : pawnAt(S, x, y), wl = pc || w ? null : wallAt(S, x, y), st = pc || w || wl ? null : structAt(S, x, y);
  const bt = pc || w || wl || st ? null : boatAt(S, x, y);
  let info;
  if (bt) {
    S.boats = S.boats.filter(o => o !== bt);
    const reward = by && !ally(S, by.id, bt.owner) ? Math.floor(S.cfg.boatCost / 2) : 0;
    if (by && !ally(S, by.id, bt.owner)) ach(S, by.id, 'pirate');
    if (reward) { by.blocks += reward; by.stats.earned += reward; }
    info = { what: 'boat', id: bt.id, owner: bt.owner, x, y, reward, by: by ? by.id : null, blocks: by ? by.blocks : 0 };
    ev.push({ type: 'captured', ...info });
    return { info, events: ev.length - before };
  }
  if (st && st.type === 'car') {
    breakCar(S, st, ev);
    return { info: { what: 'car', id: st.id, owner: st.owner, x, y, reward: 0, by: null, blocks: 0 }, events: ev.length - before };
  }
  if (st) {
    S.structs = S.structs.filter(o => o !== st);
    let reward = by && !ally(S, by.id, st.owner) ? Math.floor(S.cfg[STRUCT[st.type].cost] / 2) : 0;
    if (st.type === 'bank' && st.dep && by && !ally(S, by.id, st.owner)) reward += st.dep.cost;   // вклад достаётся тому, кто сломал банк
    if ((st.type === 'silo' || st.type === 'mortar') && (S.strikes || []).some(o => o.silo === st.id)) {   // станцию сломали — наведённый залп отменяется
      for (const o of S.strikes.filter(q => q.silo === st.id)) ev.push({ type: 'strike_cancel', strike: o.id, x: o.x, y: o.y, from: o.from });
      S.strikes = S.strikes.filter(o => o.silo !== st.id);
    }
    if (st.type === 'lab') { const o = player(S, st.owner); if (o && o.research) { ev.push({ type: 'research_lost', id: o.id, key: o.research.key }); o.research = null; } }
    if (reward) { by.blocks += reward; by.stats.earned += reward; }
    info = { what: 'struct', stype: st.type, id: st.id, owner: st.owner, x, y, reward, by: by ? by.id : null, blocks: by ? by.blocks : 0 };
    ev.push({ type: 'captured', ...info });
  } else if (wl) {
    S.walls = S.walls.filter(o => o !== wl);
    info = { what: 'wall', id: wl.id, owner: wl.owner, x, y, reward: 0, by: by ? by.id : null, blocks: by ? by.blocks : 0 };
    ev.push({ type: 'captured', ...info });
  } else if (pc) {
    const victim = player(S, pc.owner);
    S.pieces = S.pieces.filter(o => o !== pc);
    victim.stats.lost++;
    if (by && ally(S, by.id, pc.owner)) by = null;   // своих и союзников бьёт только ракета — без награды
    const bag = pc.kind === 0 && victim.king && bagOf(S, victim.id);
    // с мешком король не погибает, но все монеты уходят тому, кто его взял
    let reward = pc.kind === 0 ? (bag ? victim.blocks : Math.floor(victim.blocks * S.cfg.kingLootShare)) : Math.floor(S.cfg.buy[pc.kind] / 2);
    if (pc.kind === 0 && (by || bag)) victim.blocks -= reward;
    if (by) { by.blocks += reward; by.stats.earned += reward; by.stats.captures++; } else reward = 0;
    if (by && !ally(S, by.id, pc.owner)) { if (!S.firstBlood) { S.firstBlood = 1; ach(S, by.id, 'firstblood'); } if (pc.kind === 0) ach(S, by.id, 'regicide'); }
    info = { what: 'piece', id: pc.id, kind: pc.kind, owner: pc.owner, x, y, reward, by: by ? by.id : null, blocks: by ? by.blocks : 0 };
    ev.push({ type: 'captured', ...info });
    if (pc.kind === 0) kingDown(S, victim, by, ev, 'captured');
    else if (victim.alive && !piecesOf(S, victim.id).length) eliminate(S, victim.id, 'wiped', ev);
  } else if (w) {
    S.pawns = S.pawns.filter(o => o !== w);
    if (by && ally(S, by.id, w.owner)) by = null;
    const reward = by ? S.cfg.pawnReward : 0;
    if (by) { by.blocks += reward; by.stats.earned += reward; }
    info = { what: 'pawn', id: w.id, owner: w.owner, x, y, reward, by: by ? by.id : null, blocks: by ? by.blocks : 0, level: w.level };
    ev.push({ type: 'captured', ...info });
  }
  void fromMove;
  return { info, events: ev.length - before };
}

const bagOf = (S, id) => (S.structs || []).find(o => o.owner === id && o.type === 'bag' && cellOn(S, o.x, o.y));
/** Король возрождается на спальном мешке (мешок при этом исчезает). */
function respawn(S, victim, by, ev) {
  const bag = bagOf(S, victim.id);
  if (!bag || !victim.alive) return false;
  S.structs = S.structs.filter(o => o !== bag);
  if (victim.blocks) victim.blocks = 0;
  const k = { id: S.nid++, owner: victim.id, kind: 0, x: bag.x, y: bag.y };
  S.pieces.push(k);
  if (by) by.kills++;
  ev.push({ type: 'respawn', id: victim.id, by: by ? by.id : null, bag: bag.id, piece: { ...k }, left: bagsLeft(S, victim.id) });
  S.log.push({ round: S.round, id: victim.id, san: `Кр ⟲ ${sq(bag.x, bag.y, S.size)}`, kind: 'respawn', by: by ? by.id : null, sqs: [[bag.x, bag.y]] });
  return true;
}
function kingDown(S, victim, by, ev, cause) {
  if (!victim.king) return;
  if (respawn(S, victim, by, ev)) return;
  (S._fallen ||= []).push(victim.id);
  victim.king = false; victim.cause = cause;
  victim.place = withKing(S).length + 1;
  if (by) by.kills++;
  ev.push({ type: 'king_down', id: victim.id, by: by ? by.id : null, cause, place: victim.place });
  S.log.push({ round: S.round, id: victim.id, san: 'король пал', kind: 'kill', by: by ? by.id : null, sqs: [] });
  eliminate(S, victim.id, cause, ev);   // армия сразу исчезает; в командном режиме фермы остаются
}

/** Игрок покидает доску: все его фигуры и пешки исчезают. */
function eliminate(S, id, cause, ev, delay = 0) {
  const p = player(S, id);
  if (!p || !p.alive) return;
  if (p.king) { p.king = false; p.place = withKing(S).length + 1; p.cause = cause; S.log.push({ round: S.round, id, san: { time: 'время вышло', left: 'сдался', rounds: 'лимит кругов' }[cause] || 'выбыл', kind: 'kill', sqs: [] }); }
  p.alive = false;
  const keepFarms = !!S.teams;
  const pieces = piecesOf(S, id).map(o => ({ id: o.id, x: o.x, y: o.y, kind: o.kind })), pawns = keepFarms ? [] : pawnsOf(S, id).map(w => ({ id: w.id, x: w.x, y: w.y }));
  const walls = wallsOf(S, id).map(w => ({ id: w.id, x: w.x, y: w.y })), structs = structsOf(S, id).filter(w => w.type !== 'mine').map(w => ({ id: w.id, x: w.x, y: w.y }));   // мины переживают хозяина
  S.pieces = S.pieces.filter(o => o.owner !== id); if (!keepFarms) S.pawns = S.pawns.filter(w => w.owner !== id); S.walls = S.walls.filter(w => w.owner !== id);
  for (const c of S.cities || []) if (c.owner === id) c.owner = null;
  if (keepFarms) pickHeirs(S);
  const boats = boatsOf(S, id).map(w => ({ id: w.id, x: w.x, y: w.y }));
  for (const c of S.structs.filter(w => w.type === 'car' && w.owner === id)) { const heir = living(S).find(q => q.id !== id); if (heir) c.owner = heir.id; if (c.crew && c.crew.owner === id) c.crew = null; }
  S.structs = S.structs.filter(w => w.owner !== id || w.type === 'car' || w.type === 'mine'); S.strikes = S.strikes.filter(w => w.owner !== id); delete S.mem[id];
  S.boats = (S.boats || []).filter(b => b.owner !== id); S.sinking = (S.sinking || []).filter(o => o.owner !== id);
  ev.push({ type: 'dissolve', id, pieces, pawns, walls, structs, boats, delay, cause });
}

/** Фермы выбывших союзников: 50% их дохода получает живой союзник с наименьшим числом монет. */
function pickHeirs(S) {
  if (!S.teams) return;
  for (const d of S.players) {
    if (d.alive) continue;
    const heirs = S.players.filter(q => q.alive && q.team === d.team).sort((a, b) => a.blocks - b.blocks);
    d.heir = heirs.length ? heirs[0].id : null;
  }
}
function checkWin(S, ev) {
  if (S.over) return;
  if (S.together) return togetherWin(S, ev);
  let k = withKing(S);
  if (k.length === 0 && S._fallen && S._fallen.length) {
    // последние короли пали одновременно: побеждает тот, у кого сильнее армия
    const score = id => piecesOf(S, id).reduce((a, o) => a + (o.kind ? VALUE[o.kind] : 0), 0) * 10 + player(S, id).blocks;
    const best = [...S._fallen].sort((a, b) => score(b) - score(a))[0];
    k = [player(S, best)];
  }
  if (S.teams) {
    const teamsLeft = [...new Set(k.map(q => q.team))];
    if (teamsLeft.length <= 1) {
      S.over = true; S.winTeam = teamsLeft.length ? teamsLeft[0] : null; S.winner = k[0] ? k[0].id : null;
      for (const q of S.players) if (q.team === S.winTeam) q.place = 1;
      ev.push({ type: 'over', winner: S.winner, team: S.winTeam });
    }
    return;
  }
  if (k.length <= 1) {
    S.over = true; S.winner = k[0] ? k[0].id : null;
    if (k[0]) k[0].place = 1;
    ev.push({ type: 'over', winner: S.winner });
  }
}

/** Флаг (время вышло) или сдача. */
export function resign(S, id, cause = 'time') {
  const ev = [], p = player(S, id);
  if (!p || !p.alive || S.over) return ev;
  if (S.minePend && S.minePend.pid === id) S.minePend = null;
  const wasCurrent = currentId(S) === id;
  eliminate(S, id, cause, ev);
  checkWin(S, ev);
  if (wasCurrent && !S.over) endTurn(S, ev, null);
  return ev;
}

function endTurn(S, ev, actor) {
  if (actor && (S.scans || []).length) S.scans = S.scans.filter(sc => !(sc.owner === actor.id && actor.turns + 1 >= sc.until));   // просвет спутника гаснет после следующего хода владельца
  for (const q of S.players) if (q.blocks > (q.stats.peak || 0)) q.stats.peak = q.blocks;
  if (actor) { actor.turns = (actor.turns || 0) + 1; actor.acted = 0; }
  if (actor) for (const pc of S.pieces) if (pc.owner === actor.id && pc.stun > 0) pc.stun--;
  // остановка времени: тот же игрок ходит ещё раз, круг не меняется
  if (actor) actor.bonusTurn = false;
  if (actor && actor.extraTurn > 0 && actor.alive && !S.over) {
    actor.extraTurn--; actor.bonusTurn = true; fireTick(S, ev); S.turnNo++;
    ev.push({ type: 'timestop_turn', id: actor.id });
    beginTurn(S, ev); return;
  }
  if (actor && actor.timeStopped) { actor.timeStopped = false; ev.push({ type: 'timestop_end', id: actor.id }); }
  // судно, взятое в прошлый ход, тонет; фигура, оставшаяся на нём, тонет тоже
  if (actor) for (const sk of (S.sinking || []).filter(o => o.owner === actor.id && actor.turns >= o.born + 2)) {
    S.sinking = S.sinking.filter(o => o !== sk);
    const pc = pieceAt(S, sk.x, sk.y);
    ev.push({ type: 'sink', id: actor.id, x: sk.x, y: sk.y, piece: pc ? pc.id : null });
    if (pc) capture(S, sk.x, sk.y, null, ev, false);
    checkWin(S, ev);
    if (S.over) return;
  }
  fireTick(S, ev); if (S.over) return;
  S.turnNo++;
  for (let guard = 0; guard < 200 && !S.over; guard++) {
    if (!living(S).length) return;
    const n = S.order.length; let i = S.cur, wrapped = false;
    do { i = (i + 1) % n; if (i === 0) wrapped = true; } while (!player(S, S.order[i]).alive);
    S.cur = i;
    if (wrapped) { S.round++; processRound(S, ev); if (S.over) return; if (!current(S).alive) continue; }
    beginTurn(S, ev);
    if (S.over || current(S).alive) return;
  }
}

/** Молотов и цепной пожар кустов. Тикает в конце каждого хода любого игрока.
 *  Клетка падения сгорает целиком (как огонь в конце игры), горящий куст через ход поджигает соседние кусты (8 сторон),
 *  ещё через ход сам выгорает. Фигуры и постройки в загоревшихся кустах не страдают. */
function fireTick(S, ev) {
  const T = S.turnNo, n = S.size;
  if ((S.bfire || []).length) {
    const out = S.bfire.filter(f => f.lit <= T - 2), spread = S.bfire.filter(f => f.lit === T - 1);
    S.bfire = S.bfire.filter(f => f.lit > T - 2);
    for (const f of out) burnGrass(S, f.i % n, (f.i / n) | 0, ev);
    const lit = [];
    for (const f of spread) for (const [dx, dy] of DIR8) {
      const x = f.i % n + dx, y = ((f.i / n) | 0) + dy, i = y * n + x;
      if (inGrid(S, x, y) && grassAt(S, x, y) && !S.bfire.some(q => q.i === i) && !lit.includes(i)) lit.push(i);
    }
    for (const i of lit) S.bfire.push({ i, lit: T });
    if (lit.length) ev.push({ type: 'bush_fire', cells: lit.map(i => [i % n, (i / n) | 0]) });
  }
  for (const f of S.bfire || []) killWolvesAt(S, f.i % n, (f.i / n) | 0, ev, 'fire');
  for (const m of (S.molotovs || []).filter(o => o.at <= T)) {
    S.molotovs = S.molotovs.filter(o => o !== m);
    ev.push({ type: 'molotov_hit', id: m.owner, x: m.x, y: m.y });
    destroyAt(S, m.x, m.y, ev);   // всё на клетке сгорает, король тоже
    (S.bfire ||= []).push({ i: m.y * n + m.x, lit: T });   // от клетки падения огонь пойдёт по соседним кустам
  }
  afterKills(S, ev);
}
/** Свободные клетки суши в квадрате 3×3 вокруг точки высадки (центр первым). */
export function paraSpots(S, x, y) {
  const out = [];
  for (const [dx, dy] of [[0, 0], ...DIR8]) { const cx = x + dx, cy = y + dy; if (cellOn(S, cx, cy) && !isWater(S, cx, cy) && !pieceAt(S, cx, cy) && !wallAt(S, cx, cy) && !structAt(S, cx, cy) && !pawnAt(S, cx, cy) && !(S.paras || []).some(p => p.cells.some(c => c[0] === cx && c[1] === cy))) out.push([cx, cy]); }
  return out;
}
/** Приземление десанта: враг на клетке раздавлен, свой — десантник садится рядом. Под ними могут быть мины. */
function paraRound(S, ev) {
  for (const pr of (S.paras || []).filter(o => o.land <= S.round)) {
    S.paras = S.paras.filter(o => o !== pr);
    const p = player(S, pr.owner); if (!p || !p.alive) continue;
    const landed = [];
    for (let [x, y, kind] of pr.cells) {
      const o = pieceAt(S, x, y);
      if (o && !hostile(S, o.owner, p.id)) {   // своя фигура на месте — ищем соседнюю свободную
        const alt = [[0, 0], ...DIR8].map(([dx, dy]) => [x + dx, y + dy]).find(([cx, cy]) => cellOn(S, cx, cy) && !isWater(S, cx, cy) && !pieceAt(S, cx, cy) && !wallAt(S, cx, cy) && !structAt(S, cx, cy));
        if (!alt) continue; [x, y] = alt;
      } else if (o) { capture(S, x, y, null, ev, false); ach(S, p.id, 'para'); }   // враг раздавлен
      if (!cellOn(S, x, y) || pieceAt(S, x, y)) continue;
      for (let g = 0; g < 4 && (wallAt(S, x, y) || structAt(S, x, y) || pawnAt(S, x, y)); g++) capture(S, x, y, null, ev, false);
      const np = { id: S.nid++, owner: p.id, kind, x, y }; S.pieces.push(np); landed.push({ ...np });
    }
    ev.push({ type: 'para_land', id: p.id, para: pr.id, pieces: landed });
    for (const np of landed) tripMine(S, np.x, np.y, ev);
    afterKills(S, ev); if (S.over) return;
  }
}
function processRound(S, ev) {
  const cfg = S.cfg; S._fallen = [];
  S.scorch = (S.scorch || []).filter(o => o.until > S.round);
  pickHeirs(S);
  ev.push({ type: 'round', round: S.round, fogOff: S.rts && S.round === cfg.fogLiftRound });
  for (const w of S.warn.filter(o => o.dropRound <= S.round)) {
    const cells = [];
    for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (ringOf(S, x, y) === w.ring && S.cells[y * S.size + x]) { S.cells[y * S.size + x] = 0; cells.push([x, y]); }
    const gone = o => !S.cells[o.y * S.size + o.x];
    for (const m of (S.monsters || []).filter(o => o.kind === 'wolf' && gone(o))) killWolvesAt(S, m.x, m.y, ev, 'void');
    const lostPieces = S.pieces.filter(gone), lostPawns = S.pawns.filter(o => !cellOn(S, o.x, o.y));
    const lostBoats = (S.boats || []).filter(gone).map(o => o.id); S.boats = (S.boats || []).filter(o => !gone(o)); S.sinking = (S.sinking || []).filter(o => !gone(o));
    S.pieces = S.pieces.filter(o => !gone(o)); S.pawns = S.pawns.filter(o => cellOn(S, o.x, o.y));
    const lostWalls = S.walls.filter(o => !cellOn(S, o.x, o.y)).map(o => o.id); S.walls = S.walls.filter(o => cellOn(S, o.x, o.y));
    const lostStructs = S.structs.filter(o => !cellOn(S, o.x, o.y)).map(o => o.id); S.structs = S.structs.filter(o => cellOn(S, o.x, o.y));
    ev.push({ type: 'ring_drop', ring: w.ring, left: S.size - 2 * (w.ring + 1), cells, pieces: lostPieces.map(o => o.id), pawns: lostPawns.map(o => o.id), walls: lostWalls, structs: lostStructs, boats: lostBoats });
    for (const o of lostPieces) { const v = player(S, o.owner); v.stats.lost++; if (o.kind === 0) kingDown(S, v, null, ev, 'void'); }
    for (const p of living(S)) if (!piecesOf(S, p.id).length) eliminate(S, p.id, p.cause || 'void', ev);
    checkWin(S, ev);
    if (S.over) return;
    updateCities(S, ev);
  }
  S.warn = S.warn.filter(o => o.dropRound > S.round);
  if (cfg.shrink && S.nextRing >= S.ringsTotal && !S.warn.length) { fireRound(S, ev); if (S.over) return; }
  // птицы с монетами (2 раза за игру): кто первый кликнет — +5
  if (S.bird && !S.bird.taken) ev.push({ type: 'coinbird_gone', bird: S.bird.id });
  S.bird = null;
  if ((S.birdRounds || []).includes(S.round)) { S.bird = { id: S.nid++, taken: false }; ev.push({ type: 'coinbird', bird: S.bird.id, a: rand(S), y: rand(S) }); }
  paraRound(S, ev); if (S.over) return;
  airdropRound(S, ev); if (S.over) return;
  if (S.chaos) { chaosRound(S, ev); if (S.over) return; }
  if (S.together) { togetherRound(S, ev); if (S.over) return; }
  else if (cfg.zombie || S.monsters.some(m => m.kind === 'zombie') || (S.zspawns || []).length || (S.zrise || []).length) { zombieRound(S, ev); if (S.over) return; }
  cardRound(S, ev); if (S.over) return;
  if (S.round >= cfg.maxRounds) {
    // лимит кругов: побеждает сильнейшая армия (фигуры + монеты), в командах — сумма команды
    const score = q => piecesOf(S, q.id).reduce((a, o) => a + (o.kind ? VALUE[o.kind] : 0), 0) * 10 + q.blocks;
    const alive = withKing(S);
    if (S.teams) {
      const ts = [0, 1].map(t => alive.filter(q => q.team === t).reduce((a, q) => a + score(q), 0));
      const wt = ts[0] >= ts[1] ? 0 : 1;
      for (const q of alive) if (q.team !== wt) eliminate(S, q.id, 'rounds', ev);
    } else {
      const best = [...alive].sort((a, b) => score(b) - score(a))[0];
      for (const q of alive) if (q !== best) eliminate(S, q.id, 'rounds', ev);
    }
        checkWin(S, ev);
    if (S.over) return;
  }
  if (cfg.shrink && S.round >= cfg.shrinkStartRound && (S.round - cfg.shrinkStartRound) % cfg.shrinkEvery === 0 && S.nextRing < S.ringsTotal) {
    const w = { ring: S.nextRing++, dropRound: S.round + cfg.warnRounds };
    S.warn.push(w);
    ev.push({ type: 'ring_warn', ...w });
  }
}

/** Аирдроп: самолёт пролетает над ареной и сбрасывает ящик в зону города; ящик спускается на парашюте dropFall кругов. */
function airdropRound(S, ev) {
  const cfg = S.cfg; S.drops = S.drops || [];
  // Чинук сбрасывает ящик без парашюта: всё на клетке давит
  if (S.chinook && S.chinook.drop <= S.round) {
    const { x, y } = S.chinook; S.chinook = null;
    if (!S.cells[y * S.size + x]) ev.push({ type: 'chinook_away' });
    else {
      destroyAt(S, x, y, ev);
      const d = { id: S.nid++, x, y, land: S.round, landed: true, chinook: true, opens: S.round + cfg.chinookTimer };
      S.drops.push(d); ev.push({ type: 'chinook_drop', x, y, crate: { ...d } });
      S.log.push({ round: S.round, id: null, san: `🚁 Чинук: ящик ${sq(x, y, S.size)}`, kind: 'airdrop', sqs: [[x, y]] });
      afterKills(S, ev); if (S.over) return;
    }
  }
  for (const d of S.drops.filter(o => o.chinook && o.opens === S.round)) ev.push({ type: 'crate_unlock', crate: d.id, x: d.x, y: d.y });
  // приземление
  for (const d of S.drops.filter(o => !o.landed && o.land <= S.round)) {
    if (!cellOn(S, d.x, d.y)) { S.drops = S.drops.filter(o => o !== d); ev.push({ type: 'crate_lost', crate: d.id, x: d.x, y: d.y }); continue; }
    if (pawnAt(S, d.x, d.y) || S.structs.some(o => o.x === d.x && o.y === d.y) || S.walls.some(o => o.x === d.x && o.y === d.y)) {
      const alt = dropSpots(S); if (!alt.length) { S.drops = S.drops.filter(o => o !== d); ev.push({ type: 'crate_lost', crate: d.id, x: d.x, y: d.y }); continue; }
      [d.x, d.y] = alt[Math.floor(rand(S) * alt.length)];
    }
    d.landed = true;
    ev.push({ type: 'crate_land', crate: d.id, x: d.x, y: d.y });
    openCrate(S, d.x, d.y, ev);   // фигура стояла прямо под ящиком — забирает сразу
  }
  // новый сброс
  if (S.round >= cfg.dropFirst && (S.round - cfg.dropFirst) % cfg.dropEvery === 0 && !S.drops.some(o => !o.landed) && !S.chinook) {
    const spots = dropSpots(S); if (!spots.length) return;
    const [x, y] = spots[Math.floor(rand(S) * spots.length)];
    // редко вместо аирдропа прилетает Чинук (пока арена не начала сужаться)
    if (!S.warn.length && !S.nextRing && rand(S) < cfg.chinookChance) {
      S.chinook = { x, y, drop: S.round + 1 };
      ev.push({ type: 'chinook_in', x, y, ang: rand(S) * Math.PI * 2 });
      S.log.push({ round: S.round, id: null, san: `🚁 Чинук над ${sq(x, y, S.size)}`, kind: 'airdrop', sqs: [[x, y]] });
      return;
    }
    const d = { id: S.nid++, x, y, land: S.round + cfg.dropFall, landed: false };
    S.drops.push(d);
    const ang = rand(S) * Math.PI * 2;
    ev.push({ type: 'airdrop', crate: d.id, x, y, land: d.land, ang });
    S.log.push({ round: S.round, id: null, san: `📦 аирдроп ${sq(x, y, S.size)}`, kind: 'airdrop', sqs: [[x, y]] });
  }
}
function dropSpots(S) {
  if (S.together) {   // в орде ящик падает далеко от крепости — за ним надо выходить
    const far = [];
    for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (cheb([x, y], [S.fort.x, S.fort.y]) >= S.cfg.ztCrateDist && cellOn(S, x, y) && S.cells[y * S.size + x] === 1 && !pieceAt(S, x, y) && !monsterAt(S, x, y) && !pawnAt(S, x, y) && !S.structs.some(o => o.x === x && o.y === y) && !crateAt(S, x, y)) far.push([x, y]);
    if (far.length) return far;
  }
  const c = (S.cities || []).find(o => o.kind !== 'quarry') || { x: Math.floor(S.size / 2), y: Math.floor(S.size / 2), kind: 'city' };
  const r = siteRadius(S, c), out = [];
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    const x = c.x + dx, y = c.y + dy;
    if (cellOn(S, x, y) && !pawnAt(S, x, y) && !S.structs.some(o => o.x === x && o.y === y) && !S.walls.some(o => o.x === x && o.y === y) && !crateAt(S, x, y)) out.push([x, y]);
  }
  return out;
}
/** Фигура встала на ящик: 15 монет и случайная фигура (конь, слон или ладья) рядом. */
function openCrate(S, x, y, ev) {
  pickLoot(S, x, y, ev);
  const d = (S.drops || []).find(o => o.landed && o.x === x && o.y === y); if (!d) return false;
  const pc = pieceAt(S, x, y); if (!pc) return false;
  const p = player(S, pc.owner); if (!p || !p.alive) return false;
  S.drops = S.drops.filter(o => o !== d);
  if (d.chinook) {   // ящик Чинука: 2 фигуры и 2 карты
    const cfg = S.cfg, got = [], kinds = []; let extra = 0;
    for (let i = 0; i < 2; i++) {
      const kind = (r => r < 0.45 ? 1 : r < 0.80 ? 2 : r < 0.97 ? 3 : 4)(rand(S)); kinds.push(kind); if (kind === 4) ach(S, p.id, 'ludoman');
      const spots = DIR8.map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy]) => empty(S, cx, cy, p.id) && !crateAt(S, cx, cy));
      if (p.king && piecesOf(S, p.id).length < cfg.maxPieces && spots.length) { const [cx, cy] = spots[Math.floor(rand(S) * spots.length)]; const np = { id: S.nid++, owner: p.id, kind, x: cx, y: cy }; S.pieces.push(np); got.push({ ...np }); }
      else { extra += cfg.buy[kind]; got.push(null); }
    }
    p.blocks += extra; p.stats.earned += extra;
    const cards = [drawCard(S, p), drawCard(S, p)];
    ev.push({ type: 'crate_open', id: p.id, crate: d.id, x, y, chinook: true, kinds, pieces: got, cards, coins: extra, blocks: p.blocks });
    S.log.push({ round: S.round, id: p.id, san: `🚁 ящик Чинука: ${kinds.map(k => PIECE_SAN[k]).join(' ')} + 2 карты`, kind: 'crate', sqs: [[x, y]] });
    for (const np of got) if (np) tripMine(S, np.x, np.y, ev);
    return true;
  }
  if (S.together) { S.parts = (S.parts || 0) + 2; ev.push({ type: 'loot_pick', id: p.id, x, y, n: 2, parts: S.parts, crate: true }); }
  const cfg = S.cfg, kind = (r => r < 0.45 ? 1 : r < 0.80 ? 2 : r < 0.97 ? 3 : 4)(rand(S));   // конь / слон / ладья / ферзь (редко)
  if (kind === 4) ach(S, p.id, 'ludoman');
  const coins = d.half ? Math.ceil(cfg.dropCoins / 2) : cfg.dropCoins, givePiece = !d.half || rand(S) < 0.5;
  p.blocks += coins; p.stats.earned += coins;
  let np = null, extra = 0;
  const spots = DIR8.map(([dx, dy]) => [x + dx, y + dy]).filter(([cx, cy]) => empty(S, cx, cy, p.id) && !crateAt(S, cx, cy));
  if (!givePiece) { /* половинка аирдропа: фигура выпала с шансом 50% */ }
  else if (p.king && piecesOf(S, p.id).length < cfg.maxPieces && spots.length) {
    const [cx, cy] = spots[Math.floor(rand(S) * spots.length)];
    np = { id: S.nid++, owner: p.id, kind, x: cx, y: cy }; S.pieces.push(np);
  } else { extra = cfg.buy[kind]; p.blocks += extra; }   // некуда поставить или лимит — деньгами
  const card = d.half ? null : drawCard(S, p);
  ev.push({ type: 'crate_open', id: p.id, crate: d.id, x, y, kind, piece: np ? { ...np } : null, coins: coins + extra, extra, roll: givePiece, blocks: p.blocks, card });
  S.log.push({ round: S.round, id: p.id, san: `📦 ${np ? '+' + PIECE_SAN[kind] + ' ' : ''}+${coins + extra}`, kind: 'crate', sqs: [[x, y]] });
  if (np) tripMine(S, np.x, np.y, ev);
  return true;
}



// ================= КУСТЫ (как в Brawl Stars) =================
export const grassAt = (S, x, y) => !!S.grassSet && S.grassSet.has(y * S.size + x);
const syncGrass = S => { S.grassSet = new Set(S.grass || []); };
/** Процедурные кусты: клеточный автомат в маске (суша, не город/шахты, не у королей, не крайнее кольцо), пятна 3–12 клеток, 8–12% суши. */
function makeGrass(S, rnd, teams) {
  const n = S.size, kings = S.pieces.filter(o => o.kind === 0), kd = S.cfg.mini ? 2 : 3;
  const ok = (x, y) => x > 0 && y > 0 && x < n - 1 && y < n - 1 && S.cells[y * n + x] === 1 && !kings.some(k => cheb([k.x, k.y], [x, y]) < kd)
    && !(S.cities || []).some(c => cheb([c.x, c.y], [x, y]) <= (c.kind === 'city' ? S.cfg.cityRadius : 1));
  const land = S.cells.filter(v => v === 1).length, lo = Math.round(land * 0.08), hi = Math.round(land * 0.12);
  let best = [];
  for (let attempt = 0; attempt < 8; attempt++) {
    let g = new Uint8Array(n * n); const fill = 0.48 + attempt * 0.02;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (ok(x, y) && rnd() < fill) g[y * n + x] = 1;
    for (let it = 0; it < 3; it++) {
      const ng = new Uint8Array(n * n);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        if (!ok(x, y)) continue; let c = 0;
        for (const [dx, dy] of DIR8) { const X = x + dx, Y = y + dy; if (X >= 0 && Y >= 0 && X < n && Y < n && g[Y * n + X]) c++; }
        ng[y * n + x] = c >= 5 || (g[y * n + x] && c >= 3) ? 1 : 0;
      }
      g = ng;
    }
    // пятна 3–12 клеток, целиком, в случайном порядке, пока не наберётся до 12% суши
    const seen = new Uint8Array(n * n), comps = [];
    for (let i = 0; i < n * n; i++) {
      if (!g[i] || seen[i]) continue;
      const comp = [], q = [i]; seen[i] = 1;
      while (q.length) { const j = q.shift(); comp.push(j); const x = j % n, y = (j / n) | 0; for (const [dx, dy] of DIR4) { const X = x + dx, Y = y + dy, k = Y * n + X; if (X >= 0 && Y >= 0 && X < n && Y < n && g[k] && !seen[k]) { seen[k] = 1; q.push(k); } } }
      if (comp.length >= (S.cfg.mini ? 2 : 3)) comps.push(comp.slice(0, 12));
    }
    for (let i = comps.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [comps[i], comps[j]] = [comps[j], comps[i]]; }
    let res = [];
    for (const c of comps) { if (res.length + c.length > hi) continue; res.push(...c); }
    if (teams) { const set = new Set(res); for (const i of res) { const x = i % n, y = (i / n) | 0; if (ok(n - 1 - x, n - 1 - y)) set.add((n - 1 - y) * n + (n - 1 - x)); } res = [...set]; }
    if (res.length > best.length) best = res;
    if (best.length >= lo) break;
  }
  S.grass = best; syncGrass(S);
}
/** Спрятана ли фигура pc от игрока pid: стоит в кусте, а рядом нет фигур pid и союзников. */
/** Упор: игрок (не зная о спрятанном) ходит сквозь куст — ищем первого спрятанного врага на пути. */
function bumpMove(S, pc, tx, ty) {
  if (pc.kind === 1 || !(S.grass || []).length) return null;
  S._passHidden = true;
  let ok;
  try { ok = legalMoves(S, pc).some(([x, y]) => x === tx && y === ty); } finally { S._passHidden = false; }
  if (!ok) return null;
  const dx = Math.sign(tx - pc.x), dy = Math.sign(ty - pc.y);
  if ((tx - pc.x) && (ty - pc.y) && Math.abs(tx - pc.x) !== Math.abs(ty - pc.y)) return null;
  let px = pc.x, py = pc.y;
  for (let x = pc.x + dx, y = pc.y + dy; x !== tx + dx || y !== ty + dy; x += dx, y += dy) {
    const o = ownerAt(S, x, y, pc.owner);
    if (o !== undefined && !wallAt(S, x, y) && hostile(S, o, pc.owner) && basicHidden(S, x, y, o, pc.owner)) return { stop: [px, py], at: [x, y] };
    px = x; py = y;
  }
  return null;
}
/** Чужое в кусте без своих фигур рядом (без учёта взглядов). */
function basicHidden(S, x, y, owner, pid) {
  if (!pid || owner == null || ally(S, owner, pid) || !grassAt(S, x, y)) return false;
  return !S.pieces.some(o => ally(S, o.owner, pid) && cheb([o.x, o.y], [x, y]) <= 1);
}
/** Своя (или союзная) фигура «смотрит» на клетку — её луч или ход достаёт до неё. */
function seesCell(S, pid, x, y) {
  if (S._seeing) return false;
  S._seeing = true;
  try { return S.pieces.some(o => ally(S, o.owner, pid) && cheb([o.x, o.y], [x, y]) <= S.size && legalMoves(S, o, true).some(([mx, my]) => mx === x && my === y)); }
  finally { S._seeing = false; }
}
/** Клетка с чужим объектом в кусте не видна игроку pid, пока рядом нет его фигур и ни одна его фигура на неё не смотрит. */
export function cellHiddenFrom(S, x, y, owner, pid) {
  if ((S.scans || []).some(sc => ally(S, sc.owner, pid) && sc.cells.includes(y * S.size + x))) return false;   // кусты, просвеченные спутником
  return basicHidden(S, x, y, owner, pid) && !seesCell(S, pid, x, y);
}
/** Фигура в кусте даёт шах вражескому королю — её видят все. */
function revealedByCheck(S, pc) {
  if (S._chk) return false;
  S._chk = true;
  try { return legalMoves(S, pc).some(([x, y, c]) => c && S.pieces.some(k => k.kind === 0 && k.x === x && k.y === y && hostile(S, k.owner, pc.owner) && player(S, k.owner)?.king)); }
  finally { S._chk = false; }
}
export function hiddenFrom(S, pc, pid) {
  if (pc.reveal != null && pc.reveal >= S.round) return false;
  return cellHiddenFrom(S, pc.x, pc.y, pc.owner, pid) && !revealedByCheck(S, pc);
}
const burnGrass = (S, x, y, ev) => { if (!grassAt(S, x, y)) return; const i = y * S.size + x; S.grass = S.grass.filter(j => j !== i); (S.grassBurnt ||= []).push(i); syncGrass(S); ev.push({ type: 'grass_burn', x, y }); };   // остаётся сожжённый куст (просто декор)

// ================= КАРТЫ =================
/** t — как выбирается цель: none (сразу), kingAdj (пустая клетка у короля), nearOwn (пустая клетка у своей фигуры), any (любая клетка),
 *  enemyLine (враг на прямой от своей фигуры), roll (2 клетки от короля), portal (две пустые клетки), ownPiece, row, impostor, thor */
export const CARDS = {
  pea: { r: 1, name: 'Горохострел', img: 'peashooter', t: 'kingAdj', text: 'Ставится у короля. Каждый круг стреляет горохом по горизонтали: первый враг оглушён и отброшен' },
  banana: { r: 1, name: 'Банановая кожура', img: 'banana', t: 'nearOwn', text: 'Враг, вставший на кожуру, скользит ещё на 2 клетки' },
  flash: { r: 1, name: 'Флешка', img: 'flashbang', t: 'none', text: 'Враги в радиусе 2 от короля ослеплены: пропускают ход' },
  smoke: { r: 1, name: 'Дымовая граната', img: 'smoke', t: 'any', text: 'Дым 3×3 на 2 круга: внутри врагам не видно и не прицелиться' },
  creeper: { r: 1, name: 'Крипер', img: 'creeper', t: 'kingAdj', text: 'Идёт к ближайшему врагу и взрывает его и 3 случайные клетки вокруг. Взяли — взрывается' },
  qblock: { r: 1, name: 'Блок «?»', img: 'qblock', t: 'none', text: 'Монеты, гриб-пешка или… ничего' },
  hook: { r: 1, name: 'Мясной крюк', img: 'hook', t: 'enemyLine', text: 'Притягивает врага на прямой (до 5 клеток) вплотную к своей фигуре' },
  coin: { r: 1, name: 'Подбрось монетку', img: 'coin', t: 'none', text: 'Орёл — монеты ×2 (до +20), решка — −10' },
  roll: { r: 2, name: 'Перекат', img: 'roll', t: 'roll', text: 'Король прыгает на 2 клетки в любую сторону' },
  fus: { r: 2, name: 'Фус Ро Да', img: 'fusrodah', t: 'none', text: 'Враги в радиусе 2 от короля отлетают на 2 клетки; врезавшиеся оглушены' },
  portal: { r: 2, name: 'Портальная пушка', img: 'portal', t: 'portal', text: 'Два портала на 3 круга: вошёл в один — вышел из другого' },
  clone: { r: 2, name: 'Теневой клон', img: 'clone', t: 'ownPiece', text: 'Копия твоей фигуры (не ферзя) на 3 круга' },
  shield: { r: 2, name: 'Щит Рейнхардта', img: 'shield', t: 'nearOwn', text: 'Барьер из 3 клеток на 2 круга: не пройти, ракеты упираются' },
  pack: { r: 3, name: 'Стая', img: 'pack', t: 'none', text: 'Два волка охраняют короля и кусают врагов рядом; король меняется с ними местами' },
  pacman: { r: 3, name: 'Пакман', img: 'pacman', t: 'row', text: 'Едет по ряду и съедает всё чужое. Ферзь или король отбрасывают его' },
  midas: { r: 3, name: 'Мидас', img: 'midas', t: 'midas', text: 'Вражеский конь или пешка вплотную к твоей ладье или ферзю превращается в золото: фигура исчезает, тебе — её двойная цена' },
  impostor: { r: 3, name: 'Импостор', img: 'impostor', t: 'impostor', text: 'Вражеская фигура (не король и не ферзь) в радиусе 3 от короля становится твоей' },
  molotov: { r: 2, name: 'Молотов', img: 'molotov', t: 'molotov', text: 'Бросок до 2 клеток от фигуры (ромбом). Через ход клетка вспыхнет, кусты загораются цепочкой' },
  thor: { r: 3, name: 'Молот Тора', img: 'thor', t: 'thor', text: 'Молния по линии от короля на 3 клетки: постройки разрушены, фигуры оглушены' },
  timestop: { r: 4, name: 'Остановка времени', img: 'timestop', t: 'none', text: 'Ещё 2 хода подряд, но только на стройку (фигуры не ходят); круг считается за один' },
  snap: { r: 4, name: 'Щелчок', img: 'snap', t: 'none', text: 'Исчезает половина всех фигур на арене, кроме королей. Твоих тоже' },
};
export const RARITY_NAMES = ['', 'Обычная', 'Редкая', 'Мифическая', 'Легендарная'];
const CARD_MON = ['pea', 'wolf', 'creeper'];
// ================= ПРОДАЖА =================
/** Что можно продать на клетке: свои фигура (не король, не клон), постройка, ферма, стена, пустое судно — рядом с королём. */
/** Фигуры, рядом с которыми можно продавать: король, а в орде ещё ладья и ферзь. */
const sellers = (S, id) => S.pieces.filter(o => o.owner === id && (o.kind === 0 || (S.together && BUILDERS.includes(o.kind))));
export function sellInfo(S, id, x, y) {
  if (!sellers(S, id).some(k => cheb([k.x, k.y], [x, y]) === 1)) return null;
  const c = S.cfg, pc = pieceAt(S, x, y);
  if (pc) return pc.owner === id && pc.kind !== 0 && !pc.clone && !carrierOf(S, pc) ? { what: 'piece', o: pc, price: c.buy[pc.kind] } : null;
  const st = structAt(S, x, y); if (st) return st.owner === id && STRUCT[st.type] ? { what: 'struct', o: st, price: c[STRUCT[st.type].cost] } : null;
  const w = pawnAt(S, x, y); if (w) return w.owner === id ? { what: 'pawn', o: w, price: c.pawnCost } : null;
  const wl = wallAt(S, x, y); if (wl) return wl.owner === id && !wl.shield ? { what: 'wall', o: wl, price: c.wallCost } : null;
  const b = boatAt(S, x, y); if (b) return b.owner === id ? { what: 'boat', o: b, price: c.boatCost } : null;
  return null;
}
export const sellTargets = (S, id) => { const set = new Map(); for (const k of sellers(S, id)) for (const [dx, dy] of DIR8) { const x = k.x + dx, y = k.y + dy; if (inGrid(S, x, y) && sellInfo(S, id, x, y)) set.set(x + ',' + y, [x, y]); } return [...set.values()]; };
export const sellsLeft = (S, p) => S.cfg.sellsPerTurn - (p.sellUse && p.sellUse.turn === S.turnNo ? p.sellUse.n : 0);
/** Продать объект у короля за 50% цены. Ход не тратится, не больше sellsPerTurn за ход. */
export function sell(S, id, x, y) {
  const p = player(S, id);
  if (!p || !p.alive || S.over || current(S).id !== id) return { ok: false, err: 'Продавать можно только в свой ход' };
  if (sellsLeft(S, p) <= 0) return { ok: false, err: `Не больше ${S.cfg.sellsPerTurn} продаж за ход` };
  const inf = sellInfo(S, id, +x, +y); if (!inf) return { ok: false, err: 'Продать можно свою фигуру или постройку рядом с королём' };
  const gain = Math.floor((inf.price || 0) * S.cfg.sellShare), o = inf.o, ev = [];
  if (inf.what === 'piece') S.pieces = S.pieces.filter(q => q !== o);
  else if (inf.what === 'struct') { S.structs = S.structs.filter(q => q !== o); if (o.type === 'lab') p.research = null; S.strikes = (S.strikes || []).filter(st => st.silo !== o.id); }
  else if (inf.what === 'pawn') S.pawns = S.pawns.filter(q => q !== o);
  else if (inf.what === 'wall') S.walls = S.walls.filter(q => q !== o);
  else if (inf.what === 'boat') S.boats = S.boats.filter(q => q !== o);
  p.blocks += gain;
  p.sellUse = p.sellUse && p.sellUse.turn === S.turnNo ? { turn: S.turnNo, n: p.sellUse.n + 1 } : { turn: S.turnNo, n: 1 };
  ev.push({ type: 'sell', id, what: inf.what, oid: o.id, kind: o.kind ?? o.type, x: +x, y: +y, gain, blocks: p.blocks });
  S.log.push({ round: S.round, id, san: `💰 продажа +${gain}`, kind: 'sell', sqs: [[+x, +y]] });
  p.stats.sold = (p.stats.sold || 0) + 1;
  return { ok: true, events: ev };
}
/** Случайная карта: сначала редкость по шансам, потом карта этой редкости. Возвращает ключ. */
export function drawCard(S, p, unique) {
  const w = S.cfg.cardChance, tot = w.reduce((a, b) => a + b, 0); let r = rand(S) * tot, rar = 1;
  for (let i = 0; i < 4; i++) { if (r < w[i]) { rar = i + 1; break; } r -= w[i]; }
  // стартовая рука — без повторов: если в этой редкости всё уже есть, берём из ближайшей другой
  const free = k => !unique || !p.cards.includes(k);
  let pool = Object.keys(CARDS).filter(k => CARDS[k].r === rar && free(k));
  for (let d = 1; !pool.length && d < 4; d++) pool = Object.keys(CARDS).filter(k => (CARDS[k].r === rar - d || CARDS[k].r === rar + d) && free(k));
  if (!pool.length) pool = Object.keys(CARDS);
  const key = pool[Math.floor(rand(S) * pool.length)];
  p.cards.push(key); return key;
}
const cardsLeft = (S, p) => S.cfg.cardsPerTurn - (p.cardUse && p.cardUse.turn === S.turnNo ? p.cardUse.n : 0);
export const canPlayCard = (S, id) => { const p = player(S, id); return !!p && p.alive && current(S).id === id && !S.over && cardsLeft(S, p) > 0; };
const kingPc = (S, id) => S.pieces.find(o => o.owner === id && o.kind === 0);
const openCell = (S, x, y, id) => empty(S, x, y, id) && !crateAt(S, x, y) && !siteAt(S, x, y) && !bushAt(S, x, y) && !(S.bananas || []).some(b => b.x === x && b.y === y) && !portalAt(S, x, y);
const portalAt = (S, x, y) => (S.portals || []).find(o => (o.a[0] === x && o.a[1] === y) || (o.b[0] === x && o.b[1] === y));
export const inEnemySmoke = (S, x, y, id) => (S.smokes || []).some(o => cheb([o.x, o.y], [x, y]) <= 1 && !ally(S, o.owner, id));
/** Линия от (x0,y0) в направлении (dx,dy) до первой фигуры: возвращает фигуру и путь. */
function rayTo(S, x0, y0, dx, dy, max) {
  const path = [];
  for (let k = 1; k <= max; k++) {
    const x = x0 + dx * k, y = y0 + dy * k;
    if (!inGrid(S, x, y) || !S.cells[y * S.size + x]) return { hit: null, path };
    const pc = pieceAt(S, x, y); if (pc) return { hit: pc, path };
    if (monsterAt(S, x, y) || wallAt(S, x, y) || structAt(S, x, y) || pawnAt(S, x, y)) return { hit: null, path };
    path.push([x, y]);
  }
  return { hit: null, path };
}
/** Куда можно бросить карту. null — цель не нужна. */
export function cardTargets(S, id, key, first) {
  const c = CARDS[key]; if (!c) return [];
  if (S.together && ['midas', 'impostor', 'hook'].includes(key)) {
    const k0 = S.pieces.find(o => o.owner === id && o.kind === 0), own = S.pieces.filter(o => o.owner === id);
    return S.monsters.filter(z => z.kind === 'zombie' && !isBoss(z) && (
      key === 'midas' ? own.some(b => (b.kind === 3 || b.kind === 4) && cheb([b.x, b.y], [z.x, z.y]) === 1)
        : key === 'impostor' ? k0 && cheb([z.x, z.y], [k0.x, k0.y]) <= 3
          : own.some(o => { const d = cheb([o.x, o.y], [z.x, z.y]); return d > 1 && d <= S.cfg.hookRange && (o.x === z.x || o.y === z.y || Math.abs(o.x - z.x) === Math.abs(o.y - z.y)); }))).map(z => [z.x, z.y]);
  }
  const n = S.size, k = kingPc(S, id), out = [], all = (f) => { for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (f(x, y)) out.push([x, y]); return out; };
  const mine = S.pieces.filter(o => o.owner === id);
  switch (c.t) {
    case 'none': return null;
    case 'kingAdj': return k ? DIR8.map(([dx, dy]) => [k.x + dx, k.y + dy]).filter(([x, y]) => openCell(S, x, y, id)) : [];
    case 'nearOwn': return all((x, y) => openCell(S, x, y, id) && mine.some(o => cheb([o.x, o.y], [x, y]) === 1));
    case 'any': return all((x, y) => inGrid(S, x, y) && S.cells[y * n + x] !== 0);
    case 'row': return all((x, y) => S.cells[y * n + x] !== 0);
    case 'roll': return k ? all((x, y) => cheb([k.x, k.y], [x, y]) === 2 && openCell(S, x, y, id)) : [];
    case 'portal': return all((x, y) => openCell(S, x, y, id) && !(first && first[0] === x && first[1] === y));
    case 'ownPiece': return mine.filter(o => [1, 2, 3, 5].includes(o.kind) && !o.clone && DIR8.some(([dx, dy]) => openCell(S, o.x + dx, o.y + dy, id))).map(o => [o.x, o.y]);
    case 'midas': { const big = mine.filter(o => o.kind === 3 || o.kind === 4); return S.pieces.filter(o => hostile(S, o.owner, id) && (o.kind === 1 || o.kind === 5) && big.some(b => cheb([b.x, b.y], [o.x, o.y]) === 1)).map(o => [o.x, o.y]); }
    case 'impostor': return k ? S.pieces.filter(o => hostile(S, o.owner, id) && o.kind !== 0 && o.kind !== 4 && cheb([o.x, o.y], [k.x, k.y]) <= 3).map(o => [o.x, o.y]) : [];
    case 'enemyLine': {
      const res = new Map();
      for (const o of mine) for (const [dx, dy] of DIR8) { const r = rayTo(S, o.x, o.y, dx, dy, S.cfg.hookRange); if (r.hit && hostile(S, r.hit.owner, id) && r.hit.kind !== 0 && r.path.length >= 1) res.set(r.hit.id, [r.hit.x, r.hit.y]); }
      return [...res.values()];
    }
    case 'molotov': { const set = new Map(); for (const pc of piecesOf(S, id)) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = pc.x + dx, y = pc.y + dy; if ((dx || dy) && Math.abs(dx) + Math.abs(dy) <= 2 && inGrid(S, x, y) && S.cells[y * S.size + x] && !isWater(S, x, y)) set.set(x + ',' + y, [x, y]); } return [...set.values()]; }
    case 'thor': return k ? DIR8.flatMap(([dx, dy]) => { const o = []; for (let i = 1; i <= S.cfg.thorRange; i++) { const x = k.x + dx * i, y = k.y + dy * i; if (!inGrid(S, x, y)) break; o.push([x, y]); } return o; }) : [];
  }
  return [];
}
const stunPc = (pc, ev, why) => { pc.stun = Math.max(pc.stun || 0, 1); ev.push({ type: 'stun', piece: pc.id, x: pc.x, y: pc.y, why }); };
/** Отбросить фигуру на d клеток по (dx,dy): вода/пустота — гибнет, упёрлась — оглушена. */
function knock(S, pc, dx, dy, d, ev, why) {
  const from = [pc.x, pc.y]; let x = pc.x, y = pc.y, died = false, hitWall = false;
  for (let i = 0; i < d; i++) {
    const X = x + dx, Y = y + dy;
    if (!inGrid(S, X, Y) || !S.cells[Y * S.size + X] || (isWater(S, X, Y) && !boatAt(S, X, Y))) { x = X; y = Y; died = true; break; }
    if (!empty(S, X, Y, pc.owner) || crateAt(S, X, Y) || siteAt(S, X, Y) || bushAt(S, X, Y)) { hitWall = true; break; }
    x = X; y = Y;
  }
  ev.push({ type: 'knock', piece: pc.id, from, to: [x, y], died, why });
  if (died) { const pl = player(S, pc.owner); S.pieces = S.pieces.filter(o => o !== pc); if (pl) pl.stats.lost++; ev.push({ type: 'captured', what: 'piece', id: pc.id, kind: pc.kind, owner: pc.owner, x, y, reward: 0, by: null, fell: true }); if (pc.kind === 0) kingFell(S, pc, ev); return; }
  pc.x = x; pc.y = y;
  if (hitWall || why === 'fus' && x === from[0] && y === from[1]) stunPc(pc, ev, why);
  if (!tripMine(S, x, y, ev)) openCrate(S, x, y, ev);
}
function kingFell(S, pc, ev) { const pl = player(S, pc.owner); if (pl && pl.king) { pl.king = false; ev.push({ type: 'king_down', id: pl.id, by: null }); eliminate(S, pl.id, 'fall', ev); } }
/** Взрыв крипера в (x,y): цель t (клетка фигуры, на которую он шёл) и 3 случайные клетки вокруг него. */
function creeperBoom(S, x, y, ev, t) {
  const around = DIR8.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => inGrid(S, a, b) && S.cells[b * S.size + a] && !(t && a === t[0] && b === t[1]));
  const cells = [[x, y]]; if (t) cells.push([...t]);
  for (let i = 0; i < 3 && around.length; i++) cells.push(around.splice(Math.floor(rand(S) * around.length), 1)[0]);
  ev.push({ type: 'creeper_boom', x, y, cells });
  for (const [a, b] of cells) destroyAt(S, a, b, ev);
  afterKills(S, ev);
}
function bananaSlip(S, pc, from, ev) {
  const b = (S.bananas || []).find(o => o.x === pc.x && o.y === pc.y && hostile(S, o.owner, pc.owner)); if (!b) return;
  S.bananas = S.bananas.filter(o => o !== b);
  const dx = Math.sign(pc.x - from[0]), dy = Math.sign(pc.y - from[1]);
  ev.push({ type: 'banana_slip', banana: b.id, piece: pc.id, x: pc.x, y: pc.y });
  if (dx || dy) knock(S, pc, dx, dy, 2, ev, 'banana');
  afterKills(S, ev);
}
function portalJump(S, pc, ev) {
  const po = portalAt(S, pc.x, pc.y); if (!po) return;
  const to = po.a[0] === pc.x && po.a[1] === pc.y ? po.b : po.a;
  if (!empty(S, to[0], to[1], pc.owner) || crateAt(S, ...to)) return;
  ev.push({ type: 'portal_jump', piece: pc.id, from: [pc.x, pc.y], to: [...to] });
  pc.x = to[0]; pc.y = to[1];
}
/** Карты в орде действуют на зомби. true — карта обработана здесь, иначе работает обычное действие. */
function coopCard(S, p, key, x, y, ev) {
  const id = p.id, k = kingPc(S, id), zs = () => S.monsters.filter(o => o.kind === 'zombie');
  const around = r => k ? zs().filter(z => cheb([z.x, z.y], [k.x, k.y]) <= r) : [];
  const freeze = (list, rounds) => { for (const z of list) z.next = S.round + 1 + rounds; return list.map(z => z.id); };
  const kill = (z, dmg) => hurtZ(S, z, dmg ?? (isBoss(z) ? 4 : z.hp || 1), p, ev);
  switch (key) {
    case 'flash': ev.push({ type: 'flash', id, x: k ? k.x : 0, y: k ? k.y : 0, pieces: [] }); ev.push({ type: 'zombie_stun', ids: freeze(around(2), 1) }); break;
    case 'fus': {
      ev.push({ type: 'fus', id, x: k.x, y: k.y });
      for (const z of around(2).sort((a, b) => cheb([b.x, b.y], [k.x, k.y]) - cheb([a.x, a.y], [k.x, k.y]))) {
        const dx = Math.sign(z.x - k.x), dy = Math.sign(z.y - k.y), from = [z.x, z.y];
        for (let i = 0; i < 2 && freeZ(S, z.x + dx, z.y + dy); i++) { z.x += dx; z.y += dy; }
        if (z.x !== from[0] || z.y !== from[1]) { ev.push({ type: 'monster_move', monster: z.id, kind: 'zombie', from, to: [z.x, z.y], state: 'hunt' }); zombieMine(S, z, ev); }
      }
      break;
    }
    case 'snap': {
      const pool = zs().filter(z => !isBoss(z)), cnt = Math.ceil(pool.length / 2);
      ev.push({ type: 'snap', id, pieces: [] });
      for (let i = 0; i < cnt; i++) { const [z] = pool.splice(Math.floor(rand(S) * pool.length), 1); S.monsters = S.monsters.filter(o => o !== z); ev.push({ type: 'zombie_dead', monster: z.id, mkind: 'zombie', zt: z.zt, x: z.x, y: z.y, by: null }); }
      if (cnt >= 5) ach(S, id, 'thanos');
      break;
    }
    case 'timestop': ev.push({ type: 'timestop', id }); ev.push({ type: 'zombie_stun', ids: freeze(zs(), 2) }); break;
    case 'midas': {
      const z = monsterAt(S, x, y), gold = 10;
      S.monsters = S.monsters.filter(o => o !== z); p.blocks += gold; p.stats.earned += gold;
      ev.push({ type: 'zombie_dead', monster: z.id, mkind: 'zombie', zt: z.zt, x, y, by: id, reward: gold, blocks: p.blocks }); break;
    }
    case 'impostor': {
      const z = monsterAt(S, x, y);
      S.monsters = S.monsters.filter(o => o !== z);
      const cl = { id: S.nid++, owner: id, kind: ZT_KIND[z.zt] || 5, x, y, clone: true, until: S.round + S.cfg.cloneRounds };
      if (cl.kind === 4) cl.kind = 3;
      S.pieces.push(cl);
      ev.push({ type: 'zombie_dead', monster: z.id, mkind: 'zombie', zt: z.zt, x, y, by: null }); ev.push({ type: 'clone', id, src: cl.id, from: [x, y], piece: { ...cl } }); break;
    }
    case 'hook': {
      const z = monsterAt(S, x, y), own = piecesOf(S, id).filter(o => o.x === x || o.y === y || Math.abs(o.x - x) === Math.abs(o.y - y)).sort((a, b) => cheb([a.x, a.y], [x, y]) - cheb([b.x, b.y], [x, y]))[0];
      if (!own) break;
      const to = [own.x + Math.sign(x - own.x), own.y + Math.sign(y - own.y)];
      if (freeZ(S, ...to)) { ev.push({ type: 'monster_move', monster: z.id, kind: 'zombie', from: [x, y], to, state: 'hunt' }); z.x = to[0]; z.y = to[1]; z.next = S.round + 2; zombieMine(S, z, ev); }
      break;
    }
    case 'thor': {
      const dx = Math.sign(x - k.x), dy = Math.sign(y - k.y), line = [];
      for (let i = 1; i <= S.cfg.thorRange; i++) { const X = k.x + dx * i, Y = k.y + dy * i; if (!inGrid(S, X, Y)) break; line.push([X, Y]); }
      ev.push({ type: 'thor', id, from: [k.x, k.y], line });
      for (const [X, Y] of line) { if (bushAt(S, X, Y)) { S.bush = S.bush.filter(i => i !== Y * S.size + X); ev.push({ type: 'bush_burn', x: X, y: Y }); } const z = zs().find(o => o.x === X && o.y === Y); if (z) kill(z, isBoss(z) ? 4 : 9); }
      break;
    }
    case 'pacman': {
      const n = S.size, ltr = x >= n / 2, eaten = zs().filter(z => z.y === y).sort((a, b) => ltr ? a.x - b.x : b.x - a.x);
      ev.push({ type: 'pacman', id, y, ltr, eaten: eaten.map(z => [z.x, y, 'zombie']), stop: null });
      if (eaten.length >= 5) ach(S, id, 'pacman');
      for (const z of eaten) kill(z);
      break;
    }
    default: return false;
  }
  afterKills(S, ev);
  return true;
}
/** Сыграть карту: a = { idx, x, y, x2, y2 }. Ход не тратится, не больше cardsPerTurn за ход. */
export function playCard(S, id, a) { const r = playCard0(S, id, a); if (r.ok) achScan(S); return r; }
function playCard0(S, id, a) {
  const p = player(S, id), ev = [];
  if (!p || !p.alive) return { ok: false, err: 'Ты не в игре' };
  if (S.over || current(S).id !== id) return { ok: false, err: 'Карты играют только в свой ход' };
  if (p.bonusTurn) return { ok: false, err: 'Время остановлено: сейчас можно только строить' };
  if (cardsLeft(S, p) <= 0) return { ok: false, err: `Не больше ${S.cfg.cardsPerTurn} карт за ход` };
  const idx = +a.idx, key = p.cards[idx], c = CARDS[key];
  if (!c) return { ok: false, err: 'Нет такой карты' };
  const k = kingPc(S, id);
  const tg = cardTargets(S, id, key), at = (x, y) => tg && tg.some(([X, Y]) => X === x && Y === y);
  if (tg && !at(+a.x, +a.y)) return { ok: false, err: 'Сюда эту карту не бросить' };
  const x = +a.x, y = +a.y;
  if (c.t === 'portal') { const t2 = cardTargets(S, id, key, [x, y]); if (!t2.some(([X, Y]) => X === +a.x2 && Y === +a.y2)) return { ok: false, err: 'Нужны две свободные клетки' }; }
  if (c.t !== 'none' && c.t !== 'any' && c.t !== 'row' && !k && ['kingAdj', 'roll', 'impostor', 'thor'].includes(c.t)) return { ok: false, err: 'Нужен король' };
  // карта сыграна
  p.cards.splice(idx, 1);
  p.cardUse = p.cardUse && p.cardUse.turn === S.turnNo ? { turn: S.turnNo, n: p.cardUse.n + 1 } : { turn: S.turnNo, n: 1 };
  const secret = key === 'banana', tx = tg && !secret ? x : k ? k.x : null, ty = tg && !secret ? y : k ? k.y : null;
  ev.push({ type: 'card_play', id, card: key, r: c.r, x: tx, y: ty, x2: c.t === 'portal' ? +a.x2 : null, y2: c.t === 'portal' ? +a.y2 : null, left: p.cards.length });
  S.log.push({ round: S.round, id, san: `🃏 ${c.name}`, kind: 'card', sqs: tx != null ? [[tx, ty]] : [] });
  const hostiles = r => S.pieces.filter(o => hostile(S, o.owner, id) && k && cheb([o.x, o.y], [k.x, k.y]) <= r);
  if (S.together && coopCard(S, p, key, +a.x, +a.y, ev)) { p.stats.cards = (p.stats.cards || 0) + 1; checkWin(S, ev); return { ok: true, events: ev }; }
  switch (key) {
    case 'pea': case 'creeper': {
      const m = { id: S.nid++, kind: key, owner: id, x, y, state: 'guard', next: S.round + 1 };
      S.monsters.push(m); ev.push({ type: 'monster_spawn', monster: { ...m } }); break;
    }
    case 'banana': { const b = { id: S.nid++, owner: id, x, y }; S.bananas.push(b); ev.push({ type: 'banana', banana: { ...b } }); break; }
    case 'flash': { const v = hostiles(2); for (const pc of v) pc.stun = Math.max(pc.stun || 0, 1); ev.push({ type: 'flash', id, x: k ? k.x : 0, y: k ? k.y : 0, pieces: v.map(o => o.id) }); break; }
    case 'smoke': { const sm = { id: S.nid++, owner: id, x, y, until: S.round + S.cfg.smokeRounds }; S.smokes.push(sm); ev.push({ type: 'smoke', smoke: { ...sm } }); break; }
    case 'qblock': {
      const r = rand(S), out = r < 0.3 ? 5 : r < 0.55 ? 10 : r < 0.7 ? 15 : r < 0.85 ? 'mush' : 0;
      let pcNew = null, coins = 0;
      if (out === 'mush') {
        const sp = k ? DIR8.map(([dx, dy]) => [k.x + dx, k.y + dy]).filter(([X, Y]) => openCell(S, X, Y, id)) : [];
        if (sp.length && S.pieces.filter(o => o.owner === id).length < S.cfg.maxPieces) { const [X, Y] = sp[Math.floor(rand(S) * sp.length)]; pcNew = { id: S.nid++, owner: id, kind: 5, x: X, y: Y }; S.pieces.push(pcNew); }
        else coins = S.cfg.buy[5];
      } else coins = out;
      p.blocks += coins; p.stats.earned += coins;
      ev.push({ type: 'qblock', id, x: k ? k.x : 0, y: k ? k.y : 0, out, coins, piece: pcNew ? { ...pcNew } : null, blocks: p.blocks }); break;
    }
    case 'hook': {
      const t = pieceAt(S, x, y); let best = null;
      for (const o of S.pieces.filter(q => q.owner === id)) for (const [dx, dy] of DIR8) { const r = rayTo(S, o.x, o.y, dx, dy, S.cfg.hookRange); if (r.hit === t && (!best || r.path.length < best.path.length)) best = { o, path: r.path }; }
      if (best && best.path.length) { const to = best.path[0], from = [t.x, t.y]; t.x = to[0]; t.y = to[1]; ev.push({ type: 'hook', id, piece: t.id, src: [best.o.x, best.o.y], from, to }); if (!tripMine(S, t.x, t.y, ev)) openCrate(S, t.x, t.y, ev); }
      break;
    }
    case 'coin': {
      const win = rand(S) < 0.5, d = win ? Math.min(20, p.blocks) : -Math.min(10, p.blocks);
      p.blocks += d; if (d > 0) p.stats.earned += d;
      ev.push({ type: 'coinflip', id, x: k ? k.x : 0, y: k ? k.y : 0, win, d, blocks: p.blocks }); break;
    }
    case 'roll': {
      const from = [k.x, k.y]; k.x = x; k.y = y; ev.push({ type: 'roll', id, piece: k.id, from, to: [x, y] });
      bananaSlip(S, k, from, ev); if (S.pieces.includes(k)) { portalJump(S, k, ev); if (!tripMine(S, k.x, k.y, ev)) openCrate(S, k.x, k.y, ev); }
      break;
    }
    case 'fus': {
      const v = hostiles(2).sort((a, b) => cheb([b.x, b.y], [k.x, k.y]) - cheb([a.x, a.y], [k.x, k.y]));
      ev.push({ type: 'fus', id, x: k.x, y: k.y });
      for (const pc of v) if (S.pieces.includes(pc)) knock(S, pc, Math.sign(pc.x - k.x), Math.sign(pc.y - k.y), 2, ev, 'fus');
      break;
    }
    case 'portal': { const po = { id: S.nid++, owner: id, a: [x, y], b: [+a.x2, +a.y2], until: S.round + S.cfg.portalRounds }; S.portals.push(po); ev.push({ type: 'portal', portal: JSON.parse(JSON.stringify(po)) }); break; }
    case 'clone': {
      const src = pieceAt(S, x, y), sp = DIR8.map(([dx, dy]) => [x + dx, y + dy]).filter(([X, Y]) => openCell(S, X, Y, id));
      const [X, Y] = sp[Math.floor(rand(S) * sp.length)];
      const cl = { id: S.nid++, owner: id, kind: src.kind, x: X, y: Y, clone: true, until: S.round + S.cfg.cloneRounds, dir: src.dir, moved: src.moved };
      S.pieces.push(cl); ev.push({ type: 'clone', id, src: src.id, from: [x, y], piece: { ...cl } }); break;
    }
    case 'shield': {
      const near = S.pieces.filter(o => o.owner === id).sort((a, b) => cheb([a.x, a.y], [x, y]) - cheb([b.x, b.y], [x, y]))[0];
      const vert = Math.abs(x - near.x) >= Math.abs(y - near.y);
      const cells = [-1, 0, 1].map(d => vert ? [x, y + d] : [x + d, y]).filter(([X, Y]) => openCell(S, X, Y, id));
      const ws = cells.map(([X, Y]) => { const w = { id: S.nid++, owner: id, x: X, y: Y, hp: 3, shield: true, until: S.round + S.cfg.shieldRounds }; S.walls.push(w); return { ...w }; });
      ev.push({ type: 'shield', id, walls: ws }); break;
    }
    case 'pack': {
      const sp = DIR8.map(([dx, dy]) => [k.x + dx, k.y + dy]).filter(([X, Y]) => openCell(S, X, Y, id));
      const wolves = [];
      for (let i = 0; i < 2 && sp.length; i++) { const [X, Y] = sp.splice(Math.floor(rand(S) * sp.length), 1)[0]; const m = { id: S.nid++, kind: 'wolf', owner: id, x: X, y: Y, state: 'guard', next: S.round + 1 }; S.monsters.push(m); wolves.push({ ...m }); }
      ev.push({ type: 'pack', id, x: k.x, y: k.y, wolves }); break;
    }
    case 'pacman': {
      // проезжает по ряду и съедает всё чужое: фигуры, фермы, стены, постройки, суда, ящики, города и шахты.
      // Ферзь или король (любой) отбрасывает его: Пакман погибает, дальше по ряду ничего не трогает.
      const n = S.size, ltr = x >= n / 2, eaten = [], foe = o => o != null && !ally(S, o, id);
      let stop = null;
      for (let i = 0; i < n && !stop; i++) {
        const X = ltr ? i : n - 1 - i;
        const pc = pieceAt(S, X, y), w = pawnAt(S, X, y), wl = wallAt(S, X, y), st = structAt(S, X, y), bt = boatAt(S, X, y), cr = crateAt(S, X, y), site = siteAt(S, X, y) || ruinAt(S, X, y);
        if (pc && (pc.kind === 0 || pc.kind === 4)) { stop = { x: X, y, piece: pc.id, kind: pc.kind }; break; }
        if (pc && foe(pc.owner)) eaten.push([X, y, 'piece']);
        if (!pc && w && foe(w.owner)) eaten.push([X, y, 'farm']);
        if (wl && foe(wl.owner)) eaten.push([X, y, 'wall']);
        if (st && foe(st.owner)) eaten.push([X, y, 'struct']);
        if (bt && foe(bt.owner) && !pc) eaten.push([X, y, 'boat']);
        if (cr && cr.landed && !chinookLocked(S, X, y)) eaten.push([X, y, 'crate', cr.id]);
        if (site && !(site.owner && ally(S, site.owner, id))) eaten.push([X, y, 'site', site.id]);
      }
      ev.push({ type: 'pacman', id, y, ltr, eaten, stop });
      if (eaten.filter(e => e[2] === 'piece').length >= 3) ach(S, id, 'pacman');
      for (const [X, Y, what, oid] of eaten) {
        if (what === 'crate') { S.drops = S.drops.filter(o => o.id !== oid); ev.push({ type: 'crate_lost', crate: oid, x: X, y: Y }); continue; }
        if (what === 'site') {
          const site = (S.cities || []).find(o => o.id === oid); if (!site) continue;
          if (!site.ruined) { const prev = site.owner; site.ruined = true; site.owner = null; ev.push({ type: 'site_ruined', id, city: site.id, kind: site.kind, x: X, y: Y, prev }); }
          capture(S, X, Y, null, ev, false);   // руины съедены — клетка снова обычная
          continue;
        }
        capture(S, X, Y, p, ev, false);
      }
      break;
    }
    case 'midas': {
      const t = pieceAt(S, x, y), gold = S.cfg.buy[t.kind] * 2, src = S.pieces.filter(o => o.owner === id && (o.kind === 3 || o.kind === 4)).find(b => cheb([b.x, b.y], [x, y]) === 1);
      S.pieces = S.pieces.filter(o => o !== t); const pl = player(S, t.owner); if (pl) pl.stats.lost++;
      p.blocks += gold; p.stats.earned += gold;
      ev.push({ type: 'midas', id, piece: t.id, kind: t.kind, owner: t.owner, x, y, src: src ? [src.x, src.y] : null, gold, blocks: p.blocks });
      break;
    }
    case 'impostor': {
      const t = pieceAt(S, x, y), prev = t.owner; t.owner = id; t.tm = []; ev.push({ type: 'impostor', id, piece: t.id, x, y, prev, kind: t.kind });
      checkWin(S, ev); break;
    }
    case 'molotov': {   // бросок: через ход клетка вспыхивает
      const src = piecesOf(S, id).filter(pc => Math.abs(pc.x - x) + Math.abs(pc.y - y) <= 2).sort((a, b) => (Math.abs(a.x - x) + Math.abs(a.y - y)) - (Math.abs(b.x - x) + Math.abs(b.y - y)))[0];
      (S.molotovs ||= []).push({ id: S.nid++, owner: id, x, y, at: S.turnNo + 1 });
      ev.push({ type: 'molotov_throw', id, from: src ? [src.x, src.y] : [x, y], x, y });
      break;
    }
    case 'thor': {
      const dx = Math.sign(x - k.x), dy = Math.sign(y - k.y), line = [];
      for (let i = 1; i <= S.cfg.thorRange; i++) { const X = k.x + dx * i, Y = k.y + dy * i; if (!inGrid(S, X, Y)) break; line.push([X, Y]); }
      ev.push({ type: 'thor', id, from: [k.x, k.y], line });
      for (const [X, Y] of line) {
        if (bushAt(S, X, Y)) { S.bush = S.bush.filter(i => i !== Y * S.size + X); ev.push({ type: 'bush_burn', x: X, y: Y }); }
        const st = structAt(S, X, Y);
        if (st && st.owner !== id) capture(S, X, Y, p, ev, false);
        else if (wallAt(S, X, Y) && wallAt(S, X, Y).owner !== id) capture(S, X, Y, p, ev, false);
        const pc = pieceAt(S, X, Y); if (pc && hostile(S, pc.owner, id)) stunPc(pc, ev, 'thor');
        const z = preyFor(S, X, Y, id); if (z) capture(S, X, Y, p, ev, false);
      }
      afterKills(S, ev); break;
    }
    case 'timestop': { p.extraTurn = 2; p.timeStopped = true; ev.push({ type: 'timestop', id }); break; }
    case 'snap': {
      const pool = S.pieces.filter(o => o.kind !== 0), gone = [];
      const cnt = pool.length === 1 ? 1 : Math.floor(pool.length / 2);   // одна фигура на поле — исчезает она
      for (let i = 0; i < cnt; i++) { const j = Math.floor(rand(S) * pool.length); gone.push(pool.splice(j, 1)[0]); }
      ev.push({ type: 'snap', id, pieces: gone.map(o => ({ id: o.id, x: o.x, y: o.y, owner: o.owner, kind: o.kind })) });
      for (const o of gone) { S.pieces = S.pieces.filter(q => q !== o); const pl = player(S, o.owner); if (pl) pl.stats.lost++; }
      if (gone.length >= 5) ach(S, id, 'thanos');
      break;
    }
  }
  p.stats.cards = (p.stats.cards || 0) + 1;
  checkWin(S, ev);
  return { ok: true, events: ev };
}
/** Раз в круг: горохострелы, криперы, волки, дым, порталы, клоны, щиты, чёрные дыры. */
function cardRound(S, ev) {
  const n = S.size, R = S.round;
  for (const m of [...S.monsters].filter(o => CARD_MON.includes(o.kind))) {
    if (!S.monsters.includes(m)) continue;
    if (!S.cells[m.y * n + m.x]) { S.monsters = S.monsters.filter(o => o !== m); ev.push({ type: 'zombie_dead', monster: m.id, mkind: m.kind, x: m.x, y: m.y, by: null, fell: true }); continue; }
    const owner = player(S, m.owner); if (!owner || !owner.alive) { S.monsters = S.monsters.filter(o => o !== m); ev.push({ type: 'zombie_dead', monster: m.id, mkind: m.kind, x: m.x, y: m.y, by: null }); continue; }
    if (m.kind === 'pea') {
      const shots = [];
      if (S.together) {   // в орде горох бьёт зомби
        for (const dx of [-1, 1]) {
          let z = null, to = [m.x + dx, m.y];
          for (let i = 1; i <= 8 && !z; i++) { const X = m.x + dx * i; if (!inGrid(S, X, m.y) || pieceAt(S, X, m.y) || structAt(S, X, m.y) || (S.fort.x === X && S.fort.y === m.y)) break; to = [X, m.y]; z = S.monsters.find(o => o.kind === 'zombie' && o.x === X && o.y === m.y); }
          shots.push({ dx, hit: null, to, z });
        }
        ev.push({ type: 'pea_shot', monster: m.id, x: m.x, y: m.y, shots: shots.map(({ z, ...o }) => o) });
        for (const sh of shots) if (sh.z && !hurtZ(S, sh.z, 1, owner, ev, false, true) && S.monsters.includes(sh.z)) sh.z.next = S.round + 2;
        afterKills(S, ev); if (S.over) return; continue;
      }
      for (const dx of [-1, 1]) { const r = rayTo(S, m.x, m.y, dx, 0, 8); shots.push({ dx, hit: r.hit && hostile(S, r.hit.owner, m.owner) ? r.hit.id : null, to: r.hit ? [r.hit.x, r.hit.y] : (r.path.length ? r.path[r.path.length - 1] : [m.x + dx, m.y]) }); }
      ev.push({ type: 'pea_shot', monster: m.id, x: m.x, y: m.y, shots });
      for (const sh of shots) { const pc = S.pieces.find(o => o.id === sh.hit); if (pc) { stunPc(pc, ev, 'pea'); knock(S, pc, sh.dx, 0, 1, ev, 'pea'); } }
      afterKills(S, ev); if (S.over) return;
    } else if (m.kind === 'creeper') {
      if (S.together) {
        const zs = () => S.monsters.filter(o => o.kind === 'zombie').sort((a, b) => cheb([a.x, a.y], [m.x, m.y]) - cheb([b.x, b.y], [m.x, m.y]));
        const t = zs()[0]; if (!t) continue;
        if (cheb([t.x, t.y], [m.x, m.y]) > 1) { const to = monsterStep(S, m, t); if (to && !(to[0] === t.x && to[1] === t.y)) { ev.push({ type: 'monster_move', monster: m.id, kind: 'creeper', from: [m.x, m.y], to, state: 'hunt' }); m.x = to[0]; m.y = to[1]; } }
        const hit = zs()[0];
        if (hit && cheb([hit.x, hit.y], [m.x, m.y]) <= 1) { ev.push({ type: 'creeper_hiss', monster: m.id, x: m.x, y: m.y }); S.monsters = S.monsters.filter(o => o !== m); creeperBoom(S, m.x, m.y, ev, [hit.x, hit.y]); if (S.over) return; }
        continue;
      }
      const t = nearestPiece(S, m, o => hostile(S, o.owner, m.owner)); if (!t) continue;
      if (cheb([t.x, t.y], [m.x, m.y]) > 1) {
        const to = monsterStep(S, m, t);
        if (to && !(to[0] === t.x && to[1] === t.y)) { ev.push({ type: 'monster_move', monster: m.id, kind: 'creeper', from: [m.x, m.y], to, state: 'hunt' }); m.x = to[0]; m.y = to[1]; }
      }
      const near = S.pieces.includes(t) && cheb([t.x, t.y], [m.x, m.y]) <= 1 ? t : S.pieces.find(o => hostile(S, o.owner, m.owner) && cheb([o.x, o.y], [m.x, m.y]) <= 1);
      if (near) {
        ev.push({ type: 'creeper_hiss', monster: m.id, x: m.x, y: m.y });
        S.monsters = S.monsters.filter(o => o !== m); creeperBoom(S, m.x, m.y, ev, [near.x, near.y]); if (S.over) return;
      }
    } else if (m.kind === 'wolf') {
      const k = kingPc(S, m.owner); if (!k) continue;
      if (S.together) {
        const z = S.monsters.find(o => o.kind === 'zombie' && cheb([o.x, o.y], [m.x, m.y]) <= 1 && !shieldBlocks(o, m.x, m.y));
        if (z) {
          const from = [m.x, m.y], at = [z.x, z.y];
          ev.push({ type: 'wolf_attack', monster: m.id, from, to: at, victim: null });
          if (hurtZ(S, z, 1, owner, ev, false, true) && !monsterAt(S, ...at) && !pieceAt(S, ...at)) { m.x = at[0]; m.y = at[1]; } else ev.push({ type: 'monster_move', monster: m.id, kind: 'wolf', from: at, to: from, state: 'guard' });
          afterKills(S, ev); if (S.over) return; continue;
        }
      }
      const prey = S.pieces.find(o => hostile(S, o.owner, m.owner) && o.kind !== 0 && cheb([o.x, o.y], [m.x, m.y]) <= 1);
      if (prey) {
        const to = [prey.x, prey.y]; ev.push({ type: 'wolf_attack', monster: m.id, from: [m.x, m.y], to, victim: { id: prey.id, kind: prey.kind, owner: prey.owner } });
        capture(S, to[0], to[1], owner, ev, false); m.x = to[0]; m.y = to[1]; afterKills(S, ev); if (S.over) return; continue;
      }
      // ходит кругом вокруг короля
      const ring = DIR8.map(([dx, dy]) => [k.x + dx, k.y + dy]);
      let to = null;
      if (cheb([k.x, k.y], [m.x, m.y]) > 1) { const st = monsterStep(S, m, k); if (st && !(st[0] === k.x && st[1] === k.y)) to = st; }
      else { const i = ring.findIndex(([a, b]) => a === m.x && b === m.y); for (let j = 1; j < 8 && !to; j++) { const c = ring[(i + j) % 8]; if (openCell(S, c[0], c[1], m.owner) && cheb(c, [m.x, m.y]) === 1) to = c; } }
      if (to) { ev.push({ type: 'monster_move', monster: m.id, kind: 'wolf', from: [m.x, m.y], to, state: 'guard' }); m.x = to[0]; m.y = to[1]; wolfMine(S, m, ev); }
    }
  }
  // чёрные дыры тянут всё к центру
  for (const h of [...(S.holes || [])]) {
    const pulls = [];
    const objs = [...S.pieces, ...S.pawns, ...S.monsters.filter(o => PREY[o.kind])].filter(o => cheb([o.x, o.y], [h.x, h.y]) <= 2 && !(o.x === h.x && o.y === h.y));
    objs.sort((a, b) => cheb([a.x, a.y], [h.x, h.y]) - cheb([b.x, b.y], [h.x, h.y]));
    for (const o of objs) {
      if (S.pawns.includes(o)) continue;   // фермы стоят, но провалятся, если окажутся в центре
      const X = o.x + Math.sign(h.x - o.x), Y = o.y + Math.sign(h.y - o.y);
      if (X === h.x && Y === h.y) { pulls.push({ id: o.id, from: [o.x, o.y], to: [X, Y], fall: true }); o.x = X; o.y = Y; continue; }
      if (empty(S, X, Y, o.owner) && !crateAt(S, X, Y)) { pulls.push({ id: o.id, from: [o.x, o.y], to: [X, Y] }); o.x = X; o.y = Y; }
    }
    ev.push({ type: 'hole_pull', hole: h.id, x: h.x, y: h.y, pulls });
    // всё, что в центре, исчезает
    for (const pc of S.pieces.filter(o => o.x === h.x && o.y === h.y)) { S.pieces = S.pieces.filter(q => q !== pc); const pl = player(S, pc.owner); if (pl) pl.stats.lost++; ev.push({ type: 'captured', what: 'piece', id: pc.id, kind: pc.kind, owner: pc.owner, x: h.x, y: h.y, reward: 0, by: null, fell: true }); if (pc.kind === 0) kingFell(S, pc, ev); }
    for (const z of S.monsters.filter(o => o.x === h.x && o.y === h.y && PREY[o.kind])) { S.monsters = S.monsters.filter(q => q !== z); ev.push({ type: 'zombie_dead', monster: z.id, mkind: z.kind, x: h.x, y: h.y, by: null, fell: true }); }
    if (R >= h.until) {
      destroyAt(S, h.x, h.y, ev); S.cells[h.y * n + h.x] = 0;
      S.holes = S.holes.filter(o => o !== h); ev.push({ type: 'hole_end', hole: h.id, x: h.x, y: h.y });
    }
    afterKills(S, ev); if (S.over) return;
  }
  for (const sm of (S.smokes || []).filter(o => o.until <= R)) { S.smokes = S.smokes.filter(o => o !== sm); ev.push({ type: 'smoke_end', smoke: sm.id }); }
  for (const po of (S.portals || []).filter(o => o.until <= R)) { S.portals = S.portals.filter(o => o !== po); ev.push({ type: 'portal_end', portal: po.id }); }
  for (const cl of S.pieces.filter(o => o.clone && o.until <= R)) { S.pieces = S.pieces.filter(o => o !== cl); ev.push({ type: 'clone_poof', piece: cl.id, x: cl.x, y: cl.y }); }
  for (const w of S.walls.filter(o => o.shield && o.until <= R)) { S.walls = S.walls.filter(o => o !== w); ev.push({ type: 'shield_end', wall: w.id, x: w.x, y: w.y }); }
  S.bananas = (S.bananas || []).filter(b => S.cells[b.y * n + b.x]);
}

// ================= ХАОС: события раз в chaosEvery кругов =================
export const CHAOS_NAMES = { boar: 'Дикий кабан', bear: 'Медведь', thicket: 'Заросли', meteor: 'Метеоритный дождь', snail: 'Улитка-убийца', scp: 'SCP-096', lava: 'Лава из-под пола', heli: 'Патрульный вертолёт', hog: 'ХОГ РАЙДЕР!', tornado: 'Торнадо' };
const CHAOS_ONCE = ['snail', 'scp', 'thicket'], CHAOS_REPEAT = ['meteor', 'lava', 'heli', 'hog', 'tornado', 'boar', 'bear'];
const hasWater = S => S.cells.some(v => v === 2);
const freeLand = (S, x, y) => cellOn(S, x, y) && !S.cities?.some(c => c.x === x && c.y === y) && !monsterAt(S, x, y) && !pieceAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && !structAt(S, x, y) && !crateAt(S, x, y);
const pickR = (S, arr) => arr[Math.floor(rand(S) * arr.length)];
/** Волки гибнут от огня, ракет, мин и провала. */
function killWolvesAt(S, x, y, ev, how) {
  for (const m of (S.monsters || []).filter(o => o.kind === 'wolf' && o.x === x && o.y === y)) { S.monsters = S.monsters.filter(o => o !== m); ev.push({ type: 'zombie_dead', monster: m.id, mkind: 'wolf', x, y, by: null, how }); }
}
const enemyMine = (S, x, y, id) => (S.structs || []).find(o => o.type === 'mine' && o.x === x && o.y === y && !ally(S, o.owner, id));
/** Волк наступил на чужую мину. */
function wolfMine(S, m, ev) {
  const mn = enemyMine(S, m.x, m.y, m.owner); if (!mn) return false;
  S.structs = S.structs.filter(o => o !== mn);
  ev.push({ type: 'mine_boom', id: mn.owner, x: m.x, y: m.y, mine: mn.id });
  killWolvesAt(S, m.x, m.y, ev, 'mine'); return true;
}
/** Уничтожить всё на клетке (из чудовищ — только волков). */
function destroyAt(S, x, y, ev) {
  killWolvesAt(S, x, y, ev, 'fire');
  burnGrass(S, x, y, ev);
  if (zombieAt(S, x, y)) capture(S, x, y, null, ev, false);
  for (let g = 0; g < 6; g++) { if (!(pieceAt(S, x, y) || pawnAt(S, x, y) || wallAt(S, x, y) || structAt(S, x, y) || boatAt(S, x, y))) break; capture(S, x, y, null, ev, false); }
  const cr = crateAt(S, x, y); if (cr && !chinookLocked(S, x, y)) { S.drops = S.drops.filter(o => o !== cr); ev.push({ type: 'crate_lost', crate: cr.id, x, y }); }
}
function afterKills(S, ev) {
  for (const p of living(S)) if (!piecesOf(S, p.id).length) eliminate(S, p.id, p.cause || 'chaos', ev);
  checkWin(S, ev);
}
/** Место появления чудовища: зона города (или центр), свободная клетка. */
function monsterSpot(S) {
  let spots = dropSpots(S).filter(([x, y]) => !pieceAt(S, x, y) && !monsterAt(S, x, y));
  if (!spots.length) for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (freeLand(S, x, y)) spots.push([x, y]);
  return spots.length ? pickR(S, spots) : null;
}
/** Шаг чудовища к цели (BFS по суше; фигуры, кроме цели, и постройки — препятствия). */
function monsterStep(S, m, target) {
  const n = S.size, key = (x, y) => y * n + x, prev = new Map([[key(m.x, m.y), null]]), q = [[m.x, m.y]];
  const pass = (x, y) => cellOn(S, x, y) && !monsterAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && (!structAt(S, x, y) || (m.kind === 'wolf' && enemyMine(S, x, y, m.owner)) || (m.kind === 'zombie' && structAt(S, x, y).type === 'mine')) && (!pieceAt(S, x, y) || (x === target.x && y === target.y));
  let found = null;
  while (q.length && !found) {
    const [x, y] = q.shift();
    for (const [dx, dy] of DIR8) {
      const X = x + dx, Y = y + dy, k = key(X, Y);
      if (prev.has(k) || !inGrid(S, X, Y) || !pass(X, Y)) continue;
      prev.set(k, [x, y]);
      if (X === target.x && Y === target.y) { found = [X, Y]; break; }
      q.push([X, Y]);
    }
  }
  if (!found) {   // пути нет: просто шаг в сторону цели, если свободно
    const dx = Math.sign(target.x - m.x), dy = Math.sign(target.y - m.y);
    return pass(m.x + dx, m.y + dy) ? [m.x + dx, m.y + dy] : null;
  }
  let cur = found; while (true) { const pr = prev.get(key(...cur)); if (!pr || (pr[0] === m.x && pr[1] === m.y)) return cur; cur = pr; }
}
const nearestPiece = (S, m, filter = () => true) => S.pieces.filter(filter).sort((a, b) => cheb([a.x, a.y], [m.x, m.y]) - cheb([b.x, b.y], [m.x, m.y]))[0];
/** Двинуть чудовище на шаг; если дошло до цели — взятие. Возвращает true, если цель съедена. */
function monsterMove(S, m, target, ev) {
  const to = monsterStep(S, m, target); if (!to) return false;
  const from = [m.x, m.y], eat = to[0] === target.x && to[1] === target.y;
  const victim = eat ? { id: target.id, kind: target.kind, owner: target.owner } : null;
  ev.push({ type: 'monster_move', monster: m.id, kind: m.kind, from, to, eat: !!eat, victim, state: m.state });
  if (eat) capture(S, to[0], to[1], null, ev, false);
  m.x = to[0]; m.y = to[1];
  return eat;
}
/** SCP-096: кто «смотрит» на него — может его взять. */
function scpWatch(S, ev) {
  for (const m of S.monsters || []) {
    if (m.kind !== 'scp' || m.state !== 'idle') continue;
    const w = S.pieces.filter(pc => legalMoves(S, pc, true).some(([x, y]) => x === m.x && y === m.y)).sort((a, b) => cheb([a.x, a.y], [m.x, m.y]) - cheb([b.x, b.y], [m.x, m.y]))[0];
    if (!w) continue;
    m.state = 'rage'; m.target = w.id; m.wake = S.round;
    ev.push({ type: 'scp_scream', monster: m.id, x: m.x, y: m.y, piece: w.id, px: w.x, py: w.y, owner: w.owner });
    S.log.push({ round: S.round, id: w.owner, san: '😱 SCP-096 увидел фигуру', kind: 'chaos', sqs: [[w.x, w.y]] });
  }
}
export { scpWatch };
function startChaos(S, ev, force) {
  const C = S.chaos, cfg = S.cfg;
  const ok = k => ({
    meteor: !(S.meteors || []).length, snail: !C.used.includes('snail'), scp: !C.used.includes('scp'),
    lava: hasWater(S) && !S.lava, heli: !S.heli, hog: !S.hog, tornado: !S.tornado, thicket: !C.used.includes('thicket'),
    boar: S.monsters.filter(m => m.kind === 'boar').length < 2, bear: !S.monsters.some(m => m.kind === 'bear') && S.pieces.some(o => o.kind !== 0),
  })[k];
  if (!C.bag.length) { C.bag = [...CHAOS_REPEAT, ...CHAOS_ONCE.filter(k => !C.used.includes(k))]; for (let i = C.bag.length - 1; i > 0; i--) { const j = Math.floor(rand(S) * (i + 1)); [C.bag[i], C.bag[j]] = [C.bag[j], C.bag[i]]; } }
  const i = force ? (ok(force) ? -2 : -1) : C.bag.findIndex(ok); if (i === -1) return;
  const kind = force || C.bag.splice(i, 1)[0];
  if (CHAOS_ONCE.includes(kind)) C.used.push(kind);
  const e = { type: 'chaos', kind, title: CHAOS_NAMES[kind] };
  if (kind === 'meteor') {
    const cand = []; for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (S.cells[y * S.size + x] === 1) cand.push([x, y]);
    const pick = []; while (pick.length < cfg.meteorCount && cand.length) pick.push(cand.splice(Math.floor(rand(S) * cand.length), 1)[0]);
    S.meteors = pick.map(([x, y], j) => ({ x, y, at: S.round + 1 + j }));
    e.meteors = S.meteors.map(o => ({ ...o }));
  } else if (kind === 'snail' || kind === 'scp') {
    const sp = monsterSpot(S); if (!sp) return;
    (S.spawns ||= []).push({ kind, x: sp[0], y: sp[1], at: S.round + 2 });
    e.x = sp[0]; e.y = sp[1]; e.at = S.round + 2;
  } else if (kind === 'lava') {
    S.lava = { from: S.round + 1, until: S.round + 1 + cfg.lavaRounds };
    e.from = S.lava.from; e.until = S.lava.until;
  } else if (kind === 'heli') {
    const n = S.size, side = Math.floor(rand(S) * 4), t = Math.floor(rand(S) * n);
    const [x, y] = [[t, 0], [n - 1, t], [t, n - 1], [0, t]][side];
    S.heli = { id: S.nid++, x, y, until: S.round + cfg.heliRounds, mark: null, wp: [Math.floor(n / 2), Math.floor(n / 2)] };
    e.heli = { ...S.heli };
  } else if (kind === 'hog') {
    const axis = rand(S) < 0.5 ? 'x' : 'y', live = [];
    for (let i2 = 0; i2 < S.size; i2++) { let c = 0, b = 0; for (let j = 0; j < S.size; j++) { const [x, y] = axis === 'x' ? [j, i2] : [i2, j]; if (S.cells[y * S.size + x]) c++; if (structAt(S, x, y) || pawnAt(S, x, y) || wallAt(S, x, y)) b++; } if (c) live.push({ i: i2, w: 1 + b * 3 }); }
    let r = rand(S) * live.reduce((a, o) => a + o.w, 0), line = live[0].i; for (const o of live) { r -= o.w; if (r <= 0) { line = o.i; break; } }
    S.hog = { axis, line, dir: rand(S) < 0.5 ? 1 : -1, at: S.round + cfg.hogWarn };
    Object.assign(e, S.hog);
  } else if (kind === 'thicket') {
    // таинственный куст в середине карты
    const c = (S.size - 1) / 2; let best = null;
    for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (S.cells[y * S.size + x] === 1 && !siteAt(S, x, y) && !monsterAt(S, x, y) && (!best || Math.hypot(x - c, y - c) < Math.hypot(best[0] - c, best[1] - c))) best = [x, y];
    if (!best) return;
    destroyAt(S, best[0], best[1], ev);
    S.bush = [best[1] * S.size + best[0]]; S.bushNext = S.round + 2;
    e.x = best[0]; e.y = best[1];
    ev.push(e); S.log.push({ round: S.round, id: null, san: `🌀 ХАОС: ${CHAOS_NAMES[kind]}`, kind: 'chaos', sqs: [] });
    ev.push({ type: 'thicket', x: best[0], y: best[1] });
    afterKills(S, ev);
    return;
  } else if (kind === 'boar' || kind === 'bear') {
    // зверь выходит с края арены
    const n = S.size, edge = []; let lo = n, hi = -1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (S.cells[y * n + x]) { lo = Math.min(lo, x, y); hi = Math.max(hi, x, y); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x <= lo || y <= lo || x >= hi || y >= hi) && freeLand(S, x, y) && !bushAt(S, x, y)) edge.push([x, y]);
    if (!edge.length) return;
    const [x, y] = pickR(S, edge);
    const m = { id: S.nid++, kind, x, y, state: 'hunt', target: null, next: S.round + 1, flee: null };
    S.monsters.push(m); e.x = x; e.y = y;
    ev.push(e); S.log.push({ round: S.round, id: null, san: `🌀 ХАОС: ${CHAOS_NAMES[kind]}`, kind: 'chaos', sqs: [[x, y]] });
    ev.push({ type: 'monster_spawn', monster: { ...m } });
    return;
  } else if (kind === 'tornado') {
    const sp = monsterSpot(S) || [Math.floor(S.size / 2), Math.floor(S.size / 2)];
    S.tornado = { x: sp[0], y: sp[1], until: S.round + cfg.tornadoRounds };
    e.x = sp[0]; e.y = sp[1]; e.until = S.tornado.until;
  }
  ev.push(e);
  S.log.push({ round: S.round, id: null, san: `🌀 ХАОС: ${CHAOS_NAMES[kind]}`, kind: 'chaos', sqs: [] });
}
function chaosRound(S, ev) {
  const cfg = S.cfg;
  // огонь от метеоритов гаснет
  const out = (S.flames || []).filter(f => f.until <= S.round); if (out.length) { S.flames = S.flames.filter(f => f.until > S.round); ev.push({ type: 'flames_out', cells: out.map(f => [f.x, f.y]) }); }
  // метеориты
  for (const m of (S.meteors || []).filter(o => o.at <= S.round)) {
    S.meteors = S.meteors.filter(o => o !== m);
    const killed = pieceAt(S, m.x, m.y) ? pieceAt(S, m.x, m.y).id : null;
    ev.push({ type: 'meteor_hit', x: m.x, y: m.y, killed });
    destroyAt(S, m.x, m.y, ev);
    crater(S, m.x, m.y);
    if (bushAt(S, m.x, m.y)) { S.bush = S.bush.filter(i => i !== m.y * S.size + m.x); ev.push({ type: 'bush_burn', x: m.x, y: m.y }); }
    if (S.cells[m.y * S.size + m.x] === 1) S.flames.push({ x: m.x, y: m.y, until: S.round + cfg.meteorBurn + 1 });
    afterKills(S, ev); if (S.over) return;
  }
  // появление чудовищ
  for (const sp of (S.spawns || []).filter(o => o.at <= S.round)) {
    S.spawns = S.spawns.filter(o => o !== sp);
    let [x, y] = [sp.x, sp.y];
    if (!cellOn(S, x, y) || monsterAt(S, x, y)) { const alt = monsterSpot(S); if (!alt) continue; [x, y] = alt; }
    destroyAt(S, x, y, ev);
    const m = { id: S.nid++, kind: sp.kind, x, y, state: sp.kind === 'scp' ? 'idle' : 'hunt', target: null, next: S.round + (sp.kind === 'snail' ? cfg.snailEvery : 1) };
    S.monsters.push(m);
    ev.push({ type: 'monster_spawn', monster: { ...m } });
    afterKills(S, ev); if (S.over) return;
  }
  // чудовища
  for (const m of S.monsters || []) {
    if (!S.cells[m.y * S.size + m.x]) {   // клетка обвалилась — перебирается на ближайшую сушу
      let best = null; for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (freeLand(S, x, y) && (!best || cheb([x, y], [m.x, m.y]) < cheb(best, [m.x, m.y]))) best = [x, y];
      if (best) { ev.push({ type: 'monster_move', monster: m.id, kind: m.kind, from: [m.x, m.y], to: best, jump: true, state: m.state }); [m.x, m.y] = best; }
    }
    if (CARD_MON.includes(m.kind)) continue;
    if (m.kind === 'boar' || m.kind === 'bear') { if (beastTurn(S, m, ev)) return; continue; }
    if (m.kind === 'snail') {
      let t = S.pieces.find(o => o.id === m.target);
      if (!t) { t = nearestPiece(S, m, o => !m.lastOwner || !ally(S, o.owner, m.lastOwner)) || nearestPiece(S, m); m.target = t ? t.id : null; if (t) ev.push({ type: 'monster_target', monster: m.id, piece: t.id, x: t.x, y: t.y }); }
      if (!t || S.round < m.next) continue;
      m.next = S.round + cfg.snailEvery;
      const owner = t.owner;
      if (monsterMove(S, m, t, ev)) {
        m.lastOwner = owner;
        const others = S.pieces.filter(o => !ally(S, o.owner, owner));
        const nt = others.length ? pickR(S, others) : null; m.target = nt ? nt.id : null;
        if (nt) ev.push({ type: 'monster_target', monster: m.id, piece: nt.id, x: nt.x, y: nt.y });
        afterKills(S, ev); if (S.over) return;
      }
    } else if (m.kind === 'scp') {
      if (m.state === 'rest' && S.round >= m.restUntil) { m.state = 'idle'; ev.push({ type: 'scp_idle', monster: m.id }); }
      if (m.state !== 'rage' || m.wake === S.round) continue;
      const t = S.pieces.find(o => o.id === m.target);
      if (!t) { m.state = 'idle'; m.target = null; ev.push({ type: 'scp_idle', monster: m.id }); continue; }
      for (let k = 0; k < 2; k++) {
        const tt = S.pieces.find(o => o.id === m.target); if (!tt) break;
        const victim = { x: tt.x, y: tt.y, kind: tt.kind, owner: tt.owner, id: tt.id };
        const to = monsterStep(S, m, tt); if (!to) break;
        if (to[0] === tt.x && to[1] === tt.y) {
          const chunks = DIR8.map(([dx, dy]) => [tt.x + dx, tt.y + dy]).filter(([x, y]) => inGrid(S, x, y) && S.cells[y * S.size + x]);
          ev.push({ type: 'scp_rip', monster: m.id, from: [m.x, m.y], x: tt.x, y: tt.y, victim, chunks });
          capture(S, tt.x, tt.y, null, ev, false);
          m.x = tt.x; m.y = tt.y; m.state = 'rest'; m.restUntil = S.round + cfg.scpRest + 1; m.target = null;
          S.log.push({ round: S.round, id: victim.owner, san: '🩸 SCP-096', kind: 'kill', sqs: [[m.x, m.y]] });
          afterKills(S, ev); if (S.over) return;
          break;
        }
        ev.push({ type: 'monster_move', monster: m.id, kind: 'scp', from: [m.x, m.y], to, state: 'rage', step: k });
        [m.x, m.y] = to;
      }
    }
  }
  scpWatch(S, ev);
  // лава
  if (S.lava) {
    if (S.round === S.lava.from) {
      const boats = (S.boats || []).map(b => ({ id: b.id, x: b.x, y: b.y }));
      for (const b of boats) destroyAt(S, b.x, b.y, ev);
      for (const pc of S.pieces.filter(o => isWater(S, o.x, o.y))) destroyAt(S, pc.x, pc.y, ev);
      S.sinking = [];
      ev.push({ type: 'lava_on', until: S.lava.until });
      afterKills(S, ev); if (S.over) return;
    }
    // через круг после начала лава один раз выплёскивается на соседние клетки суши
    if (S.round === S.lava.from + 1 && !S.lava.spread) {
      const n = S.size, cells = [];
      for (let i = 0; i < n * n; i++) {
        if (S.cells[i] !== 1) continue;
        const x = i % n, y = (i / n) | 0;
        if (siteAt(S, x, y) || S.cities?.some(c => c.x === x && c.y === y)) continue;
        if (DIR4.some(([dx, dy]) => inGrid(S, x + dx, y + dy) && S.cells[(y + dy) * n + x + dx] === 2 && !(S.lava.land || []).includes((y + dy) * n + x + dx))) cells.push(i);
      }
      const hit = cells.map(i => { const x = i % n, y = (i / n) | 0; return { x, y, piece: pieceAt(S, x, y)?.id ?? null }; });
      for (const c of hit) { destroyAt(S, c.x, c.y, ev); if (S.monsters) for (const m of S.monsters.filter(o => o.x === c.x && o.y === c.y && !PREY[o.kind])) { const alt = DIR8.map(([dx, dy]) => [c.x + dx, c.y + dy]).find(([a, b]) => freeLand(S, a, b) && !cells.includes(b * n + a)); if (alt) { ev.push({ type: 'monster_move', monster: m.id, kind: m.kind, from: [m.x, m.y], to: alt, jump: true, state: m.state }); [m.x, m.y] = alt; } } }
      S.bush = (S.bush || []).filter(i => !cells.includes(i));
      for (const i of cells) S.cells[i] = 2;
      S.lava.spread = true; S.lava.land = cells;
      ev.push({ type: 'lava_spread', cells: hit });
      afterKills(S, ev); if (S.over) return;
    }
    if (S.round >= S.lava.until) {
      const back = (S.lava.land || []).filter(i => S.cells[i] === 2);
      for (const i of back) S.cells[i] = 1;
      const until = S.round + S.cfg.scorchRounds;
      for (const i of back) { const x = i % S.size, y = (i / S.size) | 0; S.scorch = (S.scorch || []).filter(o => o.x !== x || o.y !== y); S.scorch.push({ x, y, until }); }
      S.lava = null; ev.push({ type: 'lava_off', land: back.map(i => [i % S.size, (i / S.size) | 0]) });
    }
  }
  // вертолёт
  if (S.heli) { heliRound(S, ev); if (S.over) return; }
  // хог райдер
  if (S.hog && S.hog.at <= S.round) {
    const h = S.hog; S.hog = null;
    const cells = []; for (let j = 0; j < S.size; j++) cells.push(h.axis === 'x' ? [j, h.line] : [h.line, j]);
    if (h.dir < 0) cells.reverse();
    const hits = [];
    cells.forEach(([x, y], k) => {
      for (const o of S.structs.filter(q => q.x === x && q.y === y)) hits.push({ what: 'struct', id: o.id, owner: o.owner, x, y, k });
      for (const o of S.pawns.filter(q => q.x === x && q.y === y)) hits.push({ what: 'pawn', id: o.id, owner: o.owner, x, y, k });
      for (const o of S.walls.filter(q => q.x === x && q.y === y)) hits.push({ what: 'wall', id: o.id, owner: o.owner, x, y, k });
    });
    const ids = new Set(hits.map(o => o.id));
    S.structs = S.structs.filter(o => !ids.has(o.id)); S.pawns = S.pawns.filter(o => !ids.has(o.id)); S.walls = S.walls.filter(o => !ids.has(o.id));
    ev.push({ type: 'hog_ride', axis: h.axis, line: h.line, dir: h.dir, hits });
    S.log.push({ round: S.round, id: null, san: `🐗 снёс ${hits.length}`, kind: 'chaos', sqs: [] });
  }
  // торнадо
  if (S.tornado) {
    const t = S.tornado, from = [t.x, t.y];
    for (let k = 0, steps = 1 + Math.floor(rand(S) * 2); k < steps; k++) {
      const opts = DIR8.map(([dx, dy]) => [t.x + dx, t.y + dy]).filter(([x, y]) => inGrid(S, x, y) && S.cells[y * S.size + x]);
      if (opts.length) [t.x, t.y] = pickR(S, opts);
    }
    const throws = [];
    for (const pc of S.pieces.filter(o => Math.abs(o.x - t.x) <= 1 && Math.abs(o.y - t.y) <= 1 && cellOn(S, o.x, o.y))) {
      const land = [];
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const x = t.x + dx, y = t.y + dy, d = Math.max(Math.abs(dx), Math.abs(dy)); if (d >= 2 && freeLand(S, x, y)) land.push([x, y]); }
      if (!land.length) continue;
      const to = pickR(S, land), fr = [pc.x, pc.y];
      pc.x = to[0]; pc.y = to[1];
      throws.push({ piece: pc.id, from: fr, to });
    }
    ev.push({ type: 'tornado', from, to: [t.x, t.y], throws });
    for (const th of throws) { const pc = S.pieces.find(o => o.id === th.piece); if (pc && !tripMine(S, pc.x, pc.y, ev)) openCrate(S, pc.x, pc.y, ev); }
    afterKills(S, ev); if (S.over) return;
    if (S.round >= t.until) { S.tornado = null; ev.push({ type: 'tornado_end', x: t.x, y: t.y }); }
  }
  // заросли растут раз в 2 круга: захватывают соседние клетки, в первую очередь с постройками и фигурами
  if (S.bush && S.bush.length && S.round >= S.bushNext) {
    S.bushNext = S.round + 2;
    const n = S.size, set = new Set(S.bush), front = new Map();
    for (const i of S.bush) { const x = i % n, y = (i / n) | 0; for (const [dx, dy] of DIR8) { const X = x + dx, Y = y + dy, j = Y * n + X; if (inGrid(S, X, Y) && !set.has(j) && S.cells[j] === 1 && !siteAt(S, X, Y) && !monsterAt(S, X, Y)) front.set(j, [X, Y]); } }
    const prio = ([x, y]) => (pieceAt(S, x, y) ? 3 : 0) + (structAt(S, x, y) || pawnAt(S, x, y) || wallAt(S, x, y) ? 2 : 0);
    const cand = [...front.values()].map(c => ({ c, p: prio(c) + rand(S) })).sort((a, b) => b.p - a.p).slice(0, 2);
    const cells = [];
    for (const { c: [x, y] } of cand) {
      const pc = pieceAt(S, x, y), st = structAt(S, x, y) || pawnAt(S, x, y);
      cells.push({ x, y, piece: pc ? pc.id : null, obj: st ? st.id : null });
      destroyAt(S, x, y, ev); S.bush.push(y * n + x);
    }
    if (cells.length) ev.push({ type: 'thicket_grow', cells });
    afterKills(S, ev); if (S.over) return;
  }
  // новое событие
  if (S.round % cfg.chaosEvery === 0 && !S.chaos.adminOnly) startChaos(S, ev);
}
const aaOver = (S, h) => (S.structs || []).filter(o => o.type === 'aa' && aaCovers(S, o, h.x, h.y));
/** ПВО стреляют по вертолёту: одна пушка — шанс 50%, две и больше — наверняка. true, если сбит. */
function heliShoot(S, ev, h) {
  const aas = aaOver(S, h); if (!aas.length) return false;
  const hit = aas.length >= 2 || rand(S) < S.cfg.heliAAChance;
  aas.forEach((aa, i) => ev.push({ type: 'heli_aa', heli: h.id, aa: aa.id, aaPos: [aa.x, aa.y], owner: aa.owner, hit: hit && i === aas.length - 1, x: h.x, y: h.y }));
  if (!hit) return false;
  const aa = aas[aas.length - 1];
  S.heli = null;
  const spots = []; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if ((dx || dy) && freeLand(S, h.x + dx, h.y + dy)) spots.push([h.x + dx, h.y + dy]);
  const crates = [];
  for (let k = 0; k < 4 && spots.length; k++) { const [x, y] = spots.splice(Math.floor(rand(S) * spots.length), 1)[0]; const d = { id: S.nid++, x, y, land: S.round, landed: true, half: true }; S.drops.push(d); crates.push({ ...d }); }
  if (S.cells[h.y * S.size + h.x] === 1) destroyAt(S, h.x, h.y, ev);
  ev.push({ type: 'heli_down', heli: h.id, x: h.x, y: h.y, by: aa.owner, crates });
  for (const o of new Set(aas.map(g => g.owner))) ach(S, o, 'aaheli');   // все, чьи ПВО стреляли по вертолёту
  const pl = player(S, aa.owner); if (pl) pl.stats.shot++;
  S.log.push({ round: S.round, id: aa.owner, san: '🚁 вертолёт сбит', kind: 'chaos', sqs: [[h.x, h.y]] });
  afterKills(S, ev);
  return true;
}
// ---------- кабан и медведь ----------
const beastFree = (S, x, y) => freeLand(S, x, y) && !bushAt(S, x, y);
/** Ход зверя. true — партия закончилась. */
function beastTurn(S, m, ev) {
  if (!S.monsters.includes(m) || m.next > S.round) return false;
  const mv = to => { ev.push({ type: 'monster_move', monster: m.id, kind: m.kind, from: [m.x, m.y], to, state: m.state }); m.x = to[0]; m.y = to[1]; };
  const steps = () => DIR8.map(([dx, dy]) => [m.x + dx, m.y + dy]).filter(([x, y]) => beastFree(S, x, y));
  if (m.kind === 'boar') {   // кабан бродит, стараясь не сворачивать; фигура рядом — всегда убегает на 2 круга
    const opts = steps(); if (!opts.length) return false;
    const near = S.pieces.find(o => cheb([o.x, o.y], [m.x, m.y]) === 1);
    if (near) { m.flee = { from: [near.x, near.y], until: S.round + S.cfg.bearFlee }; if (m.state !== 'flee') ev.push({ type: 'bear_flee', monster: m.id, x: m.x, y: m.y, boar: true }); }
    if (m.flee && S.round < m.flee.until) { const [fx, fy] = m.flee.from; opts.sort((a, b) => cheb(b, [fx, fy]) - cheb(a, [fx, fy])); m.state = 'flee'; m.dir = [opts[0][0] - m.x, opts[0][1] - m.y]; mv(opts[0]); return false; }
    m.flee = null; m.state = 'hunt';
    const keep = m.dir && opts.find(([x, y]) => x === m.x + m.dir[0] && y === m.y + m.dir[1]);
    const to = keep && rand(S) < 0.7 ? keep : pickR(S, opts);
    m.dir = [to[0] - m.x, to[1] - m.y]; mv(to); return false;
  }
  // медведь
  if (m.flee && S.round < m.flee.until) {
    const opts = steps(); if (!opts.length) return false;
    const [fx, fy] = m.flee.from; opts.sort((a, b) => cheb(b, [fx, fy]) - cheb(a, [fx, fy]) + (rand(S) - 0.5) * 0.1);
    m.state = 'flee'; mv(opts[0]); return false;
  }
  m.flee = null; m.state = 'hunt';
  const near = S.pieces.filter(o => cheb([o.x, o.y], [m.x, m.y]) === 1 && cellOn(S, o.x, o.y));
  if (near.length) {
    const t = near.sort((a, b) => VALUE[a.kind] - VALUE[b.kind])[0];
    const grab = t.kind !== 0 && near.every(o => o.kind !== 0 || o === t) && rand(S) < 0.5;
    if (grab) {
      const victim = { id: t.id, kind: t.kind, owner: t.owner };
      ev.push({ type: 'monster_move', monster: m.id, kind: 'bear', from: [m.x, m.y], to: [t.x, t.y], eat: true, victim, state: 'hunt' });
      capture(S, t.x, t.y, null, ev, false); m.x = t.x; m.y = t.y;
      ev.push({ type: 'bear_maul', monster: m.id, x: m.x, y: m.y, victim });
      S.log.push({ round: S.round, id: t.owner, san: `🐻 медведь задрал ${PIECE_SAN[t.kind]} ${sq(m.x, m.y, S.size)}`, kind: 'chaos', sqs: [[m.x, m.y]] });
      afterKills(S, ev); return S.over;
    }
    m.flee = { from: [t.x, t.y], until: S.round + S.cfg.bearFlee }; m.state = 'flee';
    ev.push({ type: 'bear_flee', monster: m.id, x: m.x, y: m.y, king: t.kind === 0 });
    const opts = steps(); if (opts.length) { opts.sort((a, b) => cheb(b, [t.x, t.y]) - cheb(a, [t.x, t.y])); mv(opts[0]); }
    return false;
  }
  // идёт к самой слабой из ближайших фигур (короля не трогает)
  const cand = S.pieces.filter(o => o.kind !== 0 && cellOn(S, o.x, o.y));
  if (!cand.length) return false;
  const score = o => VALUE[o.kind] * 3 + cheb([o.x, o.y], [m.x, m.y]);
  const t = cand.sort((a, b) => score(a) - score(b))[0];
  if (m.target !== t.id) { m.target = t.id; ev.push({ type: 'monster_target', monster: m.id, piece: t.id, x: t.x, y: t.y, mkind: 'bear' }); }
  const to = monsterStep(S, m, t);
  if (to && !(to[0] === t.x && to[1] === t.y) && beastFree(S, ...to)) mv(to);
  return false;
}
// ---------- зомби ----------
/* ---------- «Зомби вместе»: общая крепость, волны, турели и пулемёты ---------- */
export const isBoss = z => !!z && (z.zt === 'boss' || z.zt === 'ram' || z.zt === 'mother');
export const ZT_NAMES = { nest: 'Гнездо', ram: 'Таран', mother: 'Матка', walker: 'Зомби', brute: 'Громила', boom: 'Взрывун', mute: 'Глушитель', shield: 'Щитоносец', jumper: 'Прыгун', digger: 'Копатель', spitter: 'Плевун', fat: 'Толстяк', boss: 'Босс' };
export const ZT_INFO = {
  walker: ['Идёт к ближайшей фигуре или крепости, грызёт постройки рядом', 'Бить чем угодно'],
  brute: ['2 жизни, постройки ломает вдвое быстрее', 'Ударить дважды'],
  boom: ['При смерти и у цели взрывается крестом', 'Бить издалека или взорвать в толпе зомби'],
  mute: ['Турели и пулемёты в 2 клетках молчат', 'Добраться до него фигурой'],
  shield: ['Щит спереди: спереди не берут ни фигуры, ни пули', 'Бить сбоку или сзади; мина, ракета, огонь'],
  jumper: ['Прыгает буквой «Г» через постройки', 'Держать тыл'],
  digger: ['Вылезает рядом с крепостью, место видно заранее', 'Встать на это место или заминировать'],
  spitter: ['Плюёт в постройки за 3 клетки, не подходя', 'Достать дальней фигурой'],
  fat: ['От фигуры или пули распадается на двух обычных', 'Мина, ракета или огонь убивают целиком'],
  boss: ['8 жизней. Фигура и пуля снимают 1, ракета и огонь — 4', 'Всей командой'],
  ram: ['Босс 5-й волны. 8 жизней, сносит любую постройку одним ударом, бьёт крепость на 5', 'Не пускать к базе: мины, ракеты, вся команда'],
  mother: ['Босс 10-й волны. 10 жизней, ходит через круг и каждый круг рожает зомби', 'Убить как можно быстрее'],
  nest: ['Растёт с краю карты, каждые 2 круга выпускает зомби. Не ходит', 'Ломается одним ударом чего угодно: фигура, пуля, взрыв, машина'],
};
const ZT_KIND = { walker: 5, brute: 3, boom: 1, mute: 2, shield: 3, jumper: 1, digger: 5, spitter: 2, fat: 0, boss: 4, ram: 3, mother: 4, nest: 5 };
const ZT_HP = { brute: 2 };
const ZT_UNLOCK = [['jumper', 2], ['brute', 3], ['shield', 3], ['boom', 4], ['spitter', 4], ['digger', 5], ['mute', 6], ['fat', 6]];
const CROSS = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]];
const zReward = (S, z) => isBoss(z) ? S.cfg.ztBossReward : z.zt === 'nest' ? S.cfg.nestReward : S.together ? S.cfg.ztReward : S.cfg.zombieReward;
const dirTo = (dx, dy) => { let best = 0, bs = -9; const l = Math.hypot(dx, dy) || 1; DIR8.forEach(([a, b], i) => { const d = (a * dx + b * dy) / (Math.hypot(a, b) * l); if (d > bs) { bs = d; best = i; } }); return best; };
function dirAway(S, x, y) { const f = S.fort || { x: S.size / 2, y: S.size / 2 }; return dirTo(x - f.x, y - f.y); }
/** Щитоносец не берётся с той стороны, куда смотрит щит (сектор ±50°). */
export function shieldBlocks(z, x, y) {
  if (!z || z.zt !== 'shield') return false;
  const [dx, dy] = DIR8[z.face || 0], vx = x - z.x, vy = y - z.y, l = Math.hypot(vx, vy) * Math.hypot(dx, dy);
  return !!l && (vx * dx + vy * dy) / l >= 0.64;
}
const freeZ = (S, x, y) => cellOn(S, x, y) && S.cells[y * S.size + x] === 1 && !monsterAt(S, x, y) && !pieceAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && !structAt(S, x, y);
function spawnZ(S, x, y, zt, ev, rise) {
  const m = { id: S.nid++, kind: 'zombie', zt, z: ZT_KIND[zt], x, y, ...(zt === 'nest' ? { born: S.round } : {}), hp: zt === 'boss' ? S.cfg.ztBossHp : zt === 'ram' ? S.cfg.ramHp : zt === 'mother' ? S.cfg.motherHp : zt === 'nest' ? 1 : ZT_HP[zt] || 1, state: 'hunt', next: S.round + 1 };
  if (S.fort) m.face = dirTo(S.fort.x - x, S.fort.y - y);
  S.monsters.push(m); ev.push({ type: rise ? 'zombie_rise' : 'monster_spawn', monster: { ...m } }); return m;
}
/** Урон зомби. true — убит. split — удар фигуры или пули (толстяк от них распадается). */
function hurtZ(S, z, dmg, by, ev, fromMove, split = fromMove) {
  if (!S.monsters.includes(z)) return false;
  if ((z.hp || 1) > dmg) { z.hp -= dmg; ev.push({ type: 'zombie_hit', monster: z.id, x: z.x, y: z.y, hp: z.hp }); return false; }
  S.monsters = S.monsters.filter(o => o !== z);
  const reward = by ? zReward(S, z) : 0; if (reward) { by.blocks += reward; by.stats.earned += reward; }
  if (by && z.zt === 'nest') by.stats.nests = (by.stats.nests || 0) + 1;
  ev.push({ type: 'zombie_dead', monster: z.id, mkind: z.kind, zt: z.zt, x: z.x, y: z.y, by: by ? by.id : null, reward, blocks: by ? by.blocks : 0 });
  if (S.together) dropLoot(S, z, ev);
  if (z.zt === 'boom') { if (fromMove) S._zboom = [z.x, z.y]; else zombieBoom(S, z.x, z.y, ev); }   // взятый фигурой рвётся, когда она уже на клетке
  if (z.zt === 'fat' && split) {
    let n = 0;
    for (const [dx, dy] of DIR8) { if (n >= 2) break; if (freeZ(S, z.x + dx, z.y + dy)) { spawnZ(S, z.x + dx, z.y + dy, 'walker', ev, true); n++; } }
  }
  return true;
}
const LOOT = { nest: 1, ram: 1, mother: 1, walker: 0.06, brute: 0.4, boom: 0.15, mute: 0.5, shield: 0.5, jumper: 0.3, digger: 0.3, spitter: 0.4, fat: 0.4, boss: 1 };
/** С убитого зомби может выпасть деталь: лежит на земле, пока своя фигура не встанет на клетку. */
function dropLoot(S, z, ev) {
  if (rand(S) >= (LOOT[z.zt] ?? 0.05) || !cellOn(S, z.x, z.y) || isWater(S, z.x, z.y)) return;
  const n = isBoss(z) ? 3 : z.zt === 'nest' ? 2 : 1, l = (S.loot ||= []).find(o => o.x === z.x && o.y === z.y);
  if (l) l.n += n; else S.loot.push({ id: S.nid++, x: z.x, y: z.y, n });
  ev.push({ type: 'loot_drop', x: z.x, y: z.y, n, loot: { ...(l || S.loot[S.loot.length - 1]) } });
}
/** Своя фигура встала на детали — они уходят в общий запас команды. */
function pickLoot(S, x, y, ev) {
  const l = (S.loot || []).find(o => o.x === x && o.y === y); if (!l) return;
  const pc = pieceAt(S, x, y); if (!pc) return;
  S.loot = S.loot.filter(o => o !== l); S.parts = (S.parts || 0) + l.n;
  ev.push({ type: 'loot_pick', id: pc.owner, loot: l.id, x, y, n: l.n, parts: S.parts });
}
const PROMOTE = { 5: 1, 1: 3, 2: 3 };
/** Фигура убила зомби: за 5 убийств звезда и броня, каждые 10 — повышение (пешка → конь, конь/слон → ладья). */
function vetKill(S, pc, ev) {
  pc.zk = (pc.zk || 0) + 1;
  const cfg = S.cfg;
  if (pc.zk === cfg.vetStar && !pc.star) { pc.star = 1; pc.armor = 1; ev.push({ type: 'veteran', piece: pc.id, x: pc.x, y: pc.y, owner: pc.owner }); }
  if (pc.zk % cfg.vetPromote === 0 && PROMOTE[pc.kind] != null) { const from = pc.kind; pc.kind = PROMOTE[pc.kind]; if (pc.kind === 3) ach(S, pc.owner, 'general'); ev.push({ type: 'promote', piece: pc.id, x: pc.x, y: pc.y, from, to: pc.kind, owner: pc.owner }); }
}
function hitFort(S, dmg, ev) {
  if (!S.fort || S.fort.hp <= 0) return;
  S.fortHit = true;
  S.fort.hp = Math.max(0, S.fort.hp - dmg);
  ev.push({ type: 'fort_hit', x: S.fort.x, y: S.fort.y, hp: S.fort.hp, dmg });
}
/** Взрывун: крест, как разброс миномёта. Достаётся всем. */
function zombieBoom(S, x, y, ev) {
  const cells = CROSS.map(([dx, dy]) => [x + dx, y + dy]).filter(([a, b]) => inGrid(S, a, b));
  ev.push({ type: 'zombie_boom', x, y, cells });
  if (S.fort && cells.some(([a, b]) => a === S.fort.x && b === S.fort.y)) hitFort(S, 3, ev);
  for (const [a, b] of cells) if (S.cells[b * S.size + a] !== 3) destroyAt(S, a, b, ev);
}
/** Зомби наступил на мину. */
function zombieMine(S, z, ev) {
  const m = (S.structs || []).find(o => o.type === 'mine' && o.x === z.x && o.y === z.y);
  if (!m || !S.monsters.includes(z)) return false;
  S.structs = S.structs.filter(o => o !== m);
  ev.push({ type: 'mine_boom', id: m.owner, x: z.x, y: z.y, mine: m.id });
  const o = player(S, m.owner);
  hurtZ(S, z, isBoss(z) ? 4 : z.hp || 1, o && o.alive ? o : null, ev);
  return true;
}
function reviveSpot(S) {
  const f = S.fort;
  for (let r = 1; r <= 4; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
    const x = f.x + dx, y = f.y + dy;
    if (freeZ(S, x, y)) return [x, y];
  }
  return null;
}
/** Эвакуация: после последней волны к площадке летит Чинук; через evacWait кругов он ждёт, пока все живые короли встанут на площадку. */
function startEvac(S, ev) {
  const f = S.fort, n = S.size, R = S.cfg.evacR, cand = [];
  for (let y = R; y < n - R; y++) for (let x = R; x < n - R; x++) {
    const d = cheb([x, y], [f.x, f.y]); if (d < 4 || d > 7) continue;
    let ok = true; for (let dy = -R; dy <= R && ok; dy++) for (let dx = -R; dx <= R && ok; dx++) { const X = x + dx, Y = y + dy; if (!cellOn(S, X, Y) || S.cells[Y * n + X] !== 1 || grassAt(S, X, Y) || structAt(S, X, Y) || pawnAt(S, X, Y)) ok = false; }
    if (ok) cand.push([x, y]);
  }
  const [x, y] = cand.length ? cand[Math.floor(rand(S) * cand.length)] : [f.x + 2 < n ? f.x + 2 : f.x - 2, f.y];
  S.evac = { x, y, at: S.round + 1 + S.cfg.evacWait };
  ev.push({ type: 'evac', x, y, at: S.evac.at });
  S.log.push({ round: S.round, id: null, san: `🚁 эвакуация ${sq(x, y, n)}`, kind: 'chaos', sqs: [[x, y]] });
}
export const onPad = (S, pc) => !!S.evac && Math.max(Math.abs(pc.x - S.evac.x), Math.abs(pc.y - S.evac.y)) <= S.cfg.evacR;
function togetherWin(S, ev) {
  const k = withKing(S), lost = S.fort.hp <= 0 || !k.length;
  const kings = k.map(q => kingOf(S, q.id)).filter(Boolean);
  const won = !lost && !!S.evac && S.round >= S.evac.at && kings.length === k.length && kings.every(pc => onPad(S, pc));
  if (!lost && !won) return;
  S.over = true; S.winTeam = won ? 0 : null; S.winner = won ? k[0].id : null;
  if (won) for (const q of S.players) q.place = 1;
  ev.push({ type: 'over', winner: S.winner, team: S.winTeam, together: { won, wave: S.zombieWave || 0 } });
}
const smoked = (S, o) => (S.smokes || []).some(s => cheb([s.x, s.y], [o.x, o.y]) <= 1);
/** Первый шаг зомби к ближайшей фигуре или крепости; через постройки можно прогрызться (дороже). jump — ходом коня. */
function ztStep(S, z, jump) {
  const n = S.size, start = z.y * n + z.x, dist = new Map([[start, 0]]), prev = new Map(), buckets = [[start]];
  const goal = i => { const x = i % n, y = (i / n) | 0; if (S.fort.x === x && S.fort.y === y) return true; const p = pieceAt(S, x, y); return !!p && !smoked(S, p); };
  const cost = (x, y) => {
    if (!inGrid(S, x, y)) return 0;
    if (S.fort.x === x && S.fort.y === y) return 1;
    if (!cellOn(S, x, y) || S.cells[y * n + x] === 3) return 0;
    const p = pieceAt(S, x, y); if (p && smoked(S, p)) return 0;
    if (monsterAt(S, x, y)) return 3;
    const st = structAt(S, x, y);
    if (wallAt(S, x, y) || pawnAt(S, x, y) || (st && st.type !== 'mine' && st.type !== 'wire')) return jump ? 0 : 4;
    return 1;
  };
  for (let d = 0; d < buckets.length; d++) for (const i of buckets[d] || []) {
    if (dist.get(i) !== d) continue;
    if (i !== start && goal(i)) { let c = i; while (prev.get(c) !== start) c = prev.get(c); return [c % n, (c / n) | 0]; }
    const x = i % n, y = (i / n) | 0;
    for (const [dx, dy] of jump ? KNIGHT : DIR8) {
      const X = x + dx, Y = y + dy, w = cost(X, Y); if (!w) continue;
      const j = Y * n + X, nd = d + w;
      if (!dist.has(j) || nd < dist.get(j)) { dist.set(j, nd); prev.set(j, i); (buckets[nd] ||= []).push(j); }
    }
  }
  return null;
}
/** Всё, что зомби может грызть: постройки (кроме мин) и фермы. */
const ztBuildings = S => [...(S.structs || []).filter(o => o.type !== 'mine' && o.type !== 'wire' && !(o.type === 'car' && o.broken)), ...(S.pawns || [])];
const passZ = st => !st || st.type === 'mine' || st.type === 'wire';
/** Что зомби сделает в свой ход: { k: move|bite|fort|gnaw|boom|spit, to }. Без случайности — это же показывается игрокам. */
function zPlan(S, z) {
  if (z.zt === 'nest') return null;
  if (z.zt === 'spitter') {
    const t = ztBuildings(S).filter(o => cheb([o.x, o.y], [z.x, z.y]) <= S.cfg.spitRange).sort((a, b) => cheb([a.x, a.y], [z.x, z.y]) - cheb([b.x, b.y], [z.x, z.y]) || a.id - b.id)[0];
    if (t) return { k: 'spit', to: [t.x, t.y] };
  }
  const jump = z.zt === 'jumper';
  let to = ztStep(S, z, jump); if (!to && jump) to = ztStep(S, z, false);
  if (!to) return null;
  let [x, y] = to, k = 'move';
  const isFort = S.fort.x === x && S.fort.y === y, t = pieceAt(S, x, y);
  if (isFort) k = 'fort'; else if (t) k = 'bite';
  else {
    const near = !jump && ztBuildings(S).filter(o => cheb([o.x, o.y], [z.x, z.y]) === 1).sort((a, b) => cheb([a.x, a.y], [x, y]) - cheb([b.x, b.y], [x, y]) || a.id - b.id)[0];
    if (near) { k = 'gnaw'; to = [near.x, near.y]; }
    else if (wallAt(S, x, y) || pawnAt(S, x, y) || !passZ(structAt(S, x, y))) k = 'gnaw';
    else if (monsterAt(S, x, y)) return null;
  }
  if (z.zt === 'boom' && k !== 'move') k = 'boom';
  return { k, to };
}
/** Намерения орды на следующий её ход (для стрелок на доске). Зомби ходят по очереди, поэтому считаем с учётом сдвигов. */
export function zombiePlans(S) {
  if (!S.together || !S.fort) return [];
  const list = S.monsters.filter(m => m.kind === 'zombie'), back = [], out = [];
  for (const z of list) {
    if (z.next > S.round + 1) continue;
    const pl = zPlan(S, z); if (!pl) continue;
    out.push({ id: z.id, k: pl.k, from: [z.x, z.y], to: pl.to });
    if (pl.k === 'move') { back.push([z, z.x, z.y]); z.x = pl.to[0]; z.y = pl.to[1]; }
  }
  for (const [z, x, y] of back) { z.x = x; z.y = y; }
  return out;
}
const silenced = (S, o) => S.monsters.some(m => m.zt === 'mute' && cheb([m.x, m.y], [o.x, o.y]) <= 2);
/** Турели, пулемёты и огнемёты стреляют раз в круг, до того как пойдут зомби. Патроны кончаются, склад подносит по одному. */
function gunsFire(S, ev) {
  const cfg = S.cfg, zs = () => S.monsters.filter(m => m.kind === 'zombie'), guns = (S.structs || []).filter(o => GUNS.includes(o.type));
  const fed = [];
  for (const d of (S.structs || []).filter(o => o.type === 'depot')) for (const g of guns) if (g.ammo < cfg.ztAmmo && cheb([g.x, g.y], [d.x, d.y]) <= 2 && !fed.includes(g)) { g.ammo++; fed.push(g); }
  if (fed.length) ev.push({ type: 'resupply', sts: fed.map(g => [g.id, g.ammo]) });
  const lineStop = (x, y) => !inGrid(S, x, y) || wallAt(S, x, y) || !passZ(structAt(S, x, y)) || (S.fort.x === x && S.fort.y === y);
  for (const g of guns) {
    const owner = player(S, g.owner); if (!owner || !owner.alive || !S.structs.includes(g) || silenced(S, g) || !(g.ammo > 0)) continue;
    if (g.type === 'turret') {
      const rng = g.up === 'sniper' ? 4 : g.up === 'shotgun' ? 1 : cfg.turretRadius, dmg = g.up === 'sniper' ? 2 : 1;
      const tg = zs().filter(m => cheb([m.x, m.y], [g.x, g.y]) <= rng && !shieldBlocks(m, g.x, g.y))
        .sort((a, b) => cheb([a.x, a.y], [S.fort.x, S.fort.y]) - cheb([b.x, b.y], [S.fort.x, S.fort.y])).slice(0, g.up === 'shotgun' ? 3 : 1);
      if (!tg.length) continue;
      g.ammo--;
      for (const t of tg) ev.push({ type: 'turret_shot', st: g.id, from: [g.x, g.y], to: [t.x, t.y], ammo: g.ammo });
      for (const t of tg) hurtZ(S, t, dmg, owner, ev, false, true);
    } else if (g.type === 'mg') {
      // пулемёт: нужен стрелок — своя или союзная фигура вплотную
      if (!S.pieces.some(o => cheb([o.x, o.y], [g.x, g.y]) === 1)) continue;
      const heavy = g.up === 'heavy', dirs = g.up === 'twin' ? [g.dir || 0, ((g.dir || 0) + 4) % 8] : [g.dir || 0], bursts = [];
      for (const d of dirs) {
        const [dx, dy] = DIR8[d], hits = []; let end = null;
        for (let k = 1; k <= cfg.mgRange; k++) {
          const x = g.x + dx * k, y = g.y + dy * k; if (lineStop(x, y)) break;
          end = [x, y];
          const z = monsterAt(S, x, y); if (z && z.kind === 'zombie' && hits.length < cfg.mgHits && (heavy || !shieldBlocks(z, g.x, g.y))) hits.push(z);
        }
        if (hits.length) bursts.push({ end, hits });
      }
      if (!bursts.length) continue;
      g.ammo--;
      for (const b of bursts) ev.push({ type: 'mg_fire', st: g.id, from: [g.x, g.y], to: b.end, hits: b.hits.map(z => [z.x, z.y]), ammo: g.ammo });
      for (const b of bursts) for (const z of b.hits) hurtZ(S, z, heavy ? 2 : 1, owner, ev, false, true);
    } else {
      // огнемёт: пламя на 3 клетки вперёд, щит не спасает, толстяк сгорает целиком
      const [dx, dy] = DIR8[g.dir || 0], len = g.up === 'long' ? 5 : cfg.flamerRange, cells = [];
      const side = g.up === 'wide' ? (dx && dy ? [[dx, 0], [0, dy]] : [[dy, dx], [-dy, -dx]]) : [];
      for (let k = 1; k <= len; k++) {
        const x = g.x + dx * k, y = g.y + dy * k; if (lineStop(x, y)) break;
        cells.push([x, y]);
        for (const [sx, sy] of side) if (!lineStop(x + sx, y + sy)) cells.push([x + sx, y + sy]);
      }
      const tg = zs().filter(m => cells.some(([x, y]) => x === m.x && y === m.y));
      if (!tg.length) continue;
      g.ammo--;
      ev.push({ type: 'flame', st: g.id, from: [g.x, g.y], cells, ammo: g.ammo });
      for (const z of tg) hurtZ(S, z, isBoss(z) ? 2 : 1, owner, ev, false, false);
    }
  }
}
// ---------- машины ----------
export const CAR_NAMES = { combine: 'Комбайн', pickup: 'Пикап с пулемётом', tank: 'Танк' };
export const CAR_TEXT = { combine: 'Едет по прямой до 3 клеток и косит зомби полосой в 3 клетки', pickup: 'Ездит до 4 клеток по прямой, каждый круг стреляет по зомби в 3 клетках и подбирает детали по пути', tank: 'Ходит на 1 клетку. Раз в 2 круга бьёт крестом по зомби в 5 клетках. Очень крепкий' };
export const carAt = (S, x, y) => (S.structs || []).find(o => o.type === 'car' && o.x === x && o.y === y);
const ownNear = (S, id, o) => S.pieces.filter(p => p.owner === id && cheb([p.x, p.y], [o.x, o.y]) === 1);
/** Куда может поехать машина (по прямой: комбайн 3, пикап 4, танк 1). */
export function carMoves(S, c) {
  if (!c || c.broken || !c.crew || !(c.fuel > 0)) return [];
  const len = { combine: 3, pickup: 4, tank: 1 }[c.car], out = [];
  for (const [dx, dy] of DIR8) for (let k = 1; k <= len; k++) {
    const x = c.x + dx * k, y = c.y + dy * k;
    if (!cellOn(S, x, y) || S.cells[y * S.size + x] !== 1 || pieceAt(S, x, y) || structAt(S, x, y) || wallAt(S, x, y) || pawnAt(S, x, y) || crateAt(S, x, y) || (S.fort.x === x && S.fort.y === y)) break;
    const z = monsterAt(S, x, y);
    if (z && (c.car !== 'combine' || isBoss(z) || z.kind !== 'zombie')) break;
    out.push([x, y]);
  }
  return out;
}
/** Машина сломалась: экипаж вылезает рядом (или гибнет, если некуда). */
function breakCar(S, c, ev) {
  if (c.broken) return;
  c.broken = true; c.dmg = 0; c.fuel = 0;
  let crew = null;
  if (c.crew) {
    const sp = DIR8.map(([dx, dy]) => [c.x + dx, c.y + dy]).find(([x, y]) => empty(S, x, y, c.crew.owner) && !crateAt(S, x, y));
    if (sp) { crew = { ...c.crew, x: sp[0], y: sp[1] }; S.pieces.push(crew); }
    else { const pl = player(S, c.crew.owner); if (pl) pl.stats.lost++; }
    c.crew = null;
  }
  ev.push({ type: 'car_break', st: c.id, x: c.x, y: c.y, crew: crew ? { ...crew } : null });
  afterKills(S, ev);
}
function carAct(S, p, a, ev) {
  const cfg = S.cfg, id = p.id, c = (S.structs || []).find(o => o.id === a.car && o.type === 'car'), n = S.size;
  if (!S.together || !c) return { err: 'Нет такой машины' };
  const mine = c.crew && c.crew.owner === id;
  switch (a.type) {
    case 'car_fix': {
      if (!c.broken) return { err: 'Машина и так на ходу' };
      if (!ownNear(S, id, c).length) return { err: 'Подведи свою фигуру вплотную' };
      const need = cfg.carParts[c.car]; if ((S.parts || 0) < need) return { err: `Нужно ${need} детали` };
      S.parts -= need; c.broken = false; c.dmg = 0; c.fuel = cfg.carFuel; c.owner = id;
      ev.push({ type: 'car_fix', id, st: c.id, x: c.x, y: c.y, parts: S.parts, fuel: c.fuel });
      return { san: `🔧 ${CAR_NAMES[c.car]}`, sqs: [[c.x, c.y]] };
    }
    case 'car_in': {
      const pc = S.pieces.find(o => o.id === a.piece && o.owner === id);
      if (c.broken) return { err: 'Сначала почини машину' };
      if (c.crew) return { err: 'В машине уже есть водитель' };
      if (!pc || pc.kind === 0 || pc.clone || cheb([pc.x, pc.y], [c.x, c.y]) !== 1) return { err: 'Водителем может быть своя фигура вплотную (не король)' };
      S.pieces = S.pieces.filter(o => o !== pc); c.crew = { ...pc }; c.owner = id;
      ev.push({ type: 'car_in', id, st: c.id, piece: pc.id, from: [pc.x, pc.y], x: c.x, y: c.y, crew: { ...c.crew } });
      return { san: `🚗 ${PIECE_SAN[pc.kind]} → ${CAR_NAMES[c.car]}`, sqs: [[pc.x, pc.y], [c.x, c.y]] };
    }
    case 'car_out': {
      if (!mine) return { err: 'Это не твой водитель' };
      if (cheb([a.x, a.y], [c.x, c.y]) !== 1 || !empty(S, a.x, a.y, id) || crateAt(S, a.x, a.y)) return { err: 'Выйти можно на свободную клетку рядом' };
      const pc = { ...c.crew, x: a.x, y: a.y }; S.pieces.push(pc); c.crew = null;
      ev.push({ type: 'car_out', id, st: c.id, piece: { ...pc }, from: [c.x, c.y] });
      if (!tripMine(S, a.x, a.y, ev)) openCrate(S, a.x, a.y, ev);
      return { san: `🚗 ${PIECE_SAN[pc.kind]} ${sq(a.x, a.y, n)}`, sqs: [[a.x, a.y]] };
    }
    case 'refuel': {
      if (!mine && !ownNear(S, id, c).length) return { err: 'Нужен свой водитель или фигура рядом' };
      if (c.broken) return { err: 'Сначала почини машину' };
      if (c.fuel >= cfg.carFuel) return { err: 'Бак полный' };
      if (p.blocks < cfg.refuelCost) return { err: `Нужно ${cfg.refuelCost} монет` };
      p.blocks -= cfg.refuelCost; c.fuel = cfg.carFuel;
      ev.push({ type: 'refuel', id, st: c.id, x: c.x, y: c.y, fuel: c.fuel, blocks: p.blocks });
      return { san: `⛽ ${CAR_NAMES[c.car]}`, sqs: [[c.x, c.y]] };
    }
    case 'drive': {
      if (!mine) return { err: 'Это не твоя машина' };
      if (!carMoves(S, c).some(([x, y]) => x === a.x && y === a.y)) return { err: c.fuel > 0 ? 'Туда не проехать' : 'Кончилось топливо' };
      const dx = Math.sign(a.x - c.x), dy = Math.sign(a.y - c.y), from = [c.x, c.y], path = [];
      for (let x = c.x + dx, y = c.y + dy; ; x += dx, y += dy) { path.push([x, y]); if (x === a.x && y === a.y) break; }
      c.dir = DIR8.findIndex(([X, Y]) => X === dx && Y === dy); c.fuel--;
      const owner = player(S, id);
      const mow = c.car === 'combine' ? path.flatMap(([x, y]) => [[x, y], [x - dy, y + dx], [x + dy, y - dx]]) : [];
      ev.push({ type: 'drive', id, st: c.id, from, to: [a.x, a.y], dir: c.dir, fuel: c.fuel, mow });
      let mowed = 0;
      for (const [x, y] of mow) { const z = monsterAt(S, x, y); if (z && z.kind === 'zombie' && hurtZ(S, z, isBoss(z) ? 4 : z.hp || 1, owner, ev, false, false)) mowed++; }
      if (mowed >= 5) ach(S, id, 'reaper');
      c.x = a.x; c.y = a.y;
      for (const [x, y] of c.car === 'pickup' ? path : [[a.x, a.y]]) {
        const l = (S.loot || []).find(o => o.x === x && o.y === y);
        if (l) { S.loot = S.loot.filter(o => o !== l); S.parts = (S.parts || 0) + l.n; ev.push({ type: 'loot_pick', id, loot: l.id, x, y, n: l.n, parts: S.parts }); }
      }
      afterKills(S, ev);
      return { san: `🚗 ${CAR_NAMES[c.car]} ${sq(a.x, a.y, n)}`, sqs: [from, [a.x, a.y]] };
    }
  }
  return { err: 'Неизвестное действие' };
}
/** Машины с водителем стреляют сами: пикап — по ближайшему зомби, танк — крестом раз в 2 круга. */
function carsFire(S, ev) {
  const cfg = S.cfg, zs = () => S.monsters.filter(m => m.kind === 'zombie');
  for (const c of (S.structs || []).filter(o => o.type === 'car' && o.crew && !o.broken)) {
    const owner = player(S, c.crew.owner); if (!owner || !owner.alive) continue;
    if (c.car === 'pickup') {
      const t = zs().filter(m => cheb([m.x, m.y], [c.x, c.y]) <= cfg.pickupRange && !shieldBlocks(m, c.x, c.y)).sort((a, b) => cheb([a.x, a.y], [c.x, c.y]) - cheb([b.x, b.y], [c.x, c.y]))[0];
      if (!t) continue;
      ev.push({ type: 'turret_shot', st: c.id, from: [c.x, c.y], to: [t.x, t.y] });
      hurtZ(S, t, 1, owner, ev, false, true);
    } else if (c.car === 'tank') {
      if ((c.cd || 0) > S.round) continue;
      const t = zs().filter(m => cheb([m.x, m.y], [c.x, c.y]) <= cfg.tankRange && cheb([m.x, m.y], [c.x, c.y]) >= 2).sort((a, b) => cheb([a.x, a.y], [S.fort.x, S.fort.y]) - cheb([b.x, b.y], [S.fort.x, S.fort.y]))[0];
      if (!t) continue;
      c.cd = S.round + cfg.tankEvery;
      const cells = CROSS.map(([dx, dy]) => [t.x + dx, t.y + dy]).filter(([x, y]) => inGrid(S, x, y));
      ev.push({ type: 'tank_shot', st: c.id, from: [c.x, c.y], to: [t.x, t.y], cells });
      for (const [x, y] of cells) { const z = monsterAt(S, x, y); if (z && z.kind === 'zombie') hurtZ(S, z, isBoss(z) ? 4 : 2, owner, ev, false, false); }
    }
  }
}
/** Удар зомби по постройке или ферме. */
function zombieGnaw(S, x, y, dmg, ev) {
  const wl = wallAt(S, x, y), st = structAt(S, x, y), pw = pawnAt(S, x, y);
  if (wl) { wl.hp -= dmg; if (wl.hp > 0) ev.push({ type: 'wall_hit', id: null, wall: wl.id, x, y, hp: wl.hp, from: null }); else { wl.hp = 1; capture(S, x, y, null, ev, false); } return; }
  const o = st && !passZ(st) ? st : pw; if (!o) return;
  if (o.type === 'car' && o.broken) return;
  o.dmg = (o.dmg || 0) + dmg;
  const max = o === pw ? 2 : o.type === 'car' ? S.cfg.carHp[o.car] : S.cfg.ztStructHp;
  if (o.dmg >= max) capture(S, x, y, null, ev, false);
  else ev.push({ type: 'struct_hurt', oid: o.id, x, y, hp: max - o.dmg });
}
/** Ящик, на который наступил зомби, растоптан. */
function trample(S, x, y, ev) {
  const cr = crateAt(S, x, y); if (!cr || chinookLocked(S, x, y)) return;
  S.drops = S.drops.filter(o => o !== cr); ev.push({ type: 'crate_lost', crate: cr.id, x, y });
}
function togetherRound(S, ev) {
  const cfg = S.cfg, n = S.size;
  S.zombieWave = S.zombieWave || 0; S.zrise = S.zrise || [];
  const near = (x, y) => [[x, y], ...DIR8.map(([dx, dy]) => [x + dx, y + dy])].find(([a, b]) => freeZ(S, a, b));
  for (const d of (S.drops || []).filter(o => o.landed && !o.chinook && S.round >= o.land + cfg.ztCrateRot)) { S.drops = S.drops.filter(o => o !== d); ev.push({ type: 'crate_lost', crate: d.id, x: d.x, y: d.y }); }
  for (const r of S.zrise.filter(o => o.at <= S.round)) {
    S.zrise = S.zrise.filter(o => o !== r);
    const sp = near(r.x, r.y); if (sp) spawnZ(S, sp[0], sp[1], 'walker', ev, true);
  }
  for (const m of (S.zspawns || []).filter(o => o.at <= S.round)) {
    S.zspawns = S.zspawns.filter(o => o !== m);
    if (m.zt === 'digger') {   // вылезает из-под земли: фигура на этом месте давит его, мина взрывает, постройку он грызёт
      const pc = pieceAt(S, m.x, m.y);
      if (pc) { const o = player(S, pc.owner); o.blocks += cfg.ztReward; o.stats.earned += cfg.ztReward; ev.push({ type: 'zombie_dead', monster: 0, mkind: 'zombie', zt: 'digger', x: m.x, y: m.y, by: o.id, reward: cfg.ztReward, blocks: o.blocks }); continue; }
      if (ztBuildings(S).some(o => o.x === m.x && o.y === m.y)) zombieGnaw(S, m.x, m.y, 2, ev);
      const sp = near(m.x, m.y); if (!sp) continue;
      const z = spawnZ(S, sp[0], sp[1], 'digger', ev, true); zombieMine(S, z, ev); continue;
    }
    const sp = near(m.x, m.y) || [...Array(n * n).keys()].map(i => [i % n, (i / n) | 0]).find(([x, y]) => (x === 0 || y === 0 || x === n - 1 || y === n - 1) && freeZ(S, x, y));
    if (sp) spawnZ(S, sp[0], sp[1], m.zt, ev);
  }
  const next = S.round + 1;
  if (S.zombieWave < cfg.ztWaves && next >= cfg.ztFirst && (next - cfg.ztFirst) % cfg.ztEvery === 0) {
    const w = ++S.zombieWave, players = S.players.length;
    const alive = S.monsters.filter(m => m.kind === 'zombie').length;
    const count = Math.max(1, Math.min(cfg.ztCap - alive, Math.round((3 + w) * (0.5 + 0.35 * players) * cfg.ztMul)));
    const types = [];
    if (w === 5) types.push('ram'); else if (w === 10) types.push('mother'); else if (w % 5 === 0) types.push('boss');
    for (const [zt, from] of ZT_UNLOCK) if (from === w && types.length < count) types.push(zt);   // новый тип приходит гарантированно
    const pool = ZT_UNLOCK.filter(([, from]) => w >= from).map(o => o[0]);
    while (types.length < count) types.push(pool.length && rand(S) < 0.5 ? pool[Math.floor(rand(S) * pool.length)] : 'walker');
    const edge = [], inner = [];
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (freeZ(S, x, y)) {
      if (x <= 1 || y <= 1 || x >= n - 2 || y >= n - 2) edge.push([x, y]);
      const d = cheb([x, y], [S.fort.x, S.fort.y]); if (d >= 2 && d <= 4) inner.push([x, y]);
    }
    const marks = [];
    for (const zt of types) { const src = zt === 'digger' && inner.length ? inner : edge; if (!src.length) break; const [x, y] = src.splice(Math.floor(rand(S) * src.length), 1)[0]; marks.push({ x, y, zt, at: next }); }
    S.zspawns = [...(S.zspawns || []), ...marks];
    if (cfg.nestWaves.includes(w)) {   // гнездо на краю карты, подальше от крепости
      const far = edge.filter(([x, y]) => cheb([x, y], [S.fort.x, S.fort.y]) >= 6);
      if (far.length) { const [x, y] = far.splice(Math.floor(rand(S) * far.length), 1)[0]; edge.splice(edge.findIndex(([a, b]) => a === x && b === y), 1); spawnZ(S, x, y, 'nest', ev); }
    }
    if (w === cfg.ztWaves && !S.evac) startEvac(S, ev);
    ev.push({ type: 'zombie_wave', wave: w, total: cfg.ztWaves, boss: w % 5 === 0, count: marks.length, marks: marks.map(o => [o.x, o.y]), fresh: ZT_UNLOCK.filter(o => o[1] === w).map(o => o[0]) });
    S.log.push({ round: S.round, id: null, san: `🧟 волна ${w}/${cfg.ztWaves}: ${marks.length}`, kind: 'chaos', sqs: [] });
  }
  gunsFire(S, ev); carsFire(S, ev); afterKills(S, ev); if (S.over) return;
  if (S.evac && S.round === S.evac.at) ev.push({ type: 'evac_arrive', x: S.evac.x, y: S.evac.y });
  const alive = () => S.monsters.filter(m => m.kind === 'zombie').length;
  for (const z of S.monsters.filter(o => o.zt === 'nest' || o.zt === 'mother')) {   // гнёзда и матка рожают зомби
    if (z.zt === 'nest' && (S.round - (z.born || 0)) % cfg.nestEvery) continue;
    if (alive() >= cfg.ztCap) break;
    const sp = DIR8.map(([dx, dy]) => [z.x + dx, z.y + dy]).filter(([a, b]) => freeZ(S, a, b));
    if (sp.length) { const [a, b] = sp[Math.floor(rand(S) * sp.length)]; spawnZ(S, a, b, 'walker', ev, true); }
  }
  for (const z of S.monsters.filter(o => o.kind === 'zombie')) {
    if (!S.monsters.includes(z) || z.next > S.round || z.zt === 'nest') continue;
    const pl = zPlan(S, z); if (!pl) continue;
    if (z.zt === 'mother') z.next = S.round + 2;   // матка ходит через круг
    const [x, y] = pl.to, dmg = z.zt === 'ram' ? 99 : z.zt === 'brute' || isBoss(z) ? 2 : 1;
    if (pl.k === 'spit') { ev.push({ type: 'zombie_spit', monster: z.id, from: [z.x, z.y], to: pl.to }); zombieGnaw(S, x, y, 1, ev); }
    else if (pl.k === 'boom') {   // взрывун подрывается на первой цели
      ev.push({ type: 'zombie_dead', monster: z.id, mkind: 'zombie', zt: 'boom', x: z.x, y: z.y, by: null });
      S.monsters = S.monsters.filter(o => o !== z);
      zombieBoom(S, x, y, ev);
    } else if (pl.k === 'fort') {
      ev.push({ type: 'zombie_gnaw', monster: z.id, x: z.x, y: z.y, at: pl.to });
      hitFort(S, z.zt === 'ram' ? 5 : isBoss(z) ? 3 : dmg, ev);
    } else if (pl.k === 'gnaw') {
      ev.push({ type: 'zombie_gnaw', monster: z.id, x: z.x, y: z.y, at: pl.to });
      zombieGnaw(S, x, y, dmg, ev);
    } else {
      if (monsterAt(S, x, y)) continue;
      const t = pieceAt(S, x, y);
      if (t && t.armor) {   // броня держит один укус
        t.armor = 0; ev.push({ type: 'zombie_gnaw', monster: z.id, x: z.x, y: z.y, at: pl.to }); ev.push({ type: 'armor_break', piece: t.id, x, y });
        afterKills(S, ev); if (S.over) return; continue;
      }
      const eat = !!t, victim = eat ? { id: t.id, kind: t.kind, owner: t.owner } : null;
      ev.push({ type: 'monster_move', monster: z.id, kind: 'zombie', from: [z.x, z.y], to: pl.to, eat, victim, state: 'hunt' });
      if (eat) {
        capture(S, x, y, null, ev, false);
        if (t.kind !== 0) S.zrise.push({ x, y, at: S.round + 1 });
        ev.push({ type: 'zombie_bite', monster: z.id, x, y, victim });
      }
      z.x = x; z.y = y;
      if (!eat) {
        trample(S, x, y, ev);
        const b = (S.bananas || []).find(o => o.x === x && o.y === y);
        if (b) { S.bananas = S.bananas.filter(o => o !== b); z.next = S.round + 3; ev.push({ type: 'banana_slip', banana: b.id, piece: null, x, y }); }
        const wr = (S.structs || []).find(o => o.type === 'wire' && o.x === x && o.y === y);
        if (wr) {
          z.next = S.round + 2; wr.hp = (wr.hp || 1) - (z.zt === 'brute' || isBoss(z) ? 2 : 1);
          ev.push({ type: 'wire_snag', monster: z.id, st: wr.id, x, y, hp: Math.max(0, wr.hp) });
          if (wr.hp <= 0) { S.structs = S.structs.filter(o => o !== wr); ev.push({ type: 'captured', what: 'struct', stype: 'wire', id: wr.id, owner: wr.owner, x, y, reward: 0, by: null, blocks: 0 }); }
        }
        zombieMine(S, z, ev);
      }
    }
    afterKills(S, ev); if (S.over) return;
  }
  // щит смотрит туда, куда щитоносец пойдёт дальше: между ходами орды не меняется
  for (const z of S.monsters) if (z.zt === 'shield') { const pl = zPlan(S, z); if (pl) z.face = dirTo(pl.to[0] - z.x, pl.to[1] - z.y); }
  updateCities(S, ev);
  checkWin(S, ev);
}
/** Зомби-режим: волны зомби-пешек с краёв карты; укушенная фигура через круг встаёт зомби; зомби, взятого фигурой, больше нет. */
function zombieRound(S, ev) {
  const cfg = S.cfg, n = S.size;
  S.zombieWave = S.zombieWave || 0; S.zrise = S.zrise || [];
  // упавшие в пустоту
  for (const z of S.monsters.filter(o => o.kind === 'zombie' && !S.cells[o.y * n + o.x])) { S.monsters = S.monsters.filter(o => o !== z); ev.push({ type: 'zombie_dead', monster: z.id, x: z.x, y: z.y, by: null, fell: true }); }
  const spawn = (x, y, z, rise) => { const m = { id: S.nid++, kind: 'zombie', z, x, y, state: 'hunt', next: S.round + 1 }; S.monsters.push(m); ev.push({ type: rise ? 'zombie_rise' : 'monster_spawn', monster: { ...m } }); return m; };
  const freeZ = (x, y) => cellOn(S, x, y) && !bushAt(S, x, y) && !S.cities?.some(c => c.x === x && c.y === y) && !monsterAt(S, x, y) && !pieceAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && !structAt(S, x, y);
  // укушенные встают
  for (const r of S.zrise.filter(o => o.at <= S.round)) {
    S.zrise = S.zrise.filter(o => o !== r);
    const spots = [[r.x, r.y], ...DIR8.map(([dx, dy]) => [r.x + dx, r.y + dy])].filter(([x, y]) => freeZ(x, y));
    if (spots.length) spawn(...spots[0], r.z, true);
  }
  // волна: за круг до неё — метки на краях
  const waveAt = r => r >= cfg.zombieFirst && (r - cfg.zombieFirst) % cfg.zombieEvery === 0;
  for (const sp of (S.zspawns || []).filter(o => o.at <= S.round)) {
    S.zspawns = S.zspawns.filter(o => o !== sp);
    let [x, y] = [sp.x, sp.y];
    if (!freeZ(x, y)) { const alt = DIR8.map(([dx, dy]) => [x + dx, y + dy]).find(([a, b]) => freeZ(a, b)); if (!alt) continue; [x, y] = alt; }
    spawn(x, y, 5);
  }
  if (cfg.zombie && waveAt(S.round + 1)) {
    S.zombieWave++;
    const count = cfg.zombieMin + Math.floor((S.zombieWave - 1) * 1.5);
    const edge = []; let lo = n, hi = -1;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (S.cells[y * n + x]) { lo = Math.min(lo, x, y); hi = Math.max(hi, x, y); }
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x <= lo + 1 || y <= lo + 1 || x >= hi - 1 || y >= hi - 1) && freeZ(x, y)) edge.push([x, y]);
    const marks = [];
    for (let k = 0; k < count && edge.length; k++) { const [x, y] = edge.splice(Math.floor(rand(S) * edge.length), 1)[0]; marks.push({ x, y, at: S.round + 1 }); }
    S.zspawns = [...(S.zspawns || []), ...marks];
    ev.push({ type: 'zombie_wave', wave: S.zombieWave, count: marks.length, marks: marks.map(o => [o.x, o.y]) });
    S.log.push({ round: S.round, id: null, san: `🧟 волна ${S.zombieWave}: ${marks.length}`, kind: 'chaos', sqs: [] });
  }
  // ходят: пешки по 1 клетке, укушенные фигуры — по 2
  for (const z of S.monsters.filter(o => o.kind === 'zombie')) {
    if (!S.monsters.includes(z) || z.next > S.round) continue;
    for (let k = 0, steps = z.z === 5 ? 1 : 2; k < steps; k++) {
      const t = nearestPiece(S, z); if (!t) break;
      const to = monsterStep(S, z, t); if (!to) break;
      const eat = to[0] === t.x && to[1] === t.y;
      const victim = eat ? { id: t.id, kind: t.kind, owner: t.owner } : null;
      ev.push({ type: 'monster_move', monster: z.id, kind: 'zombie', from: [z.x, z.y], to, eat, victim, state: 'hunt' });
      if (eat) {
        capture(S, to[0], to[1], null, ev, false);
        if (t.kind !== 0) S.zrise.push({ x: to[0], y: to[1], z: t.kind, at: S.round + 1 });
        ev.push({ type: 'zombie_bite', monster: z.id, x: to[0], y: to[1], victim });
        const v = player(S, t.owner); if (v) S.log.push({ round: S.round, id: t.owner, san: `🧟 укушен ${PIECE_SAN[t.kind]} ${sq(to[0], to[1], n)}`, kind: 'chaos', sqs: [[to[0], to[1]]] });
      }
      z.x = to[0]; z.y = to[1];
      if (eat) { afterKills(S, ev); if (S.over) return; break; }
      if (zombieMine(S, z, ev)) { afterKills(S, ev); if (S.over) return; break; }
    }
  }
}
function heliRound(S, ev) {
  const cfg = S.cfg, h = S.heli;
  // залп по метке прошлого круга: 6 фугасов в 2 ряда, каждый разрывает цель с шансом 50%
  if (h.mark) {
    const [mx, my] = h.mark, horiz = rand(S) < 0.5, row2 = rand(S) < 0.5 ? 1 : -1, cells = [];
    for (let a = -1; a <= 1; a++) for (const b of [0, row2]) { const [x, y] = horiz ? [mx + a, my + b] : [mx + b, my + a]; if (inGrid(S, x, y)) cells.push({ x, y, hit: rand(S) < cfg.heliKill }); }
    ev.push({ type: 'heli_salvo', heli: h.id, from: [h.x, h.y], cells });
    const until = S.round + cfg.scorchRounds;
    for (const c of cells) {
      if (S.cells[c.y * S.size + c.x] === 1) { S.scorch = (S.scorch || []).filter(o => o.x !== c.x || o.y !== c.y); S.scorch.push({ x: c.x, y: c.y, until }); crater(S, c.x, c.y); }
      if (c.hit) destroyAt(S, c.x, c.y, ev);
    }
    h.mark = null; h.markPiece = null;
    afterKills(S, ev); if (S.over) return;
  }
  // ПВО: если вертолёт уже в зоне — стреляет
  if (heliShoot(S, ev, h)) return;
  if (S.round >= h.until) { S.heli = null; ev.push({ type: 'heli_leave', heli: h.id, x: h.x, y: h.y }); return; }
  // полёт к точке маршрута
  let from = [h.x, h.y], inZone = new Set(aaOver(S, h).map(o => o.id));
  for (let k = 0; k < cfg.heliSpeed; k++) {
    if (h.x === h.wp[0] && h.y === h.wp[1]) h.wp = [1 + Math.floor(rand(S) * (S.size - 2)), 1 + Math.floor(rand(S) * (S.size - 2))];
    h.x += Math.sign(h.wp[0] - h.x); h.y += Math.sign(h.wp[1] - h.y);
    // влетел в зону новой ПВО — по нему сразу стреляют
    const now = aaOver(S, h);
    if (now.some(o => !inZone.has(o.id))) {
      ev.push({ type: 'heli_move', heli: h.id, from, to: [h.x, h.y] }); from = [h.x, h.y];
      if (heliShoot(S, ev, h)) return;
    }
    inZone = new Set(now.map(o => o.id));
  }
  if (from[0] !== h.x || from[1] !== h.y) ev.push({ type: 'heli_move', heli: h.id, from, to: [h.x, h.y] });
  // цель: ладья или ферзь в поле зрения
  const t = S.pieces.filter(o => (o.kind === 3 || o.kind === 4) && cheb([o.x, o.y], [h.x, h.y]) <= cfg.heliVision).sort((a, b) => cheb([a.x, a.y], [h.x, h.y]) - cheb([b.x, b.y], [h.x, h.y]))[0];
  if (t) { h.mark = [t.x, t.y]; h.markPiece = t.id; ev.push({ type: 'heli_mark', heli: h.id, x: t.x, y: t.y, piece: t.id, owner: t.owner }); }
}

/** Пожар на минимальной арене: круг — пометить клетку, следующий круг — она загорается и горит 2 круга; так по кругу. */
function fireRound(S, ev) {
  const F = S.fire || (S.fire = { mark: null, burn: null });
  if (F.burn && F.burn.until <= S.round) { ev.push({ type: 'fire_out', x: F.burn.x, y: F.burn.y }); F.burn = null; }
  if (F.mark) {
    const [x, y] = F.mark; F.mark = null;
    if (S.cells[y * S.size + x] !== 1) return;
    F.burn = { x, y, until: S.round + 2 };
    const at = o => o.x === x && o.y === y;
    const pcs = S.pieces.filter(at), pws = S.pawns.filter(at), sts = S.structs.filter(at), wls = S.walls.filter(at);
    S.pieces = S.pieces.filter(o => !at(o)); S.pawns = S.pawns.filter(o => !at(o)); S.structs = S.structs.filter(o => !at(o)); S.walls = S.walls.filter(o => !at(o));
    const cr = chinookLocked(S, x, y) ? null : crateAt(S, x, y); if (cr) S.drops = S.drops.filter(o => o !== cr);
    ev.push({ type: 'fire', x, y, crate: cr ? cr.id : null, pieces: pcs.map(o => o.id), pawns: pws.map(o => o.id), structs: sts.map(o => o.id), walls: wls.map(o => o.id) });
    if (pcs.length || pws.length || sts.length) S.log.push({ round: S.round, id: (pcs[0] || pws[0] || sts[0]).owner, san: `🔥 ${sq(x, y, S.size)}`, kind: 'fire', sqs: [[x, y]] });
    for (const o of pcs) { const v = player(S, o.owner); v.stats.lost++; if (o.kind === 0) kingDown(S, v, null, ev, 'fire'); }
    for (const p of living(S)) if (!piecesOf(S, p.id).length) eliminate(S, p.id, p.cause || 'fire', ev);
    checkWin(S, ev); if (S.over) return;
    updateCities(S, ev);
  } else {
    const cand = [];
    for (let y = 0; y < S.size; y++) for (let x = 0; x < S.size; x++) if (S.cells[y * S.size + x] === 1 && !burningAt(S, x, y)) cand.push([x, y]);
    if (!cand.length) return;
    F.mark = cand[Math.floor(rand(S) * cand.length)];
    ev.push({ type: 'fire_mark', x: F.mark[0], y: F.mark[1] });
  }
}

/** Начало хода: доход. */
export function beginTurn(S, ev) {
  const p = current(S), cfg = S.cfg;
  // ракеты, запущенные в прошлый ход этого игрока, долетают
  const mine = (S.strikes || []).filter(st => st.owner === p.id);
  if (mine.length) {
    S._fallen = [];
    for (const st of mine) {
      S.strikes = S.strikes.filter(o => o !== st);
      if (st.silo != null && !S.structs.some(o => o.id === st.silo)) { ev.push({ type: 'strike_cancel', strike: st.id, x: st.x, y: st.y, from: st.from }); continue; }   // станции нет — залпа нет
      resolveStrike(S, st, ev); if (S.over) return;
    }
    checkWin(S, ev);
    if (S.over || !p.alive) return;
  }
  if (p.research && p.turns >= p.research.at) {
    (p.tech ||= {})[p.research.key] = true;
    const lab = structsOf(S, p.id, 'lab')[0];
    ev.push({ type: 'research_done', id: p.id, key: p.research.key, x: lab ? lab.x : null, y: lab ? lab.y : null });
    S.log.push({ round: S.round, id: p.id, san: `🔬 ${TECH_NAMES[p.research.key]}`, kind: 'research', sqs: lab ? [[lab.x, lab.y]] : [] });
    p.research = null;
  }
  towerTurn(S, p, ev);
  if (S.over || !p.alive) return;
  barracksTurn(S, p, ev);
  for (const bank of structsOf(S, p.id, 'bank')) if (bank.dep && p.turns >= bank.dep.at) {
    p.blocks += bank.dep.pay; p.stats.earned += bank.dep.pay;
    ev.push({ type: 'bank_pay', id: p.id, bank: bank.id, x: bank.x, y: bank.y, kind: bank.dep.kind, pay: bank.dep.pay, blocks: p.blocks });
    bank.dep = null;
  }
  const pawns = pawnsOf(S, p.id).map(w => ({ id: w.id, x: w.x, y: w.y, amount: pawnIncomeOf(S, w) }));
  for (const b of boatsOf(S, p.id)) { const v = boatIncome(S, b); if (v) pawns.push({ boat: b.id, x: b.x, y: b.y, amount: v }); }
  // фермы выбывших союзников приносят половину дохода
  for (const d of S.players) if (!d.alive && d.heir === p.id) for (const w of pawnsOf(S, d.id)) pawns.push({ id: w.id, x: w.x, y: w.y, amount: pawnIncomeOf(S, w) * 0.5, inherit: true });
  for (const c of citiesOf(S, p.id)) pawns.push({ city: c.id, x: c.x, y: c.y, amount: siteIncome(S, c) });
  const pawnSum = pawns.reduce((a, w) => a + w.amount, 0);
  p.frac = (p.frac || 0) + pawnSum;
  const whole = Math.floor(p.frac + 1e-9); p.frac -= whole;
  const amount = cfg.turnIncome + whole;
  p.blocks += amount; p.stats.earned += amount;
  const k = kingOf(S, p.id) || piecesOf(S, p.id)[0];
  ev.push({ type: 'income', id: p.id, amount, base: cfg.turnIncome, pawns, blocks: p.blocks, x: k ? k.x : 0, y: k ? k.y : 0 });
}

// ---------- мины, башни, казармы ----------
/** Клетки пути фигуры от from (не включая) до to. Конь и прочие прыжки — только клетка назначения. */
export function slidePath(from, to) {
  const ax = Math.abs(to[0] - from[0]), ay = Math.abs(to[1] - from[1]);
  if (!(ax === 0 || ay === 0 || ax === ay)) return [to];
  const dx = Math.sign(to[0] - from[0]), dy = Math.sign(to[1] - from[1]), out = [];
  for (let x = from[0], y = from[1]; x !== to[0] || y !== to[1];) { x += dx; y += dy; out.push([x, y]); }
  return out;
}
/** Сапёр: клетки, где побывали фигуры игрока, открыты для него до конца партии. */
function markOpen(S, pid, cells) {
  if (S.together || pid == null) return;
  const o = (S.opened ||= {}), arr = (o[pid] ||= []), n = S.size;
  for (const [x, y] of cells) { const k = y * n + x; if (inGrid(S, x, y) && !arr.includes(k)) arr.push(k); }
}
/** Цифры сапёра для игрока: [индекс клетки, сколько чужих мин в 8 соседних]. */
export function sweepFor(S, pid, vis) {
  if (S.together || !S.opened || !S.opened[pid]) return null;
  const n = S.size, hm = new Set((S.structs || []).filter(o => o.type === 'mine' && !ally(S, o.owner, pid)).map(o => o.y * n + o.x)), out = [];
  for (const k of S.opened[pid]) {
    if (vis && !vis.has(k)) continue;
    const x = k % n, y = (k - x) / n; let c = 0;
    for (const [dx, dy] of DIR8) if (hm.has((y + dy) * n + x + dx) && inGrid(S, x + dx, y + dy)) c++;
    out.push(c ? [k, c] : k);
  }
  return out;
}
/** Фигура встала на чужую мину. Если рядом есть своя фигура (не король) — ждём решения, кого подставить; иначе щелчок и взрыв. */
function stepMine(S, pc, ev) {
  const m = enemyMine(S, pc.x, pc.y, pc.owner);
  if (!m) return false;
  const opts = S.pieces.filter(o => o !== pc && o.owner === pc.owner && o.kind !== 0 && cheb([o.x, o.y], [pc.x, pc.y]) === 1 && !isWater(S, o.x, o.y)).map(o => o.id);
  ev.push({ type: 'mine_click', id: pc.owner, x: pc.x, y: pc.y, piece: pc.id, ...(opts.length ? { opts } : {}) });
  if (opts.length) { S.minePend = { pid: pc.owner, piece: pc.id, mine: m.id, x: pc.x, y: pc.y, opts }; return true; }
  tripMine(S, pc.x, pc.y, ev);
  return true;
}
/** На клетке (x, y) только что оказалось что-то: если там чужая мина — взрыв, всё на клетке погибает. */
function tripMine(S, x, y, ev) {
  const m = (S.structs || []).find(o => o.type === 'mine' && o.x === x && o.y === y);
  if (!m) return false;
  const victim = pieceAt(S, x, y) || pawnAt(S, x, y) || (S.structs || []).find(o => o !== m && o.x === x && o.y === y);
  if (!victim || ally(S, victim.owner, m.owner)) return false;
  S.structs = S.structs.filter(o => o !== m);
  if (victim === pieceAt(S, x, y)) ach(S, m.owner, 'miner');
  ev.push({ type: 'mine_boom', id: m.owner, x, y, mine: m.id });
  const owner = player(S, m.owner);
  capture(S, x, y, owner && owner.alive ? owner : null, ev, false);
  S.log.push({ round: S.round, id: m.owner, san: `💥 мина ${sq(x, y, S.size)}`, kind: 'mine_boom', sqs: [[x, y]] });
  checkWin(S, ev);
  return true;
}
/** Сторожевые башни игрока p: враг в зоне получает метку; помеченная фигура, оставшаяся в зоне, в следующий ход гибнет от стрел.
 *  Каждая башня за ход стреляет только по одной помеченной фигуре (самой ценной), остальные метки ждут. */
function towerTurn(S, p, ev) {
  const towers = structsOf(S, p.id, 'tower');
  const ready = [];
  for (const q of [...S.pieces]) {
    if (!hostile(S, q.owner, p.id)) continue;
    const inAny = towers.some(o => inTower(S, o, q.x, q.y));
    const marked = (q.tm || []).includes(p.id);
    if (!inAny) { if (marked) q.tm = q.tm.filter(i => i !== p.id); continue; }
    if (marked) ready.push(q);
    else { const t = towers.find(o => inTower(S, o, q.x, q.y)); q.tm = [...(q.tm || []), p.id]; ev.push({ type: 'tower_mark', id: p.id, tower: t.id, piece: q.id, x: q.x, y: q.y }); }
  }
  const shot = new Set();
  for (const t of towers) {
    const q = ready.filter(o => !shot.has(o.id) && S.pieces.includes(o) && inTower(S, t, o.x, o.y))
      .sort((a, b) => VALUE[b.kind] - VALUE[a.kind] || cheb([a.x, a.y], [t.x, t.y]) - cheb([b.x, b.y], [t.x, t.y]))[0];
    if (!q) continue;
    shot.add(q.id);
    ev.push({ type: 'arrows', id: p.id, tower: t.id, from: [t.x, t.y], x: q.x, y: q.y, piece: q.id, kind: q.kind });
    capture(S, q.x, q.y, p, ev, false);
    S.log.push({ round: S.round, id: p.id, san: `🏹 ${PIECE_SAN[q.kind]} ${sq(q.x, q.y, S.size)}`, kind: 'arrows', sqs: [[t.x, t.y], [q.x, q.y]] });
    checkWin(S, ev); if (S.over) return;
  }
}
/** Казарма раз в несколько ходов бесплатно выпускает пешку рядом с собой. */
function barracksTurn(S, p, ev) {
  for (const b of structsOf(S, p.id, 'barracks')) {
    if (p.turns < b.ready || !p.king || piecesOf(S, p.id).length >= S.cfg.maxPieces) continue;
    const spot = DIR8.map(([dx, dy]) => [b.x + dx, b.y + dy]).find(([x, y]) => empty(S, x, y, p.id));
    if (!spot) continue;
    const acad = hasTech(S, p.id, 'acad');
    b.ready = p.turns + (acad ? 2 : S.cfg.barracksEvery);
    const pc = { id: S.nid++, owner: p.id, kind: acad && rand(S) < 0.2 ? 3 : rand(S) < 0.5 ? 1 : 2, x: spot[0], y: spot[1] };   // лёгкая фигура: конь или слон
    S.pieces.push(pc);
    ev.push({ type: 'barracks_spawn', id: p.id, barracks: b.id, from: [b.x, b.y], piece: { ...pc } });
    tripMine(S, spot[0], spot[1], ev);
  }
}
export const barracksWait = (S, b) => Math.max(0, b.ready - (player(S, b.owner)?.turns ?? 0));

// ---------- ракетный удар ----------
/** Точки прямого пути от станции до цели (в координатах клеток, центр клетки = целое). */
function pathPoints(from, to, step = 0.25) {
  const d = Math.hypot(to[0] - from[0], to[1] - from[1]), k = Math.max(1, Math.ceil(d / step)), out = [];
  for (let i = 0; i <= k; i++) out.push([from[0] + (to[0] - from[0]) * i / k, from[1] + (to[1] - from[1]) * i / k, i / k]);
  return out;
}
/** Миномёт: один снаряд; 80% — в центр, иначе в одну из 4 соседних клеток (без углов). ПВО врага сбивает его всегда. */
function resolveMortar(S, st, ev, area) {
  const cfg = S.cfg, owner = player(S, st.owner);
  const side = area.filter(([x, y]) => x !== st.x || y !== st.y);
  const up = (S.structs || []).find(o => o.id === st.silo)?.up;
  const to = up !== 'precise' && rand(S) < (hasTech(S, st.owner, 'art') ? cfg.artMortarMiss : cfg.mortarMiss) && side.length ? side[Math.floor(rand(S) * side.length)] : [st.x, st.y];
  const pts = pathPoints(st.from, to);
  let shot = null;
  for (const g of (S.structs || []).filter(o => o.type === 'aa' && !ally(S, o.owner, st.owner))) {
    const hit = pts.find(([x, y]) => Math.abs(x - g.x) <= cfg.aaRadius + 0.5 && Math.abs(y - g.y) <= cfg.aaRadius + 0.5 && Math.hypot(x - st.from[0], y - st.from[1]) > 0.6);
    if (hit && (!shot || hit[2] < shot.pt[2])) shot = { g, pt: hit };
  }
  let m;
  if (shot) {
    const o2 = player(S, shot.g.owner); if (o2) o2.stats.shot++;
    const crash = [Math.round(shot.pt[0]), Math.round(shot.pt[1])].map((v, i) => Math.max(0, Math.min(S.size - 1, v)));
    m = { to, hit: false, aa: shot.g.id, aaOwner: shot.g.owner, aaPos: [shot.g.x, shot.g.y], at: [+shot.pt[0].toFixed(2), +shot.pt[1].toFixed(2)], t: +shot.pt[2].toFixed(3), crash };
  } else m = { to, hit: true };
  ev.push({ type: 'strike', id: st.owner, strike: st.id, from: st.from, x: st.x, y: st.y, missiles: [m], rolls: [], mortar: true, miss: to[0] !== st.x || to[1] !== st.y });
  const until = S.round + cfg.scorchRounds;
  const burn = (x, y) => { if (!S.cells[y * S.size + x]) return; S.scorch = (S.scorch || []).filter(o => o.x !== x || o.y !== y); S.scorch.push({ x, y, until }); crater(S, x, y); };
  if (!m.hit) burn(...m.crash);
  else {
    const [x, y] = to; burn(x, y);
    if (up === 'precise') { const z = monsterAt(S, x, y); if (z && isBoss(z)) hurtZ(S, z, 4, owner && owner.alive ? owner : null, ev); }
    hitCell(S, st, x, y, owner && owner.alive ? owner : null, ev);
    if (up === 'big') for (const [bx, by] of area) if ((bx !== x || by !== y) && inGrid(S, bx, by)) { burn(bx, by); hitCell(S, st, bx, by, owner && owner.alive ? owner : null, ev); }
  }
  S.log.push({ round: S.round, id: st.owner, san: `💣 ${sq(to[0], to[1], S.size)} · ${m.hit ? 'попал' : 'сбит'}`, kind: 'strike', sqs: [to] });
}
/** Попадание снаряда в клетку: судно/фигура в воде, город/шахта (руины), стена, всё остальное — уничтожается. */
function hitCell(S, st, x, y, by, ev) {
  burnGrass(S, x, y, ev); killWolvesAt(S, x, y, ev, 'rocket');
  if (zombieAt(S, x, y)?.kind === 'zombie') capture(S, x, y, by, ev, false);
  if (bushAt(S, x, y)) { S.bush = S.bush.filter(i => i !== y * S.size + x); ev.push({ type: 'bush_burn', x, y }); return; }
  if (isWater(S, x, y)) { if (pieceAt(S, x, y) || boatAt(S, x, y)) capture(S, x, y, by, ev, false); return; }
  const site = siteAt(S, x, y);
  if (site && !site.ruined) {
    const prev = site.owner; site.ruined = true; site.owner = null;
    ev.push({ type: 'site_ruined', id: st.owner, city: site.id, kind: site.kind, x, y, prev });
    S.log.push({ round: S.round, id: st.owner, san: `💥 ${site.kind === 'quarry' ? '⛏' : '🏙'} ${sq(x, y, S.size)}`, kind: 'kill', sqs: [[x, y]] });
    return;
  }
  if (!cellOn(S, x, y)) return;
  const wl = wallAt(S, x, y);
  if (wl && wl.hp > 1) { wl.hp--; ev.push({ type: 'wall_hit', id: st.owner, wall: wl.id, x, y, hp: wl.hp, from: null, rocket: true }); return; }
  if (ownerAt(S, x, y) !== undefined) capture(S, x, y, by, ev, false);
}
/** Ракет в залпе: у края доски (или пустоты) часть квадрата 3×3 пропадает — ракет столько же меньше. */
export function salvoFor(S, owner, x, y) {
  const base = hasTech(S, owner, 'art') ? S.cfg.artSalvo : S.cfg.salvo, live = strikeArea(S, x, y).filter(([cx, cy]) => S.cells[cy * S.size + cx] !== 0).length;
  return Math.max(1, Math.round(base * live / 9));
}
function resolveStrike(S, st, ev) {
  const cfg = S.cfg, owner = player(S, st.owner), area0 = strikeArea(S, st.x, st.y, st.mortar);
  if (st.mortar) return resolveMortar(S, st, ev, area0);
  const area = area0.filter(([x, y]) => S.cells[y * S.size + x] !== 0).length ? area0.filter(([x, y]) => S.cells[y * S.size + x] !== 0) : area0;
  const cells = []; const pool = [...area];
  const tgt = siteAt(S, st.x, st.y); if (tgt && !tgt.ruined) { cells.push([st.x, st.y]); pool.splice(pool.findIndex(([x, y]) => x === st.x && y === st.y), 1); }   // прицел по городу/шахте — одна ракета точно в него
  const salvo = salvoFor(S, st.owner, st.x, st.y);
  for (let i = cells.length; i < salvo; i++) { if (!pool.length) pool.push(...area); cells.push(pool.splice(Math.floor(rand(S) * pool.length), 1)[0]); }
  // ПВО врагов: пушка, над зоной которой летят ракеты, бросает кубик: «1» — собьёт одну ракету, «2»–«4» — три, «5»–«6» — все
  const inZone = (g, x, y) => Math.abs(x - g.x) <= cfg.aaRadius + 0.5 && Math.abs(y - g.y) <= cfg.aaRadius + 0.5 && Math.hypot(x - st.from[0], y - st.from[1]) > 0.6;
  const rolls = [];
  const guns = (S.structs || []).filter(o => o.type === 'aa' && !ally(S, o.owner, st.owner))
    .filter(o => cells.some(to => pathPoints(st.from, to).some(([x, y]) => inZone(o, x, y))))
    .map(o => { const two = rand(S) < cfg.aaTwoChance, face = two ? 2 + Math.floor(rand(S) * 5) : 1, cap = face >= 5 ? 99 : two ? 3 : 1; rolls.push({ aa: o.id, aaPos: [o.x, o.y], owner: o.owner, face, cap }); return { o, left: cap }; });
  const missiles = cells.map(to => {
    const pts = pathPoints(st.from, to);
    let pick = null;
    for (const g of guns) {
      if (!g.left) continue;
      const hit = pts.find(([x, y]) => inZone(g.o, x, y));
      if (hit && (!pick || hit[2] < pick.pt[2])) pick = { g, pt: hit };
    }
    if (!pick) return { to, hit: true };
    pick.g.left--;
    const owner2 = player(S, pick.g.o.owner); if (owner2) owner2.stats.shot++;
    // обломки падают на одну из клеток, над которыми ракета успела пролететь
    const passed = pts.filter(q => q[2] <= pick.pt[2] && q[2] >= Math.max(0.15, pick.pt[2] - 0.25)).map(([x, y]) => [Math.round(x), Math.round(y)]).filter(([x, y]) => inGrid(S, x, y));
    const crash = passed.length ? passed[Math.floor(rand(S) * passed.length)] : [Math.round(pick.pt[0]), Math.round(pick.pt[1])];
    return { to, hit: false, aa: pick.g.o.id, aaOwner: pick.g.o.owner, aaPos: [pick.g.o.x, pick.g.o.y], at: [+pick.pt[0].toFixed(2), +pick.pt[1].toFixed(2)], t: +pick.pt[2].toFixed(3), crash };
  });
  ev.push({ type: 'strike', id: st.owner, strike: st.id, from: st.from, x: st.x, y: st.y, missiles, rolls });
  const inArea = pc => pc && area0.some(([x, y]) => x === pc.x && y === pc.y);
  const brave = S.players.filter(q => q.alive && !ally(S, q.id, st.owner) && inArea(kingOf(S, q.id)) && !guns.some(g => ally(S, g.o.owner, q.id)));
  const evAt = ev.length;
  for (const m of missiles) if (!m.hit && m.crash && grassAt(S, m.crash[0], m.crash[1])) burnGrass(S, m.crash[0], m.crash[1], ev);   // обломки сбитой ракеты поджигают куст (фигуры целы)
  const until = S.round + cfg.scorchRounds;
  const burn = (x, y) => { if (!S.cells[y * S.size + x]) return; S.scorch = (S.scorch || []).filter(o => o.x !== x || o.y !== y); S.scorch.push({ x, y, until }); crater(S, x, y); };
  for (const m of missiles) if (!m.hit) burn(...m.crash);
  const done = new Set();
  for (const m of missiles) {
    if (!m.hit) continue;
    const [x, y] = m.to; burn(x, y);
    const key = x + ',' + y; if (done.has(key)) continue; done.add(key);
    hitCell(S, st, x, y, owner && owner.alive ? owner : null, ev);
  }
  const lines = missiles.filter(m => m.hit).length;
  if (lines) for (const q of brave) if (q.alive && kingOf(S, q.id)) ach(S, q.id, 'ukraine');
  if (ev.slice(evAt).filter(e => e.type === 'captured' && e.what === 'piece' && !ally(S, e.owner, st.owner)).length >= 3) ach(S, st.owner, 'rain');
  S.log.push({ round: S.round, id: st.owner, san: `💥 ${sq(st.x, st.y, S.size)} · ${lines}/${missiles.length}`, kind: 'strike', sqs: [[st.x, st.y]] });
}

// ---------- передача монет союзнику (не тратит ход) ----------
/** Исследование в лаборатории: платишь сразу, ход не тратится, через N своих ходов улучшение готово. */
export function research(S, id, key) {
  const p = player(S, id), cfg = S.cfg, r = cfg.research[key];
  if (!p || !p.alive) return { ok: false, err: 'Ты выбыл' };
  if (!r) return { ok: false, err: 'Нет такого исследования' };
  const lab = structsOf(S, id, 'lab')[0];
  if (!lab) return { ok: false, err: 'Нужна лаборатория' };
  if ((p.tech || {})[key]) return { ok: false, err: 'Уже изучено' };
  if (p.research) return { ok: false, err: 'Лаборатория занята другим исследованием' };
  if (p.blocks < r[0]) return { ok: false, err: `Нужно ${r[0]} монет` };
  p.blocks -= r[0];
  p.research = { key, at: p.turns + r[1], turns: r[1] };
  S.log.push({ round: S.round, id, san: `🔬 → ${TECH_NAMES[key]}`, kind: 'research', sqs: [[lab.x, lab.y]] });
  return { ok: true, events: [{ type: 'research', id, key, cost: r[0], at: p.research.at, x: lab.x, y: lab.y, blocks: p.blocks }] };
}
/** Клик по птице с монетами: первый получает 5 монет. */
export function grabBird(S, id, bird) {
  const p = player(S, id);
  if (!p || !p.alive) return { ok: false, err: 'Ты выбыл' };
  if (!S.bird || S.bird.id !== bird || S.bird.taken) return { ok: false, err: 'Монеты уже забрали' };
  S.bird.taken = true; p.blocks += 5; p.stats.earned += 5;
  S.log.push({ round: S.round, id, san: '🐦 +5', kind: 'bird', sqs: [] });
  return { ok: true, events: [{ type: 'coinbird_taken', bird, id, coins: 5, blocks: p.blocks }] };
}
export function give(S, id, to, amount) {
  if (S.over) return { ok: false, err: 'Партия окончена' };
  if (currentId(S) !== id) return { ok: false, err: 'Передавать монеты можно в свой ход' };
  if (!canGive(S, id, to)) return { ok: false, err: 'Твой король должен стоять вплотную к королю союзника' };
  const p = player(S, id), q = player(S, to);
  amount = Math.floor(+amount || 0);
  if (amount < 1) return { ok: false, err: 'Укажи сумму' };
  if (amount > p.blocks) return { ok: false, err: 'Столько монет у тебя нет' };
  p.blocks -= amount; q.blocks += amount;
  const a = kingOf(S, id), b = kingOf(S, to);
  S.log.push({ round: S.round, id, san: `→ ${q.name} ${amount}`, kind: 'give', sqs: [[a.x, a.y], [b.x, b.y]] });
  return { ok: true, events: [{ type: 'give', id, to, amount, from: [a.x, a.y], at: [b.x, b.y], blocks: p.blocks, toBlocks: q.blocks }] };
}

// ---------- туман войны (RTS) ----------
export const fogActive = S => !!S.rts && !S.over && S.round < S.cfg.fogLiftRound;
/** Клетки, которые видит армия игрока: куда фигуры могут сходить или ударить, плюс соседние клетки. */
export function visionOf(S, pid) {
  const n = S.size, set = new Set();
  const add = (x, y) => { if (inGrid(S, x, y)) set.add(y * n + x); };
  const around = (x, y, r = 1) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) add(x + dx, y + dy); };
  for (const pc of piecesOf(S, pid)) {
    around(pc.x, pc.y);
    if (pc.kind === 1) for (const [dx, dy] of KNIGHT) add(pc.x + dx, pc.y + dy);
    else if (pc.kind === 5) { for (const [fx, fy] of pawnDirs(pc)) add(pc.x + 2 * fx, pc.y + 2 * fy); }
    else if (pc.kind >= 2) {
      const dirs = DIR8.filter((_, i) => pc.kind === 4 || (pc.kind === 2 ? i % 2 === 1 : i % 2 === 0));
      for (const [dx, dy] of dirs) { let x = pc.x + dx, y = pc.y + dy; while (inGrid(S, x, y)) { add(x, y); if (!empty(S, x, y)) break; x += dx; y += dy; } }
    }
  }
  for (const w of pawnsOf(S, pid)) around(w.x, w.y);
  for (const b of boatsOf(S, pid)) around(b.x, b.y);
  for (const o of structsOf(S, pid)) around(o.x, o.y, o.type === 'aa' ? S.cfg.aaRadius : o.type === 'tower' ? S.cfg.towerRadius : 1);
  for (const o of wallsOf(S, pid)) add(o.x, o.y);
  return set;
}
/** Что видит игрок вместе с союзниками (включая «память» прошлого хода). */
export function teamVision(S, pid) {
  const set = new Set();
  for (const q of S.players) if (q.alive && ally(S, q.id, pid)) { for (const i of visionOf(S, q.id)) set.add(i); for (const i of S.mem[q.id] || []) set.add(i); }
  return set;
}
/**
 * Состояние, которое сервер отправляет игроку: в тумане войны нет того, чего он не видит.
 * Выбывшим и зрителям (pid не живой игрок) показывается всё. Состояние ГСЧ никому не уходит.
 */
export function viewFor(S, pid) {
  const v = { ...S }; if (S.together) v.zplans = zombiePlans(S); v.scans = (S.scans || []).filter(sc => pid && ally(S, sc.owner, pid)); delete v.rng; delete v.mem; delete v.achQ; delete v.achGot; delete v.opened; delete v._fallen; delete v.grassSet; delete v._chk; delete v._seeing; delete v._passHidden;
  const me = pid && player(S, pid);
  v.players = S.players.map(q => q.id === pid ? q : { ...q, cards: [], cardCount: (q.cards || []).length });
  if (me && me.alive) v.bananas = (S.bananas || []).filter(b => ally(S, b.owner, pid));
  // в кусте не видно, пока рядом нет своих
  if (me && me.alive && (S.grass || []).length) {
    v.pieces = (v.pieces || S.pieces).filter(o => !hiddenFrom(S, o, pid));
    const objHid = o => !(o.reveal != null && o.reveal >= S.round) && cellHiddenFrom(S, o.x, o.y, o.owner, pid);
    v.structs = (v.structs || S.structs || []).filter(o => !objHid(o));   // постройки и фермы в кустах тоже не видно
    v.pawns = (v.pawns || S.pawns).filter(o => !objHid(o));
  }
  // в чужом дыму ничего не видно
  if (me && me.alive && (S.smokes || []).length) {
    const hid = o => o.owner !== pid && !ally(S, o.owner, pid) && inEnemySmoke(S, o.x, o.y, pid);
    v.pieces = (v.pieces || S.pieces).filter(o => !hid(o)); v.pawns = (v.pawns || S.pawns).filter(o => !hid(o)); v.structs = (v.structs || S.structs || []).filter(o => !hid(o));
  }
  if (me && me.alive) {
    v.structs = (v.structs || S.structs || []).filter(o => o.type !== 'mine' || o.pub || ally(S, o.owner, pid));
    v.log = S.log.map(l => (l.kind === 'mine' && !ally(S, l.id, pid)) || (l.hid && l.hid.includes(pid)) ? { ...l, san: '?', sqs: [], hid: undefined } : l);
  }
  v.opened = undefined;
  if (!fogActive(S) || !me || !me.alive) { if (me) v.sweep = sweepFor(S, pid, null); return v; }
  const vis = teamVision(S, pid), n = S.size, see = o => ally(S, o.owner, pid) || vis.has(o.y * n + o.x);
  v.sweep = sweepFor(S, pid, vis);
  v.fog = true; v.vis = [...vis];
  v.pieces = v.pieces.filter(see); v.pawns = v.pawns.filter(see); v.walls = S.walls.filter(see); v.structs = v.structs.filter(see); v.boats = (S.boats || []).filter(see);
  v.strikes = S.strikes.map(st => ally(S, st.owner, pid) || vis.has(st.from[1] * n + st.from[0]) ? st : { ...st, from: null });
  v.players = v.players.map(q => ally(S, q.id, pid) ? q : { ...q, blocks: null, frac: 0, hidden: true });
  v.log = v.log.map(l => ally(S, l.id, pid) || l.kind === 'kill' || l.kind === 'strike' ? l : { ...l, san: '?', sqs: [] });
  return v;
}
/** События глазами игрока в тумане: прячем то, что происходило в невидимых клетках. vis — клетки, видимые до или после хода. */
export function eventsFor(S, pid, ev, vis) {
  const me = pid && player(S, pid);
  if (me && me.alive) ev = ev.filter(e => !(e.type === 'struct' && e.struct.type === 'mine' && !ally(S, e.id, pid))).map(e => e.type === 'minelay' && !ally(S, e.id, pid) ? { ...e, cells: undefined } : e);
  if (me && me.alive && (S.grass || []).length) ev = ev.filter(e => !((e.type === 'struct' && cellHiddenFrom(S, e.struct.x, e.struct.y, e.id, pid)) || (e.type === 'build' && cellHiddenFrom(S, e.pawn.x, e.pawn.y, e.id, pid)) || (e.type === 'pawn_up' && cellHiddenFrom(S, e.x, e.y, e.id, pid))));
  // кусты: ход внутри куста не виден, вход — только «шорох», выход — фигура появляется
  if (me && me.alive && (S.grass || []).length) ev = ev.flatMap(e => {
    if (e.type !== 'move' || !e.from || ally(S, e.id, pid)) return [e];
    const pc = S.pieces.find(o => o.id === e.piece), near = c => S.pieces.some(o => ally(S, o.owner, pid) && cheb([o.x, o.y], c) <= 1);
    const sawFrom = e.cap && e.cap.owner != null && ally(S, e.cap.owner, pid) && cheb([e.cap.x, e.cap.y], e.from) <= 1;   // взятая фигура стояла рядом — откуда шли, было видно
    const toHid = pc ? hiddenFrom(S, pc, pid) : false, fromHid = grassAt(S, e.from[0], e.from[1]) && !near(e.from) && !sawFrom;
    if (toHid) return fromHid ? [] : [{ type: 'grass_enter', x: e.to[0], y: e.to[1] }];
    if (fromHid) return [{ type: 'grass_exit', piece: e.piece, x: e.to[0], y: e.to[1] }];
    return [e];
  });
  if (!S.rts || !me || !me.alive || !vis) return ev;
  const n = S.size, seen = c => c && vis.has(c[1] * n + c[0]), mine = id => ally(S, id, pid), out = [];
  for (const e of ev) {
    switch (e.type) {
      case 'move': case 'pawn_move': {
        if (mine(e.id)) { out.push(e); break; }
        const a = seen(e.from), b = seen(e.to);
        if (!a && !b) out.push({ type: 'hidden_move', id: e.id });
        else out.push({ ...e, from: a ? e.from : null, to: b ? e.to : null, cap: b ? e.cap : null });
        break;
      }
      case 'captured':
        if (mine(e.owner) || mine(e.by) || seen([e.x, e.y])) out.push(mine(e.by) ? e : { ...e, blocks: undefined, reward: 0 });
        break;
      case 'buy': if (mine(e.id) || seen([e.piece.x, e.piece.y])) out.push(mine(e.id) ? e : { ...e, blocks: undefined }); break;
      case 'build': if (mine(e.id) || seen([e.pawn.x, e.pawn.y])) out.push(mine(e.id) ? e : { ...e, blocks: undefined }); break;
      case 'wall': if (mine(e.id) || seen([e.wall.x, e.wall.y])) out.push(mine(e.id) ? e : { ...e, blocks: undefined }); break;
      case 'struct': if (mine(e.id) || seen([e.struct.x, e.struct.y])) out.push(mine(e.id) ? e : { ...e, blocks: undefined }); break;
      case 'pawn_up': case 'brilliant': if (mine(e.id) || seen([e.x, e.y])) out.push(mine(e.id) ? e : { ...e, blocks: undefined }); break;
      case 'wall_hit': if (mine(e.id) || seen([e.x, e.y])) out.push(mine(e.id) || seen(e.from) ? e : { ...e, from: null }); break;
      case 'income': case 'give': if (mine(e.id)) out.push(e); break;
      case 'city': case 'mine_boom': case 'fire': case 'fire_mark': case 'fire_out': case 'airdrop': case 'crate_land': case 'crate_open': case 'crate_lost': case 'coinbird': case 'coinbird_gone': case 'coinbird_taken': case 'thicket': case 'thicket_grow': case 'bush_burn': case 'zombie_wave': case 'zombie_rise': case 'zombie_bite': case 'zombie_dead': case 'bear_maul': case 'bear_flee': case 'lava_spread': out.push(e); break;
      case 'deposit': case 'bank_pay': case 'research': case 'research_done': case 'research_lost': if (mine(e.id)) out.push(e); break;
      case 'boat': if (mine(e.id) || seen([e.boat.x, e.boat.y])) out.push(mine(e.id) ? e : { ...e, blocks: undefined }); break;
      case 'boat_move': if (mine(e.id) || seen(e.from) || seen(e.to)) out.push(e); break;
      case 'barracks_spawn': if (mine(e.id) || seen([e.piece.x, e.piece.y])) out.push(e); break;
      case 'tower_mark': case 'arrows': case 'boat_sinking': case 'sink': if (mine(e.id) || seen([e.x, e.y])) out.push(e); break;
      case 'respawn': out.push(mine(e.id) || seen([e.piece.x, e.piece.y]) ? e : { ...e, piece: null }); break;
      case 'check': { const k = e.kings.filter(q => mine(q.id) || seen([q.x, q.y])); if (k.length) out.push({ ...e, kings: k }); break; }
      case 'launch': out.push(mine(e.id) || seen(e.from) ? e : { ...e, from: null }); break;
      case 'strike': out.push(mine(e.id) ? e : { ...e, from: seen(e.from) ? e.from : null, missiles: e.missiles.map(m => m.hit || seen(m.aaPos) || mine(m.aaOwner) ? m : { ...m, aaPos: null }), rolls: (e.rolls || []).filter(r => seen(r.aaPos) || mine(r.owner)) }); break;
      case 'dissolve': out.push(mine(e.id) ? e : { ...e, pieces: e.pieces.filter(o => seen([o.x, o.y])), pawns: e.pawns.filter(o => seen([o.x, o.y])), walls: (e.walls || []).filter(o => seen([o.x, o.y])), structs: (e.structs || []).filter(o => seen([o.x, o.y])), boats: (e.boats || []).filter(o => seen([o.x, o.y])) }); break;
      default: out.push(e);
    }
  }
  return out;
}

// ---------- длительность анимаций (одинаковая на сервере и в браузере) ----------
export function eventDuration(e) {
  switch (e.type) {
    case 'move': { if (!e.from || !e.to) return 250; const d = Math.max(Math.abs(e.to[0] - e.from[0]), Math.abs(e.to[1] - e.from[1])); return (e.kind === 1 ? 380 : Math.min(500, 190 + d * 32)); }
    case 'pawn_move': return 380;
    case 'wall': return 480;
    case 'wall_hit': return 520;
    case 'check': return 350;
    case 'brilliant': return 750;
    case 'captured': return e.what === 'piece' && e.kind === 0 ? 550 : 280;
    case 'king_down': return 700;
    case 'doom': return 200;
    case 'dissolve': return (e.delay || 0) + 750;
    case 'buy': return 520;
    case 'build': return 400;
    case 'pawn_up': return 450;
    case 'income': return 420;
    case 'city': return 550;
    case 'ring_warn': return 700;
    case 'ring_drop': return e.left > 8 ? 800 : 1400;
    case 'fire_mark': return 350;
    case 'fire': return 1200;
    case 'fire_out': return 400;
    case 'airdrop': return 1800;
    case 'chaos': return 1900;
    case 'meteor_hit': return 750;
    case 'flames_out': return 150;
    case 'monster_spawn': return e.monster.kind === 'zombie' ? 220 : 1200;
    case 'monster_move': return e.kind === 'scp' ? 330 : e.kind === 'zombie' ? 260 : e.kind === 'boar' || e.kind === 'bear' ? 380 : 520;
    case 'zombie_wave': return 900;
    case 'zombie_hit': return 220; case 'zombie_strike': return 300; case 'zombie_boom': return 750; case 'zombie_gnaw': return 220;
    case 'turret_shot': return 230; case 'mg_fire': return 620; case 'fort_hit': return 400; case 'drive': return 650; case 'car_fix': return 700; case 'car_in': return 450; case 'car_out': return 450; case 'refuel': return 400; case 'car_break': return 700; case 'tank_shot': return 700; case 'evac': return 1500; case 'evac_arrive': return 2000; case 'flame': return 600; case 'upgrade': return 600; case 'armor': return 500; case 'armor_break': return 450; case 'loot_drop': return 0; case 'loot_pick': return 350; case 'veteran': return 700; case 'promote': return 900; case 'wire_snag': return 250; case 'resupply': return 0; case 'reload': return 350; case 'zombie_spit': return 320; case 'zombie_stun': return 400; case 'struct_hurt': return 0; case 'action_left': return 0; case 'revive': return 700; case 'mg_turn': return 250;
    case 'zombie_rise': return 700;
    case 'zombie_bite': return 350;
    case 'zombie_dead': return 300;
    case 'bear_maul': return 500;
    case 'card_play': return e.r >= 3 ? 1500 : 700;
    case 'repair': return 2300; case 'strike_cancel': return 500; case 'para_plane': return e.shot ? 4200 : 4200; case 'para_land': return 1300; case 'scan': return 1900; case 'molotov_throw': return 900; case 'molotov_hit': return 1000; case 'bush_fire': return 450; case 'bump': return 520; case 'grass_enter': return 350; case 'grass_exit': return 300; case 'grass_burn': return 120;
    case 'sell': return 450;
    case 'banana': return 300; case 'banana_slip': return 300; case 'knock': return e.why === 'fus' ? 420 : 380; case 'stun': return 60;
    case 'flash': return 900; case 'smoke': return 700; case 'qblock': return 5600; case 'hook': return 900; case 'coinflip': return 1900;
    case 'roll': return 650; case 'fus': return 900; case 'portal': return 700; case 'portal_jump': return 600; case 'clone': return 650; case 'shield': return 800;
    case 'pack': return 1100; case 'pacman': return e.stop ? 2500 : 1600; case 'hole': return 1200; case 'hole_pull': return 700; case 'hole_end': return 900;
    case 'impostor': return 2300; case 'midas': return 1500; case 'thor': return 1500; case 'timestop': return 1600; case 'timestop_turn': return 200; case 'timestop_end': return 900;
    case 'snap': return 2600; case 'creeper_hiss': return 900; case 'creeper_boom': return 900; case 'pea_shot': return 650; case 'wolf_attack': return 500;
    case 'clone_poof': return 400; case 'smoke_end': return 200; case 'portal_end': return 200; case 'shield_end': return 300;
    case 'bear_flee': return 300;
    case 'monster_target': return 250;
    case 'scp_scream': return 1700;
    case 'scp_rip': return 1500;
    case 'scp_idle': return 200;
    case 'lava_on': return 1300;
    case 'lava_off': return 600;
    case 'lava_spread': return 1200;
    case 'heli_salvo': return 2600;
    case 'heli_aa': return 650;
    case 'heli_down': return 2000;
    case 'heli_move': return 1000;
    case 'heli_mark': return 350;
    case 'heli_leave': return 800;
    case 'hog_ride': return 4100;
    case 'tornado': return 1400;
    case 'tornado_end': return 400;
    case 'site_ruined': return 900;
    case 'crate_land': return 700;
    case 'crate_open': return e.chinook ? 12400 : (e.roll ? 8200 : 800) + (e.card ? 5200 : 0);
    case 'chinook_in': return 2500; case 'chinook_drop': return 1400; case 'crate_unlock': return 600; case 'chinook_away': return 300;
    case 'crate_lost': return 300;
    case 'coinbird': case 'coinbird_gone': case 'coinbird_taken': return 0;
    case 'thicket': return 1300;
    case 'thicket_grow': return 900;
    case 'bush_burn': return 300;
    case 'pass': case 'hidden_move': return 250;
    case 'struct': return 450;
    case 'launch': return 550;
    case 'strike': return e.mortar ? 1700 : (e.rolls && e.rolls.length ? 1100 : 0) + 2400;
    case 'minelay': return 1300;
    case 'mine_click': return 700;
    case 'mine_swap': return 450;
    case 'give': return 700;
    case 'respawn': return 950;
    case 'mine_boom': return 700;
    case 'tower_mark': return 250;
    case 'arrows': return 1300;
    case 'barracks_spawn': return 500;
    case 'deposit': return 450;
    case 'bank_pay': return 600;
    case 'research': return 500;
    case 'research_done': return 900;
    case 'research_lost': return 300;
    case 'boat': return 450;
    case 'boat_move': return 380;
    case 'boat_sinking': return 500;
    case 'board': return 250;
    case 'sink': return 1100;
    default: return 0;
  }
}
export const animTime = ev => ev.reduce((a, e) => a + eventDuration(e), 0) + 120;

// ---------- админ-инструменты (вызывает только хозяин комнаты) ----------
export function adminGive(S, id, amount) {
  const p = player(S, id);
  if (!p || !p.alive) return { ok: false, err: 'Нет такого игрока' };
  p.blocks = Math.max(0, p.blocks + (amount | 0));
  return { ok: true };
}
/** Расставляет позицию для вилки: конь хозяина в одном ходе от вилки на короля и ладью соперника. */
/** Админ-панель: события, фигуры, карты. Возвращает { ok, events?, msg }. */
export function adminOp(S, hid, op, arg, who) {
  const ev = [], p = player(S, who || hid), n = S.size;
  if (op === 'chinook') { const r = adminChinook(S); return r.ok ? { ok: true, events: r.events, msg: 'Чинук вызван' } : r; }
  if (op === 'parts') { if (!S.together) return { ok: false, err: 'Только в «Зомби вместе»' }; S.parts = (S.parts || 0) + 5; ev.push({ type: 'loot_pick', id: hid, loot: -1, x: S.fort.x, y: S.fort.y, n: 5, parts: S.parts }); return { ok: true, events: ev, msg: '+5 деталей' }; }
  if (op === 'evac') { if (!S.together || S.evac) return { ok: false, err: 'Эвакуация уже идёт или режим не тот' }; startEvac(S, ev); S.evac.at = S.round + 1; ev[ev.length - 1].at = S.evac.at; return { ok: true, events: ev, msg: 'Эвакуация' }; }
  if (op === 'nest') {
    if (!S.together) return { ok: false, err: 'Только в «Зомби вместе»' };
    const c = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x <= 1 || y <= 1 || x >= n - 2 || y >= n - 2) && freeZ(S, x, y)) c.push([x, y]);
    if (!c.length) return { ok: false, err: 'Некуда' }; const [x, y] = c[Math.floor(rand(S) * c.length)]; spawnZ(S, x, y, 'nest', ev); return { ok: true, events: ev, msg: 'Гнездо' };
  }
  if (op === 'airdrop') {
    const spots = dropSpots(S).filter(([x, y]) => !crateAt(S, x, y)); if (!spots.length) return { ok: false, err: 'Некуда сбросить' };
    const [x, y] = spots[Math.floor(rand(S) * spots.length)];
    const d = { id: S.nid++, x, y, land: S.round + S.cfg.dropFall, landed: false }; S.drops.push(d);
    ev.push({ type: 'airdrop', crate: d.id, x, y, land: d.land, ang: rand(S) * Math.PI * 2 });
    return { ok: true, events: ev, msg: 'Аирдроп' };
  }
  if (op === 'unlock') {
    const ds = S.drops.filter(d => d.chinook && d.opens > S.round); if (!ds.length) return { ok: false, err: 'Нет запертых ящиков' };
    for (const d of ds) { d.opens = S.round; ev.push({ type: 'crate_unlock', crate: d.id, x: d.x, y: d.y }); }
    return { ok: true, events: ev, msg: 'Ящики открыты' };
  }
  if (op === 'chaos') {
    if (!CHAOS_NAMES[arg]) return { ok: false, err: 'Нет такого события' };
    if (!S.chaos) S.chaos = { bag: [], used: [], adminOnly: true };
    startChaos(S, ev, arg);
    if (!ev.some(e => e.type === 'chaos')) return { ok: false, err: 'Сейчас нельзя: событие уже идёт' };
    return { ok: true, events: ev, msg: CHAOS_NAMES[arg] };
  }
  if (op === 'zombies') {
    const free = (x, y) => cellOn(S, x, y) && !monsterAt(S, x, y) && !pieceAt(S, x, y) && !pawnAt(S, x, y) && !wallAt(S, x, y) && !structAt(S, x, y);
    const cand = []; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (free(x, y)) cand.push([x, y]);
    const marks = []; for (let k = 0; k < 5 && cand.length; k++) { const [x, y] = cand.splice(Math.floor(rand(S) * cand.length), 1)[0]; marks.push({ x, y, at: S.round + 1 }); }
    if (!marks.length) return { ok: false, err: 'Нет места' };
    S.zspawns = [...(S.zspawns || []), ...marks]; S.zombieWave = (S.zombieWave || 0) + 1;
    ev.push({ type: 'zombie_wave', wave: S.zombieWave, count: marks.length, marks: marks.map(o => [o.x, o.y]) });
    return { ok: true, events: ev, msg: 'Зомби: ' + marks.length };
  }
  if (op === 'clearmon') {
    const ms = S.monsters.filter(m => !CARD_MON.includes(m.kind)); if (!ms.length && !(S.zspawns || []).length && !(S.spawns || []).length) return { ok: false, err: 'Монстров нет' };
    S.monsters = S.monsters.filter(m => CARD_MON.includes(m.kind)); S.zspawns = []; S.spawns = []; S.zrise = [];
    return { ok: true, msg: 'Монстры убраны' };
  }
  if (op === 'card') {
    if (!p || !p.alive) return { ok: false, err: 'Нет такого игрока' };
    if (arg === 'random') drawCard(S, p); else if (CARDS[arg]) p.cards.push(arg); else return { ok: false, err: 'Нет такой карты' };
    return { ok: true, msg: `${p.name}: карта` };
  }
  if (op === 'piece') {
    const kind = arg | 0; if (!p || !p.alive || kind < 1 || kind > 5) return { ok: false, err: 'Нельзя' };
    const k = kingPc(S, p.id); if (!k) return { ok: false, err: 'Нет короля' };
    const spots = [];
    for (let r = 1; r <= 3 && !spots.length; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r && openCell(S, k.x + dx, k.y + dy, p.id) && !monsterAt(S, k.x + dx, k.y + dy)) spots.push([k.x + dx, k.y + dy]);
    if (!spots.length) return { ok: false, err: 'Нет места у короля' };
    const [x, y] = spots[Math.floor(rand(S) * spots.length)];
    S.pieces.push({ id: S.nid++, owner: p.id, kind, x, y });
    return { ok: true, msg: `${p.name}: ${PIECE_NAMES[kind]}` };
  }
  if (op === 'ignite') {   // поджечь куст, как при попадании молотова
    const [x, y] = String(arg || '').split(',').map(Number);
    if (!inGrid(S, x, y) || !grassAt(S, x, y)) return { ok: false, err: 'Там нет куста' };
    ev.push({ type: 'molotov_hit', id: hid, x, y });
    destroyAt(S, x, y, ev); (S.bfire ||= []).push({ i: y * n + x, lit: S.turnNo });
    afterKills(S, ev);
    return { ok: true, events: ev, msg: 'Куст подожжён' };
  }
  if (op === 'reveal') { S.grass = []; syncGrass(S); return { ok: true, msg: 'Кусты убраны' }; }
  return { ok: false, err: 'Неизвестная команда' };
}
export function adminChinook(S) {
  if (S.chinook) return { ok: false, err: 'Чинук уже в воздухе' };
  const spots = dropSpots(S).filter(([x, y]) => !crateAt(S, x, y)); if (!spots.length) return { ok: false, err: 'Некуда сбросить ящик' };
  const [x, y] = spots[Math.floor(rand(S) * spots.length)];
  S.chinook = { x, y, drop: S.round + 1 };
  S.log.push({ round: S.round, id: null, san: `🚁 Чинук над ${sq(x, y, S.size)}`, kind: 'airdrop', sqs: [[x, y]] });
  return { ok: true, events: [{ type: 'chinook_in', x, y, ang: rand(S) * Math.PI * 2 }] };
}
export function adminForkSetup(S, hid) {
  const host = player(S, hid);
  if (!host || !host.alive || !host.king) return { ok: false, err: 'Нужен живой король' };
  const opps = S.players.filter(p => p.alive && p.king && p.id !== hid);
  for (const o of opps) {
    const K = kingOf(S, o.id);
    for (const [ax, ay] of KNIGHT) {
      const T = [K.x + ax, K.y + ay];
      if (!empty(S, ...T)) continue;
      for (const [bx, by] of KNIGHT) {
        const R = [T[0] + bx, T[1] + by];
        if (!empty(S, ...R) || (R[0] === K.x && R[1] === K.y)) continue;
        for (const [cx, cy] of KNIGHT) {
          const N = [T[0] + cx, T[1] + cy];
          if (!empty(S, ...N) || (N[0] === R[0] && N[1] === R[1])) continue;
          const rook = { id: S.nid++, owner: o.id, kind: 3, x: R[0], y: R[1] };
          const test = { id: -1, owner: hid, kind: 1, x: T[0], y: T[1] };
          S.pieces.push(rook, test);
          const ok = knightFork(S, test) === o.id;
          S.pieces = S.pieces.filter(q => q !== test);
          if (!ok) { S.pieces = S.pieces.filter(q => q !== rook); continue; }
          let kn = S.pieces.find(q => q.owner === hid && q.kind === 1);
          if (kn) { kn.x = N[0]; kn.y = N[1]; kn.brilliant = false; }
          else { kn = { id: S.nid++, owner: hid, kind: 1, x: N[0], y: N[1] }; S.pieces.push(kn); }
          return { ok: true, from: N, to: T, victim: o.id };
        }
      }
    }
  }
  return { ok: false, err: 'Не нашёл места для вилки' };
}
