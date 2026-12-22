// Сервер «Шахматной арены»: статика + WebSocket-комнаты. Запуск: node server.js
import zlib from 'zlib';
import { ACH, ACH_KEYS } from './public/achievements.js';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import * as E from './public/engine.js';
import { botAction, botResearch } from './bot.js';
import * as DB from './db.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PUB = path.join(ROOT, 'public');
const PORT = +process.env.PORT || +(process.argv.find(a => a.startsWith('--port='))?.slice(7)) || 3000;
const COLORS = ['#f4f4f4', '#4a4a4a', '#e5484d', '#3e8ed0', '#f5c518', '#9b5de5', '#f28a2e', '#1fb5a8', '#ff6fa8', '#a0693a', '#9ad84b', '#00c2e0'];
const BOT_NAMES = ['Бот Борис', 'Бот Вера', 'Бот Гоша', 'Бот Дина', 'Бот Ефим', 'Бот Жора', 'Бот Зоя', 'Бот Ира', 'Бот Кеша', 'Бот Лиза', 'Бот Миша'];
const gzCache = new Map();   // сжатые версии текстовых файлов (ключ — путь + версия файла)
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.ico': 'image/x-icon', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm', '.jpg': 'image/jpeg', '.webp': 'image/webp' };

const rid = (n = 8) => crypto.randomBytes(n).toString('base64url').slice(0, n);
const CODE_ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const newCode = () => { let c; do { c = Array.from({ length: 6 }, () => CODE_ABC[crypto.randomInt(CODE_ABC.length)]).join(''); } while (rooms.has(c)); return c; };
const SUPER = (process.env.CA_SUPERADMIN || 'admin451').toLowerCase();
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);

// ======================= КОМНАТА =======================
const rooms = new Map();
class Room {
  constructor(code) {
    this.code = code;
    this.members = new Map();     // id → {id, token, name, color, role, ws, connected, bot}
    this.hostId = null;
    this.settings = { mode: 'blitz', maxPlayers: 12, shrink: true, teams: false, rts: false, chaos: false, turbo: false, zombie: false, together: false, mini: false, cards: 0 };
    this.phase = 'lobby';
    this.S = null; this.clocks = {}; this.running = false; this.turnStart = 0; this.timer = null; this.botTimer = null;
    this.chat = []; this.lastActive = Date.now();
    this.marks = [];   // [{x, y, id, name, color, t}] — метки правой кнопкой, у каждого не больше 2
  }
  players() { return [...this.members.values()].filter(m => m.role === 'player'); }
  send(m, msg) { if (m.ws && m.ws.readyState === 1) m.ws.send(JSON.stringify(msg)); }
  broadcast(msg) { const s = JSON.stringify(msg); for (const m of this.members.values()) if (m.ws && m.ws.readyState === 1) m.ws.send(s); }
  roomInfo() {
    return {
      t: 'room', code: this.code, hostId: this.hostId, settings: this.settings, phase: this.phase, replay: !!(this.replay && this.phase !== 'game'), music: this.phase === 'game' ? this.musicCur || null : null,
      members: [...this.members.values()].map(m => ({ id: m.id, name: m.name, color: m.color, role: m.role, connected: m.connected, bot: !!m.bot, team: m.team | 0, pid: m.pid || null, av: m.av || 0, su: !!m.su, medal: m.medal || null, mus: (this.musicCount || {})[m.id] || 0 })),
    };
  }
  /** Команда для нового игрока — та, где меньше народу. */
  smallTeam() { const c = [0, 0]; for (const m of this.players()) c[m.team | 0]++; return c[0] <= c[1] ? 0 : 1; }
  /** Рассылка состояния: каждый получает свою версию (в тумане войны — без невидимого). */
  /** Достижения из партии: записать в профиль и показать игроку. В партиях с админкой не выдаются. */
  drainAch() {
    const q = this.S && this.S.achQ; if (!q || !q.length) return;
    this.S.achQ = [];
    if (this.adminUsed) return;
    for (const { id, key } of q) {
      const m = this.members.get(id); if (!m || m.bot || !m.pid || !ACH_KEYS.has(key)) continue;
      DB.unlockAch(m.pid, key).then(ok => {
        if (!ok) return;
        this.send(m, { t: 'ach', key });
        const a = ACH.find(o => o.key === key);   // в чат: «X получил обычное/легендарное достижение»
        if (a) { const item = { sys: true, ach: a.legend ? 'legend' : 'normal', text: `${m.name} получил ${a.legend ? 'легендарное' : 'обычное'} достижение «${a.name}»`, ts: Date.now() }; this.chat.push(item); if (this.chat.length > 80) this.chat.shift(); this.broadcast({ t: 'chat', item }); }
      }).catch(e => console.error('ach', e.message));
    }
  }
  emit(type, extra = {}, events = null) {
    this.drainAch();
    this.record(type, events);
    for (const m of this.members.values()) {
      if (!m.ws || m.ws.readyState !== 1) continue;
      const msg = { t: type, ...extra };
      if (this.S) {
        msg.state = E.viewFor(this.S, m.id);
        if (events) {
          let vis = null;
          if (msg.state.fog || m.lastVis) { vis = new Set(m.lastVis || []); for (const i of msg.state.vis || []) vis.add(i); }
          msg.events = E.eventsFor(this.S, m.id, events, vis);
        }
        m.lastVis = msg.state.vis || null;
      }
      m.ws.send(JSON.stringify(msg));
    }
  }
  sync() { this.broadcast(this.roomInfo()); }
  /** Повтор партии: после каждого шага — полное состояние (без тумана) и события, которые к нему привели. */
  record(type, events) {
    if (!this.S || !this.replay || !['start', 'events', 'over', 'state'].includes(type)) return;
    const v = E.viewFor(this.S, null), logLen = (this.S.log || []).length; delete v.log;
    v.players = this.S.players.map(q => ({ ...q, cards: [], cardCount: (q.cards || []).length }));
    this.replay.frames.push(JSON.stringify({ k: type, l: logLen, e: events || null, s: v }));
    if (this.replay.frames.length > 4000) this.replay.frames.splice(1, 1);   // защита памяти на очень длинных партиях
  }
  sendReplay(m) {
    if (!this.replay || this.phase === 'game' || !this.replay.frames.length) return;
    const log = JSON.stringify(this.replay.log || (this.S ? this.S.log : []));
    if (m.ws && m.ws.readyState === 1) m.ws.send(`{"t":"replay","log":${log},"frames":[${this.replay.frames.join(',')}]}`);
  }
  liveClocks() {
    const c = { ...this.clocks };
    if (this.running && this.S) { const id = E.currentId(this.S); c[id] = Math.max(0, c[id] - Math.max(0, Date.now() - this.turnStart)); }
    return c;
  }
  freeColor(want) {
    const used = new Set([...this.members.values()].filter(m => m.role === 'player').map(m => m.color));
    if (want && COLORS.includes(want) && !used.has(want)) return want;
    return COLORS.find(c => !used.has(c)) || COLORS[0];
  }
  pickHost() {
    const h = this.members.get(this.hostId);
    if (h && h.connected && !h.bot) return;
    const next = [...this.members.values()].find(m => m.connected && !m.bot);
    this.hostId = next ? next.id : null;
  }

