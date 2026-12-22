// Профили игроков: ник + пароль, аватар, личная статистика, топ по победам.
// Хранилище: Postgres, если задан DATABASE_URL (например, бесплатная база Neon), иначе файл data/profiles.json (для запуска на своём ПК).
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const STAT_KEYS = ['games', 'wins', 'podiums', 'captures', 'lost', 'earned', 'bought', 'built', 'cards', 'launched', 'brill', 'kingKills', 'mvp', 'rounds'];
export const emptyStats = () => Object.fromEntries(STAT_KEYS.map(k => [k, 0]));

// ---------- пароли ----------
const hashPass = pass => new Promise((ok, fail) => { const salt = crypto.randomBytes(16).toString('hex'); crypto.scrypt(pass, salt, 32, (e, k) => e ? fail(e) : ok(salt + ':' + k.toString('hex'))); });
const checkPass = (pass, stored) => new Promise(ok => { const [salt, h] = String(stored || '').split(':'); if (!salt || !h) return ok(false); crypto.scrypt(pass, salt, 32, (e, k) => ok(!e && crypto.timingSafeEqual(k, Buffer.from(h, 'hex')))); });

// ---------- хранилище: файл ----------
function fileStore(dir) {
  const file = path.join(dir, 'profiles.json');
  let data = { profiles: {}, sessions: {} };
  try { data = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { /* новый файл */ }
  let timer = null;
  const save = () => { clearTimeout(timer); timer = setTimeout(() => { try { fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file + '.tmp', JSON.stringify(data)); fs.renameSync(file + '.tmp', file); } catch (e) { console.error('profiles save', e.message); } }, 300); };
  return {
    kind: 'file',
    async byName(name) { const l = name.toLowerCase(); return Object.values(data.profiles).find(p => p.name.toLowerCase() === l) || null; },
    async byId(id) { return data.profiles[id] || null; },
    async insert(p) { data.profiles[p.id] = p; save(); },
    async update(id, f) { if (data.profiles[id]) { Object.assign(data.profiles[id], f); save(); } },
    async addSession(token, pid) { data.sessions[token] = { pid, at: Date.now() }; save(); },
    async dropSession(token) { delete data.sessions[token]; save(); },
    async sessionPid(token) { return data.sessions[token]?.pid || null; },
    async all() { return Object.values(data.profiles).map(p => ({ stats: p.stats })); },
    async top(n) { return Object.values(data.profiles).filter(p => p.stats.games > 0).sort((a, b) => b.stats.wins - a.stats.wins || b.stats.games - a.stats.games || a.created - b.created).slice(0, n); },
  };
}

// ---------- хранилище: Postgres ----------
async function pgStore(url) {
  const { default: pg } = await import('pg');
  const pool = new pg.Pool({ connectionString: url, ssl: /localhost|127\.0\.0\.1/.test(url) ? false : { rejectUnauthorized: false }, max: 4, idleTimeoutMillis: 30000 });
  pool.on('error', e => console.error('db idle', e.message));   // Neon усыпляет базу и рвёт простаивающие соединения — сервер не должен падать
  await pool.query(`create table if not exists profiles (id text primary key, name text not null, lname text unique not null, pass text not null, color text, avatar text, created bigint not null, stats jsonb not null)`);
  await pool.query(`create table if not exists sessions (token text primary key, pid text not null, at bigint not null)`);
  const row = r => r && { id: r.id, name: r.name, pass: r.pass, color: r.color, avatar: r.avatar, created: +r.created, stats: { ...emptyStats(), ...r.stats } };
  return {
    kind: 'postgres',
    async byName(name) { const r = await pool.query('select * from profiles where lname=$1', [name.toLowerCase()]); return row(r.rows[0]); },
    async byId(id) { const r = await pool.query('select * from profiles where id=$1', [id]); return row(r.rows[0]); },
    async insert(p) { await pool.query('insert into profiles (id,name,lname,pass,color,avatar,created,stats) values ($1,$2,$3,$4,$5,$6,$7,$8)', [p.id, p.name, p.name.toLowerCase(), p.pass, p.color, p.avatar, p.created, p.stats]); },
    async update(id, f) {
      const cols = Object.keys(f); if (!cols.length) return;
      const sets = cols.map((c, i) => `${c}=$${i + 2}`); const vals = cols.map(c => f[c]);
      if (f.name) { sets.push(`lname=$${cols.length + 2}`); vals.push(f.name.toLowerCase()); }
      await pool.query(`update profiles set ${sets.join(',')} where id=$1`, [id, ...vals]);
    },
    async addSession(token, pid) { await pool.query('insert into sessions (token,pid,at) values ($1,$2,$3)', [token, pid, Date.now()]); },
    async dropSession(token) { await pool.query('delete from sessions where token=$1', [token]); },
    async sessionPid(token) { const r = await pool.query('select pid from sessions where token=$1', [token]); return r.rows[0]?.pid || null; },
    async all() { const r = await pool.query('select stats from profiles'); return r.rows.map(x => ({ stats: x.stats || {} })); },
    async top(n) { const r = await pool.query(`select * from profiles where (stats->>'games')::int > 0 order by (stats->>'wins')::int desc, (stats->>'games')::int desc, created asc limit $1`, [n]); return r.rows.map(row); },
  };
}

// ---------- API ----------
let store = null;
export async function initDB(dir) {
  if (process.env.DATABASE_URL) {
    try { store = await pgStore(process.env.DATABASE_URL); console.log('  Профили: база Postgres'); return; }
    catch (e) { console.error('  Профили: не удалось подключиться к базе —', e.message, '— пишу в файл'); }
  }
  store = fileStore(dir); console.log('  Профили: файл data/profiles.json');
}
const pub = p => p && { id: p.id, name: p.name, color: p.color, avatar: !!p.avatar, created: p.created, stats: { ...emptyStats(), ...p.stats } };
const NAME_RE = /^[\p{L}\p{N} _.\-]{2,16}$/u;
const newToken = () => crypto.randomBytes(24).toString('hex');

export async function register(name, pass) {
  name = String(name || '').trim().replace(/\s+/g, ' ');
  if (!NAME_RE.test(name)) return { err: 'Ник: от 2 до 16 букв, цифр, пробелов, точек или дефисов' };
  if (String(pass || '').length < 4) return { err: 'Пароль — минимум 4 символа' };
  if (await store.byName(name)) return { err: 'Такой ник уже занят' };
  const p = { id: crypto.randomBytes(8).toString('hex'), name, pass: await hashPass(String(pass)), color: null, avatar: null, created: Date.now(), stats: emptyStats() };
  await store.insert(p);
  const token = newToken(); await store.addSession(token, p.id);
  return { token, profile: pub(p) };
}
export async function login(name, pass) {
  const p = await store.byName(String(name || '').trim());
  if (!p || !(await checkPass(String(pass || ''), p.pass))) return { err: 'Неверный ник или пароль' };
  const token = newToken(); await store.addSession(token, p.id);
  return { token, profile: pub(p) };
}
export async function logout(token) { if (token) await store.dropSession(token); }
export async function bySession(token) { if (!token) return null; const id = await store.sessionPid(String(token)); return id ? store.byId(id) : null; }
export async function me(token) { return pub(await bySession(token)); }
export async function publicProfile(id) { return pub(await store.byId(String(id))); }
export async function avatarOf(id) { const p = await store.byId(String(id)); return p?.avatar || null; }
export async function updateProfile(token, f) {
  const p0 = await bySession(token); if (!p0) return { err: 'Нужно войти' };
  if ('medal' in f) return serial(async () => {   // медаль в профиле: только из полученных достижений
    const p = await store.byId(p0.id), s = { ...emptyStats(), ...p.stats };
    if (f.medal == null) delete s.medal;
    else if (s.ach && s.ach[f.medal]) s.medal = String(f.medal);
    else return { err: 'Это достижение ещё не получено' };
    await store.update(p.id, { stats: s });
    return { profile: pub({ ...p, stats: s }) };
  });
  const p = p0;
  const up = {};
  if (f.color && /^#[0-9a-f]{6}$/i.test(f.color)) up.color = f.color;
  if (f.avatar === null) up.avatar = null;
  else if (typeof f.avatar === 'string') {
    if (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(f.avatar) || f.avatar.length > 90000) return { err: 'Картинка слишком большая или не картинка' };
    up.avatar = f.avatar;
  }
  await store.update(p.id, up);
  return { profile: pub({ ...p, ...up }) };
}
/** Сколько процентов игроков получили каждое достижение. */
let achCache = null;
export async function achStats() {
  if (achCache && Date.now() - achCache.at < 60000) return achCache.v;
  const all = await store.all(), counts = {};
  for (const p of all) for (const k of Object.keys((p.stats && p.stats.ach) || {})) counts[k] = (counts[k] || 0) + 1;
  const v = { total: all.length, pct: Object.fromEntries(Object.entries(counts).map(([k, c]) => [k, Math.round(c / Math.max(1, all.length) * 1000) / 10])) };
  achCache = { at: Date.now(), v }; return v;
}
export async function top(n = 10) { return (await store.top(n)).map(pub); }
// Записи в профиль идут по очереди: итоги партии и достижения не затирают друг друга.
let chain = Promise.resolve();
const serial = fn => { const r = chain.then(fn, fn); chain = r.catch(() => {}); return r; };
/** Открыть достижение. true — открыто впервые. Хранится в stats.ach = { ключ: время }. */
export function unlockAch(pid, key) {
  return serial(async () => {
    const p = await store.byId(String(pid)); if (!p) return false;
    const s = { ...emptyStats(), ...p.stats }; s.ach = { ...(s.ach || {}) };
    if (s.ach[key]) return false;
    s.ach[key] = Date.now();
    await store.update(p.id, { stats: s });
    return true;
  });
}
/** Итоги партии: [{ pid, win, place, stats, mvp, kingKills, rounds }] */
export function recordGame(list) { return serial(() => recordGame0(list)); }
async function recordGame0(list) {
  for (const r of list) {
    const p = await store.byId(r.pid); if (!p) continue;
    const s = { ...emptyStats(), ...p.stats };
    s.games++; if (r.win) s.wins++; if (r.place && r.place <= 3) s.podiums++;
    for (const k of ['captures', 'lost', 'earned', 'bought', 'built', 'cards', 'launched', 'brill']) s[k] += r.stats[k] || 0;
    s.kingKills += r.kingKills || 0; if (r.mvp) s.mvp++; s.rounds += r.rounds || 0;
    await store.update(p.id, { stats: s });
  }
}