  // ---------- вход ----------
  join(ws, msg) {
    const token = clean(msg.token, 40);
    let m = [...this.members.values()].find(x => x.token === token && !x.bot);
    if (m) {
      if (m.ws && m.ws !== ws) try { m.ws.close(4000, 'replaced'); } catch { /* */ }
      m.ws = ws; m.connected = true;
      if (this.phase === 'lobby') { if (msg.name) m.name = clean(msg.name, 16) || m.name; if (msg.color && msg.color !== m.color && m.role === 'player') m.color = this.freeColor(msg.color); }
    } else {
      const canPlay = this.phase === 'lobby' && this.players().length < this.settings.maxPlayers;
      m = { id: rid(6), token, name: clean(msg.name, 16) || 'Игрок', color: null, role: canPlay ? 'player' : 'spectator', ws, connected: true, bot: false, team: this.smallTeam() };
      m.color = this.freeColor(msg.color);
      this.members.set(m.id, m);
      this.sysChat(`${m.name} ${m.role === 'player' ? 'вошёл в комнату' : 'смотрит партию'}`);
    }
    ws.member = m; ws.room = this;
    if (!this.hostId || !this.members.get(this.hostId)?.connected) this.hostId = m.id;
    this.pickHost();
    this.send(m, { t: 'welcome', you: m.id, code: this.code });
    this.send(m, { t: 'chatlog', items: this.chat });
    this.sync();
    this.send(m, { t: 'marks', marks: this.marks });
    this.attachProfile(m, msg.ptoken);
    if (this.S) this.send(m, { t: 'state', state: E.viewFor(this.S, m.id), clocks: this.liveClocks(), running: this.running, phase: this.phase, paused: this.paused ? { by: this.paused.by, name: E.player(this.S, this.paused.by)?.name, at: this.paused.at, max: this.paused.max } : null });
  }
  /** Вход по профилю: ник берётся из профиля, статистика копится. */
  attachProfile(m, ptoken) {
    if (!ptoken) { if (m.pid) { m.medal = null; if (this.phase === 'lobby') { m.pid = null; m.su = false; } this.sync(); } return; }
    DB.bySession(clean(ptoken, 64)).then(pr => {
      if (!pr) return;
      m.pid = pr.id; m.av = pr.avatar ? pr.avatar.length : 0; m.medal = (pr.stats && pr.stats.medal) || null;
      m.su = String(pr.name).toLowerCase() === SUPER;   // суперадмин может забрать права хозяина
      if (this.phase === 'lobby') { m.name = pr.name; if (pr.color && pr.color !== m.color && m.role === 'player') m.color = this.freeColor(pr.color); }
      this.sync();
    }).catch(e => console.error('profile', e.message));
  }
  leave(m) {
    m.connected = false; m.ws = null;
    if (this.phase === 'lobby') {
      setTimeout(() => { if (!m.connected && this.phase === 'lobby') { this.members.delete(m.id); this.pickHost(); this.sync(); } }, 20000);
    }
    this.pickHost(); this.sync();
  }

  // ---------- сообщения ----------
  handle(m, msg) {
    this.lastActive = Date.now();
    const host = m.id === this.hostId;
    switch (msg.t) {
      case 'claim_host': {
        if (!m.su || host) return;
        this.hostId = m.id;
        this.sysChat(`${m.name} теперь хозяин комнаты`);
        return this.sync();
      }
      case 'profile':
        if (msg.ptoken !== undefined) return this.attachProfile(m, msg.ptoken);
        if (this.phase !== 'lobby') return;
        if (msg.name && !m.pid) m.name = clean(msg.name, 16) || m.name;
        if (msg.color && msg.color !== m.color) m.color = this.freeColor(msg.color);
        return this.sync();
      case 'role':
        if (this.phase !== 'lobby') return;
        if (msg.role === 'spectator') m.role = 'spectator';
        else if (this.players().length < this.settings.maxPlayers) { m.role = 'player'; m.color = this.freeColor(m.color); }
        return this.sync();
      case 'settings':
        if (!host || this.phase !== 'lobby') return;
        if (E.MODES[msg.mode]) this.settings.mode = msg.mode;
        if (msg.maxPlayers) this.settings.maxPlayers = Math.max(2, Math.min(12, +msg.maxPlayers | 0));
        if (typeof msg.shrink === 'boolean') this.settings.shrink = msg.shrink;
        if (typeof msg.chaos === 'boolean') this.settings.chaos = msg.chaos;
        if (typeof msg.zombie === 'boolean') { this.settings.zombie = msg.zombie; if (msg.zombie) this.settings.together = false; }
        if (typeof msg.together === 'boolean') { this.settings.together = msg.together; if (msg.together) Object.assign(this.settings, { zombie: false, chaos: false, teams: false, rts: false }); }
        if (typeof msg.mini === 'boolean') this.settings.mini = msg.mini;
        if (msg.cards != null && Number.isFinite(+msg.cards)) this.settings.cards = Math.max(0, Math.min(15, Math.round(+msg.cards)));
        if (typeof msg.turbo === 'boolean') this.settings.turbo = msg.turbo;
        if (typeof msg.teams === 'boolean') { this.settings.teams = msg.teams; if (!msg.teams) this.settings.rts = false; }
        if (typeof msg.rts === 'boolean') { this.settings.rts = msg.rts; if (msg.rts) this.settings.teams = true; }
        if (msg.teams || msg.rts || msg.chaos) this.settings.together = false;
        return this.sync();
      case 'team': {
        if (this.phase !== 'lobby') return;
        const t = msg.id && host ? this.members.get(msg.id) : m;
        if (!t || t.role !== 'player') return;
        t.team = msg.team ? 1 : 0;
        return this.sync();
      }
      case 'shuffle_teams': {
        if (!host || this.phase !== 'lobby') return;
        const list = this.players().sort(() => Math.random() - 0.5);
        list.forEach((p, i) => { p.team = i % 2; });
        return this.sync();
      }
      case 'music_vote': return this.musicVote(m, !!msg.yes);
      case 'pause_req': return this.pauseRequest(m);
      case 'pause_vote': return this.pauseVote(m, !!msg.yes);
      case 'pause_resume': return this.pauseResume(m);
      case 'grabbird': {
        if (this.phase !== 'game' || !this.S) return;
        const r = E.grabBird(this.S, m.id, +msg.bird);
        if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
        return this.emit('events', { clocks: this.liveClocks(), keepRunning: true }, r.events);
      }
      case 'sell': {
        if (this.phase !== 'game' || !this.S || !this.running) return this.send(m, { t: 'error', msg: 'Подожди своего хода' });
        const r = E.sell(this.S, m.id, msg.x, msg.y);
        if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
        return this.emit('events', { clocks: this.liveClocks(), keepRunning: true }, r.events);
      }
      case 'card': {
        if (this.phase !== 'game' || !this.S || !this.running) return this.send(m, { t: 'error', msg: 'Подожди своего хода' });
        const r = E.playCard(this.S, m.id, msg);
        if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
        if (this.S.over) { this.stopClock(); return this.afterEvents(r.events); }
        { const fz = this.freezeClock(r.events); return this.emit('events', { clocks: this.liveClocks(), keepRunning: true, freeze: fz }, r.events); }
      }
      case 'research': {
        if (this.phase !== 'game' || !this.S || !this.running) return;
        const r = E.research(this.S, m.id, String(msg.key));
        if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
        return this.emit('events', { clocks: this.liveClocks(), keepRunning: true }, r.events);
      }
      case 'give': {
        if (this.phase !== 'game' || !this.S || !this.running) return;
        const r = E.give(this.S, m.id, String(msg.to), msg.amount);
        if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
        return this.emit('events', { clocks: this.liveClocks(), keepRunning: true }, r.events);
      }
      case 'add_bot': {
        if (!host || this.phase !== 'lobby' || this.players().length >= this.settings.maxPlayers) return;
        const used = new Set([...this.members.values()].map(x => x.name));
        const b = { id: rid(6), token: rid(16), name: BOT_NAMES.find(n => !used.has(n)) || 'Бот', color: this.freeColor(), role: 'player', ws: null, connected: true, bot: true, team: this.smallTeam() };
        this.members.set(b.id, b);
        return this.sync();
      }
      case 'kick': {
        const t = this.members.get(msg.id);
        if (!host || !t || t === m || this.phase !== 'lobby') return;
        this.members.delete(t.id);
        if (t.ws) { this.send(t, { t: 'kicked' }); try { t.ws.close(); } catch { /* */ } }
        return this.sync();
      }
      case 'start':
        if (!host || this.phase !== 'lobby') return;
        if (this.players().length < 2) return this.send(m, { t: 'error', msg: 'Нужно минимум 2 игрока' });
        if (this.settings.mini && this.players().length > 6) return this.send(m, { t: 'error', msg: 'В мини-режиме максимум 6 игроков' });
        if (this.settings.teams && new Set(this.players().map(p => p.team | 0)).size < 2) return this.send(m, { t: 'error', msg: 'В каждой команде должен быть хотя бы один игрок' });
        return this.startGame();
      case 'replay_req': return this.sendReplay(m);
      case 'rematch':
        if (!host || this.phase !== 'over') return;
        return this.toLobby();
      case 'act': return this.act(m, msg.action);
      case 'admin': {
        if (!host || this.phase !== 'game' || !this.S || this.S.over) return;
        this.adminUsed = true;   // партия с админкой в статистику не идёт
        if (msg.op === 'coins') {
          const amount = Math.max(-100000, Math.min(100000, msg.amount | 0));
          const r = E.adminGive(this.S, String(msg.id), amount);
          if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
          const p = E.player(this.S, String(msg.id));
          this.sysChat(`Админ: ${amount > 0 ? '+' : ''}${amount} монет игроку ${p.name}`);
          this.send(m, { t: 'admin_ok', msg: `${p.name}: теперь ${p.blocks} монет` });
        } else if (msg.op === 'fork') {
          const r = E.adminForkSetup(this.S, m.id);
          if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
          this.sysChat('Админ расставил тестовую вилку конём');
          this.send(m, { t: 'admin_ok', msg: 'Готово: сходи конём на подсвеченную клетку', sqs: [r.from, r.to] });
        } else if (['chinook', 'airdrop', 'unlock', 'chaos', 'zombies', 'clearmon', 'card', 'piece', 'reveal', 'ignite', 'parts', 'nest', 'evac'].includes(msg.op)) {
          const r = E.adminOp(this.S, m.id, msg.op, msg.arg, msg.id != null ? String(msg.id) : null);
          if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
          this.sysChat('Админ: ' + r.msg);
          if (r.events && r.events.length) return this.emit('events', { clocks: this.liveClocks(), keepRunning: true }, r.events);
        } else if (msg.op === 'reload') {
          const mine = E.structsOf(this.S, m.id, 'silo');
          if (!mine.length) return this.send(m, { t: 'error', msg: 'Сначала построй ракетную станцию' });
          for (const o of mine) o.ready = 0;
          this.sysChat('Админ перезарядил ракетную станцию');
          this.send(m, { t: 'admin_ok', msg: 'Станция готова к залпу' });
        } else return;
        return this.emit('state', { clocks: this.liveClocks(), running: this.running, phase: this.phase });
      }
      case 'mark': {
        if (!this.S || this.S.over || !E.player(this.S, m.id)?.alive) return;   // ставят только живые игроки
        const x = msg.x | 0, y = msg.y | 0;
        if (x < 0 || y < 0 || x >= this.S.size || y >= this.S.size) return;
        const i = this.marks.findIndex(k => k.x === x && k.y === y);
        if (i >= 0 && this.marks[i].id === m.id) this.marks.splice(i, 1);
        else {
          if (i >= 0) this.marks.splice(i, 1);
          this.marks.push({ x, y, id: m.id, name: m.name, color: m.color, t: Date.now() });
          const mine = this.marks.filter(k => k.id === m.id);
          if (mine.length > 2) this.marks.splice(this.marks.indexOf(mine[0]), 1);
        }
        return this.broadcast({ t: 'marks', marks: this.marks, by: m.id, x, y });
      }
      case 'resign':
        if (this.phase !== 'game' || !this.S) return;
        return this.eliminate(m.id, 'left');
      case 'chat': {
        const text = clean(msg.text, 200);
        if (!text || Date.now() - (m.lastChat || 0) < 700) return;
        m.lastChat = Date.now();
        const item = { id: m.id, name: m.name, color: m.color, text, ts: Date.now() };
        this.chat.push(item); if (this.chat.length > 80) this.chat.shift();
        return this.broadcast({ t: 'chat', item });
      }
      case 'emote': {
        // эмоция над своим королём, раз в 20 секунд
        const e = msg.e | 0;
        if (this.phase !== 'game' || !this.S || e < 1 || e > 12) return;
        const p = E.player(this.S, m.id);
        if (!p || !p.alive || !p.king) return;
        const left = 20000 - (Date.now() - (m.lastEmote || 0));
        if (left > 0) return this.send(m, { t: 'error', msg: `Эмоция перезаряжается: ещё ${Math.ceil(left / 1000)} с` });
        m.lastEmote = Date.now();
        return this.broadcast({ t: 'emote', id: m.id, e });
      }
    }
  }
  sysChat(text) { const item = { sys: true, text, ts: Date.now() }; this.chat.push(item); if (this.chat.length > 80) this.chat.shift(); this.broadcast({ t: 'chat', item }); }

  // ---------- партия ----------
  startGame() {
    clearTimeout(this.timer);
    const list = this.players();
    this.S = E.newGame(list.map(p => ({ id: p.id, name: p.name, color: p.color, team: p.team | 0 })), { teams: this.settings.teams, rts: this.settings.rts, turbo: this.settings.turbo || !!process.env.CA_TURBO, zombie: this.settings.zombie || !!process.env.CA_ZOMBIE, together: this.settings.together || !!process.env.CA_TOGETHER, mini: this.settings.mini || !!process.env.CA_MINI, cards: process.env.CA_CARDS != null ? +process.env.CA_CARDS : this.settings.cards, chaos: this.settings.chaos || !!process.env.CA_CHAOS, chaosOrder: process.env.CA_CHAOS_ORDER ? process.env.CA_CHAOS_ORDER.split(',') : undefined, cfg: { shrink: this.settings.shrink, ...(process.env.CA_SHRINK_START ? { shrinkStartRound: +process.env.CA_SHRINK_START } : {}), ...(process.env.CA_CHAOS_EVERY ? { chaosEvery: +process.env.CA_CHAOS_EVERY } : {}) } }, crypto.randomInt(1e9));
    this.mode = E.MODES[this.settings.mode]; this.S.mode = this.settings.mode;
    this.replay = { frames: [], log: null };
    this.adminUsed = false; this.ranked = !list.some(p => p.bot);   // с ботами статистика не считается
    this.clocks = Object.fromEntries(list.map(p => [p.id, this.mode.base * (this.S.together ? 3 : 1)]));
    this.phase = 'game'; this.running = false; this.marks = []; this.clearPause(); this.pauseDone = false; this.clearMusic(); this.recorded = false;
    this.broadcast({ t: 'marks', marks: [] });
    this.sync();
    for (const m of this.members.values()) m.lastVis = null;
    this.emit('start', { clocks: this.clocks, mode: this.settings.mode });
    this.sysChat(`Партия началась · ${this.mode.name} ${this.mode.label}${this.settings.rts ? ' · RTS' : this.settings.teams ? ' · команды' : ''}${this.settings.chaos ? ' · ХАОС' : ''}${this.settings.turbo ? ' · ТУРБО' : ''}${this.settings.zombie ? ' · ЗОМБИ' : ''}${this.settings.together ? ' · ЗОМБИ ВМЕСТЕ' : ''}${this.settings.mini ? ' · МИНИ 8×8' : ''}`);
    setTimeout(() => {
      if (this.phase !== 'game') return;
      const ev = []; E.beginTurn(this.S, ev);
      this.afterEvents(ev);
    }, 1600);
  }
  act(m, action) {
    if (this.phase !== 'game' || !this.S) return;
    if (!this.running) return this.send(m, { t: 'error', msg: this.paused ? 'Сейчас перерыв' : 'Подожди, идёт анимация' });
    const cur = E.currentId(this.S);
    if (cur !== m.id) return this.send(m, { t: 'error', msg: 'Сейчас не твой ход' });
    const el = Math.max(0, Date.now() - this.turnStart);
    if (this.clocks[cur] - el <= 0) return this.onFlag();
    const r = E.act(this.S, m.id, action);
    if (!r.ok) return this.send(m, { t: 'error', msg: r.err });
    this.clocks[cur] = this.clocks[cur] - el + (action.type !== 'pass' ? this.mode.inc : 0);
    this.stopClock();
    this.afterEvents(r.events);
  }
  /** Часы текущего игрока стоят, пока идёт анимация его бесплатного действия (карта, кейс и т. п.). */
  freezeClock(events) {
    if (!this.running || !this.S || this.S.over) return 0;
    const ms = Math.min(20000, events.reduce((a, e) => a + (E.eventDuration(e) || 0), 0)); if (!ms) return 0;
    const cur = E.currentId(this.S), now = Date.now();
    this.clocks[cur] = Math.max(0, this.clocks[cur] - Math.max(0, now - this.turnStart));
    this.turnStart = now + ms;
    clearTimeout(this.timer); this.timer = setTimeout(() => this.onFlag(), this.clocks[cur] + ms);
    return ms;
  }
  stopClock() { this.running = false; clearTimeout(this.timer); clearTimeout(this.botTimer); }
  // ---------- перерыв: один на партию; просит игрок, одобрить должны двое (можно и зрителям) ----------
  voters(except) { return [...this.members.values()].filter(m => !m.bot && m.connected && m.id !== except).map(m => m.id); }
  pauseRequest(m) {
    if (this.phase !== 'game' || !this.S || this.S.over) return;
    const p = E.player(this.S, m.id); if (!p || !p.alive) return this.send(m, { t: 'error', msg: 'Перерыв могут просить только игроки' });
    if (this.paused) return this.send(m, { t: 'error', msg: 'Уже перерыв' });
    if (this.pauseReq) return this.send(m, { t: 'error', msg: 'Перерыв уже запрошен — ждём одобрения' });
    if (this.pauseDone) return this.send(m, { t: 'error', msg: 'Перерыв в этой партии уже был' });
    const pool = this.voters(m.id), need = Math.min(2, pool.length);
    if (!need) { this.pauseDone = true; return this.doPause(m.id); }
    this.pauseReq = { by: m.id, need, yes: new Set(), timer: setTimeout(() => this.pauseFail('не набралось двух одобрений'), 15000) };
    this.broadcast({ t: 'pause_req', by: m.id, name: p.name, need, ms: 15000 });
  }
  pauseVote(m, yes) {
    const r = this.pauseReq; if (!r || m.id === r.by || r.yes.has(m.id) || !yes) return;
    r.yes.add(m.id);
    this.broadcast({ t: 'pause_vote', id: m.id, yes: [...r.yes], need: r.need });
    if (r.yes.size >= r.need) { clearTimeout(r.timer); const by = r.by; this.pauseReq = null; this.pauseDone = true; this.doPause(by); }
  }
  pauseFail(why) { const r = this.pauseReq; if (!r) return; clearTimeout(r.timer); this.pauseReq = null; this.broadcast({ t: 'pause_no', by: r.by, why }); }
  doPause(by) {
    if (this.phase !== 'game' || !this.S || this.S.over) return;
    if (this.running) { const cur = E.currentId(this.S); this.clocks[cur] = Math.max(1000, this.clocks[cur] - Math.max(0, Date.now() - this.turnStart)); }
    this.stopClock();
    const max = 45000;
    this.paused = { by, at: Date.now(), max, timer: setTimeout(() => this.pauseResume(null), max - 3000) };
    this.broadcast({ t: 'pause', by, name: E.player(this.S, by)?.name, clocks: this.clocks, at: this.paused.at, max });
    this.sysChat(`⏸ Перерыв 45 секунд (попросил ${E.player(this.S, by)?.name})`);
  }
  pauseResume(m) {
    if (!this.paused || this.paused.resuming) return;
    if (m && !E.player(this.S, m.id)?.alive) return this.send(m, { t: 'error', msg: 'Продолжить могут только игроки' });
    clearTimeout(this.paused.timer); this.paused.resuming = true;
    this.broadcast({ t: 'resume', by: m ? m.id : null, ms: 3000 });
    setTimeout(() => { this.paused = null; if (this.phase === 'game' && this.S && !this.S.over) this.startClock(); }, 3000);
  }
  // ---------- музыка игроков: свой mp3 до 10 МБ, два одобрения, до 2 одобренных треков на игрока за партию ----------
  musicUpload(m, title, buf) {
    if (this.phase !== 'game' || !this.S || this.S.over) return 'Предлагать музыку можно только во время партии';
    if (!E.player(this.S, m.id)) return 'Музыку предлагают только игроки';
    if (this.musicReq) return 'Уже есть предложение — дождись голосования';
    if ((this.musicCount[m.id] || 0) >= 2) return 'Ты уже включал 2 трека в этой партии';
    if (!buf.length) return 'Пустой файл';
    const head = buf.subarray(0, 3).toString('latin1');
    if (head !== 'ID3' && !(buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0)) return 'Это не mp3';
    const id = rid(8), track = { id, title: clean(title, 60) || 'Без названия', by: m.id, name: m.name, buf, url: `/api/music/${this.code}/${id}` };
    this.tracks.set(id, track);
    const pool = this.voters(m.id), need = Math.min(2, pool.length);
    if (!need) { this.musicApprove(track); return null; }
    this.musicReq = { by: m.id, need, yes: new Set(), track, timer: setTimeout(() => this.musicFail('не набралось двух одобрений'), 20000) };
    this.broadcast({ t: 'music_req', by: m.id, name: m.name, title: track.title, need, ms: 20000 });
    return null;
  }
  musicVote(m, yes) {
    const r = this.musicReq; if (!r || m.id === r.by || r.yes.has(m.id) || !yes) return;
    r.yes.add(m.id);
    this.broadcast({ t: 'music_vote', id: m.id, yes: [...r.yes], need: r.need });
    if (r.yes.size >= r.need) { clearTimeout(r.timer); this.musicReq = null; this.musicApprove(r.track); }
  }
  musicFail(why) { const r = this.musicReq; if (!r) return; clearTimeout(r.timer); this.musicReq = null; this.tracks.delete(r.track.id); this.broadcast({ t: 'music_no', by: r.by, why }); }
  musicApprove(track) {
    this.musicCount[track.by] = (this.musicCount[track.by] || 0) + 1;
    for (const id of this.tracks.keys()) if (id !== track.id) this.tracks.delete(id);   // в памяти держим только текущий трек
    this.musicCur = { url: track.url, title: track.title, name: track.name };
    this.broadcast({ t: 'music_on', ...this.musicCur });
    this.sysChat(`🎵 Играет «${track.title}» (предложил ${track.name})`); this.sync();
  }
  clearMusic() { if (this.musicReq) clearTimeout(this.musicReq.timer); this.musicReq = null; this.musicCount = {}; this.musicCur = null; this.tracks = new Map(); }
  clearPause() { if (this.paused) clearTimeout(this.paused.timer); if (this.pauseReq) clearTimeout(this.pauseReq.timer); this.paused = null; this.pauseReq = null; }
  onFlag() {
    if (this.phase !== 'game') return;
    const cur = E.currentId(this.S);
    this.clocks[cur] = 0; this.stopClock();
    this.afterEvents(E.resign(this.S, cur, 'time'));
  }
  eliminate(id, cause) {
    const wasCur = E.currentId(this.S) === id;
    if (wasCur && this.running) this.clocks[id] = Math.max(0, this.clocks[id] - Math.max(0, Date.now() - this.turnStart));
    const ev = E.resign(this.S, id, cause);
    if (!ev.length) return;
    if (wasCur) { this.stopClock(); this.afterEvents(ev); }
    else { this.emit('events', { clocks: this.liveClocks(), keepRunning: this.running }, ev); if (this.S.over) this.finish(E.animTime(ev)); }
  }
  afterEvents(ev) {
    for (const e of ev) if (e.type === 'revive' && this.clocks[e.id] < this.mode.base) this.clocks[e.id] = this.mode.base;   // вернувшемуся — время
    const ms = E.animTime(ev);
    this.emit('events', { clocks: this.clocks }, ev);
    if (this.S.over) return this.finish(ms);
    this.timer = setTimeout(() => this.startClock(), ms);
  }
  startClock() {
    if (this.phase !== 'game' || this.S.over || this.paused) return;
    const cur = E.currentId(this.S);
    this.running = true; this.turnStart = Date.now();
    this.timer = setTimeout(() => this.onFlag(), this.clocks[cur]);
    this.broadcast({ t: 'turn', cur, clocks: this.clocks, running: true });
    const m = this.members.get(cur);
    if (m && m.bot) {
      this.botTimer = setTimeout(() => {
        if (!this.running || E.currentId(this.S) !== cur) return;
        const rk = botResearch(this.S, cur); if (rk) { const rr = E.research(this.S, cur, rk); if (rr.ok) this.emit('events', { clocks: this.liveClocks(), keepRunning: true }, rr.events); }
        this.act(m, botAction(E.viewFor(this.S, cur), cur));
      }, Math.min(this.clocks[cur] * 0.25, process.env.CA_BOT_FAST ? 100 : 700 + Math.random() * 1300));
    }
  }
  recordStats() {
    if (!this.ranked || this.adminUsed || this.recorded) return;
    this.recorded = true;
    const S = this.S, list = [];
    for (const p of S.players) {
      const m = this.members.get(p.id); if (!m || !m.pid) continue;
      const win = S.teams ? (S.winTeam != null && p.team === S.winTeam) : S.winner === p.id;
      list.push({ pid: m.pid, win, place: p.place, stats: p.stats || {}, kingKills: p.kills || 0, mvp: !!(S.mvp && S.mvp.owner === p.id), rounds: S.round });
    }
    if (list.length) DB.recordGame(list).catch(e => console.error('stats', e.message));
  }
  finish(ms) {
    if (this.S && !this.S.together) for (const p of this.S.players) {   // «На волоске»: победа, когда на часах меньше 10 секунд
      const win = this.S.teams ? (this.S.winTeam != null && p.team === this.S.winTeam) : this.S.winner === p.id;
      if (win && this.clocks && this.clocks[p.id] != null && this.clocks[p.id] < 10000) (this.S.achQ ||= []).push({ id: p.id, key: 'clutch' });
    }
    this.drainAch();
    this.stopClock(); this.clearPause();
    this.phase = 'over'; this.clearMusic();
    if (this.replay) this.replay.log = this.S.log;
    this.recordStats();
    setTimeout(() => { this.emit('over', { clocks: this.clocks }); this.sync(); }, ms);
    const w = this.S.winner ? E.player(this.S, this.S.winner) : null;
    const txt = this.S.teams ? (this.S.winTeam != null ? `Победила команда «${E.TEAM_NAMES[this.S.winTeam]}»!` : 'Ничья') : w ? `Победил ${w.name}!` : 'Ничья';
    setTimeout(() => this.sysChat(txt), ms);
  }
  toLobby() {
    this.stopClock(); this.clearPause();
    this.phase = 'lobby'; this.S = null; this.clocks = {}; this.marks = [];
    for (const m of this.members.values()) if (!m.connected) this.members.delete(m.id);
    let n = 0;
    for (const m of this.members.values()) { m.role = n < this.settings.maxPlayers ? 'player' : 'spectator'; if (m.role === 'player') n++; }
    this.broadcast({ t: 'lobby' });
    this.sync();
  }
}

// ======================= HTTP =======================
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname.startsWith('/api/p/')) return profileApi(req, res, url);
  if (url.pathname.startsWith('/api/music/')) return musicApi(req, res, url);
  if (url.pathname === '/api/new') { const code = newCode(); rooms.set(code, new Room(code)); return json(res, { code }); }
  if (url.pathname === '/api/busy') {   // сколько идёт партий с живыми людьми — автообновление ждёт, пока станет 0
    const n = [...rooms.values()].filter(r => r.S && !r.S.over && [...r.members.values()].some(m => !m.bot && m.connected)).length;
    return json(res, { games: n });
  }
  if (url.pathname === '/api/medals') {   // какие медали уже нарисованы: public/medals/<ключ>.png
    let list = []; try { list = fs.readdirSync(path.join(PUB, 'medals')).filter(f => /\.(png|webp|jpg)$/i.test(f)); } catch { /* */ }
    return json(res, list);
  }
  if (url.pathname === '/api/sounds') {
    let list = []; try { list = fs.readdirSync(path.join(PUB, 'sounds')).filter(f => /\.(mp3|wav|ogg)$/i.test(f)); } catch { /* */ }
    try { list = list.concat(fs.readdirSync(path.join(PUB, 'sounds', 'cards')).filter(f => /\.(mp3|wav|ogg)$/i.test(f)).map(f => 'cards/' + f)); } catch { /* */ }
    return json(res, list);
  }
  let p = url.pathname;
  if (p === '/' || p.startsWith('/r/')) p = '/index.html';
  const file = path.normalize(path.join(PUB, decodeURIComponent(p)));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  if (file.endsWith('.mp4')) {   // видео — потоком, с поддержкой Range (для зацикливания и перемотки)
    return fs.stat(file, (err, st) => {
      if (err) { res.writeHead(404); return res.end('Not found'); }
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
      const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}"`;
      const head = { 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=604800', ETag: tag, 'Last-Modified': st.mtime.toUTCString() };
      if (!m && req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
      if (!m) { res.writeHead(200, { ...head, 'Content-Length': st.size }); return fs.createReadStream(file).pipe(res); }
      const start = m[1] ? +m[1] : Math.max(0, st.size - +m[2]), end = m[1] && m[2] ? Math.min(+m[2], st.size - 1) : st.size - 1;
      if (start >= st.size || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${st.size}` }); return res.end(); }
      res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      fs.createReadStream(file, { start, end }).pipe(res);
    });
  }
  // остальное: ETag (браузер спрашивает «не изменился ли?» и получает короткий 304), текст — сжатым gzip
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(file).toLowerCase(), text = /^\.(html|js|css|svg|json|txt)$/.test(ext);
    const gz = text && /\bgzip\b/.test(req.headers['accept-encoding'] || '');
    const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}${gz ? '-g' : ''}"`;
    const head = { 'Content-Type': MIME[ext] || 'application/octet-stream', 'Cache-Control': text ? 'no-cache' : 'public, max-age=3600', ETag: tag, Vary: 'Accept-Encoding' };
    if (req.headers['if-none-match'] === tag) { res.writeHead(304, head); return res.end(); }
    const key = file + tag, hit = gzCache.get(key);
    if (hit) { res.writeHead(200, { ...head, 'Content-Encoding': 'gzip' }); return res.end(hit); }
    fs.readFile(file, (e2, data) => {
      if (e2) { res.writeHead(404); return res.end('Not found'); }
      if (!gz) { res.writeHead(200, head); return res.end(data); }
      zlib.gzip(data, { level: 9 }, (e3, z) => {
        if (e3) { res.writeHead(200, head); return res.end(data); }
        gzCache.set(key, z); res.writeHead(200, { ...head, 'Content-Encoding': 'gzip' }); res.end(z);
      });
    });
  });
});
const json = (res, o, code = 200) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };

// ======================= МУЗЫКА ИГРОКОВ (HTTP) =======================
function musicApi(req, res, url) {
  const [, , , code, id] = url.pathname.split('/'), room = rooms.get(String(code || '').toUpperCase());
  if (!room) return json(res, { err: 'Комната не найдена' }, 404);
  if (req.method === 'POST' && id === 'up') {
    const m = [...room.members.values()].find(x => x.token && x.token === url.searchParams.get('tok'));
    if (!m) return json(res, { err: 'Ты не в этой комнате' }, 403);
    const chunks = []; let size = 0, big = false;
    req.on('data', c => { size += c.length; if (size > 10 * 1024 * 1024) { big = true; req.destroy(); } else chunks.push(c); });
    req.on('close', () => { if (big) { try { json(res, { err: 'Файл больше 10 МБ' }, 413); } catch { /* */ } } });
    req.on('end', () => { if (big) return; let title = ''; try { title = decodeURIComponent(req.headers['x-title'] || ''); } catch { /* */ } const err = room.musicUpload(m, title, Buffer.concat(chunks)); json(res, err ? { err } : { ok: true }); });
    return;
  }
  const t = room.tracks && room.tracks.get(id); if (!t) { res.writeHead(404); return res.end(); }
  const total = t.buf.length, rg = /bytes=(\d*)-(\d*)/.exec(req.headers.range || ''), head = { 'Content-Type': 'audio/mpeg', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' };
  if (!rg) { res.writeHead(200, { ...head, 'Content-Length': total }); return res.end(t.buf); }
  const start = rg[1] ? +rg[1] : Math.max(0, total - +rg[2]), end = rg[1] && rg[2] ? Math.min(+rg[2], total - 1) : total - 1;
  if (start >= total || start > end) { res.writeHead(416, { 'Content-Range': `bytes */${total}` }); return res.end(); }
  res.writeHead(206, { ...head, 'Content-Range': `bytes ${start}-${end}/${total}`, 'Content-Length': end - start + 1 }); res.end(t.buf.subarray(start, end + 1));
}

// ======================= ПРОФИЛИ (HTTP) =======================
const readBody = (req, max = 120000) => new Promise((ok, fail) => { let b = ''; req.on('data', c => { b += c; if (b.length > max) { fail(new Error('big')); req.destroy(); } }); req.on('end', () => { try { ok(b ? JSON.parse(b) : {}); } catch { fail(new Error('json')); } }); req.on('error', fail); });
const tries = new Map();   // защита от перебора паролей: не больше 10 попыток входа в минуту с адреса
const tooMany = req => { const ip = (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim(), now = Date.now(); const a = (tries.get(ip) || []).filter(t => now - t < 60000); a.push(now); tries.set(ip, a); return a.length > 10; };
const bearer = req => (/^Bearer (\w+)$/.exec(req.headers.authorization || '') || [])[1] || null;
async function profileApi(req, res, url) {
  const [, , , what, arg] = url.pathname.split('/');
  try {
    if (what === 'top') return json(res, { top: await DB.top(10) });
    if (what === 'achstats') return json(res, await DB.achStats());
    if (what === 'user' && arg) { const p = await DB.publicProfile(arg); return p ? json(res, { profile: p }) : json(res, { err: 'Нет такого игрока' }, 404); }
    if (what === 'avatar' && arg) {
      const a = await DB.avatarOf(arg); const m = /^data:(image\/\w+);base64,(.+)$/.exec(a || '');
      if (!m) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': m[1], 'Cache-Control': 'public, max-age=300' }); return res.end(Buffer.from(m[2], 'base64'));
    }
    if (what === 'me') { const p = await DB.me(bearer(req)); return json(res, { profile: p }); }
    if (req.method !== 'POST') return json(res, { err: 'Нужен POST' }, 405);
    const body = await readBody(req);
    if (what === 'register' || what === 'login') {
      if (tooMany(req)) return json(res, { err: 'Слишком много попыток, подожди минуту' }, 429);
      return json(res, what === 'register' ? await DB.register(body.name, body.pass) : await DB.login(body.name, body.pass));
    }
    if (what === 'logout') { await DB.logout(bearer(req)); return json(res, { ok: true }); }
    if (what === 'update') return json(res, await DB.updateProfile(bearer(req), body));
    return json(res, { err: 'Неизвестный запрос' }, 404);
  } catch (e) { console.error('api', e.message); return json(res, { err: e.message === 'big' ? 'Слишком большой запрос' : 'Ошибка сервера' }, 500); }
}

// ======================= WEBSOCKET =======================
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 4096 });
wss.on('connection', ws => {
  let count = 0, since = Date.now();
  ws.on('message', raw => {
    if (Date.now() - since > 1000) { since = Date.now(); count = 0; }
    if (++count > 25) return;
    let msg; try { msg = JSON.parse(raw); } catch { return; }
    if (msg.t === 'join') {
      const code = clean(msg.code, 6).toUpperCase();
      if (!/^[A-Z0-9]{6}$/.test(code)) return ws.send(JSON.stringify({ t: 'error', msg: 'Неверный код комнаты' }));
      if (!rooms.has(code)) rooms.set(code, new Room(code));
      return rooms.get(code).join(ws, msg);
    }
    if (ws.room && ws.member) ws.room.handle(ws.member, msg);
  });
  ws.on('close', () => { if (ws.room && ws.member && ws.member.ws === ws) ws.room.leave(ws.member); });
});
setInterval(() => {
  for (const [code, r] of rooms) {
    const anyone = [...r.members.values()].some(m => m.connected && !m.bot);
    if (!anyone && Date.now() - r.lastActive > 10 * 60 * 1000) { r.stopClock(); rooms.delete(code); }
  }
}, 60000);

await DB.initDB(path.join(ROOT, 'data'));
server.listen(PORT, () => {
  console.log(`\n  ♞  Шахматная арена запущена: http://localhost:${PORT}\n`);
  console.log('  Чтобы друзья зашли из интернета, запусти туннель (см. README.md).\n');
});
