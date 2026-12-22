import { G, gi, watchEmoji } from './glyphs.js';
import { ACH } from './achievements.js';
import { zombieSVG } from './zombies.js';
import * as E from './engine.js';
import { pieceSVG, pieceURL, loadPieces, badgeSVG, ICON, PIECE_KEYS, BADGES } from './pieces.js';
import { initSound, play, playAny, loopSound, menuMusic, ambient, gullCry, soundState, setVolume, setMuted, setMusic, setNoVoices, setAmbient, setSfxOff, normalMusic, playTrack } from './sound.js';

const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const COLORS = ['#f4f4f4', '#4a4a4a', '#e5484d', '#3e8ed0', '#f5c518', '#9b5de5', '#f28a2e', '#1fb5a8', '#ff6fa8', '#a0693a', '#9ad84b', '#00c2e0'];
const ru = (n, a, b, c) => { const m = n % 100, d = n % 10; return m > 10 && m < 20 ? c : d === 1 ? a : d > 1 && d < 5 ? b : c; };
const ic = (name, cls = '') => `<i class="${cls}">${ICON[name]}</i>`;
const fillIcons = root => root.querySelectorAll('[data-icon]').forEach(el => { if (!el.innerHTML) el.innerHTML = ICON[el.dataset.icon] || ''; });

// ======================= СОСТОЯНИЕ КЛИЕНТА =======================
let ws = null, me = null, code = null, room = null, S = null;
let clocks = {}, running = false, clockRef = 0, turnCur = null;
let marks = [];
let mode = null, sel = null, buyKind = 0, pending = false, dropTo = null, popEl = null;
let calm = localStorage.getItem('ca.calm') === '1';   // «меньше анимаций» — для теста
let s = 38;
let N = 20;
/** Размер карты меняется (турбо — меньше): перестраиваем клетки. */
function syncSize() { const n = (S && S.size) || 20; if (n === N) return; N = n; $('squares').innerHTML = ''; decorKey = null; layout(); }
const pcs = new Map(), pws = new Map(), lts = new Map(), wls = new Map(), sts = new Map(), cts = new Map(), bts = new Map(), sks = new Map(), crs = new Map();
let aimAt = null, premove = null;   // премув: { t: 'pc', id, x, y } или { t: 'buy', kind, x, y }
const canPlan = () => S && !S.over && myP()?.alive && !canAct();
let Q = Promise.resolve();
const enqueue = f => { Q = Q.then(f).catch(e => console.error(e)); };
const myP = () => S && me ? E.player(S, me) : null;
const canAct = () => !RP && S && !S.over && running && turnCur === me && myP()?.alive && !pending;
const colorOf = id => (S && E.player(S, id)?.color) || '#999';
const isAlly = id => S && me && E.ally(S, id, me);
const teamChip = t => t == null ? '' : `<span class="team t${t}">${E.TEAM_NAMES[t]}</span>`;
const coins = p => p.blocks == null ? '?' : p.blocks;

let token = sessionStorage.getItem('ca.token');
if (!token) { token = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2); sessionStorage.setItem('ca.token', token); }

// ======================= ВИДЕО-ИСТОРИИ В ЛОББИ (со звуком) =======================
const STORIES = ['/lobbyvid/story1.mp4', '/lobbyvid/story2.mp4', '/lobbyvid/story3.mp4', '/lobbyvid/story4.mp4'];
let storyWanted = false, storyUnlocked = false, storyIdx = Math.floor(Math.random() * STORIES.length);
function storyVol() { const v = $('storyVid'); if (!v) return; const st = soundState(); v.volume = Math.min(1, 0.7 * st.vol); v.muted = st.muted || !storyUnlocked; }
function lobbyStory(on) {
  storyWanted = on; on = on && localStorage.getItem('ca.soap') !== '0';
  let v = $('storyVid');
  if (on && !v) {
    v = document.createElement('video'); v.id = 'storyVid'; v.className = 'asmrvid';
    Object.assign(v, { autoplay: true, playsInline: true, preload: 'auto', disablePictureInPicture: true, muted: true });
    v.src = STORIES[storyIdx];
    v.onended = () => { storyIdx = (storyIdx + 1) % STORIES.length; v.src = STORIES[storyIdx]; v.play().catch(() => { }); };   // следующее видео
    document.body.appendChild(v); storyVol(); v.play().catch(() => { });
  }
  if (!on && v) { v.pause(); v.remove(); }
}
setInterval(storyVol, 500);
// ======================= ВЕРХ: ЗВУК =======================
function initTop() {
  const st = soundState();
  $('vol').value = st.vol; $('chkMusic').checked = st.musicOn; $('chkVoices').checked = !st.noVoices;
  const btn = $('btnSound');
  const upd = () => { btn.innerHTML = soundState().muted ? ICON.mute : ICON.sound; };
  upd();
  btn.onclick = () => { setMuted(!soundState().muted); upd(); };
  $('vol').oninput = e => setVolume(+e.target.value);
  $('chkMusic').onchange = e => setMusic(e.target.checked);
  $('chkVoices').onchange = e => setNoVoices(!e.target.checked);
  // АСМР мыло: видео в углу, со звуком после первого клика (браузер не даёт звук до него)
  const soapOn = () => localStorage.getItem('ca.soap') !== '0';
  const SOAP = [['soapVid', '/soap.mp4'], ['carpetVid', '/carpet.mp4']];
  const soapVol = () => { for (const [id] of SOAP) { const v = $(id); if (v) v.muted = true; } storyVol(); };   // мыло и ковёр — без звука
  let soapUnlocked = false;
  const soap = on => {
    for (const [id, src] of SOAP) {
      let v = $(id);
      if (on && !v) { v = document.createElement('video'); v.id = id; v.className = 'asmrvid'; v.src = src; Object.assign(v, { autoplay: true, loop: true, muted: true, playsInline: true, preload: 'auto', disablePictureInPicture: true }); document.body.appendChild(v); v.play().catch(() => { }); }
      if (!on && v) v.remove();
    }
    soapVol();
  };
  $('chkSoap').checked = soapOn(); soap(soapOn());
  $('chkSoap').onchange = e => { localStorage.setItem('ca.soap', e.target.checked ? '1' : '0'); soap(e.target.checked); lobbyStory(storyWanted); };
  addEventListener('pointerdown', () => { if (!soapUnlocked) { soapUnlocked = true; storyUnlocked = true; soapVol(); for (const [id] of SOAP) $(id)?.play().catch(() => { }); $('storyVid')?.play().catch(() => { }); } }, { capture: true });
  setInterval(soapVol, 500);
  $('chkAmb').checked = st.ambOn; $('chkAmb').onchange = e => setAmbient(e.target.checked);
  $('chkCalm').checked = calm; $('chkCalm').onchange = e => { calm = e.target.checked; localStorage.setItem('ca.calm', calm ? '1' : '0'); document.body.classList.toggle('calm', calm); };
  document.body.classList.toggle('calm', calm);
}

// ======================= ГЛАВНАЯ =======================
function initHome() {
  const hb = $('homeBoard');
  const deco = { 9: ['knight', 2], 12: ['queen', 3], 18: ['king', 0], 21: ['rook', 4], 27: ['bishop', 5], 33: ['pawn', 2, 4], 36: ['king', 7], 42: ['pawn', 3, 2], 45: ['knight', 6], 50: ['pawn', 4, 1], 53: ['bishop', 1], 58: ['pawn', 7, 3], 61: ['rook', 8] };
  let html = '';
  for (let i = 0; i < 64; i++) {
    const x = i % 8, y = i >> 3, d = deco[i];
    html += `<div class="c" style="background:${(x + y) % 2 ? 'var(--dark)' : 'var(--light)'}">${d ? pieceSVG(d[0], COLORS[d[1]]) : ''}${d && d[2] ? `<div style="position:absolute;width:40%;height:40%;right:-8%;top:-8%;z-index:2">${badgeSVG(d[2])}</div>` : ''}</div>`;
  }
  hb.innerHTML = html;
  $('nickHome').value = localStorage.getItem('ca.name') || '';
  $('nickHome').oninput = e => localStorage.setItem('ca.name', e.target.value.trim());
  $('btnCreate').onclick = async () => {
    if (!saveNickFromHome()) return;
    const r = await (await fetch('/api/new')).json();
    go(r.code);
  };
  const join = () => { const c = $('codeInput').value.trim().toUpperCase(); if (!/^[A-Z0-9]{6}$/.test(c)) return toast('Код комнаты — 6 символов', 'err'); if (!saveNickFromHome()) return; go(c); };
  $('btnJoin').onclick = join;
  $('codeInput').onkeydown = e => { if (e.key === 'Enter') join(); };
  fillIcons(document.body);
}
function saveNickFromHome() {
  const n = $('nickHome').value.trim();
  if (!n) { toast('Введи ник', 'err'); $('nickHome').focus(); return false; }
  localStorage.setItem('ca.name', n); return true;
}
function go(c) { history.pushState({}, '', '/r/' + c); route(); }
function route() {
  const m = location.pathname.match(/^\/r\/([A-Za-z0-9]{6})$/);
  if (m) enterRoom(m[1].toUpperCase());
  else { topPanel(false); lobbyStory(false); lobbyVideo(false); $('home').classList.remove('hidden'); $('room').classList.add('hidden'); menuMusic(true); if (ws) { ws.onclose = null; ws.close(); ws = null; } }
}
addEventListener('popstate', route);

// ======================= СОЕДИНЕНИЕ =======================
function enterRoom(c) {
  code = c;
  $('home').classList.add('hidden'); $('room').classList.remove('hidden');
  layout();
  if (!localStorage.getItem('ca.name')) return askName();
  connect();
}
function askName() {
  modal(`<div class="mhead"><h2>Вход в комнату ${esc(code)}</h2><p>Как тебя называть?</p></div>
    <div class="mfig"><div class="field"><label>Ник</label><input id="mNick" maxlength="16" autofocus></div></div>
    <div class="mfoot"><button class="btn big green" id="mOk">Войти</button></div>`);
  const ok = () => { const n = $('mNick').value.trim(); if (!n) return; localStorage.setItem('ca.name', n); closeModal(); connect(); };
  $('mOk').onclick = ok; $('mNick').onkeydown = e => { if (e.key === 'Enter') ok(); };
  setTimeout(() => $('mNick').focus(), 50);
}
function connect() {
  ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws');
  ws.onopen = () => send({ t: 'join', code, token, name: localStorage.getItem('ca.name'), color: localStorage.getItem('ca.color'), ptoken: PROF.token || undefined });
  ws.onmessage = e => onMsg(JSON.parse(e.data));
  ws.onclose = ev => { if (ev.code === 4000) return; toast('Связь потеряна, переподключаюсь…', 'warn'); setTimeout(() => { if (code) connect(); }, 1500); };
}
const send = o => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(o)); };

function onMsg(m) {
  if (RP && ['state', 'events', 'turn', 'over', 'start', 'lobby'].includes(m.t)) {
    if (m.t === 'start' || m.t === 'lobby') stopReplay(); else { RP.held.push(m); return; }
  }
  switch (m.t) {
    case 'ach': achToast(m.key); break;
    case 'replay': startReplay(m); break;
    case 'welcome': me = m.you; break;
    case 'room': room = m; playTrack(m.phase === 'game' && m.music ? m.music.url : null); topPanel(m.phase === 'lobby'); lobbyStory(m.phase === 'lobby'); if (room.phase === 'lobby') { menuMusic(true); if (!S) showLobbyBanner(); } renderPanel(); renderCards(); renderPlayersTab(); break;
    case 'chatlog': $('chatList').innerHTML = ''; m.items.forEach(i => addChat(i, true)); break;
    case 'chat': addChat(m.item); break;
    case 'emote': showEmote(m.id, m.e); break;
    case 'marks': marks = m.marks; renderMarks(m); break;
    case 'admin_ok': toast(m.msg); if (m.sqs) setTimeout(() => { for (const [x, y] of m.sqs) { const d = document.createElement('div'); d.className = 'hl flash'; d.style.transform = T(x, y); $('layerHl').appendChild(d); setTimeout(() => d.remove(), 1600); } }, 400); break;
    case 'error': pending = false; play('illegal'); toast(m.msg, 'err'); renderPanel(); break;
    case 'kicked': toast('Хозяин убрал тебя из комнаты', 'err'); code = null; history.pushState({}, '', '/'); route(); break;
    case 'start': enqueue(() => onStart(m)); break;
    case 'state': enqueue(() => { S = m.state; clocks = m.clocks; running = m.running; clockRef = performance.now(); turnCur = running ? E.currentId(S) : null; menuMusic(false); ambient(!S.over); hideBanner(); applyState(); if (m.paused && !$('pauseOv')) showPause(m.paused); else if (!m.paused) { $('pauseOv')?.remove(); document.body.classList.remove('paused'); } }); break;
    case 'events': enqueue(() => onEvents(m)); break;
    case 'turn': enqueue(() => onTurn(m)); break;
    case 'music_req': musicAsk(m); break;
    case 'music_vote': { const b = $('musicAsk'); if (b) b.querySelector('.pv').textContent = `одобрили: ${m.yes.length} из ${m.need}`; break; }
    case 'music_no': $('musicAsk')?.remove(); toast(`Музыки не будет: ${m.why}`, m.by === me ? 'warn' : ''); break;
    case 'music_on': $('musicAsk')?.remove(); playTrack(m.url); toast(`🎵 Играет «${m.title}»`); break;
    case 'pause_req': pauseAsk(m); break;
    case 'pause_vote': { const b = $('pauseAsk'); if (b) b.querySelector('.pv').textContent = `одобрили: ${m.yes.length} из ${m.need}`; break; }
    case 'pause_no': $('pauseAsk')?.remove(); toast(`Перерыва не будет: ${m.why}`, m.by === me ? 'warn' : ''); break;
    case 'pause': $('pauseAsk')?.remove(); running = false; clocks = m.clocks; clockRef = performance.now(); showPause(m); play('pause', 0.9); break;
    case 'resume': resumeCountdown(m.ms); break;
    case 'over': enqueue(() => onOver(m)); break;
    case 'lobby': enqueue(() => { marks = []; renderMarks(); S = null; running = false; turnCur = null; clearBoard(); closeModal(); showLobbyBanner(); menuMusic(true); ambient(false); renderAll(); }); break;
  }
}

// ======================= РАЗМЕТКА ДОСКИ =======================
function layout() {
  const h = innerHeight - 48 - 28 - 2 * 56, w = innerWidth - 430 - 210 - 44 - 40;
  s = Math.max(22, Math.floor(Math.min(h, w) / N));
  $('board').style.setProperty('--s', s + 'px'); document.documentElement.style.setProperty('--n', N);
  const cv = $('fx'), dpr = devicePixelRatio || 1;
  cv.width = N * s * dpr; cv.height = N * s * dpr; cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  if (!$('squares').children.length) buildSquares();
  if (S) placeAll();
  updateView(true);
}
addEventListener('resize', () => { if (code) layout(); if (S) setTimeout(renderHand, 50); });
// масштаб браузера (Ctrl+колесо) меняет devicePixelRatio — перестраиваем холст частиц
let lastDpr = devicePixelRatio;
setInterval(() => { if (devicePixelRatio !== lastDpr) { lastDpr = devicePixelRatio; if (code) layout(); } }, 1000);
function buildSquares() {
  const files = 'abcdefghijklmnopqrst';
  let html = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    html += `<div class="sq ${(x + y) % 2 ? 'd' : 'l'}" data-x="${x}" data-y="${y}"></div>`;
  }
  $('squares').innerHTML = html;
  relabel(0, N - 1);
  void files;
}
function relabel(minX, maxY) {
  const files = 'abcdefghijklmnopqrst';
  $('squares').querySelectorAll('.cr,.cf').forEach(e => e.remove());
  for (let y = 0; y < N; y++) sqEl(minX, y).insertAdjacentHTML('beforeend', `<span class="cr">${N - y}</span>`);
  for (let x = 0; x < N; x++) sqEl(x, maxY).insertAdjacentHTML('beforeend', `<span class="cf">${files[x]}</span>`);
}
// ---------- вид: камера приближается к живой части доски ----------
let view = { k: 1, ox: 0, oy: 0 };
let viewPending = false;
function updateView(instant, cells) {
  if (drag && !instant) { viewPending = true; return; }   // камера не двигается, пока игрок тащит фигуру
  viewPending = false;
  cells = cells || (S && S.cells);
  let minX = N, maxX = -1, minY = N, maxY = -1;
  if (cells) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (cells[y * N + x] !== 0) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  if (maxX < 0) { minX = 0; maxX = N - 1; minY = 0; maxY = N - 1; }
  const span = Math.max(maxX - minX, maxY - minY) + 1;
  const nv = { k: N / span, ox: minX - (span - (maxX - minX + 1)) / 2, oy: minY - (span - (maxY - minY + 1)) / 2 };
  const key = nv.k + ',' + nv.ox + ',' + nv.oy;
  if (view.key !== key) relabel(minX, maxY);
  const w = $('world');
  if (instant) { w.style.transition = 'none'; requestAnimationFrame(() => { w.style.transition = ''; }); }
  w.style.transform = `scale(${nv.k}) translate(${-nv.ox * s}px,${-nv.oy * s}px)`;
  w.style.setProperty('--k', nv.k);
  view = { ...nv, key };
}
const toGrid = (ev, rect) => { const f = rect.width / (N * s) || 1, wx = (ev.clientX - rect.left) / f / view.k + view.ox * s, wy = (ev.clientY - rect.top) / f / view.k + view.oy * s; return { wx, wy, gx: Math.floor(wx / s), gy: Math.floor(wy / s) }; };
const sqEl = (x, y) => $('squares').children[y * N + x];
const T = (x, y) => `translate(${x * s}px,${y * s}px)`;

// ======================= ОБЪЕКТЫ НА ДОСКЕ =======================
function makePiece(pc) {
  const el = document.createElement('div');
  el.className = 'obj pc'; el.style.setProperty('--c', colorOf(pc.owner));
  el.innerHTML = `<div class="body"></div><div class="tag"><span class="nm">${esc(E.player(S, pc.owner)?.name)}</span></div>`;
  el.dataset.pid = pc.id;
  el.addEventListener('pointerdown', onObjPointer);
  $('layerObj').appendChild(el);
  const o = { el, body: el.querySelector('.body'), kind: -1, x: pc.x, y: pc.y, owner: pc.owner };
  pcs.set(pc.id, o);
  return o;
}
function updPiece(o, pc) {
  if (drag && drag.o === o) { o.x = pc.x; o.y = pc.y; return; }   // сейчас её тащат — на место встанет при отпускании
  if (o.kind !== pc.kind) { o.body.innerHTML = pieceSVG(PIECE_KEYS[pc.kind], colorOf(pc.owner)); o.kind = pc.kind; }
  o.x = pc.x; o.y = pc.y;
  o.el.style.transform = T(pc.x, pc.y); o.el.style.zIndex = 10 + pc.y * 2;
  const p = E.player(S, pc.owner);
  o.el.classList.toggle('mine', pc.owner === me);
  o.el.classList.toggle('tmark', !!(pc.tm && pc.tm.length));
  o.el.classList.toggle('stunned', pc.stun > 0); o.el.classList.toggle('clone', !!pc.clone);   // под прицелом сторожевой башни
  o.el.querySelector('.nm').style.background = pc.owner === me ? '#4b6b2d' : '';
  if (pc.kind === 5) {
    let ar = o.el.querySelector('.parrow');
    if (!ar) { ar = document.createElement('div'); ar.className = 'parrow'; o.el.appendChild(ar); }
    const key = pc.dir == null ? 'all' : String(pc.dir);
    if (ar.dataset.k !== key) { ar.dataset.k = key; ar.innerHTML = (pc.dir == null ? [0, 1, 2, 3] : [pc.dir]).map(d => `<i style="--d:${d * 90}deg"></i>`).join(''); }
  }
  void p;
  o.el.classList.toggle('armored', !!pc.armor);
  { let st = o.el.querySelector('.vstar'); if (pc.star && !st) { st = document.createElement('i'); st.className = 'vstar'; st.textContent = '★'; o.el.appendChild(st); } else if (!pc.star && st) st.remove(); }
  let bd = o.el.querySelector('.badge');
  if (pc.brilliant && !bd) { bd = document.createElement('div'); bd.className = 'badge'; bd.innerHTML = badgeSVG(4); o.el.appendChild(bd); }
  else if (!pc.brilliant && bd) bd.remove();
}
function makePawn(w) {
  const el = document.createElement('div');
  el.className = 'obj pw'; el.dataset.id = w.id;
  el.innerHTML = `<div class="body">${pieceSVG('farm', colorOf(w.owner))}</div><div class="badge"></div>`;
  el.addEventListener('pointerdown', onObjPointer);
  $('layerObj').appendChild(el);
  const o = { el, badge: el.querySelector('.badge'), level: 0, owner: w.owner, x: w.x, y: w.y };
  pws.set(w.id, o);
  return o;
}
function updPawn(o, w) {
  if (o.level !== w.level) { o.badge.innerHTML = badgeSVG(w.level); o.level = w.level; }
  o.x = w.x; o.y = w.y;
  o.el.style.transform = T(w.x, w.y); o.el.style.zIndex = 9 + w.y * 2;
  const p = E.player(S, w.owner);
  o.el.classList.toggle('mine', w.owner === me);
  o.el.classList.toggle('orphan', !p || !p.alive);   // ферма выбывшего союзника
}
// ---------- города ----------
// ---------- починка руин ----------
const WRENCH_SVG = '<svg viewBox="0 0 64 64"><path d="M44 6a14 14 0 0 0-13 19L8 48a6 6 0 0 0 8 8l23-23a14 14 0 0 0 19-13l-9 3-7-5-1-9z" fill="#d9dde3" stroke="#3a3f47" stroke-width="3" stroke-linejoin="round"/><circle cx="12" cy="52" r="2.6" fill="#3a3f47"/></svg>';
function renderRepairs() {
  const L = $('layerFloat'); if (!L) return;
  L.querySelectorAll('.repbtn').forEach(d => d.remove());
  if (!S || S.over || !canAct() || RP) return;
  for (const c of S.cities || []) {
    if (!E.canRepair(S, me, c)) continue;
    const d = document.createElement('button'); d.className = 'repbtn'; d.title = `Восстановить ${c.kind === 'quarry' ? 'шахту' : 'город'} за ${E.repairCost(S, c)} монет (тратит ход)`;
    d.style.transform = T(c.x, c.y); d.innerHTML = `${WRENCH_SVG}<b>${E.repairCost(S, c)}</b>`;
    d.onclick = ev => { ev.stopPropagation(); sendAct({ type: 'repair', city: c.id }); };
    L.appendChild(d);
  }
}
function makeCity(c) {
  const el = document.createElement('div');
  el.className = 'obj city'; el.dataset.cid = c.id;
  el.innerHTML = '<div class="zone"></div><div class="body"></div><div class="flag"></div><div class="ruinfx"><i class="fl f1"></i><i class="fl f2"></i><i class="fl f3"></i><i class="sm s1"></i><i class="sm s2"></i><i class="sm s3"></i></div>';
  $('layerObj').appendChild(el);
  const o = { el, owner: undefined, x: c.x, y: c.y };
  cts.set(c.id, o);
  return o;
}
function updCity(o, c) {
  o.el.style.transform = T(c.x, c.y); o.el.style.zIndex = 8 + c.y * 2;
  if (o.owner !== c.owner || o.ruined !== !!c.ruined) {
    o.owner = c.owner; o.ruined = !!c.ruined;
    o.el.classList.toggle('ruined', o.ruined);
    const col = c.owner ? colorOf(c.owner) : '#e9e6df';
    o.el.querySelector('.body').innerHTML = pieceSVG(c.kind === 'quarry' ? 'quarry' : 'city', col);
    o.el.classList.toggle('quarry', c.kind === 'quarry');
    o.el.style.setProperty('--c', c.owner ? col : 'rgba(255,255,255,.55)');
    o.el.classList.toggle('owned', !!c.owner); o.el.classList.toggle('mine', c.owner === me);
    o.el.querySelector('.flag').textContent = c.owner && !c.ruined ? `+${E.siteIncome(S, c)}` : '';
  }
  o.el.classList.toggle('gone', !S.cells[c.y * N + c.x]);
}
function makeWall(w) {
  const el = document.createElement('div');
  el.className = 'obj wl' + (w.shield ? ' shieldw' : ''); el.style.setProperty('--c', colorOf(w.owner));
  el.innerHTML = '<div class="stone"><i></i></div>';
  $('layerObj').appendChild(el);
  const o = { el, owner: w.owner, x: w.x, y: w.y };
  wls.set(w.id, o);
  return o;
}
function updWall(o, w) {
  o.x = w.x; o.y = w.y;
  o.el.style.transform = T(w.x, w.y); o.el.style.zIndex = 8 + w.y * 2;
  o.el.classList.toggle('cracked', w.hp < (S.cfg.wallHp || 2));
  o.el.classList.toggle('mine', w.owner === me);
}
function makeStruct(st) {
  const el = document.createElement('div');
  el.className = 'obj st ' + st.type + ' t-' + st.type; el.dataset.sid = st.id;   // t-тип: класс «mine» занят под «моя постройка» el.style.setProperty('--c', colorOf(st.owner));
  el.innerHTML = `<div class="plate"></div><div class="body">${pieceSVG(st.type === 'car' ? st.car : st.type, st.type === 'car' ? '#d8d8d8' : colorOf(st.owner))}</div>${st.type === 'aa' || st.type === 'tower' ? '<div class="zone"></div>' : ''}${['silo', 'mortar', 'barracks', 'bank', 'lab'].includes(st.type) ? '<div class="cd"></div>' : ''}`;
  el.addEventListener('pointerdown', onStructPointer);
  if (st.type === 'mine' && st.pub) el.insertAdjacentHTML('beforeend', `<i class="mflag">${FLAG_SVG}</i>`);
  if (st.type === 'mg' || st.type === 'flamer') el.insertAdjacentHTML('beforeend', '<i class="mgarrow"></i>');
  $('layerObj').appendChild(el);
  const o = { el, owner: st.owner, type: st.type, x: st.x, y: st.y };
  sts.set(st.id, o);
  return o;
}
function updStruct(o, st) {
  o.x = st.x; o.y = st.y;
  o.el.style.transform = T(st.x, st.y); o.el.style.zIndex = 9 + st.y * 2;
  o.el.classList.toggle('mine', st.owner === me);
  if (st.type === 'mg' || st.type === 'flamer') setMgDir(o, st.dir || 0);
  o.el.classList.toggle('hurt', !!st.dmg);
  { let ub = o.el.querySelector('.upb'); const un = st.up && E.UPGRADES[st.type]?.[st.up]?.[0];
    if (un && !ub) { ub = document.createElement('b'); ub.className = 'upb'; o.el.appendChild(ub); } if (ub) { if (un) ub.textContent = un; else ub.remove(); } }
  if (st.type === 'wire') o.el.style.setProperty('--wf', (st.hp ?? S.cfg.wireHp) / S.cfg.wireHp);
  if (st.type === 'car') updCar(o, st);
  if (st.ammo != null) {
    let am = o.el.querySelector('.ammo'); if (!am) { am = document.createElement('b'); am.className = 'ammo'; o.el.appendChild(am); }
    am.textContent = st.ammo; o.el.classList.toggle('noammo', !st.ammo); am.classList.toggle('low', st.ammo <= 2);
  }
  if (S.together) {
    let hpb = o.el.querySelector('.shp');
    if (st.dmg && !hpb) { hpb = document.createElement('i'); hpb.className = 'shp'; o.el.appendChild(hpb); }
    if (hpb) { if (st.dmg) hpb.style.setProperty('--f', Math.max(0, 1 - st.dmg / (st.type === 'car' ? S.cfg.carHp[st.car] : S.cfg.ztStructHp))); else hpb.remove(); }
  }
  const p = E.player(S, st.owner);
  o.el.classList.toggle('doom1', p?.doom === 1); o.el.classList.toggle('doom2', p?.doom >= 2);
  const cd = o.el.querySelector('.cd');
  if (cd && st.type === 'lab') {
    const r = p && p.research, w = r ? Math.max(0, r.at - p.turns) : 0;
    cd.innerHTML = r ? `🔬${w}` : '';
    cd.classList.toggle('on', !!r && isAlly(st.owner)); o.el.classList.toggle('ready', !r && st.owner === me && Object.keys(S.cfg.research).some(k => !(p.tech || {})[k]));
  } else if (cd && st.type === 'bank') {
    const w = st.dep && p ? Math.max(0, st.dep.at - p.turns) : 0;
    cd.innerHTML = st.dep ? `<span class="dep ${st.dep.kind}"></span>${w || '✓'}` : '';
    cd.classList.toggle('on', !!st.dep && isAlly(st.owner)); o.el.classList.toggle('ready', !st.dep && st.owner === me);
  } else if (cd) { const w = st.ready != null && p && p.turns != null ? (st.type === 'barracks' ? E.barracksWait(S, st) : E.siloWait(S, st)) : 0; cd.textContent = w || ''; cd.classList.toggle('on', w > 0 && isAlly(st.owner)); o.el.classList.toggle('ready', !w && st.owner === me && (st.type === 'silo' || st.type === 'mortar')); }
}
const MG_ANG = [-90, -45, 0, 45, 90, 135, 180, 225];   // порядок как DIR8 в движке: с «вверх» по часовой
function setMgDir(o, dir) {
  o.el.classList.toggle('aimleft', dir === 5 || dir === 6 || dir === 7);
  const a = o.el.querySelector('.mgarrow'); if (a) a.style.transform = `rotate(${MG_ANG[dir]}deg)`;
}
const partIc = () => '<img class="partic" src="/pieces/part.png" alt="">';
function upgradeHTML(g) {
  const tree = E.UPGRADES[g.type]; if (!tree) return '';
  if (g.up) return `<div class="upnow">${partIc()} ${tree[g.up][0]}: ${tree[g.up][1]}</div>`;
  const ok = (S.parts || 0) >= S.cfg.upParts;
  return `<div class="ups">${Object.entries(tree).map(([k, [n, t]]) => `<button class="btn ${ok ? 'green' : 'gray'} sm" data-up="${k}" ${ok ? '' : 'disabled'} title="${t}"><b>${n}</b><small>${t}</small><i>${S.cfg.upParts} ${partIc()}</i></button>`).join('')}</div>`;
}
function popAt(pop, g, h) {
  $('board').appendChild(pop); popEl = pop;
  pop.addEventListener('pointerdown', ev => ev.stopPropagation());
  pop.style.left = Math.max(0, Math.min((g.x + 1 - view.ox) * s * view.k, N * s - 240)) + 'px'; pop.style.top = Math.max(0, Math.min((g.y - view.oy) * s * view.k - 40, N * s - h)) + 'px';
  pop.querySelectorAll('[data-up]').forEach(b => b.onclick = () => { closePop(); sendAct({ type: 'upgrade', st: g.id, path: b.dataset.up }); });
}
function showGunPop(g) {
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop mgpop';
  const aim = g.type === 'mg' || g.type === 'flamer', own = g.owner === me, c = S.cfg, p = myP();
  const order = [7, 0, 1, 6, -1, 2, 5, 4, 3], arrows = ['↑', '↗', '→', '↘', '↓', '↙', '←', '↖'];
  const can = E.canReload(S, me, g) && p.blocks >= c.ztReloadCost;
  const why = g.ammo >= c.ztAmmo ? 'Патроны полные' : !E.canReload(S, me, g) ? 'Подведи свою фигуру вплотную' : p.blocks < c.ztReloadCost ? 'Не хватает монет' : 'Тратит действие';
  const name = { turret: 'Турель', mg: 'Пулемёт', flamer: 'Огнемёт' }[g.type];
  pop.innerHTML = `<h5><i>${pieceSVG(g.type, colorOf(g.owner))}</i>${name} · ${g.ammo}/${c.ztAmmo}</h5>` +
    `<button class="btn green sm reload" ${can ? '' : 'disabled'}>Перезарядить · ${c.ztReloadCost} ${ic('brick')}</button><small>${why}</small>` + upgradeHTML(g) +
    (aim && own ? `<div class="mggrid">${order.map(d => d < 0 ? '<span></span>' : `<button class="btn gray sm ${g.dir === d ? 'on' : ''}" data-d="${d}">${arrows[d]}</button>`).join('')}</div><small>Поворот тратит действие.</small>` : '');
  popAt(pop, g, aim ? 420 : 260);
  pop.querySelector('.reload').onclick = () => { closePop(); sendAct({ type: 'reload', st: g.id }); };
  pop.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { closePop(); if (+b.dataset.d !== g.dir) sendAct({ type: 'mgdir', mg: g.id, dir: +b.dataset.d }); });
}
function showMortarPop(g) {
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop mgpop';
  pop.innerHTML = `<h5><i>${pieceSVG('mortar', myP().color)}</i>Гранатомёт</h5><button class="btn green sm fire">Огонь!</button>` + upgradeHTML(g);
  popAt(pop, g, 260);
  pop.querySelector('.fire').onclick = () => { closePop(); onStructKey(g); };
}
function showForgePop(f) {
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop mgpop';
  const near = S.pieces.filter(o => o.owner === me && Math.max(Math.abs(o.x - f.x), Math.abs(o.y - f.y)) === 1);
  const ok = (S.parts || 0) >= S.cfg.armorParts;
  pop.innerHTML = `<h5><i>${pieceSVG('forge', colorOf(f.owner))}</i>Кузница</h5><small>Броня держит один укус зомби. Стоит ${S.cfg.armorParts} ${partIc()}, тратит действие.</small><div class="ups">${near.length ? near.map(o => `<button class="btn ${ok && !o.armor ? 'green' : 'gray'} sm" data-pc="${o.id}" ${ok && !o.armor ? '' : 'disabled'}><i class="pi">${pieceSVG(PIECE_KEYS[o.kind], myP().color)}</i><b>${E.PIECE_NAMES[o.kind]}</b><small>${o.armor ? 'уже в броне' : 'надеть броню'}</small></button>`).join('') : '<small>Поставь свою фигуру вплотную к кузнице.</small>'}</div>`;
  popAt(pop, f, 260);
  pop.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { closePop(); sendAct({ type: 'armor', forge: f.id, piece: +b.dataset.pc }); });
}
// ---------- машины ----------
function updCar(o, c) {
  o.el.classList.toggle('broken', !!c.broken); o.el.classList.add('car');
  const b = o.el.querySelector('.body'); b.style.transform = `rotate(${(c.dir || 0) * 45}deg) scale(1.3)`;
  const col = c.crew ? colorOf(c.crew.owner) : '#d8d8d8';
  if (o.col !== col) { o.col = col; b.innerHTML = pieceSVG(c.car, col); }
  let cr = o.el.querySelector('.crew');
  if (c.crew) { if (!cr) { cr = document.createElement('i'); cr.className = 'crew'; o.el.appendChild(cr); } const k = c.crew.kind + c.crew.owner; if (cr.dataset.k !== k) { cr.dataset.k = k; cr.innerHTML = pieceSVG(PIECE_KEYS[c.crew.kind], colorOf(c.crew.owner)); } } else cr?.remove();
  let fu = o.el.querySelector('.fuel');
  if (!c.broken) { if (!fu) { fu = document.createElement('b'); fu.className = 'fuel'; o.el.appendChild(fu); } fu.textContent = '⛽' + c.fuel; fu.classList.toggle('low', c.fuel <= 1); } else fu?.remove();
}
function showCarPop(c) {
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop mgpop carpop';
  const p = myP(), cfg = S.cfg, near = S.pieces.filter(o => o.owner === me && Math.max(Math.abs(o.x - c.x), Math.abs(o.y - c.y)) === 1), mineCrew = c.crew && c.crew.owner === me;
  let body = `<small>${E.CAR_TEXT[c.car]}</small>`;
  if (c.broken) {
    const need = cfg.carParts[c.car], ok = (S.parts || 0) >= need && near.length;
    body += `<button class="btn ${ok ? 'green' : 'gray'} sm wide" data-c="fix" ${ok ? '' : 'disabled'}>Починить · ${need} ${partIc()}</button><small>${!near.length ? 'Подведи свою фигуру вплотную.' : (S.parts || 0) < need ? 'Не хватает деталей.' : 'Тратит действие.'}</small>`;
  } else if (!c.crew) {
    const drv = near.filter(o => o.kind !== 0);
    body += `<small>Прочность ${cfg.carHp[c.car] - (c.dmg || 0)}/${cfg.carHp[c.car]} · ⛽ ${c.fuel}/${cfg.carFuel}</small><div class="ups">${drv.length ? drv.map(o => `<button class="btn green sm" data-in="${o.id}"><i class="pi">${pieceSVG(PIECE_KEYS[o.kind], p.color)}</i><b>${E.PIECE_NAMES[o.kind]}</b><small>сесть за руль</small></button>`).join('') : '<small>Подведи свою фигуру (не короля) вплотную, чтобы сесть за руль.</small>'}</div>`;
  } else if (mineCrew) {
    const can = E.carMoves(S, c).length;
    body += `<small>Прочность ${cfg.carHp[c.car] - (c.dmg || 0)}/${cfg.carHp[c.car]} · ⛽ ${c.fuel}/${cfg.carFuel}</small><button class="btn green sm wide" data-c="drive" ${can ? '' : 'disabled'}>Ехать</button><button class="btn gray sm wide" data-c="refuel" ${c.fuel < cfg.carFuel && p.blocks >= cfg.refuelCost ? '' : 'disabled'}>Заправить · ${cfg.refuelCost} ${ic('brick')}</button><button class="btn gray sm wide" data-c="out">Высадить водителя</button>`;
  } else body += `<small>За рулём ${esc(E.player(S, c.crew.owner)?.name || '')}.</small>`;
  pop.innerHTML = `<h5><i>${pieceSVG(c.car, '#d8d8d8')}</i>${E.CAR_NAMES[c.car]}${c.broken ? ' · сломан' : ''}</h5>` + body;
  popAt(pop, c, 330);
  const go = (sel, f) => pop.querySelector(sel)?.addEventListener('click', () => { closePop(); f(); });
  go('[data-c="fix"]', () => sendAct({ type: 'car_fix', car: c.id }));
  go('[data-c="refuel"]', () => sendAct({ type: 'refuel', car: c.id }));
  go('[data-c="drive"]', () => setMode('drive', c.id));
  go('[data-c="out"]', () => setMode('carout', c.id));
  pop.querySelectorAll('[data-in]').forEach(b => b.onclick = () => { closePop(); sendAct({ type: 'car_in', car: c.id, piece: +b.dataset.in }); });
}
// ---------- эвакуация ----------
let evacEl = null;
function renderEvac() {
  const ev = S && S.together && !S.over ? S.evac : null;
  if (!ev || S.round < ev.at) { if (evacEl && !evacEl.leaving) { evacEl.remove(); evacEl = null; } return; }
  if (!evacEl) {
    evacEl = document.createElement('div'); evacEl.className = 'chinook evacch'; evacEl.innerHTML = CHINOOK_SVG; $('layerFloat').appendChild(evacEl);
    evacEl.style.transform = chinT(ev.x + 1.6, ev.y - 1.2, 20);
  }
}
// ---------- детали на земле ----------
const lootEls = new Map();
function renderLoot() {
  const keep = new Set();
  for (const l of S.loot || []) {
    keep.add(l.id); let el = lootEls.get(l.id);
    if (!el) { el = document.createElement('div'); el.className = 'obj loot'; el.innerHTML = '<img src="/pieces/part.png" alt=""><b></b>'; $('layerObj').appendChild(el); lootEls.set(l.id, el); }
    el.style.transform = T(l.x, l.y); el.style.zIndex = 8 + l.y * 2; el.querySelector('b').textContent = l.n > 1 ? l.n : '';
  }
  for (const [id, el] of lootEls) if (!keep.has(id)) { el.remove(); lootEls.delete(id); }
}
// ---------- намерения орды ----------
let showPlans = localStorage.getItem('ca.plans') !== '0';
function renderPlans() {
  let svg = $('layerPlan');
  const plans = S && S.together && !S.over && showPlans ? S.zplans || [] : [];
  if (!plans.length) { svg?.remove(); return; }
  if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.id = 'layerPlan'; $('world').insertBefore(svg, $('fx')); }
  svg.setAttribute('viewBox', `0 0 ${N} ${N}`);
  svg.innerHTML = plans.map(pl => {
    const [x0, y0] = [pl.from[0] + 0.5, pl.from[1] + 0.5], [x1, y1] = [pl.to[0] + 0.5, pl.to[1] + 0.5], l = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / l, uy = (y1 - y0) / l;
    const a = [x0 + ux * 0.34, y0 + uy * 0.34], b = [x1 - ux * 0.2, y1 - uy * 0.2], hit = pl.k !== 'move';
    const head = `${b[0] + ux * 0.16},${b[1] + uy * 0.16} ${b[0] - ux * 0.1 - uy * 0.14},${b[1] - uy * 0.1 + ux * 0.14} ${b[0] - ux * 0.1 + uy * 0.14},${b[1] - uy * 0.1 - ux * 0.14}`;
    return `<g class="plan ${hit ? 'hit' : 'go'} ${pl.k}"><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/><polygon points="${head}"/>${hit ? `<circle cx="${x1}" cy="${y1}" r="0.44"/>` : ''}</g>`;
  }).join('');
}
function zombieLegend() {
  $('ztLegend')?.remove();
  const d = document.createElement('div'); d.id = 'ztLegend';
  d.innerHTML = `<div class="box"><h4>Кто есть кто</h4><button class="x">✕</button><div class="list">${Object.entries(E.ZT_INFO).map(([zt, [what, how]]) => `<div class="zrow"><i>${zombieSVG(zt)}</i><div><b>${E.ZT_NAMES[zt]}</b><p>${what}</p><small>${how}</small></div></div>`).join('')}</div><small class="foot">Жёлтая стрелка — куда зомби пойдёт, красная — что ударит.</small></div>`;
  d.onclick = e => { if (e.target === d || e.target.closest('.x')) d.remove(); };
  document.body.appendChild(d);
}
$('board').addEventListener('pointerdown', e => {   // нажал на зомби без выбранной фигуры — карточка с описанием
  if (!S || !S.together || mode || cardAim || sellAim || popEl || e.button !== 0) return;
  const { gx, gy } = toGrid(e, $('board').getBoundingClientRect());
  if ((S.monsters || []).some(m => m.kind === 'zombie' && m.x === gx && m.y === gy)) setTimeout(() => showInfo(gx, gy), 0);
}, true);
// ---------- крепость и зомби вместе ----------
let fortEl = null;
function renderFort() {
  const f = S.together ? S.fort : null;
  if (fortEl && (!f || !fortEl.isConnected)) { fortEl.remove(); fortEl = null; }
  if (f) {
    if (!fortEl) { fortEl = document.createElement('div'); fortEl.className = 'obj fort'; fortEl.title = 'Крепость: потеряете её — проиграете все'; fortEl.innerHTML = `<div class="body">${pieceSVG('city', '#e8b94a')}</div><div class="hp"><i></i><b></b></div>`; $('layerObj').appendChild(fortEl); }
    fortEl.style.transform = T(f.x, f.y); fortEl.style.zIndex = 9 + f.y * 2;
    fortEl.querySelector('.hp i').style.width = f.hp / f.max * 100 + '%'; fortEl.querySelector('.hp b').textContent = f.hp;
  }
  renderZtHud();
}
function renderZtHud() {
  let h = $('ztHud');
  if (!S || !S.together || S.over) { h?.remove(); return; }
  if (!h) { h = document.createElement('div'); h.id = 'ztHud'; $('boardWrap').appendChild(h); }
  const c = S.cfg, left = (S.monsters || []).filter(m => m.kind === 'zombie').length, p = myP();
  const ev = S.evac, kingsAlive = S.players.filter(q => q.alive && q.king), onPad = kingsAlive.filter(q => { const k = E.kingOf(S, q.id); return k && E.onPad(S, k); }).length;
  const next = ev ? (S.round < ev.at ? ` · 🚁 Чинук через ${ev.at - S.round}` : ` · 🚁 на площадку: ${onPad}/${kingsAlive.length}`) : (S.zombieWave || 0) >= c.ztWaves ? '' : (() => { let r = Math.max(S.round + 1, c.ztFirst); while ((r - c.ztFirst) % c.ztEvery) r++; return ` · следующая на ${r - 1}-м круге`; })();
  const dead = p && p.alive ? S.players.filter(q => !q.alive && q.cause !== 'left') : [];
  const cur = E.currentId(S), cp = E.player(S, cur), acts = c.ztActions - (cp?.acted || 0);
  const html = `<span class="zw">Волна <b>${S.zombieWave || 0}/${c.ztWaves}</b></span><span>🧟 ${left}${next}</span><span>🏰 ${S.fort.hp}/${S.fort.max}</span><span class="zparts" title="Детали команды: улучшения построек и броня">${partIc()} ${S.parts || 0}</span><span class="zacts ${cur === me ? 'me' : ''}" title="Действий в этом ходу">${[...Array(c.ztActions)].map((_, k) => `<i class="${k < acts ? 'on' : ''}"></i>`).join('')}</span><button class="btn gray sm" data-leg title="Кто есть кто">Зомби</button><button class="btn gray sm ${showPlans ? 'on' : ''}" data-pl title="Стрелки намерений">➚</button>${dead.map(q => `<button class="btn green sm" data-rev="${q.id}" ${canAct() && p.blocks >= c.reviveCost ? '' : 'disabled'}>♔ Вернуть ${esc(q.name)} · ${c.reviveCost}</button>`).join('')}`;
  if (h.dataset.html !== html) {
    h.dataset.html = html; h.innerHTML = html;
    h.querySelectorAll('[data-rev]').forEach(b => b.onclick = () => sendAct({ type: 'revive', id: b.dataset.rev }));
    h.querySelector('[data-leg]').onclick = zombieLegend;
    h.querySelector('[data-pl]').onclick = () => { showPlans = !showPlans; localStorage.setItem('ca.plans', showPlans ? '1' : '0'); renderPlans(); renderZtHud(); };
  }
}
// ---------- суда ----------
function makeBoat(b) {
  const el = document.createElement('div');
  el.className = 'obj boat'; el.dataset.bid = b.id; el.style.setProperty('--c', colorOf(b.owner));
  el.innerHTML = `<div class="wake"></div><div class="body">${pieceSVG('boat', colorOf(b.owner))}</div><div class="binc"></div>`;
  el.style.setProperty('--bd', (Math.random() * 2).toFixed(2) + 's');
  el.addEventListener('pointerdown', onBoatPointer);
  $('layerObj').appendChild(el);
  const o = { el, owner: b.owner, x: b.x, y: b.y };
  bts.set(b.id, o);
  return o;
}
function updBoat(o, b) {
  o.x = b.x; o.y = b.y;
  o.el.style.transform = T(b.x, b.y); o.el.style.zIndex = 9 + b.y * 2;
  o.el.classList.toggle('mine', b.owner === me);
  const v = E.boatIncome(S, b);
  o.el.querySelector('.binc').textContent = v ? '+' + v : '';
}
// ---------- аирдроп: ящик на парашюте ----------
const CHUTE = `<svg class="chute" viewBox="0 0 120 110"><defs><radialGradient id="chg" cx="50%" cy="25%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <g stroke="#3a2f25" stroke-width="1" opacity=".85"><path d="M8 44 L60 104"/><path d="M30 38 L60 104"/><path d="M60 36 L60 104"/><path d="M90 38 L60 104"/><path d="M112 44 L60 104"/></g>
  <path d="M6 46 C10 14 40 2 60 2 C80 2 110 14 114 46 C104 40 96 40 87 45 C80 39 70 38 60 44 C50 38 40 39 33 45 C24 40 16 40 6 46Z" fill="#e8453c"/>
  <path d="M33 45 C34 22 46 6 60 2 C50 12 46 28 47 41 C42 40 37 42 33 45Z M87 45 C86 22 74 6 60 2 C70 12 74 28 73 41 C78 40 83 42 87 45Z" fill="#fff"/>
  <path d="M6 46 C10 14 40 2 60 2 C80 2 110 14 114 46 C104 40 96 40 87 45 C80 39 70 38 60 44 C50 38 40 39 33 45 C24 40 16 40 6 46Z" fill="url(#chg)" stroke="#5c1d18" stroke-width="2.2"/></svg>`;
const dropH = d => d.landed ? 0 : 0.15 + Math.max(1, d.land - S.round) * 0.4;   // высота в клетках
function makeCrate(d) {
  const el = document.createElement('div'); el.className = 'obj crate';
  el.innerHTML = d.chinook ? `<div class="cshadow"></div><div class="drop"><div class="chbox"><img src="/pieces/chinook-crate.png" alt="" draggable="false"></div></div><div class="eta ch"></div>` : `<div class="ctarget"></div><div class="cshadow"></div><div class="drop"><div class="sway">${CHUTE}<div class="box">${pieceSVG('crate', '#e9dcc0')}</div></div></div><div class="eta"></div>`;
  if (d.chinook) el.classList.add('chinookcrate');
  $('layerObj').appendChild(el);
  const o = { el, landed: false }; crs.set(d.id, o); return o;
}
function updCrate(o, d) {
  o.el.style.transform = T(d.x, d.y); o.el.style.zIndex = d.landed ? 8 + d.y * 2 : 300 + d.y;
  const h = dropH(d);
  o.el.querySelector('.drop').style.transform = `translateY(${-h * s}px)`;
  const sh = o.el.querySelector('.cshadow'); sh.style.transform = `scale(${0.45 + 0.55 / (1 + h * 0.5)})`; sh.style.opacity = 0.25 + 0.35 / (1 + h * 0.5);
  o.el.querySelector('.eta').textContent = d.chinook ? (d.opens > S.round ? d.opens - S.round : '') : d.landed ? '' : Math.max(0, d.land - S.round);
  if (d.chinook) o.el.classList.toggle('unlocked', d.opens <= S.round);
  o.el.classList.toggle('landed', !!d.landed); o.landed = d.landed;
}
const pendingDrops = new Set();   // ящик ещё в самолёте
// ---------- десант ----------
let PLANE_SVG = null;   // самолёт аирдропа, перекрашенный в синий (строится после PLANE)
const PLANE_ICON = '<svg viewBox="0 0 200 160" width="22" height="22"><path d="M8 70 L192 60 L192 78 L8 88 Z M100 6 C112 6 116 20 116 40 L116 130 C116 146 108 156 100 156 C92 156 84 146 84 130 L84 40 C84 20 88 6 100 6 Z M60 140 L140 136 L140 148 L60 152 Z" fill="currentColor"/></svg>';
const prs = new Map(), paraHold = new Set(), paraDone = new Set();   // paraHold — десант ещё в самолёте; paraDone — уже приземлился
function renderParas() {
  const L = $('layerObj'); if (!L) return;
  const want = new Set();
  for (const pr of S.paras || []) if (!paraHold.has(pr.id)) for (const [x, y, k] of pr.cells) {
    const key = pr.id + ':' + x + ':' + y; want.add(key);
    let o = prs.get(key);
    if (!o) { const el = document.createElement('div'); el.className = 'obj paratroop'; el.innerHTML = `<div class="sway">${CHUTE}<div class="ppc">${pieceSVG(PIECE_KEYS[k], colorOf(pr.owner))}</div></div><div class="eta"></div>`; L.appendChild(el); o = { el }; prs.set(key, o); }
    o.el.style.transform = T(x, y); o.el.style.zIndex = 60 + y * 2; o.el.querySelector('.eta').textContent = Math.max(0, pr.land - S.round);
  }
  for (const [k, o] of prs) if (!want.has(k)) { o.el.remove(); prs.delete(k); }
}
let vdvAudio = null;
const VDV_PEAK = 11;   // секунда пика песни — в этот момент десант прыгает
function vdvMusic() {   // песня целиком, с начала до конца
  try { vdvAudio?.pause(); } catch { }
  const st = soundState(); if (st.muted) return;
  const a = new Audio('/music/vdv.mp3'); a.volume = Math.min(1, 0.6 * st.vol); a.play().catch(() => { });
  vdvAudio = a; a.onended = () => { if (vdvAudio === a) vdvAudio = null; };
}
function renderCrates() {
  const keep = new Set();
  for (const d of S.drops || []) { keep.add(d.id); if (pendingDrops.has(d.id)) continue; updCrate(crs.get(d.id) || makeCrate(d), d); }
  for (const [id, o] of crs) if (!keep.has(id) && !o.dying) { o.el.remove(); crs.delete(id); }
}
const PLANE = `<svg viewBox="0 0 200 160"><g class="pl">
  <path d="M100 6 C107 6 110 16 110 30 L110 122 C110 132 106 146 100 152 C94 146 90 132 90 122 L90 30 C90 16 93 6 100 6Z" fill="#7d8a6a" stroke="#2e3326" stroke-width="2"/>
  <path d="M90 48 L6 58 L6 68 L90 66 Z M110 48 L194 58 L194 68 L110 66 Z" fill="#8c9878" stroke="#2e3326" stroke-width="2"/>
  <path d="M92 128 L62 136 L62 143 L94 140 Z M108 128 L138 136 L138 143 L106 140 Z" fill="#8c9878" stroke="#2e3326" stroke-width="2"/>
  <path d="M97 12 C99 10 101 10 103 12 L103 20 L97 20Z" fill="#2c3a4a"/>
  <g fill="#5d6750" stroke="#2e3326" stroke-width="1.6"><rect x="24" y="44" width="9" height="26" rx="4"/><rect x="56" y="40" width="9" height="28" rx="4"/><rect x="135" y="40" width="9" height="28" rx="4"/><rect x="167" y="44" width="9" height="26" rx="4"/></g>
  <g class="prop"><ellipse cx="28.5" cy="42" rx="13" ry="3" /><ellipse cx="60.5" cy="38" rx="13" ry="3"/><ellipse cx="139.5" cy="38" rx="13" ry="3"/><ellipse cx="171.5" cy="42" rx="13" ry="3"/></g>
  <path d="M100 60 L100 116" stroke="#2e3326" stroke-width="1" opacity=".4"/><circle cx="100" cy="88" r="5" fill="#c94a3a" stroke="#fff" stroke-width="1.5"/></g></svg>`;
PLANE_SVG = PLANE.replaceAll('#7d8a6a', '#5b7396').replaceAll('#8c9878', '#7088ab').replaceAll('#5d6750', '#445873').replaceAll('#2e3326', '#1f2a3a').replace('#c94a3a', '#e8c33a');
function flyPlane(e) {
  const [tx, ty] = center(e.x, e.y), a = e.ang, W = N * s, size = s * 5.2;
  const R = Math.hypot(W, W) * 0.75 + size, dx = Math.cos(a), dy = Math.sin(a);
  const from = [tx - dx * R, ty - dy * R], to = [tx + dx * R, ty + dy * R], rot = a * 180 / Math.PI + 90;
  const dur = 6500;
  for (const shadow of [true, false]) {
    const el = document.createElement('div'); el.className = 'plane' + (shadow ? ' shadow' : '');
    el.style.width = size + 'px'; el.style.height = size * 0.8 + 'px'; el.innerHTML = PLANE;
    const off = shadow ? [s * 1.6, s * 2.4] : [0, 0];
    (shadow ? $('layerObj') : $('layerFloat')).appendChild(el);
    el.animate([{ transform: `translate(${from[0] + off[0]}px,${from[1] + off[1]}px) translate(-50%,-50%) rotate(${rot}deg)` }, { transform: `translate(${to[0] + off[0]}px,${to[1] + off[1]}px) translate(-50%,-50%) rotate(${rot}deg)` }], { duration: dur, easing: 'linear', fill: 'both' }).finished.then(() => el.remove());
  }
  play('plane', 0.9); pendingDrops.add(e.crate);
  // ящик выпадает, когда самолёт над целью, и раскрывает купол
  setTimeout(() => {
    pendingDrops.delete(e.crate);
    if (!S.drops) S.drops = [];
    if (!S.drops.find(o => o.id === e.crate)) S.drops.push({ id: e.crate, x: e.x, y: e.y, land: e.land, landed: false });
    const o = crs.get(e.crate) || makeCrate(S.drops.find(o => o.id === e.crate)); updCrate(o, S.drops.find(q => q.id === e.crate));
    const drop = o.el.querySelector('.drop'), base = drop.style.transform;
    drop.animate([{ transform: base + ` translateY(${-s * 2.5}px) scale(.35)`, opacity: 0 }, { transform: base + ` translateY(${-s * 1.2}px) scale(.6)`, opacity: 1, offset: 0.3 }, { transform: base }], { duration: 1300, easing: 'cubic-bezier(.2,.7,.3,1)' });
    o.el.querySelector('.chute').animate([{ transform: 'scale(.15,.4)' }, { transform: 'scale(1.15,.9)', offset: 0.55 }, { transform: 'scale(1)' }], { duration: 900, delay: 350, easing: 'ease-out', fill: 'backwards' });
    floatText(e.x, e.y - 1.6, 'Аирдроп!', '#ffd34d', 0.8);
  }, dur / 2 - 150);
}
function renderWrecks() {
  const keep = new Set();
  for (const k of S.sinking || []) {
    const key = k.x + ',' + k.y; keep.add(key);
    if (!sks.has(key)) {
      const el = document.createElement('div'); el.className = 'obj wreck';
      el.innerHTML = `<div class="body">${pieceSVG('boat', '#8a8a8a')}</div><div class="bubbles"><i></i><i></i><i></i></div>`;
      el.style.transform = T(k.x, k.y); el.style.zIndex = 8 + k.y * 2;
      $('layerObj').appendChild(el); sks.set(key, el);
    }
  }
  for (const [key, el] of sks) if (!keep.has(key)) { el.remove(); sks.delete(key); }
}
function onBoatPointer(e) {
  const id = +e.currentTarget.dataset.bid, o = bts.get(id), b = S && (S.boats || []).find(q => q.id === id);
  if (!o || !b || e.button !== 0) return;
  e.stopPropagation();
  if (b.owner !== me && clickTarget(b.x, b.y)) return;
  if (b.owner !== me || !canAct()) return;
  e.preventDefault();
  setMode(mode === 'boatmove' && sel === id ? null : 'boatmove', id);
}
function placeAll() {
  for (const pc of S.pieces) { const o = pcs.get(pc.id); if (o) updPiece(o, pc); }
  for (const w of S.pawns) { const o = pws.get(w.id); if (o) updPawn(o, w); }
  renderHl(); renderHints();
}
function clearBoard() {
  for (const m of [pcs, pws, lts, wls, sts, cts, bts]) { for (const o of m.values()) o.el.remove(); m.clear(); }
  for (const el of sks.values()) el.remove(); sks.clear();
  for (const el of grassEls.values()) el.remove(); grassEls.clear(); $('layerDecor')?.querySelectorAll('.grassburnt').forEach(d => d.remove());
  $('layerHl').innerHTML = ''; $('layerHint').innerHTML = ''; $('layerScorch').innerHTML = '';
  for (const c of $('squares').children) { c.classList.remove('void', 'warn', 'soon', 'water', 'fog'); c.querySelector('.cnt')?.remove(); }
  closePop();
  S_view_reset();
}
function S_view_reset() { const keep = S; S = null; updateView(true); S = keep; }
function applyState() {
  if (!S) return;
  setTimeout(renderHand, 0);
  setTimeout(renderGrass, 0);
  if ((S.size || 20) !== N) syncSize();
  const warnRing = new Map(S.warn.map(w => [w.ring, w.dropRound - S.round]));
  const zgr = !!(S.together || S.cfg.zombie); $('board').classList.toggle('zmode', zgr);
  setTimeout(renderLoot, 0); setTimeout(renderEvac, 0); setTimeout(renderSweep, 0); setTimeout(checkMinePend, 0);
  const zs = (S.decorSeed || 1) % 1000, f = S.fort, zdirt = (x, y) => (f && Math.max(Math.abs(x - f.x), Math.abs(y - f.y)) <= 1) || Math.sin(x * 0.55 + zs) + Math.sin(y * 0.62 + zs * 1.7) + Math.sin((x - y) * 0.41 + zs * 0.3) + Math.sin(((x * 7 + y * 13 + zs) % 17) * 0.9) * 0.5 > 1.35;
  setTimeout(renderPlans, 0);
  const vis = S.fog ? new Set(S.vis) : null;
  $('board').classList.toggle('fogged', !!vis);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const v = S.cells[y * N + x], el = sqEl(x, y), on = v === 1, r = E.ringOf(S, x, y);
    el.classList.toggle('void', v === 0); el.classList.toggle('water', v === 2); el.classList.toggle('citycell', v === 3);
    if (zgr) el.classList.toggle('zd', on && zdirt(x, y));
    el.classList.toggle('fog', !!vis && !vis.has(y * N + x));
    el.classList.toggle('firemark', !!(S.fire && S.fire.mark && S.fire.mark[0] === x && S.fire.mark[1] === y));
    el.classList.toggle('burning', E.burningAt(S, x, y));
    el.classList.toggle('lava', v === 2 && E.lavaOn(S)); el.classList.toggle('fishspot', v === 2 && E.fishAt(S, x, y)); el.classList.toggle('lavawarn', v === 2 && !!S.lava && S.round < S.lava.from);
    if (v === 2) {
      el.style.setProperty('--gx', x); el.style.setProperty('--gy', y);
      const land = (dx, dy) => { const X = x + dx, Y = y + dy; return X >= 0 && Y >= 0 && X < N && Y < N && S.cells[Y * N + X] === 1; };
      const t = land(0, -1), r = land(1, 0), b = land(0, 1), l = land(-1, 0), sand = 'calc(var(--s) * .16)', rad = 'calc(var(--s) * .32)';
      el.style.setProperty('--st', t ? sand : '0px'); el.style.setProperty('--sr', r ? sand : '0px');
      el.style.setProperty('--sb', b ? sand : '0px'); el.style.setProperty('--sl', l ? sand : '0px');
      el.style.setProperty('--rtl', t && l ? rad : '0px'); el.style.setProperty('--rtr', t && r ? rad : '0px');
      el.style.setProperty('--rbr', b && r ? rad : '0px'); el.style.setProperty('--rbl', b && l ? rad : '0px');
      // внутренние углы: обе стороны — вода, а по диагонали суша → песчаный «уголок», чтобы берег не обрывался
      const inner = 'calc(var(--s) * .16)';
      el.style.setProperty('--itl', !t && !l && land(-1, -1) ? inner : '0px'); el.style.setProperty('--itr', !t && !r && land(1, -1) ? inner : '0px');
      el.style.setProperty('--ibr', !b && !r && land(1, 1) ? inner : '0px'); el.style.setProperty('--ibl', !b && !l && land(-1, 1) ? inner : '0px');
    } el.style.opacity = ''; el.style.transform = '';
    const left = v !== 0 && warnRing.has(r) ? warnRing.get(r) : 0;
    el.classList.toggle('warn', left > 0); el.classList.toggle('soon', left > 0 && left <= 1);
    let cnt = el.querySelector('.cnt');
    if (left > 0) { if (!cnt) { cnt = document.createElement('span'); cnt.className = 'cnt'; el.appendChild(cnt); } if (cnt.textContent !== String(left)) { cnt.textContent = left; cnt.animate([{ transform: 'scale(1.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }], { duration: 262, delay: (x + y) * 8, fill: 'backwards' }); } }
    else if (cnt) cnt.remove();
  }
  const ids = new Set(S.pieces.map(o => o.id));
  for (const pc of S.pieces) updPiece(pcs.get(pc.id) || makePiece(pc), pc);
  for (const [id, o] of pcs) if (!ids.has(id)) { o.el.remove(); pcs.delete(id); }
  const wids = new Set(S.pawns.map(w => w.id));
  for (const w of S.pawns) updPawn(pws.get(w.id) || makePawn(w), w);
  for (const [id, o] of pws) if (!wids.has(id)) { o.el.remove(); pws.delete(id); }
  const lids = new Set((S.walls || []).map(w => w.id));
  for (const w of S.walls || []) updWall(wls.get(w.id) || makeWall(w), w);
  for (const [id, o] of wls) if (!lids.has(id)) { o.el.remove(); wls.delete(id); }
  const sids = new Set((S.structs || []).map(w => w.id));
  for (const w of S.structs || []) updStruct(sts.get(w.id) || makeStruct(w), w);
  for (const [id, o] of sts) if (!sids.has(id)) { o.el.remove(); sts.delete(id); }
  for (const c of S.cities || []) updCity(cts.get(c.id) || makeCity(c), c);
  for (const [id, o] of cts) if (!(S.cities || []).some(c => c.id === id) && !o.dying) { o.el.remove(); cts.delete(id); }
  const bids = new Set((S.boats || []).map(b => b.id));
  for (const b of S.boats || []) updBoat(bts.get(b.id) || makeBoat(b), b);
  for (const [id, o] of bts) if (!bids.has(id)) { o.el.remove(); bts.delete(id); }
  renderWrecks();
  renderCrates();
  renderRepairs();
  renderParas();
  renderFort();
  renderChaos();
  renderDecor();
  renderScorch();
  if (sel && !selObj()) sel = null;
  if (mode !== 'move') for (const o of [...pcs.values(), ...pws.values()]) o.el.classList.remove('lift');
  if (mode && mode !== 'ignite' && !canAct() && !((mode === 'move' || mode === 'buy' || BUILD_MODES.includes(mode)) && canPlan())) setMode(null);
  if (premove && !canPlan() && !canAct()) premove = null;
  refreshTurnMarks();
  updateView();
  renderHl(); renderHints(); renderCards(); renderPanel(); renderPlayersTab();
  $('phRound').textContent = S.over ? '' : `Круг ${S.round}`;
}
function renderScorch() {
  const L = $('layerScorch'), have = new Map([...L.children].map(d => [d.dataset.k, d]));
  for (const c of S.scorch || []) {
    const k = c.x + ',' + c.y; let d = have.get(k);
    if (!d) d = addScorch(c.x, c.y); have.delete(k);
    d.style.opacity = Math.max(0.35, Math.min(1, (c.until - S.round) / (S.cfg.scorchRounds || 3)));
  }
  for (const d of have.values()) d.animate([{ opacity: d.style.opacity }, { opacity: 0 }], { duration: 450 }).finished.then(() => d.remove());
}
function addScorch(x, y) {
  const L = $('layerScorch'), k = x + ',' + y;
  let d = L.querySelector(`[data-k="${k}"]`);
  if (d) return d;
  d = document.createElement('div'); d.className = 'scorch'; d.dataset.k = k;
  const r = ((x * 73 + y * 151) % 360), sc = 0.85 + ((x * 31 + y * 17) % 30) / 100;
  d.style.transform = T(x, y); d.style.setProperty('--r', r + 'deg'); d.style.setProperty('--sc', sc);
  L.appendChild(d); return d;
}
function refreshTurnMarks() {
  const cur = S && running ? E.currentId(S) : null;
  for (const o of pcs.values()) { o.el.classList.toggle('turn', o.owner === cur && o.kind === 0); o.el.classList.toggle('canact', o.owner === me && canAct()); }
  for (const o of pws.values()) o.el.classList.toggle('canact', canAct() && o.owner === me);
}

// ======================= ПОДСВЕТКА И ПОДСКАЗКИ =======================
let lastSqs = [];
function renderHl() {
  const L = $('layerHl'); L.innerHTML = '';
  const add = (x, y, cls) => { const d = document.createElement('div'); d.className = 'hl ' + cls; d.style.transform = T(x, y); L.appendChild(d); return d; };
  const last = S && S.log.length ? S.log.filter(l => l.kind !== 'kill').slice(-1)[0] : null;
  lastSqs = last ? last.sqs : [];
  const lastBrill = !!last && /!!/.test(last.san);
  for (const [x, y] of lastSqs) add(x, y, lastBrill ? 'brill' : 'last');
  if (S) for (const o of S.pieces) if (o.brilliant && !(lastBrill && lastSqs.some(([x, y]) => x === o.x && y === o.y))) add(o.x, o.y, 'brill');
  if (S) for (const st of S.strikes || []) for (const [x, y] of E.strikeArea(S, st.x, st.y, st.mortar)) add(x, y, 'strike' + (x === st.x && y === st.y ? ' tgt' : '') + (st.owner === me ? ' own' : ''));
  if (S && !S.over) for (const k of E.kingsInCheck(S)) add(k.x, k.y, 'check');
  const sp = selObj();
  if (mode === 'move' && sp) add(sp.x, sp.y, canAct() ? 'sel' : 'premove');
  if (premove && S) {
    if (premove.t === 'buy') { const g = add(premove.x, premove.y, 'premove ghost'); g.innerHTML = pieceSVG(PIECE_KEYS[premove.kind], myP()?.color || '#fff'); }
    else if (premove.t === 'build') { const g = add(premove.x, premove.y, 'premove ghost'); g.innerHTML = pieceSVG(BUILD_IMG[premove.type], myP()?.color || '#fff'); }
    else {
      const o = S.pieces.find(q => q.id === premove.id);
      if (o) { add(o.x, o.y, 'premove'); const g = add(premove.x, premove.y, 'premove ghost'); g.innerHTML = pieceSVG(PIECE_KEYS[o.kind], myP()?.color || '#fff'); }
    }
  }
  if ((mode === 'buy') && myP()?.king) { const k = E.kingOf(S, me); if (k) add(k.x, k.y, 'sel'); }
  if (mode === 'boatmove') { const b = (S.boats || []).find(q => q.id === sel); if (b) add(b.x, b.y, 'sel'); }
  if (mode === 'drive' || mode === 'carout') { const c = S.structs.find(q => q.id === sel); if (c) add(c.x, c.y, 'sel'); }
  if (mode === 'scan') { const si = S.structs.find(o => o.id === sel); if (si) add(si.x, si.y, 'sel'); for (const [x, y] of scanSel) add(x, y, 'scansel'); }
  if (mode === 'aim') { const si = S.structs.find(o => o.id === sel); if (si) add(si.x, si.y, 'sel'); if (aimAt) { const R = si && si.type === 'layer' ? S.cfg.layerArea : 0; const area = R ? [] : E.strikeArea(S, aimAt[0], aimAt[1], si && si.type === 'mortar'); for (let dy = -R; dy <= R && R; dy++) for (let dx = -R; dx <= R; dx++) if (aimAt[0] + dx >= 0 && aimAt[1] + dy >= 0 && aimAt[0] + dx < N && aimAt[1] + dy < N) area.push([aimAt[0] + dx, aimAt[1] + dy]); for (const [x, y] of area) add(x, y, 'aimprev' + (R ? ' layerprev' : '') + (x === aimAt[0] && y === aimAt[1] ? ' tgt' : '')); } }
}
function enemyAttackSet() {
  const set = new Set();
  for (const o of S.pieces) if (o.owner !== me) for (const [x, y] of E.legalMoves(S, o)) set.add(x + ',' + y);
  return set;
}
let hintsKey = '';
function renderHints() {
  const real = $('layerHint');
  if (!S || !mode) { real.innerHTML = ''; hintsKey = ''; return; }
  const L = document.createDocumentFragment(), sig = [];
  const add = (x, y, cls, i) => { const d = document.createElement('div'); d.className = 'hint ' + cls; d.style.transform = T(x, y); d.style.animationDelay = (i * 12) + 'ms'; d.dataset.x = x; d.dataset.y = y; L.appendChild(d); sig.push(x + ',' + y + ',' + cls); return d; };
  buildHints(add);
  // те же подсказки, что уже на доске, — не перерисовываем (иначе анимация появления мигает при каждом обновлении состояния)
  const key = mode + '|' + sig.join(';');
  if (key === hintsKey && real.childElementCount === sig.length) return;
  hintsKey = key; real.innerHTML = ''; real.appendChild(L);
}
function buildHints(add) {
  if (mode === 'move') {
    const pc = selObj(); if (!pc) return;
    const mv = selMoves().sort((a, b) => Math.hypot(a[0] - pc.x, a[1] - pc.y) - Math.hypot(b[0] - pc.x, b[1] - pc.y));
    const kd = pc.kind === 0 ? kingDanger(pc) : null;
    mv.forEach(([x, y, cap], i) => {
      const t = cap && E.pieceAt(S, x, y);
      if (cap && S.together && E.shieldBlocks(E.zombieAt(S, x, y), pc.x, pc.y)) { add(x, y, 'blocked', i).onclick = () => { play('illegal'); toast('Щит: бей сбоку или сзади', 'warn'); }; return; }
      add(x, y, (!canAct() ? 'pre' + (t && t.owner !== me ? ' precap' : '') : cap ? 'cap' + (t && t.kind === 0 ? ' danger' : '') : '') + (kd && kd.has(x + ',' + y) ? ' kdanger' : ''), i).onclick = () => doMove(sel, x, y);
    });
  } else if (mode === 'buy') {
    E.buyTargets(S, me).forEach(([x, y], i) => add(x, y, canAct() ? 'spawn' : 'spawn pre', i).onclick = () => buyAt(buyKind, x, y));
  } else if (mode === 'boatmove') {
    const b = (S.boats || []).find(q => q.id === sel); if (!b) return;
    E.boatMoves(S, b).forEach(([x, y], i) => add(x, y, 'boat', i).onclick = () => sendAct({ type: 'boat_move', boat: b.id, x, y }));
  } else if (BUILD_MODES.includes(mode)) {
    const t = mode;
    E.targetsFor(S, me, t).forEach(([x, y], i) => add(x, y, canAct() ? 'build' : 'build pre', i).onclick = () => canAct() ? sendAct({ type: t, x, y }) : planBuild(t, x, y));
  } else if (mode === 'para') {   // десант: точка, вокруг которой 3×3 хватит места
    const need = PARA.kinds.length;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (S.cells[y * N + x] && E.paraSpots(S, x, y).length >= need) add(x, y, 'para').onclick = () => { sendAct({ type: 'para', sat: sel, x, y, kinds: PARA.kinds }); setMode(null); };
  } else if (mode === 'drive') {
    const c = S.structs.find(o => o.id === sel); if (!c) return;
    E.carMoves(S, c).forEach(([x, y], i) => add(x, y, 'build', i).onclick = () => { sendAct({ type: 'drive', car: c.id, x, y }); setMode(null); });
  } else if (mode === 'carout') {
    const c = S.structs.find(o => o.id === sel); if (!c) return;
    [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]].map(([dx, dy]) => [c.x + dx, c.y + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < N && y < N && S.cells[y * N + x] === 1 && !E.pieceAt(S, x, y) && !E.structAt(S, x, y) && !E.monsterAt(S, x, y) && !E.pawnAt(S, x, y) && !(S.drops || []).some(d => d.x === x && d.y === y))
      .forEach(([x, y], i) => add(x, y, 'spawn', i).onclick = () => { sendAct({ type: 'car_out', car: c.id, x, y }); setMode(null); });
  } else if (mode === 'ignite') {   // админ: поджечь куст
    (S.grass || []).filter(i => S.cells[i]).forEach((i, k) => add(i % N, (i / N) | 0, 'ignite', k).onclick = () => { send({ t: 'admin', op: 'ignite', arg: `${i % N},${(i / N) | 0}` }); setMode(null); });
  } else if (mode === 'scan') {   // спутник: выбор до 3 соседних клеток кустов
    const cand = scanCands();
    cand.forEach(([x, y], i) => add(x, y, 'scan', i).onclick = () => {
      scanSel.push([x, y]); play('sat-ping', 0.35);
      if (scanSel.length >= 3 || !scanCands().length) { const cells = scanSel, sid = sel; setMode(null); sendAct({ type: 'scan', sat: sid, cells }); }
      else { renderHl(); renderHints(); }
    });
  } else if (mode === 'aim') {
    const si = S.structs.find(o => o.id === sel); if (!si) return;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!S.cells[y * N + x] || !E.inRange(S, si, x, y)) continue;
      const d = add(x, y, 'range', 0);
      d.onpointerenter = () => { aimAt = [x, y]; renderHl(); };
      d.onclick = () => { aimAt = null; sendAct({ type: 'launch', silo: si.id, x, y }); };
    }
  }
}
let scanSel = [];
function scanCands() {
  const live = (S.grass || []).filter(i => S.cells[i]).map(i => [i % N, (i / N) | 0]);
  return live.filter(([x, y]) => !scanSel.some(c => c[0] === x && c[1] === y) && (!scanSel.length || scanSel.some(c => Math.max(Math.abs(c[0] - x), Math.abs(c[1] - y)) === 1)));
}
function setMode(m, opt) {
  closePop();
  mode = m;
  document.body.classList.toggle('aiming', m === 'aim');
  if (m !== 'move') { sel = null; for (const o of [...pcs.values(), ...pws.values()]) o.el.classList.remove('lift'); }
  void 0;
  aimAt = null;
  if (m === 'aim' || m === 'boatmove' || m === 'scan' || m === 'para') sel = opt;
  scanSel = [];
  if (m === 'buy') buyKind = opt;
  if (m === 'move') { sel = opt; for (const [id, o] of pcs) o.el.classList.toggle('lift', id === opt.id); }
  renderHl(); renderHints(); renderPanel();
}

// ======================= АДМИН-ПАНЕЛЬ (только хозяин) =======================
function openAdmin() {
  if (!S || room.hostId !== me) return;
  const alive = S.players.filter(p => p.alive);
  const B = (op, arg, label, cls = 'gray') => `<button class="btn ${cls} sm" data-op="${op}" data-arg="${arg ?? ''}">${label}</button>`;
  modal(`<div class="mhead"><h2>Админ</h2></div>
    <div class="mbody adm">
      <div class="admrow"><select id="admWho">${alive.map(p => `<option value="${p.id}" ${p.id === me ? 'selected' : ''}>${esc(p.name)}${p.id === me ? ' (ты)' : ''}</option>`).join('')}</select></div>
      <h4>Монеты</h4><div class="admrow">${[10, 50, 100, 500, 1000].map(n => `<button class="btn gray sm" data-give="${n}">+${n}</button>`).join('')}<button class="btn gray sm" data-give="-50">−50</button></div>
      <h4>Фигура</h4><div class="admrow">${[5, 1, 2, 3, 4].map(k => B('piece', k, `<span class="admpc">${pieceSVG(PIECE_KEYS[k], '#eee')}</span>`)).join('')}</div>
      <h4>Карта</h4><div class="admrow"><select id="admCard">${Object.entries(E.CARDS).sort((x, y) => x[1].r - y[1].r).map(([k, c]) => `<option value="${k}">${'◆'.repeat(c.r)} ${esc(c.name)}</option>`).join('')}</select><button class="btn green sm" id="admCardGo">Дать</button>${B('card', 'random', '🎲')}</div>
      <h4>События</h4><div class="admrow">${S && S.together ? B('parts', '', '⚙ +5 деталей') + B('nest', '', '🪺 Гнездо') + B('evac', '', '🚁 Эвакуация') : ''}${B('airdrop', '', '📦 Аирдроп')}${B('chinook', '', '🚁 Чинук')}${B('unlock', '', '🔓 Открыть ящики')}${B('zombies', '', '🧟 Зомби')}${B('clearmon', '', '🧹 Убрать монстров')}${B('reveal', '', '🌿 Убрать кусты')}<button class="btn gray sm" id="admIgnite">🔥 Поджечь куст</button></div>
      <h4>Хаос</h4><div class="admrow">${Object.entries(E.CHAOS_NAMES).map(([k, n]) => B('chaos', k, n)).join('')}</div>
      <h4>Тест</h4><div class="admrow"><button class="btn gray sm" id="admFork">♞ Вилка</button><button class="btn gray sm" id="admReload">🚀 Перезарядка</button></div>
    </div>
    <div class="mfoot"><button class="btn gray" id="admClose">Закрыть</button></div>`);
  const who = () => $('admWho').value;
  const stay = { piece: 1, card: 1 };
  document.querySelectorAll('[data-give]').forEach(b => b.onclick = () => send({ t: 'admin', op: 'coins', id: who(), amount: +b.dataset.give }));
  document.querySelectorAll('[data-op]').forEach(b => b.onclick = () => { send({ t: 'admin', op: b.dataset.op, arg: b.dataset.arg, id: who() }); if (!stay[b.dataset.op]) closeModal(); });
  $('admCardGo').onclick = () => send({ t: 'admin', op: 'card', arg: $('admCard').value, id: who() });
  $('admIgnite').onclick = () => { closeModal(); setMode('ignite'); toast('Выбери куст'); };
  $('admFork').onclick = () => { send({ t: 'admin', op: 'fork' }); closeModal(); };
  $('admReload').onclick = () => { send({ t: 'admin', op: 'reload' }); closeModal(); };
  $('admClose').onclick = closeModal;
}
document.addEventListener('keydown', e => { if (e.ctrlKey && e.shiftKey && (e.key === 'A' || e.key === 'Ф')) { e.preventDefault(); openAdmin(); } });

// ======================= ПТИЦЫ =======================
const BIRD = '<svg viewBox="0 0 48 24"><path class="wing" d="M24 13 C19 3 10 1 1 5 C9 6 15 10 21 16 Z M24 13 C29 3 38 1 47 5 C39 6 33 10 27 16 Z" fill="#26241f"/><path d="M24 9 C26 9 27 12 26.5 16 L24 21 L21.5 16 C21 12 22 9 24 9 Z" fill="#26241f"/></svg>';
function flock() {
  const wrap = $('board'); if (!wrap || document.hidden || $('room').classList.contains('hidden')) return;
  const W = wrap.clientWidth, H = wrap.clientHeight; if (!W) return;
  const n = 2 + Math.floor(Math.random() * 4), size = Math.max(30, s * 1.15);
  // случайное направление через доску
  const a = Math.random() * Math.PI * 2, cx = W / 2, cy = H / 2, R = Math.hypot(W, H) / 2 + size * 2;
  const from = [cx - Math.cos(a) * R, cy - Math.sin(a) * R + (Math.random() - 0.5) * H * 0.5], to = [cx + Math.cos(a) * R, cy + Math.sin(a) * R + (Math.random() - 0.5) * H * 0.5];
  const ang = Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI + 90;
  const dur = 9000 + Math.random() * 5000;
  setTimeout(gullCry, 1200 + Math.random() * 1500);
  for (let i = 0; i < n; i++) {
    const off = [(-i) * size * 0.9 * Math.cos(a) + (i % 2 ? 1 : -1) * size * 0.8 * Math.ceil(i / 2) * Math.sin(a), (-i) * size * 0.9 * Math.sin(a) - (i % 2 ? 1 : -1) * size * 0.8 * Math.ceil(i / 2) * Math.cos(a)];
    const sc = 0.8 + Math.random() * 0.35, delay = Math.random() * 300;
    for (const shadow of [true, false]) {
      const b = document.createElement('div'); b.className = 'bird' + (shadow ? ' shadow' : '');
      b.innerHTML = BIRD; b.style.width = size * sc + 'px'; b.style.height = size * sc / 2 + 'px';
      b.querySelector('.wing').style.animationDuration = (420 + Math.random() * 160) + 'ms';
      const sx = shadow ? size * 1.4 : 0, sy = shadow ? size * 2.2 : 0;
      const kf = []; for (let k = 0; k <= 10; k++) { const t = k / 10, x = from[0] + (to[0] - from[0]) * t + off[0] + sx, y = from[1] + (to[1] - from[1]) * t + off[1] + sy + Math.sin(t * Math.PI * 3 + i) * size * 0.25; kf.push({ transform: `translate(${x}px,${y}px) rotate(${ang}deg)` }); }
      wrap.appendChild(b);
      b.animate(kf, { duration: dur, delay, easing: 'linear', fill: 'both' }).finished.then(() => b.remove());
    }
  }
}
(function birdsLoop() { setTimeout(() => { flock(); birdsLoop(); }, 30000 + Math.random() * 40000); })();
setTimeout(flock, 6000);
window.flyBirds = flock;   // можно вызвать из консоли браузера

// ======================= МЕТКИ (правая кнопка) =======================
function renderMarks(m) {
  const L = $('layerMark'); L.innerHTML = '';
  for (const k of marks) {
    const d = document.createElement('div'); d.className = 'mk';
    d.style.setProperty('--tr', T(k.x, k.y)); d.style.transform = T(k.x, k.y);
    if (!(m && m.x === k.x && m.y === k.y)) d.style.animation = 'none';
    L.appendChild(d);
  }
}
// ---------- кнопка «i»: краткая справка по объекту под мышью ----------
function infoFor(x, y) {
  const c = S.cfg, own = id => id == null ? '' : id === me ? 'твоя' : (E.player(S, id)?.name || '');
  const pc = S.pieces.find(o => o.x === x && o.y === y);
  if (pc) return { t: E.PIECE_NAMES[pc.kind], o: own(pc.owner), l: [
    ['1 клетка в любую сторону. Взяли — ты выбыл. Рядом можно строить', 'Буквой «Г», перепрыгивает. Строить рядом нельзя', 'По диагонали сколько угодно. Строить рядом нельзя', 'По прямой сколько угодно. Рядом можно строить и ставить мины', 'В любую сторону сколько угодно. Рядом можно строить', 'Вперёд на 1–2; первым ходом выбирает сторону. Бьёт по диагонали вперёд'][pc.kind],
    pc.kind ? `Цена ${c.buy[pc.kind]}, за взятие — половина` : 'За взятие — половина монет хозяина'] };
  const m = (S.monsters || []).find(o => o.x === x && o.y === y);
  if (m && m.kind === 'pea') return { t: 'Горохострел', o: own(m.owner), l: ['Каждый круг стреляет по горизонтали: первый враг оглушён и отброшен', `Взять — +${c.peaReward}`] };
  if (m && m.kind === 'creeper') return { t: 'Крипер', o: own(m.owner), l: ['Идёт к ближайшему врагу и взрывает его и 3 случайные клетки вокруг. Возьмёшь — взорвётся вместе со взявшим'] };
  if (m && m.kind === 'wolf') return { t: 'Волк', o: own(m.owner), l: ['Охраняет короля, кусает врагов рядом. Король может поменяться с ним местами', `Взять — +${c.wolfReward}`] };
  if (m && m.kind === 'zombie' && m.zt) return { t: E.ZT_NAMES[m.zt], l: [...E.ZT_INFO[m.zt], `Жизней: ${m.hp}`] };
  if (m) return { t: { zombie: 'Зомби', boar: 'Дикий кабан', bear: 'Медведь', snail: 'Улитка-убийца', scp: 'SCP-096' }[m.kind] || 'Чудовище', l: [
    { zombie: `Идёт к ближайшей фигуре и кусает; укушенная встаёт зомби. Взять фигурой — +${c.zombieReward}`, boar: `Бродит, от фигур убегает. Взять — +${c.boarReward}`, bear: `Идёт к слабейшей фигуре: 50% задерёт, иначе убежит. Короля не трогает. Взять — +${c.bearReward}`, snail: 'Ползёт к жертве и съедает её. Неуязвима', scp: 'Кто на него «посмотрит» — за тем бежит и разрывает. Неуязвим' }[m.kind] || ''] };
  if (S.together && S.fort && S.fort.x === x && S.fort.y === y) return { t: 'Крепость', l: [`Прочность ${S.fort.hp}/${S.fort.max}. Пока она стоит и жив хоть один король, вы в игре`] };
  const st = (S.structs || []).find(o => o.x === x && o.y === y);
  if (st && st.type === 'car') return { t: E.CAR_NAMES[st.car] + (st.broken ? ' (сломан)' : ''), l: [E.CAR_TEXT[st.car], st.broken ? `Починить: своя фигура вплотную и ${c.carParts[st.car]} детали` : `Прочность ${c.carHp[st.car] - (st.dmg || 0)}/${c.carHp[st.car]} · топливо ${st.fuel}/${c.carFuel}`, 'Нажми на машину, чтобы починить, сесть, ехать или заправить'] };
  if (st) return { t: E.STRUCT[st.type]?.name || st.type, o: own(st.owner), l: [{
    silo: `Залп ${c.salvo} ракет в квадрат 3×3 до ${c.siloRange} клеток; перезарядка ${c.siloCooldown} хода`,
    mortar: `1 снаряд в любую клетку, крест из 5; перезарядка ${c.mortarCooldown} ход`,
    layer: `Сразу 4 мины в квадрат 5×5 до ${c.siloRange} клеток, одна — с флажком; перезарядка ${c.layerCooldown} хода`,
    aa: 'Зона 5×5: сбивает ракеты (кубик), снаряды гранатомёта и вертолёт',
    bag: 'Король погиб — воскреснет тут, но монеты уйдут убийце',
    house: `+${c.housePawns} к лимиту ферм`,
    tower: 'Зона-ромб на 2 клетки: метка врагу, через ход — 3 стрелы. Одна цель за ход',
    lab: 'Исследования: амфибии, артиллерия, удобрения, академия',
    barracks: `Раз в ${c.barracksEvery} хода бесплатно даёт коня или слона`,
    mine: 'Невидима врагам. Встал на неё — взрыв',
    turret: `Сама стреляет каждый круг по зомби в ${c.turretRadius} клетках`,
    mg: `Очередь на ${c.mgRange} клеток, до ${c.mgHits} зомби. Нужна своя фигура вплотную. Нажми — повернуть`,
    flamer: `Пламя на ${c.flamerRange} клетки вперёд раз в круг. Щит не спасает, толстяк сгорает целиком. Нажми — повернуть`,
    wire: `Зомби, вошедший сюда, застревает на круг. Выдерживает ${c.wireHp} зомби`,
    depot: 'Турели, пулемёты и огнемёты в 2 клетках получают по патрону за круг',
    forge: `Своя фигура вплотную получает броню: держит один укус. Стоит ${c.armorParts} деталь`,
    boat: 'Ходит по воде на 1; везёт фигуру. На рыбной точке +' + c.fishIncome,
    sat: 'Нажми — просвет 3 кустов или вызов десанта (тратит ход)',
  }[st.type] || '', st.up && E.UPGRADES[st.type] ? `Улучшение: ${E.UPGRADES[st.type][st.up][0]} — ${E.UPGRADES[st.type][st.up][1]}` : '', st.ammo != null ? `Патроны: ${st.ammo}/${c.ztAmmo}` : '', S.together ? '' : `Взять — +${Math.floor(c[E.STRUCT[st.type]?.cost] / 2) || 0}`] };
  const bt = (S.boats || []).find(o => o.x === x && o.y === y);
  if (bt) return { t: 'Рыбацкое судно', o: own(bt.owner), l: [`Ходит по воде на 1, везёт фигуру. На рыбной точке 🐟 +${c.fishIncome} за ход`] };
  const fm = (S.pawns || []).find(o => o.x === x && o.y === y);
  if (fm) return { t: `Ферма, ур. ${fm.level}`, o: own(fm.owner), l: [`+${E.pawnIncomeOf(S, fm)} монет за ход. Нажми — улучшить`, `Взять — +${c.pawnReward}`] };
  const ct = (S.cities || []).find(o => o.x === x && o.y === y);
  if (ct) return ct.kind === 'quarry' ? { t: 'Шахта', o: own(ct.owner), l: [`Зона 3×3: у кого больше фигур — +${c.quarryIncome} за ход, поровну — ничья`] } : { t: 'Город', o: own(ct.owner), l: [`Зона ${2 * c.cityRadius + 1}×${2 * c.cityRadius + 1}: у кого больше фигур — +${c.cityIncome} за ход, поровну — ничей. Сюда падают аирдропы`] };
  const cr = (S.drops || []).find(o => o.x === x && o.y === y);
  if (cr) return { t: cr.half ? 'Ящик (половина)' : 'Аирдроп', l: ['Встань фигурой — монеты и случайная фигура'] };
  const wl = (S.walls || []).find(o => o.x === x && o.y === y);
  if (wl) return { t: 'Стена', o: own(wl.owner), l: ['Препятствие. Ломается ударом'] };
  if ((S.bananas || []).some(b => b.x === x && b.y === y)) return { t: 'Банановая кожура', o: 'твоя', l: ['Враг, вставший сюда, скользит ещё на 2 клетки'] };
  if ((S.portals || []).some(po => (po.a[0] === x && po.a[1] === y) || (po.b[0] === x && po.b[1] === y))) return { t: 'Портал', l: ['Вставшая сюда фигура выходит из второго портала'] };
  if ((S.holes || []).some(h => h.x === x && h.y === y)) return { t: 'Чёрная дыра', l: ['Тянет всё в радиусе 2 к центру; центр провалится'] };
  if ((S.bush || []).includes(y * N + x)) return { t: 'Заросли', l: ['Раз в 2 круга захватывают соседние клетки. Выжигаются взрывами'] };
  if ((S.fish || []).some(([a, b]) => a === x && b === y)) return { t: 'Рыбная точка', l: [`Судно здесь — +${c.fishIncome} за ход`] };
  return null;
}
/** Справка по пункту меню покупок. */
function shopInfoFor(key) {
  const c = S.cfg;
  if (key[0] === 'p' && key.length === 2) { const k = +key[1]; return { t: E.PIECE_NAMES[k], l: [['', 'Буквой «Г», перепрыгивает. Строить рядом нельзя', 'По диагонали сколько угодно. Строить рядом нельзя', 'По прямой сколько угодно. Рядом можно строить и ставить мины', 'В любую сторону сколько угодно. Рядом можно строить', 'Вперёд на 1–2; первым ходом выбирает сторону. Бьёт по диагонали вперёд'][k], `Появляется рядом с королём. Цена ${c.buy[k]}, за взятие — половина`] }; }
  const T = {
    farm: ['Ферма', `Ставится рядом с королём. +${c.pawnIncome[0]}…+${c.pawnIncome[c.pawnIncome.length - 1]} монет за ход, улучшается кликом`],
    house: ['Дом', `+${c.housePawns} к лимиту ферм`],
    silo: ['Ракетная станция', `Залп ${c.salvo} ракет в квадрат 3×3 до ${c.siloRange} клеток; перезарядка ${c.siloCooldown} хода`],
    mortar: ['Гранатомёт', `1 снаряд в любую клетку, крест из 5; перезарядка ${c.mortarCooldown} ход`],
    layer: ['Миномёт', `Сразу 4 мины в квадрат 5×5 до ${c.siloRange} клеток, одна — с флажком (её видят все); перезарядка ${c.layerCooldown} хода`],
    aa: ['Пушка ПВО', 'Зона 5×5: сбивает ракеты (кубик), снаряды гранатомёта и вертолёт'],
    bag: ['Спальный мешок', 'Король погиб — воскреснет тут, но монеты уйдут убийце'],
    tower: ['Сторожевая башня', 'Зона-ромб на 2 клетки: метка врагу, через ход — 3 стрелы. Одна цель за ход'],
    lab: ['Лаборатория', 'Исследования: амфибии, артиллерия, удобрения, академия'],
    barracks: ['Казарма', `Раз в ${c.barracksEvery} хода бесплатно даёт коня или слона`],
    mine: ['Мина', 'Невидима врагам. Встал на неё — взрыв. Ставится у короля или ладьи'],
    boat: ['Рыбацкое судно', `Ходит по воде на 1, везёт фигуру. На рыбной точке +${c.fishIncome} за ход`],
    flamer: ['Огнемёт', `Пламя на ${c.flamerRange} клетки вперёд раз в круг, без стрелка. Щит не спасает. ${c.ztAmmo} залпов, каждый следующий на ${c.flamerStep} дороже`],
    wire: ['Колючая проволока', `Зомби заходит на неё и застревает на круг. Выдерживает ${c.wireHp} зомби. Фигуры через неё не ходят`],
    depot: ['Склад патронов', 'Турели, пулемёты и огнемёты в 2 клетках получают по патрону каждый круг'],
    forge: ['Кузница', `Нажми на кузницу: своя фигура вплотную получает броню за ${c.armorParts} деталь. Броня держит один укус`],
    turret: ['Турель', `Сама стреляет по зомби в ${c.turretRadius} клетках раз в круг. ${c.ztAmmo} патронов, перезарядка — своя фигура вплотную и ${c.ztReloadCost} монет. Каждая следующая на ${c.turretStep} дороже`],
    mg: ['Пулемёт Браунинга', `Очередь на ${c.mgRange} клеток, до ${c.mgHits} зомби. Стреляет, пока своя фигура вплотную. ${c.ztAmmo} очередей, потом перезарядка. Нажми на него, чтобы повернуть`],
    sat: ['Спутник 5G', 'Нажми на спутник и выбери 3 соседних куста: до твоего следующего хода видно всё, что в них, а один куст выгорит. Тратит ход'],
  }[key];
  if (S.together && key === 'farm') T.farm[1] = `Ставится рядом с королём, ладьёй или ферзём. +${c.pawnIncome[0]}…+${c.pawnIncome[c.pawnIncome.length - 1]} монет за ход, улучшается кликом`;
  return T ? { t: T[0], l: [T[1], key === 'farm' ? '' : 'Строят рядом с королём, ладьёй или ферзём'] } : null;
}
function showShopInfo(key, anchor) {
  const inf = shopInfoFor(key); if (!inf) return;
  let p = $('shopInfo'); if (!p) { p = document.createElement('div'); p.id = 'shopInfo'; p.className = 'infopop fixed'; document.body.appendChild(p); p.addEventListener('pointerdown', e => e.stopPropagation()); }
  if (!p.classList.contains('hidden') && p.dataset.key === key) { p.classList.add('hidden'); return; }
  p.dataset.key = key;
  p.innerHTML = `<b>${esc(inf.t)}</b>${inf.l.filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}`;
  p.classList.remove('hidden');
  const r = anchor.closest('button').getBoundingClientRect();
  p.style.left = Math.max(6, r.left - p.offsetWidth - 8) + 'px'; p.style.top = Math.max(6, Math.min(r.top, innerHeight - p.offsetHeight - 6)) + 'px';
}
document.addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#shopInfo,.sinfo')) $('shopInfo')?.classList.add('hidden'); });
let infoCell = null;
function infoBtn() { let b = $('infoBtn'); if (!b) { b = document.createElement('button'); b.id = 'infoBtn'; b.className = 'infobtn hidden'; b.textContent = 'i'; b.title = 'Что это?'; $('board').appendChild(b);
  b.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); });
  b.addEventListener('click', e => { e.stopPropagation(); if (infoCell) showInfo(...infoCell); }); } return b; }
function placeAtCell(el, x, y, dx, dy) { const br = $('board').getBoundingClientRect(), r = sqEl(x, y).getBoundingClientRect(); el.style.left = (r.left - br.left + r.width * dx) + 'px'; el.style.top = (r.top - br.top + r.height * dy) + 'px'; return r; }
function showInfo(x, y) {
  const inf = infoFor(x, y); if (!inf) return;
  let p = $('infoPop'); if (!p) { p = document.createElement('div'); p.id = 'infoPop'; p.className = 'infopop'; $('board').appendChild(p); p.addEventListener('pointerdown', e => e.stopPropagation()); }
  p.innerHTML = `<b>${esc(inf.t)}</b>${inf.o ? `<small>${esc(inf.o)}</small>` : ''}${inf.l.filter(Boolean).map(t => `<p>${esc(t)}</p>`).join('')}`;
  p.classList.remove('hidden');
  const br = $('board').getBoundingClientRect(), r = sqEl(x, y).getBoundingClientRect();
  let left = r.right - br.left + 6, top = r.top - br.top;
  if (left + 230 > br.width) left = r.left - br.left - 236;
  p.style.left = Math.max(4, left) + 'px'; p.style.top = Math.max(4, Math.min(top, br.height - p.offsetHeight - 4)) + 'px';
}
const hideInfo = () => { $('infoPop')?.classList.add('hidden'); };
$('board').addEventListener('pointermove', e => {
  return;   // справка переехала в меню покупок (кнопки «i»)
  const b = infoBtn();
  if (!S || drag || document.body.classList.contains('aiming')) { b.classList.add('hidden'); return; }
  const { gx, gy } = toGrid(e, $('board').getBoundingClientRect());
  if (gx < 0 || gy < 0 || gx >= N || gy >= N || !infoFor(gx, gy)) { b.classList.add('hidden'); infoCell = null; return; }
  if (!infoCell || infoCell[0] !== gx || infoCell[1] !== gy) { infoCell = [gx, gy]; placeAtCell(b, gx, gy, 0.98, 0.02); }
  b.classList.remove('hidden');
});
$('board').addEventListener('pointerleave', () => { $('infoBtn')?.classList.add('hidden'); infoCell = null; });
document.addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#infoPop,#infoBtn')) hideInfo(); });
$('board').addEventListener('contextmenu', e => {
  e.preventDefault();
  if (!S || !myP()?.alive) return;
  const { gx, gy } = toGrid(e, $('board').getBoundingClientRect());
  if (gx < 0 || gy < 0 || gx >= N || gy >= N) return;
  if ((e.shiftKey || e.altKey) && !S.together) { const k = gy * N + gx; if (myFlags.has(k)) myFlags.delete(k); else myFlags.add(k); play('move-self', 0.35); return renderSweep(); }
  send({ t: 'mark', x: gx, y: gy });
});
$('board').addEventListener('mousemove', e => {
  const tip = $('markTip');
  if (!S || !marks.length) { tip.classList.add('hidden'); return; }
  const rect = $('board').getBoundingClientRect(), { gx, gy } = toGrid(e, rect);
  const k = marks.find(o => o.x === gx && o.y === gy);
  if (!k) { tip.classList.add('hidden'); return; }
  tip.innerHTML = `<i style="background:${k.color}"></i>Отметил${k.id === me ? ' ты' : ': ' + esc(k.name)}`;
  tip.style.left = (e.clientX - rect.left + 14) + 'px'; tip.style.top = (e.clientY - rect.top + 14) + 'px';
  tip.classList.remove('hidden');
});
$('board').addEventListener('mouseleave', () => $('markTip').classList.add('hidden'));

// ======================= ВВОД =======================
let drag = null;
function onObjPointer(e) {
  const isPw = e.currentTarget.classList.contains('pw');
  const id = +(isPw ? e.currentTarget.dataset.id : e.currentTarget.dataset.pid);
  const o = (isPw ? pws : pcs).get(id);
  if (o && e.button === 0 && o.owner !== me && clickTarget(o.x, o.y)) { e.preventDefault(); e.stopPropagation(); return; }
  if (o && !isPw && o.owner !== me && canAct() && e.button === 0 && E.canGive(S, me, o.owner) && E.kingOf(S, o.owner)?.id === id) { e.preventDefault(); e.stopPropagation(); return showGivePop(o.owner); }
  if (!o || o.owner !== me || e.button !== 0 || !(canAct() || canPlan())) return;
  e.preventDefault(); e.stopPropagation();
  if (isPw) { if (canAct()) showPawnPop(id); return; }   // фермы не ходят — по клику улучшение
  if (premove && premove.t === (isPw ? 'pw' : 'pc') && premove.id === id) { premove = null; setMode(null); toast('Премув отменён'); return; }
  const rect = $('board').getBoundingClientRect();
  const key = { t: isPw ? 'pw' : 'pc', id };
  drag = { o, key, sx: e.clientX, sy: e.clientY, moved: false, wasSel: mode === 'move' && sel && sel.t === key.t && sel.id === id };
  if (!drag.wasSel) setMode('move', key);
  o.el.setPointerCapture(e.pointerId);
  o.el.onpointermove = ev => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(ev.clientX - drag.sx, ev.clientY - drag.sy) < 5) return;
    if (!drag.moved) closePop();
    drag.moved = true; o.el.classList.add('dragging');
    const { wx, wy, gx, gy } = toGrid(ev, rect);
    o.el.style.transform = `translate(${wx - s / 2}px,${wy - s / 2}px)`;
    for (const h of $('layerHint').children) h.classList.toggle('dragover', +h.dataset.x === gx && +h.dataset.y === gy);
  };
  const snapHome = (ev, illegal) => {
    // фигура всегда возвращается на свою клетку — мгновенно
    const pc = S && S.pieces.find(q => q.id === id);
    o.el.getAnimations().forEach(a => a.cancel());
    o.el.classList.remove('dragging');
    for (const h of $('layerHint').children) h.classList.remove('dragover');
    if (!pc) { o.el.remove(); pcs.delete(id); return; }
    o.el.style.transform = T(pc.x, pc.y); o.el.style.zIndex = 10 + pc.y * 2;
    if (illegal) { play('illegal'); if (canAct()) toast(pc.kind === 5 ? 'Пешка ходит вперёд, а бьёт по диагонали вперёд' : 'Так эта фигура не ходит', 'err'); }
  };
  o.el.onpointercancel = o.el.onlostpointercapture = () => { if (drag && drag.o === o) { drag = null; o.el.onpointermove = o.el.onpointerup = null; snapHome(null, false); } };
  o.el.onpointerup = ev => {
    o.el.onpointermove = o.el.onpointerup = o.el.onpointercancel = o.el.onlostpointercapture = null;
    const d = drag; drag = null;
    if (viewPending) setTimeout(() => updateView(), 50);
    o.el.classList.remove('dragging');
    if (!d) return snapHome(ev, false);
    if (!d.moved) { if (d.wasSel) setMode(null); return; }
    const { gx, gy } = toGrid(ev, rect);
    const pc = S && S.pieces.find(q => q.id === id && q.owner === me);
    if (!pc) return snapHome(ev, false);
    // ходы считаем по актуальному состоянию, даже если за время перетаскивания ход сменился
    const moves = canAct() ? E.legalMoves(S, pc) : canPlan() ? preMoves('pc', pc) : [];
    const ok = moves.some(([x, y]) => x === gx && y === gy);
    if (ok && !canAct()) { snapHome(ev, false); doMove(key, gx, gy); }
    else if (ok) { o.el.style.transform = T(gx, gy); o.el.style.zIndex = 10 + gy * 2; void o.el.offsetWidth; dropTo = { t: key.t, id, x: gx, y: gy }; doMove(key, gx, gy); }
    else {
      snapHome(ev, gx !== pc.x || gy !== pc.y);
      if (canAct() || canPlan()) setMode('move', key);   // выбор остаётся — можно сразу сходить снова
    }
  };
}
function onStructPointer(e) {
  const id = +e.currentTarget.dataset.sid, o = sts.get(id), st = S && S.structs.find(q => q.id === id);
  if (!o || !st || e.button !== 0) return;
  e.stopPropagation();
  if (st.owner !== me && clickTarget(st.x, st.y)) return;
  if (S.together && E.GUNS.includes(st.type) && canAct() && (isAlly(st.owner) || E.canReload(S, me, st))) { e.preventDefault(); return showGunPop(st); }
  if (S.together && st.type === 'car' && canAct()) { e.preventDefault(); return showCarPop(st); }
  if (S.together && st.type === 'forge' && canAct() && isAlly(st.owner)) { e.preventDefault(); return showForgePop(st); }
  if (S.together && st.type === 'mortar' && canAct() && st.owner === me && !st.up) { e.preventDefault(); return showMortarPop(st); }
  if (st.type === 'aa' || st.type === 'tower') { o.el.classList.add('showzone'); clearTimeout(o.zt); o.zt = setTimeout(() => o.el.classList.remove('showzone'), 1800); return; }
  if (st.owner !== me || !canAct()) return;
  if (st.type === 'mg') { e.preventDefault(); return showMgPop(st); }
  if (st.type === 'bank') { e.preventDefault(); return showBankPop(st); }
  if (st.type === 'lab') { e.preventDefault(); return showLabPop(st); }
  if (st.type === 'sat') { e.preventDefault(); if (mode === 'scan' || mode === 'para') return setMode(null); return showSatPop(st); }
  if (st.type !== 'silo' && st.type !== 'mortar' && st.type !== 'layer') return;
  e.preventDefault();
  onStructKey(st);
}
const DEP_ICON = { wood: '🪵', metal: '⛓', sulfur: '🜍' };
function showBankPop(bank) {
  const p = myP(); closePop();
  const pop = document.createElement('div'); pop.className = 'pop bankpop';
  const left = bank.dep ? Math.max(0, bank.dep.at - p.turns) : 0;
  pop.innerHTML = `<h5><i>${pieceSVG('bank', p.color)}</i>Банк</h5>` + (bank.dep
    ? `<p>Лежит вклад «${E.DEPOSIT_NAMES[bank.dep.kind]}»: ${bank.dep.cost} → <b style="color:#ffd34d">${bank.dep.pay}</b> монет через ${left} ${ru(left, 'ход', 'хода', 'ходов')}.</p><p class="mutedtxt">Если банк сломают, вклад заберёт враг.</p>`
    : `<p>Выбери вклад — вернётся с прибылью через ${S.cfg.depositTurns} хода. Вклад тратит ход.</p><div class="deps">${Object.entries(S.cfg.deposits).map(([k, [c, pay]]) => `<button class="dep-btn" data-k="${k}" ${p.blocks < c ? 'disabled' : ''}><span class="dep ${k}"></span><b>${E.DEPOSIT_NAMES[k]}</b><small>${c} → <em>${pay}</em> ${ic('brick')}</small></button>`).join('')}</div>`);
  pop.style.left = Math.min((bank.x + 1 - view.ox) * s * view.k, N * s - 260) + 'px'; pop.style.top = Math.max(0, (bank.y - view.oy) * s * view.k - 40) + 'px';
  $('boardWrap').appendChild(pop); popEl = pop;
  pop.querySelectorAll('[data-k]').forEach(b => b.onclick = () => sendAct({ type: 'deposit', bank: bank.id, kind: b.dataset.k }));
}
const TECH_ICON = Object.fromEntries(['amph', 'art', 'fert', 'acad'].map(k => [k, `<img class="techi" src="/pieces/tech-${k}.png" alt="">`]));
const TECH_SHORT = { amph: 'Сквозь воду', art: 'Ракеты +6 клеток и 5 шт., гранатомёт точнее', fert: '+1 монета с каждой фермы', acad: 'Казарма раз в 2 хода, шанс ладьи' };
// ---------- спутник 5G: меню (просвет кустов / десант) ----------
const PARA = { kinds: [] };
function showSatPop(sat, page) {
  if (!canAct()) return toast('Спутником можно пользоваться в свой ход');
  const p = myP(); closePop();
  const pop = document.createElement('div'); pop.className = 'pop labpop satpop';
  const c = S.cfg, flying = (S.paras || []).some(o => o.owner === me);
  if (page !== 'para') {
    pop.innerHTML = `<h5><i>${pieceSVG('sat', p.color)}</i>Спутник 5G</h5><div class="techs">
      <button class="tech-btn" data-sp="scan"><span class="ti"><img src="/pieces/grass.png" alt="" style="width:22px;height:22px"></span><span class="tt"><b>Просвет кустов</b><small>3 соседних куста видно до твоего хода, один выгорит</small></span><span class="tc">ход</span></button>
      <button class="tech-btn" data-sp="para" ${flying ? 'disabled' : ''}><span class="ti">${PLANE_ICON}</span><span class="tt"><b>Вызов десанта</b><small>${flying ? 'твой десант ещё в воздухе' : `до ${c.paraMax} фигур на парашютах, ${c.paraFall} круга в воздухе`}</small></span><span class="tc">${c.paraCost}${ic('brick')}+</span></button></div>`;
  } else {
    const room = Math.max(0, Math.min(c.paraMax, c.maxPieces - E.piecesOf(S, me).length));   // армия — не больше maxPieces фигур вместе с королём
    if (PARA.kinds.length > room) PARA.kinds.length = room;
    const cost = c.paraCost + PARA.kinds.reduce((t, k) => t + c.buy[k], 0), full = PARA.kinds.length >= room;
    pop.innerHTML = `<h5><i>${PLANE_ICON}</i>Десант</h5>
      <div class="parapick">${[1, 2, 3, 4, 5].map(k => `<button class="pbtn" data-k="${k}" ${full ? 'disabled' : ''}>${pieceSVG(PIECE_KEYS[k], p.color)}<small>${c.buy[k]}</small></button>`).join('')}</div>
      <div class="paralist">${PARA.kinds.length ? PARA.kinds.map((k, i) => `<button class="pchip" data-i="${i}" title="Убрать">${pieceSVG(PIECE_KEYS[k], p.color)}</button>`).join('') : `<span class="pempty">${room ? `выбери до ${room} ${ru(room, 'фигуры', 'фигур', 'фигур')}` : `в армии уже ${c.maxPieces} фигур — больше нельзя`}</span>`}</div>
      ${room < c.paraMax ? `<small class="pnote">В армии ${E.piecesOf(S, me).length} из ${c.maxPieces} фигур (с королём), поэтому мест для десанта: ${room}.</small>` : ''}
      <button class="btn green sm pgo" ${!PARA.kinds.length || p.blocks < cost ? 'disabled' : ''}>Выбрать место · ${cost}${ic('brick')}</button>`;
  }
  pop.style.left = Math.max(0, Math.min((sat.x + 1 - view.ox) * s * view.k, N * s - 330)) + 'px'; pop.style.top = Math.max(0, Math.min((sat.y - view.oy) * s * view.k - 40, N * s - 330)) + 'px';
  $('boardWrap').appendChild(pop); popEl = pop;
  pop.querySelectorAll('[data-sp]').forEach(b => b.onclick = () => { if (b.dataset.sp === 'scan') { closePop(); setMode('scan', sat.id); } else { PARA.kinds = []; showSatPop(sat, 'para'); } });
  pop.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { if (PARA.kinds.length < Math.min(c.paraMax, c.maxPieces - E.piecesOf(S, me).length)) PARA.kinds.push(+b.dataset.k); showSatPop(sat, 'para'); });
  pop.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { PARA.kinds.splice(+b.dataset.i, 1); showSatPop(sat, 'para'); });
  const go = pop.querySelector('.pgo'); if (go) go.onclick = () => { closePop(); setMode('para', sat.id); };
}
function showLabPop(lab) {
  const p = myP(); closePop();
  const pop = document.createElement('div'); pop.className = 'pop labpop';
  const R = S.cfg.research, r = p.research, tech = p.tech || {};
  const left = r ? Math.max(0, r.at - p.turns) : 0;
  pop.innerHTML = `<h5><i>${pieceSVG('lab', p.color)}</i>Лаборатория</h5>` +

    `<div class="techs">${Object.entries(R).map(([k, [c, t]]) => {
      const done = tech[k], cur = r && r.key === k, dis = done || r || p.blocks < c || !canAct();
      return `<button class="tech-btn ${done ? 'done' : ''} ${cur ? 'cur' : ''}" data-k="${k}" ${dis ? 'disabled' : ''}><span class="ti">${TECH_ICON[k]}</span><span class="tt"><b>${E.TECH_NAMES[k]}</b><small>${TECH_SHORT[k]}</small></span><span class="tc">${done ? '✓' : cur ? '⏳' + left : `бесплатно<br><small>${t} кр.</small>`}</span></button>`;
    }).join('')}</div>`;
  pop.style.left = Math.max(0, Math.min((lab.x + 1 - view.ox) * s * view.k, N * s - 330)) + 'px'; pop.style.top = Math.max(0, Math.min((lab.y - view.oy) * s * view.k - 40, N * s - 330)) + 'px';
  $('boardWrap').appendChild(pop); popEl = pop;
  pop.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { send({ t: 'research', key: b.dataset.k }); closePop(); });
}
function showGivePop(to) {
  const p = myP(), q = E.player(S, to), k = E.kingOf(S, to);
  if (!p || !q || !k) return;
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop give';
  pop.innerHTML = `<h5><i>${pieceSVG('king', q.color)}</i>Передать монеты: ${esc(q.name)}</h5>
    <p>Ход не тратится. У тебя ${p.blocks} ${ic('brick')}</p>
    <div class="giverow"><input type="number" min="1" max="${p.blocks}" value="${Math.min(10, p.blocks)}" id="giveAmt">${[5, 10, 25].map(n => `<button class="btn gray sm" data-n="${n}">${n}</button>`).join('')}<button class="btn gray sm" data-n="all">Все</button></div>
    <button class="btn green sm" id="giveGo" ${p.blocks < 1 ? 'disabled' : ''}>Передать</button>`;
  pop.style.left = Math.min((k.x + 1 - view.ox) * s * view.k, N * s - 250) + 'px'; pop.style.top = Math.max(0, (k.y - view.oy) * s * view.k - 40) + 'px';
  $('boardWrap').appendChild(pop); popEl = pop;
  pop.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { $('giveAmt').value = b.dataset.n === 'all' ? p.blocks : Math.min(+b.dataset.n, p.blocks); });
  const go = () => { const a = Math.floor(+$('giveAmt').value); if (a >= 1) { send({ t: 'give', to, amount: a }); closePop(); } };
  $('giveGo').onclick = go; $('giveAmt').onkeydown = ev => { if (ev.key === 'Enter') go(); };
}
/** Выбрана своя фигура и кликнули по цели (вражеской фигуре/постройке) — ходим туда. */
function clickTarget(x, y) {
  if (mode === 'aim') { const si = S.structs.find(o => o.id === sel); if (si && S.cells[y * N + x] && E.inRange(S, si, x, y)) { aimAt = null; sendAct({ type: 'launch', silo: si.id, x, y }); return true; } return false; }
  if (mode !== 'move' || !sel || !selMoves().some(m => m[0] === x && m[1] === y)) return false;
  doMove(sel, x, y); return true;
}
function doMove(o, x, y) {
  if (!canAct()) { premove = { t: o.t, id: o.id, x, y }; setMode(null); play('move-self', 0.5); renderHl(); return; }
  premove = null;
  sendAct({ type: 'move', piece: o.id, x, y }); }
const selObj = () => !sel || !S || sel.t !== 'pc' ? null : S.pieces.find(o => o.id === sel.id && o.owner === me);
const selMoves = () => { const o = selObj(); return !o ? [] : !canAct() ? preMoves(sel.t, o) : E.legalMoves(S, o); };
/** Куда можно поставить премув: все клетки, куда фигура в принципе могла бы пойти (сквозь фигуры, но не через воду и пропасть). */
function preMoves(t, o) {
  const out = [], land = (x, y) => x >= 0 && y >= 0 && x < N && y < N && S.cells[y * N + x] === 1;
  const push = (x, y) => { if (land(x, y)) out.push([x, y, false]); };
  if (o.kind === 5) {
    for (const [fx, fy] of E.pawnDirs(o)) {
      push(o.x + fx, o.y + fy); if (!o.moved && land(o.x + fx, o.y + fy)) push(o.x + 2 * fx, o.y + 2 * fy);
      for (const [dx, dy] of fx === 0 ? [[-1, fy], [1, fy]] : [[fx, -1], [fx, 1]]) push(o.x + dx, o.y + dy);
    }
    return out;
  }
  const K = [[1, -2], [2, -1], [2, 1], [1, 2], [-1, 2], [-2, 1], [-2, -1], [-1, -2]];
  if (o.kind === 0) { const att = enemyAttacks(); for (const [dx, dy] of E.DIR8) if (!att.has((o.x + dx) + ',' + (o.y + dy))) push(o.x + dx, o.y + dy); return out; }
  if (o.kind === 1) { for (const [dx, dy] of K) push(o.x + dx, o.y + dy); return out; }
  E.DIR8.forEach(([dx, dy], i) => { if (!(o.kind === 4 || (o.kind === 2 ? i % 2 === 1 : i % 2 === 0))) return; let x = o.x + dx, y = o.y + dy; while (land(x, y)) { push(x, y); x += dx; y += dy; } });
  return out;
}
/** Клетки, которые бьют чужие фигуры (пешки — только по диагонали вперёд). */
function enemyAttacks() {
  const set = new Set();
  for (const q of S.pieces) {
    if (E.ally(S, q.owner, me)) continue;
    if (q.kind === 5) { for (const [fx, fy] of E.pawnDirs(q)) for (const [dx, dy] of fx === 0 ? [[-1, fy], [1, fy]] : [[fx, -1], [fx, 1]]) set.add((q.x + dx) + ',' + (q.y + dy)); continue; }
    if (q.kind === 0) { for (const [dx, dy] of E.DIR8) set.add((q.x + dx) + ',' + (q.y + dy)); continue; }
    for (const [x, y] of E.legalMoves(S, q)) set.add(x + ',' + y);
  }
  return set;
}
/** Клетки, где король окажется под шахом: удары врагов (сквозь саму клетку короля — он с неё уходит), защищённые фигуры, зоны ракет и миномётов. */
function kingDanger(king) {
  const set = new Set(), add = (x, y) => set.add(x + ',' + y);
  const occ = (x, y) => (x !== king.x || y !== king.y) && (E.pieceAt(S, x, y) || E.pawnAt(S, x, y) || (S.walls || []).some(o => o.x === x && o.y === y) || (S.structs || []).some(o => o.x === x && o.y === y));
  const land = (x, y) => x >= 0 && y >= 0 && x < N && y < N && S.cells[y * N + x] === 1;
  for (const q of S.pieces) {
    if (E.ally(S, q.owner, me)) continue;
    if (q.kind === 5) { for (const [fx, fy] of E.pawnDirs(q)) for (const [dx, dy] of fx === 0 ? [[-1, fy], [1, fy]] : [[fx, -1], [fx, 1]]) add(q.x + dx, q.y + dy); continue; }
    if (q.kind === 0) { for (const [dx, dy] of E.DIR8) add(q.x + dx, q.y + dy); continue; }
    if (q.kind === 1) { for (const [dx, dy] of E.KNIGHT) add(q.x + dx, q.y + dy); continue; }
    const dirs = E.DIR8.filter((_, i) => q.kind === 4 || (q.kind === 2 ? i % 2 === 1 : i % 2 === 0));
    for (const [dx, dy] of dirs) { let x = q.x + dx, y = q.y + dy; while (land(x, y)) { add(x, y); if (occ(x, y)) break; x += dx; y += dy; } }
  }
  for (const st of S.strikes || []) if (!E.ally(S, st.owner, me)) for (const [x, y] of E.strikeArea(S, st.x, st.y, st.mortar)) add(x, y);
  return set;
}
/** В начале своего хода пробуем выполнить премув. */
function tryPremove() {
  const pm = premove; premove = null; renderHl();
  if (!pm) return;
  const k = E.kingOf(S, me);
  if (k && E.kingsInCheck(S).some(q => q.id === k.id)) { play('illegal'); return toast('Премув отменён: твой король под шахом', 'warn'); }
  if (pm.t === 'build') {
    const ok = pm.type === 'build' ? E.canBuild(S, me) : E.canStruct(S, me, pm.type);
    if (!ok) { play('illegal'); return toast(`Премув отменён: поставить ${BUILD_NAME[pm.type]} уже нельзя`, 'warn'); }
    if (!E.targetsFor(S, me, pm.type).some(([x, y]) => x === pm.x && y === pm.y)) { play('illegal'); return toast('Премув отменён: клетка занята', 'warn'); }
    return sendAct({ type: pm.type, x: pm.x, y: pm.y });
  }
  if (pm.t === 'buy') {
    if (!E.canBuy(S, me, pm.kind)) { play('illegal'); return toast(myP().blocks < S.cfg.buy[pm.kind] ? 'Премув покупки отменён: не хватает монет' : 'Премув покупки отменён: купить нельзя', 'warn'); }
    if (!E.buyTargets(S, me).some(([x, y]) => x === pm.x && y === pm.y)) { play('illegal'); return toast('Премув покупки отменён: клетка занята', 'warn'); }
    return sendAct({ type: 'buy', kind: pm.kind, x: pm.x, y: pm.y, ...(pm.dir != null ? { dir: pm.dir } : {}) });
  }
  const o = S.pieces.find(q => q.id === pm.id && q.owner === me);
  if (!o) { play('illegal'); return toast('Премув отменён: этой фигуры больше нет', 'warn'); }
  if (o.kind === 0 && enemyAttacks().has(pm.x + ',' + pm.y)) { play('illegal'); return toast('Премув отменён: король встал бы под шах', 'warn'); }
  const ok = E.legalMoves(S, o).some(([x, y]) => x === pm.x && y === pm.y);
  if (!ok) { play('illegal'); return toast('Премув отменён: этот ход уже невозможен', 'warn'); }
  sel = { t: 'pc', id: pm.id }; dropTo = null;
  sendAct({ type: 'move', piece: pm.id, x: pm.x, y: pm.y });
}
/** Монеты в начале следующего своего хода — для премува покупки. */
const coinsNextTurn = () => { const p = myP(); return p ? p.blocks + Math.floor(E.incomeOf(S, me) + (p.frac || 0)) : 0; };
/** Можно ли заранее (премувом) поставить постройку на деньги следующего хода. */
function canPlanBuild(type) {
  const p = myP(); if (!p || !p.king || !E.targetsFor(S, me, type).length) return false;
  const coins = coinsNextTurn();
  if (type === 'build') return coins >= S.cfg.pawnCost && E.pawnsOf(S, me).length < E.farmCap(S, me);
  return E.canStruct(S, me, type, coins);
}
const BUILD_IMG = { build: 'farm', house: 'house', silo: 'silo', mortar: 'mortar', layer: 'layer', aa: 'aa', bag: 'bag', tower: 'tower', lab: 'lab', barracks: 'barracks', mine: 'mine', boat: 'boat', sat: 'sat', turret: 'turret', mg: 'mg', wire: 'wire', flamer: 'flamer', depot: 'depot', forge: 'forge' };
const BUILD_NAME = { build: 'ферму', house: 'дом', silo: 'ракетную станцию', mortar: 'гранатомёт', layer: 'миномёт', aa: 'пушку ПВО', bag: 'спальный мешок', tower: 'башню', lab: 'лабораторию', barracks: 'казарму', mine: 'мину', boat: 'судно', sat: 'спутник 5G', turret: 'турель', mg: 'пулемёт', wire: 'колючую проволоку', flamer: 'огнемёт', depot: 'склад патронов', forge: 'кузницу' };
const BUILD_MODES = ['build', 'house', 'silo', 'mortar', 'layer', 'aa', 'bag', 'tower', 'lab', 'barracks', 'mine', 'boat', 'sat', 'turret', 'mg', 'wire', 'flamer', 'depot', 'forge'];
function planBuild(type, x, y) {
  if (!canPlanBuild(type)) { play('illegal'); return toast(`К следующему ходу будет ${coinsNextTurn()} монет — не хватит`, 'err'); }
  premove = { t: 'build', type, x, y }; setMode(null); play('move-self', 0.5); renderHl();
  toast(`Премув: поставить ${BUILD_NAME[type]} в начале хода`);
}
/** Премув покупки: ставим, если на следующем ходу денег хватит. */
/** Покупка на клетку; пешке сначала выбираем, куда она будет бить. */
function buyAt(kind, x, y) {
  const go = dir => canAct() ? sendAct({ type: 'buy', kind, x, y, ...(dir != null ? { dir } : {}) }) : planBuy(kind, x, y, dir);
  if (kind === 5) return choosePawnDir(x, y, go);
  go(null);
}
const DIR_ARROW = ['M12 4l7 8h-4.5v8h-5v-8H5z', 'M20 12l-8 7v-4.5H4v-5h8V5z', 'M12 20l-7-8h4.5V4h5v8H19z', 'M4 12l8-7v4.5h8v5h-8V19z'];
function choosePawnDir(x, y, cb) {
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop dirpop';
  pop.innerHTML = `<h5>Куда пешка будет ходить и бить?</h5><div class="dirgrid">${[0, 1, 2, 3].map(d => `<button class="btn gray sm dirb d${d}" data-d="${d}" title="${['вверх', 'вправо', 'вниз', 'влево'][d]}"><svg viewBox="0 0 24 24"><path d="${DIR_ARROW[d]}" fill="currentColor"/></svg></button>`).join('')}<i class="dirc">${pieceSVG('pawn', myP().color)}</i></div>`;
  popAt(pop, { x, y }, 170);
  pop.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { closePop(); cb(+b.dataset.d); });
}
function planBuy(kind, x, y, dir) {
  if (!E.canBuy(S, me, kind, coinsNextTurn())) { play('illegal'); return toast(`К следующему ходу будет ${coinsNextTurn()} монет — на эту фигуру не хватит`, 'err'); }
  premove = { t: 'buy', kind, x, y, ...(dir != null ? { dir } : {}) }; setMode(null); play('move-self', 0.5); renderHl();
  toast(`Премув: купить ${E.PIECE_ACC[kind]} в начале хода`);
}
function sendAct(a) {
  if (!canAct()) return;
  pending = true; closePop();
  mode = null; sel = null; document.body.classList.remove('aiming');
  for (const o of [...pcs.values(), ...pws.values()]) o.el.classList.remove('lift');
  $('layerHint').innerHTML = '';
  send({ t: 'act', action: a });
  renderPanel(); refreshTurnMarks();
}
function showPawnPop(id) {
  const w = S && S.pawns.find(o => o.id === id);
  if (!w || w.owner !== me || !canAct()) return;
  const p = myP(), cost = w.level < 4 ? E.pawnUpCost(S, w) : null, inc = S.cfg.pawnIncome;
  if (popEl) popEl.remove();
  const pop = document.createElement('div'); pop.className = 'pop';
  pop.innerHTML = `<h5><i>${badgeSVG(w.level)}</i>Ферма, уровень ${w.level}</h5>` + (cost == null
    ? `<p>Максимальный уровень. Приносит +${inc[3]} за ход.</p>`
    : `<p>Доход +${inc[w.level - 1]} → <b style="color:#fff">+${inc[w.level]}</b> монет за ход.</p><button class="btn green sm" ${p.blocks < cost ? 'disabled' : ''}>Улучшить до <span style="display:inline-block;width:18px;height:18px">${badgeSVG(w.level + 1)}</span> за ${cost}</button>`);
  pop.style.left = Math.min((w.x + 1 - view.ox) * s * view.k, N * s - 230) + 'px'; pop.style.top = Math.max(0, (w.y - view.oy) * s * view.k - 40) + 'px';
  $('boardWrap').appendChild(pop); popEl = pop;
  const b = pop.querySelector('button'); if (b) b.onclick = () => sendAct({ type: 'upgrade_pawn', pawn: w.id });
}
function closePop() { if (popEl) { popEl.remove(); popEl = null; } }
document.addEventListener('pointerdown', e => { if (popEl && !popEl.contains(e.target)) closePop(); });
$('board').addEventListener('click', e => { if (e.target.closest('.sq')) { if (premove && !mode) { premove = null; renderHl(); } if (mode) setMode(null); else for (const o of [...pcs.values(), ...pws.values()]) o.el.classList.remove('lift'); closePop(); } });
document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'Escape') { if (premove) { premove = null; renderHl(); toast('Премув отменён'); } return setMode(null); }
  const k = e.key.toLowerCase();
  if (!canAct()) {
    if (!canPlan()) return;
    if (['1', '2', '3', '4', '5'].includes(k)) toggleBuy(+k);
    else if (k === 'z' || k === 'я') toggleBuild();
    else if (k === 'x' || k === 'ч') toggleStruct('house');
    else if ((k === 'c' || k === 'с') && !E.structsOf(S, me, 'silo').length) toggleStruct('silo');
    else if (k === 'v' || k === 'м') toggleStruct('aa');
    else if (k === 'b' || k === 'и') toggleStruct('bag');
    else if (EXTRA_KEYS[k]) toggleStruct(EXTRA_KEYS[k]);
    return;
  }
  if (['1', '2', '3', '4', '5'].includes(k)) toggleBuy(+k);
  else if (k === 'z' || k === 'я') toggleBuild();
  else if (k === 'x' || k === 'ч') toggleStruct('house');
  else if (k === 'c' || k === 'с') { const si = E.structsOf(S, me, 'silo')[0]; if (si) onStructKey(si); else toggleStruct('silo'); }
  else if (k === 'v' || k === 'м') toggleStruct('aa');
  else if (k === 'b' || k === 'и') toggleStruct('bag');
  else if (k === 'g' || k === 'п') { const mo = E.structsOf(S, me, 'mortar').find(o => E.siloReady(S, o) && !(S.strikes || []).some(q => q.silo === o.id)); if (mo) onStructKey(mo); else toggleStruct('mortar'); }
  else if (k === 'q' || k === 'й') { const lo = E.structsOf(S, me, 'layer').find(o => E.siloReady(S, o)); if (lo) onStructKey(lo); else toggleStruct('layer'); }
  else if ((k === 'y' || k === 'н') && E.structsOf(S, me, 'sat').length) { const sa = E.structsOf(S, me, 'sat')[0]; if (mode === 'scan' || mode === 'para' || popEl) { setMode(null); closePop(); } else showSatPop(sa); }
  else if (EXTRA_KEYS[k]) toggleStruct(EXTRA_KEYS[k]);
});
const EXTRA_KEYS = { y: 'sat', 'н': 'sat', n: 'tower', 'т': 'tower', m: 'lab', 'ь': 'lab', k: 'barracks', 'л': 'barracks', l: 'mine', 'д': 'mine', j: 'boat', 'о': 'boat', g: 'mortar', 'п': 'mortar', u: 'turret', 'г': 'turret', i: 'mg', 'ш': 'mg', o: 'wire', 'щ': 'wire', p: 'flamer', 'з': 'flamer', h: 'depot', 'р': 'depot', f: 'forge', 'а': 'forge' };
function onStructKey(si) {
  const mo = si.type === 'mortar';
  if (mo && (S.strikes || []).some(o => o.silo === si.id)) { play('illegal'); return toast('Гранатомёт уже навёл удар — снаряд вылетит в начале твоего хода', 'err'); }
  if (!E.siloReady(S, si)) { play('illegal'); const w = E.siloWait(S, si); return toast(`${mo ? 'Гранатомёт' : si.type === 'layer' ? 'Миномёт' : 'Станция'} перезаряжается: ещё ${w} ${ru(w, 'ход', 'хода', 'ходов')}`, 'err'); }
  setMode(mode === 'aim' && sel === si.id ? null : 'aim', si.id);
}
function toggleStruct(type) {
  const p = myP(), d = E.STRUCT[type];
  if (!canAct()) { if (!canPlan() || !canPlanBuild(type)) return play('illegal'), toast(`К следующему ходу будет ${coinsNextTurn()} монет — ${d.name.toLowerCase()} поставить не получится`, 'err'); return setMode(mode === type ? null : type); }
  if (!E.canStruct(S, me, type)) return play('illegal'), toast(!p.king ? 'Без короля строить нельзя' : type === 'bag' && E.bagsLeft(S, me) <= 0 ? `За партию можно поставить только ${S.cfg.bagsPerGame} мешка` : E.countOf(S, me, type) >= S.cfg[d.max] ? `${d.name}: не больше ${S.cfg[d.max]}` : p.blocks < E.structCost(S, me, type) ? 'Не хватает монет' : { mine: 'Мину ставят рядом с королём или ладьёй', boat: 'Рядом с твоими фигурами нет свободной воды', tower: 'Рядом нет места: башни не ставят ближе 2 клеток друг к другу' }[type] || 'Некуда поставить', 'err');
  setMode(mode === type ? null : type);
}
function toggleBuy(kind) {
  if (!canAct()) {   // премув покупки
    if (!E.canBuy(S, me, kind, coinsNextTurn())) return play('illegal'), toast(`К следующему ходу будет ${coinsNextTurn()} монет — не хватит`, 'err');
    return setMode(mode === 'buy' && buyKind === kind ? null : 'buy', kind);
  }
  if (!E.canBuy(S, me, kind)) return play('illegal'), toast(!myP().king ? 'Без короля покупать нельзя' : E.piecesOf(S, me).length >= S.cfg.maxPieces ? `Не больше ${S.cfg.maxPieces} фигур` : !E.buyTargets(S, me).length ? 'Вокруг короля нет места' : 'Не хватает монет', 'err');
  setMode(mode === 'buy' && buyKind === kind ? null : 'buy', kind);
}
function toggleBuild() {
  if (!canAct()) { if (!canPlan() || !canPlanBuild('build')) return play('illegal'), toast(`К следующему ходу будет ${coinsNextTurn()} монет — ферму поставить не получится`, 'err'); return setMode(mode === 'build' ? null : 'build'); }
  if (!E.canBuild(S, me)) return play('illegal'), toast(!myP().king ? 'Без короля строить нельзя' : E.pawnsOf(S, me).length >= E.farmCap(S, me) ? `Не больше ${E.farmCap(S, me)} ферм — построй дом (X), чтобы ставить больше` : 'Не хватает монет или места', 'err');
  setMode(mode === 'build' ? null : 'build');
}

// ======================= ХОД ПАРТИИ =======================
async function onStart(m) {
  lobbyVideo(false);
  S = m.state; clocks = m.clocks; running = false; turnCur = null; pending = false; mode = null; sel = null; document.body.classList.remove('aiming');
  closeModal(); clearBoard(); menuMusic(false); ambient(true);
  applyState();
  play('start');
  const bb = $('boardBanner');
  bb.classList.remove('hidden');
  for (const n of [3, 2, 1]) { bb.innerHTML = `<div class="bb"><p>Партия начинается</p><div class="count">${n}</div><p class="bbmode"><img src="/${m.mode}.png" alt="">${esc(E.MODES[m.mode].name)} · ${esc(E.MODES[m.mode].label)}</p></div>`; await sleep(500); }
  hideBanner();
  for (const o of pcs.values()) o.el.animate([{ transform: o.el.style.transform + ' translateY(-60%) scale(0)', opacity: 0 }, { transform: o.el.style.transform, opacity: 1 }], { duration: 338, easing: 'cubic-bezier(.3,0,.3,1)' });
}
async function onEvents(m) {
  const mover = turnCur;
  if (mover && !m.keepRunning && m.events.some(e => e.id === mover && e.type !== 'pass')) clockBump(mover);
  running = m.keepRunning || false; clocks = m.clocks; clockRef = performance.now() + (m.freeze || 0);   // на время анимации карты часы стоят
  if (!m.keepRunning) { turnCur = null; refreshTurnMarks(); }
  pending = false;
  if (mode && !drag) setMode(null);
  $('layerPlan')?.remove();
  await animateEvents(m.events);
  S = m.state; dropTo = null;
  applyState();
}
function onTurn(m) {
  setTimeout(renderHand, 0); if (cardAim) cancelCardAim(); if (sellAim) cancelSell();
  $('pauseOv')?.remove(); document.body.classList.remove('paused');
  running = true; clocks = m.clocks; clockRef = performance.now(); turnCur = m.cur; pending = false;
  applyState();
  if (m.cur === me && premove) return tryPremove();
  if (m.cur === me) for (const o of pcs.values()) if (o.owner === me) o.body.animate([{ transform: 'none' }, { transform: 'translateY(-12%)' }, { transform: 'none' }], { duration: 285, delay: Math.random() * 120, easing: 'ease-out' });
}
function onOver(m) {
  $('pauseOv')?.remove(); document.body.classList.remove('paused');
  S = m.state; clocks = m.clocks; running = false; turnCur = null;
  applyState();
  play('start');
  const w = S.winner ? E.player(S, S.winner) : null;
  const myWin = S.together ? S.winTeam != null : S.teams ? (myP() && myP().team === S.winTeam) : (w && w.id === me);
  if (w && !calm && (!myP() || myWin)) confetti();
  if (w) { const k = S.pieces.find(o => o.owner === w.id && o.kind === 0); if (k) { const d = document.createElement('div'); d.className = 'wbadge'; d.innerHTML = resBadge(true); d.style.left = (k.x + 0.62) * s + 'px'; d.style.top = (k.y - 0.42) * s + 'px'; d.style.width = d.style.height = s * 0.62 + 'px'; $('layerFloat').appendChild(d); setTimeout(() => d.remove(), 15000); } }
  const rows = [...S.players].sort((a, b) => a.place - b.place).map(p => `<div class="rr"><span class="pl">${p.place}</span><span class="sw" style="background:#3a3835">${pieceSVG('king', p.color)}</span><span class="n">${esc(p.name)}${p.id === me ? ' <small>(ты)</small>' : ''} ${S.teams ? teamChip(p.team) : ''}</span><span class="rb">${resBadge(p.place === 1)}</span><small>взятий ${p.stats.captures} · ${p.place === 1 ? 'победитель' : causeText(p.cause)}</small></div>`).join('');
  const my = myP(), isHost = room && room.hostId === me;
  const head = S.together ? (S.winTeam != null ? 'Орда отбита!' : 'Крепость пала') : S.teams ? (S.winTeam == null ? 'Ничья' : my ? (my.team === S.winTeam ? 'Твоя команда победила!' : `Победила команда «${E.TEAM_NAMES[S.winTeam]}»`) : `Победила команда «${E.TEAM_NAMES[S.winTeam]}»`) : w ? (w.id === me ? 'Ты победил!' : esc(w.name) + ' победил') : 'Ничья';
  const sub = S.together ? `Волна ${S.zombieWave || 0} из ${S.cfg.ztWaves} · ${S.round} ${ru(S.round, 'круг', 'круга', 'кругов')}` : S.teams ? `Партия длилась ${S.round} ${ru(S.round, 'круг', 'круга', 'кругов')}` : my ? (my.place === 1 ? 'Твой король остался последним' : `Твоё место: ${my.place} из ${S.players.length}`) : `Партия длилась ${S.round} ${ru(S.round, 'круг', 'круга', 'кругов')}`;
  overHTML = `<div class="mhead"><div class="winbig"><div class="tw wl">${resBadge(!my || (S.teams ? my.team === S.winTeam : my.place === 1))}</div><h2>${head}</h2>
      <p>${sub}</p></div><div class="otabs"><button class="otab on" data-ot="res">Итог</button><button class="otab" data-ot="stats">Статистика</button></div></div>
    <div class="mbody res" id="oRes">${rows}</div>
    <div class="mbody ostats" id="oStats" hidden>${statsHTML(S)}</div>
    <div class="mfoot">${isHost ? '<button class="btn green" id="mRe">Реванш</button>' : '<button class="btn gray" disabled>Ждём хозяина…</button>'}<button class="btn gray" id="mView">К доске</button></div>`;
  showOverModal();
  setTimeout(() => { if (S && S.over && !RP) send({ t: 'replay_req' }); }, 1500);   // повтор партии крутится фоном
}
let overHTML = '';
function showOverModal(tab) {
  if (!overHTML) return;
  modal(overHTML);
  const sw = t => { document.querySelectorAll('.otab').forEach(b => b.classList.toggle('on', b.dataset.ot === t)); $('oRes').hidden = t !== 'res'; $('oStats').hidden = t !== 'stats'; };
  document.querySelectorAll('.otab').forEach(b => b.onclick = () => sw(b.dataset.ot));
  if (tab) sw(tab);
  if ($('mRe')) $('mRe').onclick = () => send({ t: 'rematch' });
  $('mView').onclick = closeModal;
}
// иконки и подсказки для статистики (из готовых картинок игры)
const SI = (k, c = '#e8e8e8') => `<span class="sti">${pieceSVG(k, c)}</span>`, SIMG = src => `<span class="sti"><img src="${src}" alt=""></span>`, SIC = n => `<span class="sti ic">${ICON[n]}</span>`;
const STAT_META = {
  games: [() => SIC('board'), 'Партий', 'Сколько партий сыграно (без ботов и без админ-панели)'],
  wins: [() => SIMG('/badges/win.png'), 'Побед', 'Партии, где ты (или твоя команда) остался последним'],
  podiums: [() => SIC('trophy'), 'В тройке', 'Сколько раз занял 1–3 место'],
  captures: [() => SI('knight'), 'Взятий', 'Сколько фигур противников ты взял'],
  kingKills: [() => SI('king'), 'Королей взято', 'Сколько вражеских королей ты взял'],
  lost: [() => SIC('heartEmpty'), 'Потерь', 'Сколько твоих фигур погибло'],
  earned: [() => SIC('brick'), 'Заработано', 'Все монеты, полученные за партию: доход, взятия, ящики, продажи'],
  peak: [() => SI('bank'), 'Пик казны', 'Больше всего монет в казне одновременно'],
  bought: [() => SI('bishop'), 'Куплено фигур', 'Сколько фигур куплено в магазине'],
  built: [() => SI('farm'), 'Пешек', 'Сколько ферм-пешек построено'],
  cards: [() => SIMG('/cards/qblock.png'), 'Карт сыграно', 'Сколько карт разыграно'],
  sold: [() => SIMG('/pieces/sell.png'), 'Продано', 'Сколько фигур и построек продано у короля'],
  launched: [() => SI('silo'), 'Залпов', 'Сколько залпов ракет и мин запущено'],
  brill: [() => '<span class="sti brl">!!</span>', 'Ходов !!', 'Бриллиантовые ходы: жертва ладьи или ферзя и вилки конём'],
  mvp: [() => SIC('crown'), 'Фигура партии', 'Сколько раз твоя фигура взяла больше всех за партию'],
  rounds: [() => SIC('clock'), 'Кругов сыграно', 'Сумма кругов во всех партиях'],
  best: [() => SI('crate'), 'Крупная добыча', 'Больше всего монет за одно взятие'],
};
/** Статистика партии: таблица по игрокам и награды. */
function statsHTML(S) {
  const ps = [...S.players].sort((a, b) => (a.place || 99) - (b.place || 99)), st = p => p.stats || {};
  const cols = ['captures', 'lost', 'earned', 'peak', 'bought', 'built', 'cards', 'sold', 'launched', 'brill'].map(k => [k, p => st(p)[k]]);
  const best = cols.map(([, f]) => Math.max(0, ...ps.map(p => f(p) || 0)));
  const table = `<div class="stwrap"><table class="sttab"><tr><th></th><th title="Место в партии">#</th>${cols.map(([k]) => `<th title="${STAT_META[k][1]}: ${STAT_META[k][2]}">${STAT_META[k][0]()}</th>`).join('')}</tr>${ps.map(p => `<tr class="${p.id === me ? 'me' : ''}"><td class="stn"><span class="sw">${pieceSVG('king', p.color)}</span>${esc(p.name)}</td><td>${p.place || '—'}</td>${cols.map(([, f], i) => { const v = f(p) || 0; return `<td class="${v && v === best[i] && i !== 1 ? 'top' : ''}">${v}</td>`; }).join('')}</tr>`).join('')}</table></div>`;
  const top = (f, min = 1) => { let b = null; for (const p of ps) if ((f(p) || 0) >= min && (!b || f(p) > f(b))) b = p; return b; };
  const aw = [];
  const award = (k, title, p, val) => p && aw.push(`<div class="award" title="${STAT_META[k][2]}"><div class="ai">${STAT_META[k][0]()}</div><div><b>${title}</b><span style="color:color-mix(in srgb,${p.color} 65%,#fff)">${esc(p.name)}</span><small>${val}</small></div></div>`);
  if (S.mvp) { const p = E.player(S, S.mvp.owner); if (p) aw.push(`<div class="award mvp" title="Фигура, взявшая больше всех фигур за партию"><div class="ai">${pieceSVG(PIECE_KEYS[S.mvp.kind], p.color)}</div><div><b>Фигура партии</b><span style="color:color-mix(in srgb,${p.color} 65%,#fff)">${E.PIECE_NAMES[S.mvp.kind]} · ${esc(p.name)}</span><small>${S.mvp.caps} ${ru(S.mvp.caps, 'взятие', 'взятия', 'взятий')}</small></div></div>`); }
  let b;
  b = top(p => st(p).captures); award('captures', 'Мясник', b, b && `${st(b).captures} ${ru(st(b).captures, 'взятие', 'взятия', 'взятий')}`);
  b = top(p => st(p).earned); award('earned', 'Богач', b, b && `заработал ${st(b).earned}`);
  b = top(p => st(p).best); award('best', 'Крупная добыча', b, b && `+${st(b).best} за одно взятие`);
  b = top(p => st(p).brill); award('brill', 'Бриллиант', b, b && `${st(b).brill} ${ru(st(b).brill, 'ход', 'хода', 'ходов')} !!`);
  b = top(p => st(p).bought); award('bought', 'Полководец', b, b && `купил ${st(b).bought} ${ru(st(b).bought, 'фигуру', 'фигуры', 'фигур')}`);
  b = top(p => st(p).cards); award('cards', 'Картёжник', b, b && `${st(b).cards} ${ru(st(b).cards, 'карта', 'карты', 'карт')}`);
  b = top(p => st(p).launched); award('launched', 'Ракетчик', b, b && `${st(b).launched} ${ru(st(b).launched, 'залп', 'залпа', 'залпов')}`);
  return `<div class="awards">${aw.join('')}</div>${table}<p class="stnote">Партия: ${S.round} ${ru(S.round, 'круг', 'круга', 'кругов')}</p>`;
}
const resBadge = win => `<img class="pz" alt="" src="/badges/${win ? 'win' : 'loss'}.png">`;
const causeText = c => ({ captured: 'король взят', void: 'король упал с доски', fire: 'король сгорел', rounds: 'лимит кругов', storm: 'шторм', time: 'время вышло', left: 'сдался', wiped: 'армия уничтожена' }[c] || '');

// ======================= ПОВТОР ПАРТИИ =======================
let RP = null;
function rpClean() {
  animEpoch++;
  clearBoard();
  for (const m of [crs, mns, coinBirds]) { for (const o of m.values()) (o.el || o)?.remove?.(); m.clear(); }
  for (const id of ['layerFloat', 'layerChaos']) if ($(id)) $(id).innerHTML = '';
  removeChinook(); if (heliEl) { heliEl.remove(); heliShadow?.remove(); heliEl = heliShadow = null; }
  document.querySelectorAll('.caseopen,.chinloot,.cardreveal,.chaosban').forEach(x => x.remove());
}
function rpFrame(i) {
  const f = RP.frames[i]; const st = structuredClone(f.s); st.log = RP.log.slice(0, f.l); return st;
}
function rpShow(i, clean = true) {
  if (clean) rpClean();
  RP.i = i; S = rpFrame(i); running = false; turnCur = null;
  applyState(); renderAll(); rpBar();
}
function startReplay(m) {
  if (!m.frames || m.frames.length < 2) return toast('Повтор пуст', 'warn');
  if (!S || !S.over) return;   // фон — только после конца партии
  hideBanner();
  RP = { frames: m.frames, log: m.log || [], i: 0, playing: false, speed: 2, held: [], saved: { S, running, turnCur, clocks }, tok: 0, bg: true };
  setSfxOff(true); document.body.classList.add('bgreplay');
  RP.rate = setInterval(() => { if (RP) for (const a of document.getAnimations()) if (a.playbackRate !== RP.speed && !a.effect?.target?.closest?.('#replayBar')) a.playbackRate = RP.speed; }, 120);
  if (RP.frames.length > 1 && !RP.frames[0].e) rpShow(0);
  rpPlay(true);
}
function stopReplay() {
  if (!RP) return;
  const held = RP.held, sv = RP.saved;
  clearInterval(RP.rate); RP = null; animSpeed = 1; setSfxOff(false);
  document.body.classList.remove('replaying', 'bgreplay'); $('replayBar')?.remove();
  rpClean();
  S = sv.S; running = sv.running; turnCur = sv.turnCur; clocks = sv.clocks;
  if (S) applyState(); else { showLobbyBanner(); menuMusic(true); }
  renderAll();
  for (const m of held) onMsg(m);
}
async function rpPlay(on) {
  if (!RP) return;
  RP.playing = on; RP.tok++; rpBar();
  if (!on) return;
  const tok = RP.tok;
  if (RP.i >= RP.frames.length - 1) rpShow(0);
  while (RP && RP.tok === tok && RP.i < RP.frames.length - 1) {
    const nx = RP.frames[RP.i + 1];
    animSpeed = RP.speed;
    if (nx.e && nx.e.length) await animateEvents(nx.e);
    if (!RP || RP.tok !== tok) return;
    RP.i++; S = rpFrame(RP.i); applyState(); rpBar();
    await sleep(nx.e && nx.e.length ? 260 / RP.speed : 20);
  }
  if (RP && RP.tok === tok) {
    if (RP.bg) { await sleep(2500); if (RP && RP.tok === tok) { rpShow(0); RP.tok--; return rpPlay(true); } return; }   // фон крутится по кругу
    RP.playing = false; rpBar();
  }
}
function rpSeek(i) { if (!RP) return; RP.tok++; RP.playing = false; rpShow(Math.max(0, Math.min(RP.frames.length - 1, i))); }
function rpBar() {
  const b = $('replayBar'); if (!b || !RP) return;
  const n = RP.frames.length - 1, f = RP.frames[RP.i], rd = f.s.round;
  if (!b.dataset.built) {
    b.dataset.built = 1;
    b.innerHTML = `<span class="rpt">ПОВТОР</span><button data-rp="first" title="В начало">⏮</button><button data-rp="prev" title="Шаг назад">◀</button><button data-rp="play" class="rpplay"></button><button data-rp="next" title="Шаг вперёд">▶</button><button data-rp="last" title="В конец">⏭</button><input type="range" min="0" step="1" id="rpRange"><span class="rpl"></span><button data-rp="speed" class="rpspd"></button><button data-rp="exit" title="Выйти из повтора">✕</button>`;
    b.querySelectorAll('[data-rp]').forEach(x => x.onclick = () => {
      const a = x.dataset.rp;
      if (a === 'play') rpPlay(!RP.playing);
      else if (a === 'first') rpSeek(0);
      else if (a === 'last') rpSeek(RP.frames.length - 1);
      else if (a === 'prev') rpSeek(RP.i - 1);
      else if (a === 'next') { if (RP.playing) rpSeek(RP.i + 1); else { const tok = ++RP.tok; const nx = RP.frames[RP.i + 1]; if (!nx) return; animSpeed = RP.speed; animateEvents(nx.e || []).then(() => { if (RP && RP.tok === tok) { RP.i++; S = rpFrame(RP.i); applyState(); rpBar(); } }); } }
      else if (a === 'speed') { RP.speed = { 1: 2, 2: 4, 4: 8, 8: 1 }[RP.speed]; animSpeed = RP.speed; rpBar(); }
      else if (a === 'exit') stopReplay();
    });
    $('rpRange').oninput = e => rpSeek(+e.target.value);
  }
  $('rpRange').max = n; $('rpRange').value = RP.i;
  b.querySelector('.rpplay').textContent = RP.playing ? '⏸' : '▶';
  b.querySelector('.rpspd').textContent = RP.speed + '×';
  b.querySelector('.rpl').textContent = `круг ${rd} · ${RP.i}/${n}`;
}

// ======================= АНИМАЦИИ =======================
let animSpeed = 1, animEpoch = 0;
async function animateEvents(ev) {
  const ep = animEpoch;
  for (const e of ev) {
    if (ep !== animEpoch) return;
    const d = RP && e.type === 'crate_open' ? 800 : E.eventDuration(e);
    try { FX[e.type] && FX[e.type](e, d); } catch (err) { console.error(err); }
    if (d && !document.hidden) await sleep(d / animSpeed);
  }
}
// ---------- сапёр: цифры на открытых клетках, флажки ----------
const FLAG_SVG = '<svg viewBox="0 0 24 24"><rect x="11" y="3.5" width="2.2" height="14" fill="#111"/><path d="M13.2 3.5 L4.5 7.6 L13.2 11.6 Z" fill="#e3231b"/><path d="M9 16.2h6.4v1.8H9zM6.4 18h11.6v2.4H6.4z" fill="#111"/></svg>';
const SWEEP_COL = ['', '#1d3bff', '#0b8a0b', '#e31b1b', '#0b1a80', '#7d0b0b', '#078080', '#111', '#808080'];
let myFlags = new Set(), flagsGame = null;
function renderSweep() {
  const L = $('layerSweep'); if (!L) return; L.innerHTML = '';
  if (!S || S.together) return;
  const gid = S.decorSeed + ':' + S.size; if (flagsGame !== gid) { myFlags = new Set(); flagsGame = gid; }
  const frag = document.createDocumentFragment();
  for (const c of S.sweep || []) {
    const k = Array.isArray(c) ? c[0] : c, n = Array.isArray(c) ? c[1] : 0;
    const d = document.createElement('div'); d.className = 'swc' + (n ? ' n' : ''); d.style.transform = T(k % N, (k / N) | 0);
    if (n) d.innerHTML = `<b style="color:${SWEEP_COL[n]}">${n}</b>`;
    frag.appendChild(d);
  }
  for (const k of myFlags) { const d = document.createElement('div'); d.className = 'swflag'; d.style.transform = T(k % N, (k / N) | 0); d.innerHTML = FLAG_SVG; frag.appendChild(d); }
  L.appendChild(frag);
}
/** Фигура стоит на мине: выбрать, кого подставить. */
function checkMinePend() {
  const mp = S && S.minePend, open = popEl && popEl.classList.contains('minepop');
  if (!mp || mp.pid !== me || !canAct()) { if (open) closePop(); return; }
  if (open) return;
  closePop();
  const opts = mp.opts.map(id => S.pieces.find(o => o.id === id)).filter(Boolean), on = S.pieces.find(o => o.id === mp.piece);
  const pop = document.createElement('div'); pop.className = 'pop minepop';
  pop.innerHTML = `<h5><i>${pieceSVG('mine', '#d94a3a')}</i>Щёлк! Мина</h5><small>${on ? E.PIECE_NAMES[on.kind] : 'Фигура'} стоит на мине. Подставь соседнюю фигуру — взорвётся она, а эта встанет на её место.</small>`
    + `<div class="ups">${opts.map(o => `<button class="btn gray sm" data-pc="${o.id}"><i class="pi">${pieceSVG(PIECE_KEYS[o.kind], myP().color)}</i><b>${E.PIECE_NAMES[o.kind]}</b><small>подставить</small></button>`).join('')}</div>`
    + `<button class="btn red sm boom">Принять взрыв</button>`;
  popAt(pop, mp, 260);
  pop.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => { closePop(); sendAct({ type: 'mineswap', with: +b.dataset.pc }); });
  pop.querySelector('.boom').onclick = () => { closePop(); sendAct({ type: 'mineswap' }); };
}
// Скелет: спрайт 442×184, 23 кадра по 25 к/с, бежит справа налево поверх доски
const SKEL = { w: 442, h: 184, n: 23, fps: 25 }; let skelImg = null, skelBusy = false;
function skeletonRun() {
  const b = $('board'); if (!b || skelBusy || document.hidden || $('room').classList.contains('hidden')) return;
  if (!skelImg) { skelImg = new Image(); skelImg.src = '/skeleton.png'; }
  if (!skelImg.complete) { skelImg.onload = skeletonRun; return; }
  skelBusy = true;
  const r = b.getBoundingClientRect(), w = r.width * 1.1, h = w * SKEL.h / SKEL.w;
  const c = document.createElement('canvas'); c.className = 'skelrun'; c.width = SKEL.w; c.height = SKEL.h;
  Object.assign(c.style, { width: w + 'px', height: h + 'px', left: (-r.width * 0.05) + 'px', top: (Math.random() * (r.height - h * 0.8) - h * 0.1) + 'px' });
  b.appendChild(c); const g = c.getContext('2d'); const t0 = performance.now();
  const step = t => { const f = Math.max(0, Math.floor((t - t0) / 1000 * SKEL.fps)); g.clearRect(0, 0, SKEL.w, SKEL.h);
    if (f >= SKEL.n) { c.remove(); skelBusy = false; return; }
    g.drawImage(skelImg, 0, f * SKEL.h, SKEL.w, SKEL.h, 0, 0, SKEL.w, SKEL.h); requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
const center = (x, y) => [(x + 0.5) * s, (y + 0.5) * s];
const FX = {
  skeleton() { setTimeout(skeletonRun, 250); },
  bush_eat(e) { S.bush = (S.bush || []).filter(i => i !== e.y * N + e.x); renderChaos(); renderDecor(); burst(...center(e.x, e.y), '#5fbf3a', 14, 2.2); puff(...center(e.x, e.y), 6, 0.7); play('capture', 0.6); },
  minelay(e) {   // миномёт: снаряды летят в квадрат 5×5; свои видят, куда легли мины
    const from = e.from, cells = e.cells || [0, 1, 2, 3].map(i => [e.x + ((i % 2) * 2 - 1), e.y + ((i >> 1) * 2 - 1)]);
    zoneFlash(e.x, e.y, e.id === me, false);
    play('mortar-shot', 0.9);
    cells.forEach((c, i) => setTimeout(() => {
      const path = rocketPath(from || [c[0] - 6, c[1] - 8], c, rseed(e.silo || 1, i));
      flyRocket(path, from ? 0 : 0.6, 1, 900, { fadeIn: !from }).then(() => { puff(...center(...c), 6, 0.8); burst(...center(...c), '#c9b58a', 8, 1.6, { g: 0.05, life: 16 }); if (i === 0) play('move-opponent', 0.6); });
    }, i * 140));
  },
  mine_click(e) {   // щелчок: фигура встала на мину
    play('tick', 0.9); const [cx, cy] = center(e.x, e.y); burst(cx, cy, '#ffe27a', 6, 1.2, { life: 10 });
    const o = [...pcs.values()].find(q => q.id === e.piece); if (o) o.body.animate([{ transform: 'none' }, { transform: 'translateY(-10%) scale(1.05)' }, { transform: 'none' }], { duration: 300 });
  },
  mine_swap(e) { play('move-self', 0.7); },   // скелет выпал на сервере — видят все
  move(e, d) {
    setTimeout(renderGrass, 300);
    if (e.brilliant && e.to) setTimeout(() => brilliantFx(e), 260);
    let o = pcs.get(e.piece);
    if (!e.from || !e.to) { play('move-opponent'); return fogMove(o, e, pcs, () => { const pc = { id: e.piece, owner: e.id, kind: e.kind, x: e.to[0], y: e.to[1] }, q = makePiece(pc); updPiece(q, pc); return q; }, updPiece, { id: e.piece, owner: e.id, kind: e.kind }); }
    if (!o) return;
    play(e.id === me ? 'move-self' : 'move-opponent');
    lastHl([e.from, e.to]);
    o.x = e.to[0]; o.y = e.to[1];
    if (dropTo && dropTo.t === 'pc' && dropTo.id === e.piece && dropTo.x === e.to[0] && dropTo.y === e.to[1]) { o.el.style.transform = T(e.to[0], e.to[1]); return; }
    o.el.style.zIndex = 900;
    const a = T(e.from[0], e.from[1]), b = T(e.to[0], e.to[1]);
    let kf;
    if (e.kind === 1) {
      const mx = (e.from[0] + e.to[0]) / 2, my = (e.from[1] + e.to[1]) / 2;
      kf = [{ transform: a }, { transform: `translate(${mx * s}px,${(my - 0.9) * s}px) scale(1.22)`, offset: 0.5 }, { transform: b + ' scale(.92)', offset: 0.88 }, { transform: b }];
    } else kf = [{ transform: a }, { transform: b }];
    o.el.animate(kf, { duration: d * 0.9, easing: e.kind === 1 ? 'ease-in-out' : 'cubic-bezier(.35,.05,.25,1)' }).finished.then(() => {
      if (e.kind === 1 && !calm) burst(...center(...e.to), '#cdbf9b', 10, 2.2, { g: 0.12, life: 30 });
    });
    o.el.style.transform = b; setTimeout(() => { o.el.style.zIndex = 10 + e.to[1] * 2; }, d);
  },
  pawn_move(e, d) {
    const o = pws.get(e.pawn);
    if (!e.from || !e.to) { play('move-opponent'); return fogMove(o, e, pws, null); }
    if (!o) return;
    play(e.id === me ? 'move-self' : 'move-opponent');
    lastHl([e.from, e.to]);
    o.x = e.to[0]; o.y = e.to[1];
    const b = T(e.to[0], e.to[1]);
    if (!(dropTo && dropTo.t === 'pw' && dropTo.id === e.pawn)) {
      o.el.style.zIndex = 900;
      o.el.animate([{ transform: T(e.from[0], e.from[1]) }, { transform: b }], { duration: d * 0.9, easing: 'cubic-bezier(.35,.05,.25,1)' });
      setTimeout(() => { o.el.style.zIndex = 9 + e.to[1] * 2; }, d);
    }
    o.el.style.transform = b;
  },
  brilliant(e) {
    const o = pcs.get(e.piece);
    brillLast(); { const pc = S.pieces.find(q => q.id === e.piece); if (pc) pc.brilliant = true; }
    play('pawn-max');
    if (o) {
      let bd = o.el.querySelector('.badge');
      if (!bd) { bd = document.createElement('div'); bd.className = 'badge'; bd.innerHTML = badgeSVG(4); o.el.appendChild(bd); }
      bd.animate([{ transform: 'scale(0) rotate(-140deg)' }, { transform: 'scale(1.7) rotate(12deg)', offset: 0.6 }, { transform: 'none' }], { duration: 450, easing: 'ease-out' });
      o.body.animate([{ transform: 'none' }, { transform: 'translateY(-18%) scale(1.12)' }, { transform: 'none' }], { duration: 375, easing: 'ease-out' });
    }
    const d = document.createElement('div'); d.className = 'hl brill'; d.style.transform = T(e.x, e.y); $('layerHl').appendChild(d);
    d.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 225 });
    burst((e.x + 0.85) * s, (e.y + 0.15) * s, '#1bada6', calm ? 12 : 44, 4.5, { star: true });
    burst(...center(e.x, e.y), '#ffffff', 14, 3);
    shake(1);
  },
  captured(e) {
    if (e.what === 'ruin') {
      const o = cts.get(e.id);
      if (o) { o.dying = true; const tr = T(e.x, e.y); o.el.animate([{ transform: tr, opacity: 1 }, { transform: tr + ' scale(1.1,.6) translateY(25%)', opacity: 0.7, offset: 0.5 }, { transform: tr + ' scale(1.2,.1) translateY(60%)', opacity: 0 }], { duration: 500, easing: 'ease-in' }).finished.then(() => { o.el.remove(); cts.delete(e.id); }); }
      S.cities = (S.cities || []).filter(c => c.id !== e.id); S.cells[e.y * N + e.x] = 1; sqEl(e.x, e.y).classList.remove('citycell');
      puff(...center(e.x, e.y), 12, 1.1); burst(...center(e.x, e.y), '#6b5a42', 22, 3);
      floatText(e.x, e.y - 0.6, e.kind === 'quarry' ? 'Руины шахты снесены' : 'Руины города снесены', '#ddd', 0.6);
      play('hurt', 0.6); shake(0.8);
      return;
    }
    const col = e.what === 'wall' ? '#a8a39a' : colorOf(e.owner);
    const MAP = { piece: pcs, wall: wls, pawn: pws, struct: sts, boat: bts }[e.what];
    if (e.what === 'piece' && arrowKilled.has(e.id)) {   // фигуру сбили стрелы — своя анимация падения
      if (e.reward) floatText(e.x, e.y - 0.45, `+${e.reward}${ic('brick')}`, '#ffd34d', 0.95);
      if (e.by && e.blocks != null) bumpBlocks(e.by, e.blocks);
      if (e.owner === me) flashScreen('rgba(255,40,40,.16)');
      if (e.kind === 0) play('check');
      return;
    }
    const o = MAP.get(e.id);
    if (o && e.what === 'wall' && o.el.classList.contains('shieldw')) csnd('shield-break', 0.9);
    if (o) {
      const tr = T(e.x, e.y);
      o.el.style.zIndex = 950;
      o.el.animate([{ transform: tr, opacity: 1 }, { transform: tr + ' scale(1.3) rotate(-14deg)', offset: 0.25 }, { transform: tr + ' translateY(-40%) scale(0) rotate(50deg)', opacity: 0 }], { duration: 345, easing: 'ease-in' }).finished.then(() => o.el.remove());
      MAP.delete(e.id);
    }
    const king = e.what === 'piece' && e.kind === 0;
    burst(...center(e.x, e.y), col, king ? 70 : 34, king ? 6.5 : 4.5, { size: king ? 6 : 4.5 });
    burst(...center(e.x, e.y), e.storm ? '#a66bff' : '#ffffff', 12, 3);
    if (e.reward) floatText(e.x, e.y - 0.45, `+${e.reward}${ic('brick')}`, '#ffd34d', king ? 1.2 : 0.95);
    if (e.by && e.blocks != null) bumpBlocks(e.by, e.blocks);
    shake(king ? 3 : 1.4);
    play('hurt');
    if (e.owner === me) { flashScreen(e.storm ? 'rgba(140,80,255,.2)' : 'rgba(255,40,40,.16)'); }
    if (king) play('check');
  },
  king_down(e) {
    const p = S && E.player(S, e.id);
    if (p) p.king = false;
    const by = e.by ? E.player(S, e.by) : null;
    if (e.id === me) toast(by ? `${by.name} взял твоего короля — ты выбываешь${S.teams ? '. Твои фермы теперь кормят союзника' : ''}` : 'Твой король пал!', 'err');
    else toast(`Король ${p ? p.name : ''} пал${by ? ' — его взял ' + by.name : ''}`, 'warn');
    if (!calm) { flashScreen('rgba(255,255,255,.12)'); }
    renderPlayersTab(); renderCards();
  },
  doom(e) {
    for (const o of [...pcs.values(), ...pws.values()]) if (o.owner === e.id) { o.el.classList.remove('doom1'); o.el.classList.add('doom2'); }
    const p = S && E.player(S, e.id); if (p) p.doom = e.doom;
  },
  dissolve(e) {
    setTimeout(() => {
      const col = colorOf(e.id);
      for (const it of [...e.pieces.map(x => ({ ...x, m: pcs, key: x.id })), ...e.pawns.map(x => ({ ...x, m: pws, key: x.id })), ...(e.walls || []).map(x => ({ ...x, m: wls, key: x.id })), ...(e.structs || []).map(x => ({ ...x, m: sts, key: x.id })), ...(e.boats || []).map(x => ({ ...x, m: bts, key: x.id }))]) {
        const o = it.m.get(it.key);
        if (o) {
          const tr = o.el.style.transform;
          o.el.animate([{ transform: tr, opacity: 1, filter: 'none' }, { transform: tr + ' translateY(-30%) scale(1.08)', opacity: 0, filter: 'blur(3px) brightness(2)' }], { duration: 525, easing: 'ease-in', fill: 'forwards' }).finished.then(() => o.el.remove());
          it.m.delete(it.key);
        }
        dust(it.x, it.y, col);
      }
      if (e.id === me) toast('Твоя армия растворилась', 'err');
    }, e.delay || 0);
  },
  buy(e) {
    const pc = e.piece;
    if (!S.pieces.find(o => o.id === pc.id)) S.pieces.push({ ...pc });
    const o = pcs.get(pc.id) || makePiece(pc);
    updPiece(o, pc);
    const tr = T(pc.x, pc.y);
    o.el.animate([{ transform: tr + ' translateY(-110%)', opacity: 0 }, { transform: tr, opacity: 1 }], { duration: 225, easing: 'cubic-bezier(.4,0,.6,1)' });
    setTimeout(() => { burst(...center(pc.x, pc.y), '#ffd34d', calm ? 8 : 20, 3.5, { star: true }); burst(...center(pc.x, pc.y), colorOf(pc.owner), 12, 3); shake(0.6); }, 260);
    playAny(['promote-' + PIECE_KEYS[pc.kind]]) || play(e.id === me ? 'move-self' : 'move-opponent');
    bumpBlocks(e.id, e.blocks);
    lastHl([[pc.x, pc.y]]);
  },
  build(e) {
    const w = e.pawn;
    if (!S.pawns.find(o => o.id === w.id)) S.pawns.push({ ...w });
    const o = pws.get(w.id) || makePawn(w);
    updPawn(o, w);
    o.el.animate([{ transform: T(w.x, w.y) + ' translateY(25%) scale(0)' }, { transform: T(w.x, w.y) }], { duration: 360, easing: 'cubic-bezier(.3,1,.5,1)' });
    flashBadge(o);
    o.badge.animate([{ transform: 'scale(0)' }, { transform: 'scale(0)', offset: 0.6 }, { transform: 'scale(1.3)', offset: 0.85 }, { transform: 'scale(1)' }], { duration: 390 });
    burst(...center(w.x, w.y), '#9ad84b', 14, 2.6);
    if (e.id === me) play('build');
    bumpBlocks(e.id, e.blocks);
    lastHl([[w.x, w.y]]);
  },
  pawn_up(e) {
    const o = pws.get(e.pawn);
    if (o) {
      o.badge.innerHTML = badgeSVG(e.level); o.level = e.level; flashBadge(o);
      o.badge.animate([{ transform: 'scale(0) rotate(-120deg)' }, { transform: 'scale(1.6) rotate(10deg)', offset: 0.6 }, { transform: 'scale(1) rotate(0)' }], { duration: 390, easing: 'ease-out' });
      o.el.querySelector('.body').animate([{ transform: 'none' }, { transform: 'translateY(-22%)' }, { transform: 'none' }], { duration: 285, easing: 'ease-out' });
    }
    const b = BADGES[e.level - 1];
    burst((e.x + 0.9) * s, (e.y + 0.1) * s, b.color, e.level === 4 ? 40 : 18, e.level === 4 ? 4.5 : 3, { star: true });
    floatText(e.x, e.y - 0.3, `+${S.cfg.pawnIncome[e.level - 1]}${ic('brick')}`, b.color, 0.9);
    if (e.level === 4) { play('pawn-max'); shake(1); }
    bumpBlocks(e.id, e.blocks);
  },
  income(e) {
    for (const w of e.pawns) {
      for (let k = 0; k < Math.min(4, w.amount); k++) flyBrick(w.x, w.y, e.x, e.y, k * 55 + Math.random() * 50);
      floatText(w.x, w.y - 0.2, '+' + fmtInc(w.amount), w.city ? '#ffd34d' : w.inherit ? '#9fd3ff' : '#c8ffb0', 0.7);
    }
    setTimeout(() => { floatText(e.x, e.y - 0.55, `+${e.amount}${ic('brick')}`, '#a8f08a', 0.95); bumpBlocks(e.id, e.blocks); }, e.pawns.length ? 360 : 0);
  },
  ring_warn(e) {
    toast(`Край доски упадёт через ${S.cfg.warnRounds} ${ru(S.cfg.warnRounds, 'круг', 'круга', 'кругов')}!`, 'warn');
    let i = 0;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (E.ringOf(S, x, y) === e.ring && S.cells[y * N + x]) { const el = sqEl(x, y); setTimeout(() => el.classList.add('warn'), (i++ % 40) * 12); }
  },
  ring_drop(e) {
    shake(3); toast('Край доски обвалился!', 'warn');
    const c = (N - 1) / 2, left = N - 2 * (e.ring + 1);
    // камера приближается прямо во время обвала, до начала следующего хода
    const after = S.cells.slice(); for (const [x, y] of e.cells) after[y * N + x] = 0;
    setTimeout(() => updateView(false, after), left > 8 ? 0 : 500);
    // пока арена больше 8×8, клетки исчезают без поблочной анимации (оптимизация)
    if (left > 8) for (const [x, y] of e.cells) { const el = sqEl(x, y); el.classList.remove('warn', 'soon'); el.classList.add('void'); el.querySelector('.cnt')?.remove(); }
    else for (const [x, y] of e.cells) {
      const el = sqEl(x, y), ang = Math.atan2(y - c, x - c), delay = ((ang + Math.PI) / (Math.PI * 2)) * 650, rot = (Math.random() - 0.5) * 50;
      el.classList.remove('warn', 'soon'); el.style.zIndex = 2;
      el.animate([{ transform: 'none', opacity: 1 }, { transform: `translateY(-8%) rotate(${rot * 0.2}deg)`, offset: 0.25 }, { transform: `translateY(60%) scale(.55) rotate(${rot}deg)`, opacity: 0 }], { duration: 488, delay, easing: 'ease-in', fill: 'forwards' })
        .finished.then(() => { el.classList.add('void'); el.getAnimations().forEach(a => a.cancel()); el.style.zIndex = ''; });
      setTimeout(() => { if (!calm || Math.random() < 0.3) burst(...center(x, y), '#8c7a5a', 3, 1.6, { g: 0.05, life: 40 }); }, delay + 200);
    }
    for (const id of e.pieces) { const o = pcs.get(id); if (o) { o.el.animate([{ transform: o.el.style.transform }, { transform: o.el.style.transform + ' scale(.3) rotate(90deg)', opacity: 0 }], { duration: 525, delay: 300, fill: 'forwards' }).finished.then(() => o.el.remove()); pcs.delete(id); if (o.owner === me) play('hurt'); } }
    for (const id of e.pawns) setTimeout(() => poofPawn(id, '#8c7a5a'), 300);
    for (const id of e.boats || []) { const o = bts.get(id); if (o) { o.el.animate([{ opacity: 1 }, { opacity: 0, transform: o.el.style.transform + ' scale(.4)' }], { duration: 450, delay: 300, fill: 'forwards' }).finished.then(() => o.el.remove()); bts.delete(id); } }
    for (const id of e.structs || []) { const o = sts.get(id); if (o) { o.el.animate([{ opacity: 1 }, { opacity: 0, transform: o.el.style.transform + ' scale(.4)' }], { duration: 450, delay: 300, fill: 'forwards' }).finished.then(() => o.el.remove()); sts.delete(id); } }
    for (const id of e.walls || []) { const o = wls.get(id); if (o) { o.el.animate([{ opacity: 1 }, { opacity: 0, transform: o.el.style.transform + ' scale(.4)' }], { duration: 450, delay: 300, fill: 'forwards' }).finished.then(() => o.el.remove()); wls.delete(id); } }
  },
  pass(e) { },
  wall(e) {
    const w = e.wall;
    if (!S.walls.find(o => o.id === w.id)) S.walls.push({ ...w });
    const o = wls.get(w.id) || makeWall(w);
    updWall(o, w);
    o.el.animate([{ transform: T(w.x, w.y) + ' translateY(30%) scaleY(0)', opacity: 0 }, { transform: T(w.x, w.y) }], { duration: 345, easing: 'cubic-bezier(.3,1,.5,1)' });
    burst(...center(w.x, w.y), '#b9b4aa', 14, 2.6);
    if (e.id === me) play('build');
    bumpBlocks(e.id, e.blocks);
    lastHl([[w.x, w.y]]);
  },
  wall_hit(e) {
    const o = wls.get(e.wall);
    if (o && o.el.classList.contains('shieldw')) csnd(Math.random() < 0.5 ? 'shield-hit-1' : 'shield-hit-2', 0.8);
    const att = e.piece != null ? pcs.get(e.piece) : pws.get(e.pawn);
    if (att) {
      const [fx, fy] = e.from, dx = (e.x - fx), dy = (e.y - fy), len = Math.hypot(dx, dy) || 1, k = Math.min(0.45, (len - 0.6) / len);
      att.el.style.zIndex = 900;
      att.el.animate([{ transform: T(fx, fy) }, { transform: `translate(${(fx + dx * k) * s}px,${(fy + dy * k) * s}px)`, offset: 0.45 }, { transform: T(fx, fy) }], { duration: 360, easing: 'ease-in-out' });
      setTimeout(() => { att.el.style.zIndex = 10 + fy * 2; }, 500);
    }
    setTimeout(() => {
      if (o) { o.el.classList.add('cracked'); o.el.querySelector('.stone').animate([{ transform: 'none' }, { transform: 'translateX(-7%) rotate(-3deg)' }, { transform: 'translateX(6%) rotate(2deg)' }, { transform: 'none' }], { duration: 195 }); }
      burst(...center(e.x, e.y), '#a8a39a', 16, 3.2);
      shake(0.8); play('hurt');
    }, 210);
    lastHl(e.from ? [e.from, [e.x, e.y]] : [[e.x, e.y]]);
  },
  check(e) {
    play('check');
    for (const k of e.kings) {
      const d = document.createElement('div'); d.className = 'hl check'; d.style.transform = T(k.x, k.y); $('layerHl').appendChild(d);
      d.animate([{ opacity: 0, transform: T(k.x, k.y) + ' scale(1.6)' }, { opacity: 1, transform: T(k.x, k.y) }], { duration: 225, easing: 'ease-out' });
      const o = [...pcs.values()].find(q => q.x === k.x && q.y === k.y);
      if (o) o.body.animate([{ transform: 'none' }, { transform: 'translateX(-8%)' }, { transform: 'translateX(7%)' }, { transform: 'none' }], { duration: 240 });
      if (k.id === me) toast('Тебе шах!', 'err');
    }
  },
  round(e) { $('phRound').textContent = `Круг ${e.round}`; if (e.fogOff) { toast('Туман войны рассеялся — теперь видно всю доску', 'warn'); play('start'); } },
  hidden_move() { play('move-opponent'); },
  zombie_wave(e) {
    S.zspawns = [...(S.zspawns || []), ...e.marks.map(([x, y]) => ({ x, y, at: S.round + 1 }))]; renderChaos();
    zsound('wave', 0.8);
    S.zombieWave = e.wave; renderZtHud();
    bannerChaos(e.total ? `Волна ${e.wave} из ${e.total}` : `Волна зомби ${e.wave}`, e.boss ? `${e.count} зомби, и с ними босс!` : e.fresh?.length ? `${e.count} зомби. Новые: ${e.fresh.map(z => E.ZT_NAMES[z]).join(', ')}` : `С краёв арены лезут ${e.count} зомби. Бей их фигурами!`, 'ЗОМБИ');
  },
  zombie_rise(e) { zombieAppear(e.monster, true); },
  zombie_hit(e) {
    const m = (S.monsters || []).find(q => q.id === e.monster), o = mns.get(e.monster); if (m) { m.hp = e.hp; if (o) updMonster(o, m); }
    o?.el.querySelector('.mfig').animate([{ filter: 'brightness(3)' }, { filter: 'none' }], { duration: 250 }); burst(...center(e.x, e.y), '#5c7a3a', 8, 1.6); play('hurt', 0.4);
  },
  zombie_strike(e) {
    const po = pcs.get(e.piece); if (po) po.el.animate([{ transform: T(...e.from) }, { transform: T((e.from[0] + e.to[0]) / 2, (e.from[1] + e.to[1]) / 2) }, { transform: T(...e.from) }], { duration: 280 });
    play('capture', 0.6);
  },
  zombie_gnaw(e) {
    mns.get(e.monster)?.el.querySelector('.mfig').animate([{ transform: 'none' }, { transform: `translate(${(e.at[0] - e.x) * s * 0.3}px,${(e.at[1] - e.y) * s * 0.3}px)` }, { transform: 'none' }], { duration: 220 });
    puff(...center(...e.at), 3, 0.4, 0.4); zsound('bite', 0.35);
  },
  zombie_boom(e) {
    for (const [x, y] of e.cells) { burst(...center(x, y), '#ff8a2a', 12, 2.2); puff(...center(x, y), 4, 0.8, 0.8); }
    play('mortar-boom-1', 0.6); if (!calm) shake(1.4);
  },
  turret_shot(e) { tracer(e.from, e.to); const o = sts.get(e.st), g = S.structs.find(q => q.id === e.st); if (o && g && e.ammo != null) { g.ammo = e.ammo; updStruct(o, g); } o?.el.querySelector('.body').animate([{ transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 180 }); play('aa-boom', 0.18); },
  mg_fire(e) {
    const g = S.structs.find(q => q.id === e.st), go = sts.get(e.st); if (go && g && e.ammo != null) { g.ammo = e.ammo; updStruct(go, g); }
    for (let k = 0; k < 5; k++) setTimeout(() => { tracer(e.from, e.to); play('aa-boom', 0.16); }, k * 90);
    for (const [x, y] of e.hits) setTimeout(() => burst(...center(x, y), '#ffe27a', 7, 1.5), 300);
  },
  mg_turn(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) st.dir = e.dir; if (o) setMgDir(o, e.dir); play('build', 0.5); },
  drive(e) {
    const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (!st || !o) return;
    st.dir = e.dir; st.fuel = e.fuel; updCar(o, st);
    o.el.animate([{ transform: T(...e.from) }, { transform: T(...e.to) }], { duration: 550, easing: 'ease-in-out' });
    st.x = e.to[0]; st.y = e.to[1]; o.x = st.x; o.y = st.y; o.el.style.transform = T(...e.to); o.el.style.zIndex = 9 + e.to[1] * 2;
    (e.mow || []).forEach(([x, y], i) => setTimeout(() => burst(...center(x, y), '#c9a46a', 6, 1.4), 80 + i * 25));
    puff(...center(...e.from), 4, 0.6, 0.6); play(st.car === 'tank' ? 'mortar-boom-1' : 'move-self', 0.5);
  },
  car_fix(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.broken = false; st.dmg = 0; st.fuel = e.fuel; if (o) updStruct(o, st); } S.parts = e.parts; renderZtHud(); burst(...center(e.x, e.y), '#ffe27a', 22, 2.6, { star: true }); play('build', 0.9); },
  car_in(e) {
    const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st), po = pcs.get(e.piece);
    if (po) { po.el.animate([{ transform: T(...e.from) }, { transform: T(e.x, e.y) + ' scale(.5)', opacity: 0 }], { duration: 400, fill: 'forwards' }); }
    S.pieces = S.pieces.filter(q => q.id !== e.piece); if (st) { st.crew = e.crew; if (o) updStruct(o, st); } play('move-self', 0.6);
  },
  car_out(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.crew = null; if (o) updStruct(o, st); } if (!S.pieces.find(q => q.id === e.piece.id)) S.pieces.push({ ...e.piece }); const po = pcs.get(e.piece.id) || makePiece(e.piece); updPiece(po, e.piece); po.el.animate([{ transform: T(...e.from) + ' scale(.5)', opacity: 0 }, { transform: T(e.piece.x, e.piece.y) }], { duration: 400 }); play('move-self', 0.6); },
  refuel(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.fuel = e.fuel; if (o) updStruct(o, st); } bumpBlocks(e.id, e.blocks); burst(...center(e.x, e.y), '#f7c631', 10, 1.6); play('build', 0.5); },
  car_break(e) {
    const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.broken = true; st.crew = null; st.dmg = 0; if (o) updStruct(o, st); }
    if (e.crew) { if (!S.pieces.find(q => q.id === e.crew.id)) S.pieces.push({ ...e.crew }); const po = pcs.get(e.crew.id) || makePiece(e.crew); updPiece(po, e.crew); }
    const [cx, cy] = center(e.x, e.y); burst(cx, cy, '#ff8a2a', 20, 2.6); puff(cx, cy, 8, 1, 1); play('mortar-boom-1', 0.7); if (!calm) shake(1);
  },
  tank_shot(e) {
    tracer(e.from, e.to); play('mortar-boom-1', 0.6);
    setTimeout(() => { for (const [x, y] of e.cells) { burst(...center(x, y), '#ff8a2a', 10, 2); puff(...center(x, y), 3, 0.6, 0.6); } if (!calm) shake(0.8); }, 250);
  },
  evac(e) { S.evac = { x: e.x, y: e.y, at: e.at }; renderChaos(); renderZtHud(); bannerChaos('Эвакуация!', `Через ${e.at - S.round} круга прилетит Чинук. Все живые короли — на площадку!`, 'ФИНАЛ'); play('check', 0.7); },
  evac_arrive(e) {
    if (evacEl) evacEl.remove();
    evacEl = document.createElement('div'); evacEl.className = 'chinook evacch'; evacEl.innerHTML = CHINOOK_SVG; $('layerFloat').appendChild(evacEl);
    evacEl.animate([{ transform: chinT(e.x - N, e.y - N, 135) }, { transform: chinT(e.x + 1.6, e.y - 1.2, 20) }], { duration: 1800, easing: 'cubic-bezier(.3,0,.2,1)' });
    evacEl.style.transform = chinT(e.x + 1.6, e.y - 1.2, 20); loopSound('chinook-loop', true, 0.6); setTimeout(() => loopSound('chinook-loop', false, 0.6), 4000);
  },
  flame(e) {
    const g = S.structs.find(q => q.id === e.st), go = sts.get(e.st); if (go && g && e.ammo != null) { g.ammo = e.ammo; updStruct(go, g); }
    e.cells.forEach(([x, y], i) => setTimeout(() => { const [cx, cy] = center(x, y); burst(cx, cy, '#ff8a2a', 12, 2.2); burst(cx, cy, '#ffd34d', 6, 1.4); puff(cx, cy, 2, 0.5, 0.5); }, i * 50));
    play('mortar-boom-1', 0.25);
  },
  upgrade(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.up = e.up; if (o) updStruct(o, st); } S.parts = e.parts; renderZtHud(); burst(...center(e.x, e.y), '#ffe27a', 22, 2.6, { star: true }); play('pawn-max', 0.7); },
  armor(e) { const pc = S.pieces.find(o => o.id === e.piece); if (pc) pc.armor = 1; const o = pcs.get(e.piece); if (o && pc) updPiece(o, pc); S.parts = e.parts; renderZtHud(); burst(...center(e.x, e.y), '#c8d2dc', 18, 2.2, { star: true }); play('build', 0.8); },
  armor_break(e) { const pc = S.pieces.find(o => o.id === e.piece); if (pc) pc.armor = 0; const o = pcs.get(e.piece); if (o && pc) updPiece(o, pc); burst(...center(e.x, e.y), '#c8d2dc', 16, 2.4); play('hurt', 0.6); if (pc && pc.owner === me) toast('Броня спасла фигуру от укуса', 'warn'); },
  loot_drop(e) { if (!(S.loot || []).some(l => l.id === e.loot.id)) (S.loot ||= []).push({ ...e.loot }); else S.loot = S.loot.map(l => l.id === e.loot.id ? { ...e.loot } : l); renderLoot(); const el = lootEls.get(e.loot.id); el?.animate([{ transform: T(e.x, e.y - 0.6) + ' scale(.4)', opacity: 0 }, { transform: T(e.x, e.y) }], { duration: 350 }); },
  loot_pick(e) {
    S.loot = (S.loot || []).filter(l => l.id !== e.loot); S.parts = e.parts; renderLoot(); renderZtHud();
    burst(...center(e.x, e.y), '#e8eef4', 10, 1.8); play('pawn-max', 0.45);
  },
  veteran(e) { const pc = S.pieces.find(o => o.id === e.piece); if (pc) { pc.star = 1; pc.armor = 1; const o = pcs.get(e.piece); if (o) updPiece(o, pc); } burst(...center(e.x, e.y), '#ffd34d', 26, 3, { star: true }); play('pawn-max', 0.8); if (e.owner === me) toast('Ветеран: 5 зомби — звезда и броня'); },
  promote(e) { const pc = S.pieces.find(o => o.id === e.piece); if (pc) { pc.kind = e.to; const o = pcs.get(e.piece); if (o) updPiece(o, pc); } burst(...center(e.x, e.y), '#ffd34d', 34, 3.4, { star: true }); play('pawn-max', 1); if (e.owner === me) toast(`Повышение: ${E.PIECE_NAMES[e.from]} стала фигурой «${E.PIECE_NAMES[e.to]}»`); },
  wire_snag(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.hp = e.hp; if (o) updStruct(o, st); } o?.el.querySelector('.body').animate([{ transform: 'translateX(-6%)' }, { transform: 'translateX(6%)' }, { transform: 'none' }], { duration: 220 }); burst(...center(e.x, e.y), '#8a1a1a', 6, 1.2); },
  resupply(e) { for (const [id, a] of e.sts) { const st = S.structs.find(o => o.id === id), o = sts.get(id); if (st) { st.ammo = a; if (o) updStruct(o, st); } } },
  action_left(e) { const q = E.player(S, e.id); if (q) q.acted = S.cfg.ztActions - e.left; renderZtHud(); },
  reload(e) { const st = S.structs.find(o => o.id === e.st), o = sts.get(e.st); if (st) { st.ammo = e.ammo; if (o) updStruct(o, st); } play('build', 0.7); burst(...center(e.x, e.y), '#ffe27a', 8, 1.4); bumpBlocks(e.id, e.blocks); },
  struct_hurt(e) { const st = S.structs.find(o => o.id === e.oid), o = sts.get(e.oid); if (st && o) { st.dmg = S.cfg.ztStructHp - e.hp; updStruct(o, st); } o?.el.querySelector('.body').animate([{ transform: 'translateX(-9%)', filter: 'brightness(2)' }, { transform: 'translateX(9%)' }, { transform: 'none', filter: 'none' }], { duration: 250 }); puff(...center(e.x, e.y), 3, 0.5, 0.5); },
  zombie_spit(e) {
    const d = document.createElement('div'); d.className = 'spit'; $('layerObj').appendChild(d);
    d.animate([{ transform: T(...e.from) }, { transform: T((e.from[0] + e.to[0]) / 2, (e.from[1] + e.to[1]) / 2 - 0.8) }, { transform: T(...e.to) }], { duration: 300, fill: 'forwards' }).finished.then(() => { d.remove(); burst(...center(...e.to), '#9be33a', 10, 1.6); });
    zsound('bite', 0.4);
  },
  zombie_stun(e) { for (const id of e.ids) { const o = mns.get(id); o?.el.classList.add('stunned'); } },
  fort_hit(e) {
    if (S.fort) S.fort.hp = e.hp; renderFort();
    fortEl?.querySelector('.body').animate([{ transform: 'translateX(-8%)', filter: 'brightness(2)' }, { transform: 'translateX(8%)' }, { transform: 'none', filter: 'none' }], { duration: 350 });
    puff(...center(e.x, e.y), 6, 0.9, 0.8); play('hurt', 0.7); if (!calm) shake(1);
  },
  revive(e) {
    const q = E.player(S, e.id); if (q) { q.alive = true; q.king = true; }
    if (!S.pieces.find(o => o.id === e.piece.id)) S.pieces.push({ ...e.piece });
    const po = pcs.get(e.piece.id) || makePiece(e.piece); updPiece(po, e.piece);
    po.el.animate([{ transform: T(e.piece.x, e.piece.y - 1) + ' scale(.4)', opacity: 0 }, { transform: T(e.piece.x, e.piece.y), opacity: 1 }], { duration: 600 });
    burst(...center(e.piece.x, e.piece.y), '#ffe27a', 20, 2.6, { star: true }); play('pawn-max', 0.7); bumpBlocks(e.by, e.blocks); renderZtHud();
  },
  bear_maul(e) {
    const [cx, cy] = center(e.x, e.y); burst(cx, cy, '#8a1a1a', 26, 3.4); burst(cx, cy, '#6b4a2a', 12, 2.4); bloodAt(e.x, e.y, true);
    floatText(e.x, e.y - 0.8, 'РРРАР!', '#e0b07a', 0.9); playAny(['bear-roar', 'bear']) || play('hurt', 0.8); if (!calm) shake(1.6);
    if (e.victim && e.victim.owner === me) toast(`Медведь задрал твою фигуру (${E.PIECE_NAMES[e.victim.kind]})`, 'err');
  },
  bear_flee(e) { floatText(e.x, e.y - 0.8, e.king ? 'Испугался короля!' : e.boar ? 'Кабан удирает!' : 'Убегает!', '#e0d27a', 0.7); const o = mns.get(e.monster); if (o) o.el.classList.add('fleeing'); },
  zombie_bite(e) {
    const [cx, cy] = center(e.x, e.y); burst(cx, cy, '#8a1a1a', 22, 3); burst(cx, cy, '#7f9e5c', 10, 2);
    if (!S.together) floatText(e.x, e.y - 0.7, 'КУСЬ', '#b5e07a', 0.9); zsound('bite', 0.9); if (!calm) shake(1);
    if (e.victim && e.victim.owner === me) toast(e.victim.kind === 0 ? 'Зомби укусил твоего короля!' : `Зомби укусил твою фигуру (${E.PIECE_NAMES[e.victim.kind]}) — через круг она встанет зомби`, 'err');
  },
  zombie_dead(e) {
    const o = mns.get(e.monster); S.monsters = (S.monsters || []).filter(q => q.id !== e.monster);
    if (o) { mns.delete(e.monster); o.el.animate([{ transform: T(e.x, e.y), opacity: 1 }, { transform: T(e.x, e.y) + ' rotate(80deg) scale(.8)', opacity: 1, offset: 0.5 }, { transform: T(e.x, e.y + 0.3) + ' rotate(90deg) scale(.6)', opacity: 0 }], { duration: 600, fill: 'forwards' }).finished.then(() => o.el.remove()); }
    const [cx, cy] = center(e.x, e.y); burst(cx, cy, '#5c7a3a', 16, 2.6); puff(cx, cy, 5, 0.6);
    if (e.mkind === 'boar' || e.mkind === 'bear') { playAny([e.mkind + '-dead', e.mkind + '-roar']) || play('hurt', 0.6); floatText(e.x, e.y - 1, e.mkind === 'bear' ? 'Медведь повержен' : 'Кабан пойман', '#e0b07a', 0.7); if (e.by === me) toast(`${e.mkind === 'bear' ? 'Медведь' : 'Кабан'}: +${e.reward} монет`); }
    else if (e.mkind === 'zombie' || !e.mkind) zsound('death', 0.7);
    else if (e.mkind === 'wolf') { csnd('wolf-growl', 0.7); if (e.how === 'fire') burst(cx, cy, '#ff9a3d', 10, 1.8); }
    else { const o2 = mns.get(e.monster); if (o2) { mns.delete(e.monster); o2.el.animate([{ opacity: 1 }, { opacity: 0, transform: o2.el.style.transform + ' scale(.6)' }], { duration: 350, fill: 'forwards' }).finished.then(() => o2.el.remove()); } }
    if (e.reward) { floatText(e.x, e.y - 0.6, `+${e.reward}${ic('brick')}`, '#ffd34d', 0.7); bumpBlocks(e.by, e.blocks); }
  },
  coinbird(e) { coinBird(e); },
  coinbird_gone(e) { const el = coinBirds.get(e.bird); if (el) el.classList.add('taken'); },
  coinbird_taken(e) {
    const el = coinBirds.get(e.bird), p = E.player(S, e.id);
    if (el) { el.classList.add('taken'); const r = el.getBoundingClientRect(); const c = document.createElement('div'); c.className = 'birdcoin'; c.innerHTML = `+5 ${ic('brick')}<small>${p ? esc(p.name) : ''}</small>`; c.style.left = r.left + r.width / 2 + 'px'; c.style.top = r.top + 'px'; document.body.appendChild(c); c.animate([{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-20px) scale(1.1)', opacity: 1, offset: 0.25 }, { transform: 'translate(-50%,-60px)', opacity: 0 }], { duration: 1500 }).finished.then(() => c.remove()); }
    bumpBlocks(e.id, e.blocks); play(e.id === me ? 'pawn-max' : 'move-opponent', 0.7);
    if (e.id === me) toast('Ты поймал птицу: +5 монет!'); else if (p) toast(`${p.name} поймал птицу с монетами`);
  },
  thicket(e) {
    S.bush = [e.y * N + e.x]; renderChaos(); renderDecor();
    const [cx, cy] = center(e.x, e.y); burst(cx, cy, '#3d7a2a', 26, 3); puff(cx, cy, 10, 1); play('build');
    floatText(e.x, e.y - 0.8, 'Таинственный куст…', '#9be37a', 0.8);
  },
  thicket_grow(e) {
    S.bush = S.bush || [];
    e.cells.forEach((c, i) => setTimeout(() => {
      if (!S.bush.includes(c.y * N + c.x)) S.bush.push(c.y * N + c.x);
      const o = c.piece != null && pcs.get(c.piece);
      if (o) o.el.animate([{ transform: T(c.x, c.y), opacity: 1 }, { transform: T(c.x, c.y) + ' scale(.4) rotate(25deg)', opacity: 0, filter: 'hue-rotate(80deg) saturate(3)' }], { duration: 500, fill: 'forwards' });
      renderChaos(); renderDecor();
      const b = [...$('layerChaos').querySelectorAll('.cmark.bush')].find(q => q.dataset.i == c.y * N + c.x);
      if (b) b.firstElementChild?.animate([{ transform: 'scale(0) rotate(-40deg)' }, { transform: 'scale(1.15)', offset: 0.7 }, { transform: 'none' }], { duration: 500, easing: 'ease-out' });
      burst(...center(c.x, c.y), '#4f9a34', 14, 2.4); play('move-opponent', 0.5);
      if (o && o.owner === me) toast('Заросли поглотили твою фигуру', 'err');
    }, i * 300));
  },
  bush_burn(e) { S.bush = (S.bush || []).filter(i => i !== e.y * N + e.x); renderChaos(); renderDecor(); burst(...center(e.x, e.y), '#ff8a1a', 16, 2.6); puff(...center(e.x, e.y), 8, 0.8); },
  research(e) {
    const k = E.kingOf(S, e.id); if (k) for (let i = 0; i < 5; i++) flyBrick(k.x, k.y, e.x, e.y, i * 60);
    bumpBlocks(e.id, e.blocks); const p = E.player(S, e.id); if (p) p.research = { key: e.key, at: e.at };
    if (e.id === me) play('build');
    renderEco();
  },
  research_done(e) {
    const p = E.player(S, e.id); if (p) { (p.tech ||= {})[e.key] = true; p.research = null; }
    if (e.x != null) { burst(...center(e.x, e.y), '#7fd4ff', 26, 3.2, { star: true }); floatText(e.x, e.y - 0.8, `${TECH_ICON[e.key]} ${E.TECH_NAMES[e.key]}!`, '#7fd4ff', 0.85); }
    if (e.id === me) { play('pawn-max', 0.8); toast(`Исследование готово: ${E.TECH_NAMES[e.key]} — ${E.TECH_TEXT[e.key]}`); }
    renderEco();
  },
  strike_cancel(e) {   // станцию сломали: метка цели гаснет, залпа не будет
    S.strikes = (S.strikes || []).filter(o => o.id !== e.strike); renderChaos(); renderHl();
    puff(...center(e.x, e.y), 6, 0.9, 0.8);
  },
  research_lost(e) { const p = E.player(S, e.id); if (p) p.research = null; if (e.id === me) toast(`Лабораторию сломали — исследование «${E.TECH_NAMES[e.key]}» пропало`, 'err'); },
  board(e) { setTimeout(() => splash(e.x, e.y, 0.8), 250); },
  chaos(e) {
    const sub = {
      meteor: `${S.cfg.meteorCount} метеоритов упадут по одному за круг — цифры на клетках`,
      snail: 'Через 2 круга в центре появится неуязвимая улитка. Она охотится на ближайшую фигуру',
      scp: 'Через 2 круга появится SCP-096. НЕ СМОТРИТЕ НА НЕГО',
      lava: `Через круг вся вода станет лавой на ${S.cfg.lavaRounds} круга, а ещё через круг лава зальёт берег`,
      heli: 'Вертолёт ищет ладьи и ферзей и бьёт по ним залпом фугасов',
      hog: 'Хог райдер снесёт все постройки на отмеченной линии',
      tornado: `Торнадо ${S.cfg.tornadoRounds} круга раскидывает фигуры`,
      thicket: 'В центре вырос куст. Раз в 2 круга он разрастается и поглощает всё рядом',
      boar: `С края вышел кабан. Бродит и удирает от фигур; взявший получит ${S.cfg.boarReward} монет`,
      bear: `Медведь идёт к самой слабой фигуре: рядом с ней задерёт (50%) или убежит. Взявший получит ${S.cfg.bearReward} монет`,
    }[e.kind];
    bannerChaos(e.title, sub); if (e.kind === 'hog') play('hog-rider', 1); else play('check', 0.8); shake(1);
    if (e.kind === 'meteor') S.meteors = e.meteors;
    if (e.kind === 'snail' || e.kind === 'scp') (S.spawns ||= []).push({ kind: e.kind, x: e.x, y: e.y, at: e.at });
    if (e.kind === 'lava') { S.lava = { from: e.from, until: e.until }; for (let i = 0; i < N * N; i++) if (S.cells[i] === 2) $('squares').children[i].classList.add('lavawarn'); }
    if (e.kind === 'heli') { S.heli = e.heli; makeHeli(); const n = N, h = e.heli, out = [h.x <= 0 ? -4 : h.x >= n - 1 ? n + 3 : h.x, h.y <= 0 ? -4 : h.y >= n - 1 ? n + 3 : h.y]; heliEl.dataset.ang = Math.atan2(h.y - out[1], h.x - out[0]) * 180 / Math.PI + 90; flyHeli(out, [h.x, h.y], 1600); loopSound('heli-rotor', true, 0.55); }
    if (e.kind === 'hog') S.hog = { axis: e.axis, line: e.line, dir: e.dir, at: e.at };
    if (e.kind === 'tornado') { S.tornado = { x: e.x, y: e.y, until: e.until }; }
    renderChaos();
  },
  meteor_hit(e) {
    const [cx, cy] = center(e.x, e.y), L = $('layerFloat');
    const m = document.createElement('div'); m.className = 'meteor'; L.appendChild(m);
    const sx = cx + s * 4, sy = cy - s * 7;
    play('meteor', 0.9);
    m.animate([{ transform: `translate(${sx}px,${sy}px) rotate(-30deg) scale(.5)` }, { transform: `translate(${cx}px,${cy}px) rotate(-30deg) scale(1.1)` }], { duration: 420, easing: 'ease-in' }).finished.then(() => {
      m.remove(); explode(e.x, e.y); shake(2.2); addScorch(e.x, e.y); burst(cx, cy, '#6b4a2c', 26, 4.5);
      S.meteors = (S.meteors || []).filter(o => o.x !== e.x || o.y !== e.y);
      (S.flames ||= []).push({ x: e.x, y: e.y, until: S.round + 3 }); sqEl(e.x, e.y).classList.add('burning');
      renderChaos();
    });
    for (let i = 0; i < 6; i++) setTimeout(() => { const t = i / 6; puff(sx + (cx - sx) * t, sy + (cy - sy) * t, 2, 0.4, 1.2); }, i * 60);
  },
  flames_out(e) { for (const [x, y] of e.cells) { sqEl(x, y).classList.remove('burning'); puff(...center(x, y), 6, 0.7); } S.flames = (S.flames || []).filter(f => !e.cells.some(([x, y]) => x === f.x && y === f.y)); },
  monster_spawn(e) {
    const m = e.monster;
    if (m.kind === 'zombie') return zombieAppear(m, false);
    if (m.kind === 'pea' || m.kind === 'creeper') {
      if (!S.monsters.find(q => q.id === m.id)) S.monsters.push({ ...m });
      const o = mns.get(m.id) || makeMonster(m); updMonster(o, m);
      o.el.querySelector('.mfig').animate([{ transform: 'translateY(40%) scale(.2)', opacity: 0 }, { transform: 'translateY(-12%) scale(1.15)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 500, easing: 'ease-out' });
      puff(...center(m.x, m.y), 6, 0.7); if (m.kind === 'creeper') csnd('creeper-hiss', 0.4); return;
    }
    if (m.kind === 'boar' || m.kind === 'bear') {
      if (!S.monsters) S.monsters = []; if (!S.monsters.find(q => q.id === m.id)) S.monsters.push({ ...m });
      const o = mns.get(m.id) || makeMonster(m); updMonster(o, m);
      o.el.querySelector('.mfig').animate([{ transform: 'translateY(30%) scale(.3)', opacity: 0 }, { transform: 'translateY(-15%) scale(1.15)', opacity: 1, offset: 0.6 }, { transform: 'none' }], { duration: 650, easing: 'ease-out' });
      puff(...center(m.x, m.y), 8, 0.8); burst(...center(m.x, m.y), '#8a6a4a', 14, 2.2);
      floatText(m.x, m.y - 0.9, m.kind === 'bear' ? 'Медведь!' : 'Кабан!', '#e0b07a', 0.8);
      playAny([m.kind + '-roar', m.kind]) || play('hurt', 0.5); renderChaos(); return;
    } S.spawns = (S.spawns || []).filter(o => o.x !== m.x || o.y !== m.y);
    if (!S.monsters) S.monsters = []; if (!S.monsters.find(q => q.id === m.id)) S.monsters.push({ ...m });
    const o = mns.get(m.id) || makeMonster(m); updMonster(o, m);
    const [cx, cy] = center(m.x, m.y);
    if (m.kind === 'scp') {
      o.el.querySelector('.mfig').animate([{ transform: 'translateY(60%) scaleY(.2)', opacity: 0, filter: 'brightness(0)' }, { transform: 'none', opacity: 1, filter: 'brightness(1)' }], { duration: 1100, easing: 'ease-out' });
      puff(cx, cy, 18, 1.2, 1.3); burst(cx, cy, '#222', 20, 2.5); flashScreen('rgba(0,0,0,.35)');
      floatText(m.x, m.y - 1.3, 'SCP-096', '#ddd', 0.8);
    } else {
      o.el.querySelector('.mfig').animate([{ transform: 'scale(0) rotate(-200deg)' }, { transform: 'scale(1.3)', offset: 0.7 }, { transform: 'none' }], { duration: 700, easing: 'ease-out' });
      burst(cx, cy, '#a6d44f', 24, 3); floatText(m.x, m.y - 0.9, 'Улитка-убийца!', '#a6d44f', 0.8);
    }
    play('hurt', 0.6); renderChaos();
  },
  monster_move(e) {
    const o = mns.get(e.monster); if (!o) return;
    if (e.from[0] !== e.to[0]) o.flip = e.to[0] < e.from[0];
    o.el.classList.toggle('flip', !!o.flip);
    if (e.kind === 'boar' || e.kind === 'bear' || e.kind === 'wolf' || e.kind === 'creeper') {
      if (e.swap) csnd('wolf-growl', 0.8);
      o.el.classList.toggle('flip', !!o.flip);
      o.el.animate([{ transform: T(...e.from) }, { transform: T((e.from[0] + e.to[0]) / 2, (e.from[1] + e.to[1]) / 2) + ' translateY(-10%)' }, { transform: T(...e.to) }], { duration: e.eat ? 260 : 360, easing: 'ease-in-out' });
      o.el.style.transform = T(...e.to); o.el.style.zIndex = 9 + e.to[1] * 2;
      const m = (S.monsters || []).find(q => q.id === e.monster); if (m) { m.x = e.to[0]; m.y = e.to[1]; m.state = e.state; }
      o.el.classList.toggle('fleeing', e.state === 'flee');
      puff(...center(...e.from), 2, 0.4);
      return;
    }
    if (e.kind === 'zombie') {
      o.el.animate([{ transform: T(...e.from) }, { transform: T((e.from[0] + e.to[0]) / 2, (e.from[1] + e.to[1]) / 2) + ' rotate(' + (o.flip ? 8 : -8) + 'deg)' }, { transform: T(...e.to) }], { duration: 240, easing: 'ease-in-out' });
      o.el.style.transform = T(...e.to); o.el.style.zIndex = 9 + e.to[1] * 2;
      const m = (S.monsters || []).find(q => q.id === e.monster); if (m) { m.x = e.to[0]; m.y = e.to[1]; }
      if (performance.now() - zGroanAt > 7000 && Math.random() < 0.1) { zGroanAt = performance.now(); zsound('groan', 0.45); }
      return;
    }
    const dur = e.kind === 'scp' ? 300 : 480;
    if (e.kind === 'scp') { o.el.classList.add('walking'); clearTimeout(o.wt); o.wt = setTimeout(() => o.el.classList.remove('walking'), 420); }
    o.el.animate(e.kind === 'scp' ? [{ transform: T(...e.from) }, { transform: T(...e.to) }] : [{ transform: T(...e.from) }, { transform: T((e.from[0] + e.to[0]) / 2, (e.from[1] + e.to[1]) / 2) + ' scaleX(1.25) scaleY(.85)' }, { transform: T(...e.to) }], { duration: e.jump ? 600 : dur, easing: 'ease-in-out' });
    o.el.style.transform = T(...e.to); o.el.style.zIndex = 9 + e.to[1] * 2;
    const m = (S.monsters || []).find(q => q.id === e.monster); if (m) { m.x = e.to[0]; m.y = e.to[1]; }
    if (e.kind === 'snail') { const sl = document.createElement('div'); sl.className = 'slimetrail'; sl.style.transform = T(...e.from); $('layerScorch').appendChild(sl); sl.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 9000, fill: 'forwards' }).finished.then(() => sl.remove()); }
    else { puff(...center(...e.from), 3, 0.6); if (!calm) shake(0.5); }
    if (e.eat) { if (e.kind === 'snail') { floatText(e.to[0], e.to[1] - 0.7, 'ХРУМ', '#a6d44f', 0.9); burst(...center(...e.to), '#a6d44f', 20, 3); } }
  },
  monster_target(e) { const m = (S.monsters || []).find(q => q.id === e.monster); if (m) m.target = e.piece; const p = pcs.get(e.piece); if (p && p.owner === me && (!m || m.kind === 'snail')) toast('Улитка-убийца выбрала твою фигуру жертвой!', 'warn'); renderChaos(); },
  scp_scream(e) {
    const o = mns.get(e.monster); const m = (S.monsters || []).find(q => q.id === e.monster); if (m) { m.state = 'rage'; m.target = e.piece; }
    if (o) { o.flip = e.px < e.x; o.el.classList.toggle('flip', o.flip); scpState(o, 'rage'); o.el.classList.add('screaming'); setTimeout(() => o.el.classList.remove('screaming'), 1600); }
    play('scream', 1); flashScreen('rgba(120,0,0,.35)'); shake(3); setTimeout(() => shake(2), 300); setTimeout(() => shake(1.5), 650);
    // взгляд: линия от него к фигуре
    const [ax, ay] = center(e.x, e.y), [bx, by] = center(e.px, e.py), ln = document.createElement('div'); ln.className = 'stare';
    ln.style.left = ax + 'px'; ln.style.top = ay - s * 0.9 + 'px'; ln.style.width = Math.hypot(bx - ax, by - ay + s * 0.9) + 'px'; ln.style.transform = `rotate(${Math.atan2(by - ay + s * 0.9, bx - ax)}rad)`;
    $('layerFloat').appendChild(ln); ln.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 0 }], { duration: 1600 }).finished.then(() => ln.remove());
    floatText(e.x, e.y - 1.4, 'А-А-А-А-А!!!', '#ff3b3b', 1.1);
    if (e.owner === me) toast('SCP-096 увидел твою фигуру. Он придёт за ней.', 'err');
    renderChaos();
  },
  scp_rip(e) {
    const o = mns.get(e.monster), v = pcs.get(e.victim.id), col = colorOf(e.victim.owner);
    if (o) { o.el.animate([{ transform: T(...e.from) }, { transform: T(e.x, e.y) }], { duration: 220, easing: 'ease-in' }); o.el.style.transform = T(e.x, e.y); o.el.classList.add('ripping'); setTimeout(() => { o.el.classList.remove('ripping'); scpState(o, 'rest'); }, 1300); }
    if (v) { pcs.delete(e.victim.id); const tr = T(e.x, e.y);
      v.el.animate([{ transform: tr, filter: 'none' }, { transform: tr + ' scale(1.15,.85)', filter: 'brightness(1.4) sepia(1) hue-rotate(-40deg) saturate(5)', offset: 0.35 }, { transform: tr + ' scale(1.5,.2)', opacity: 0, filter: 'brightness(.4) sepia(1) hue-rotate(-40deg) saturate(6)' }], { duration: 420, easing: 'ease-in', fill: 'forwards' }).finished.then(() => v.el.remove()); }
    setTimeout(() => { gore(e.x, e.y, e.chunks, col); shake(3.5); flashScreen('rgba(160,0,0,.4)'); play('hurt', 1); }, 200);
    if (e.victim.owner === me) toast('SCP-096 разорвал твою фигуру', 'err');
    const m = (S.monsters || []).find(q => q.id === e.monster); if (m) { m.x = e.x; m.y = e.y; m.state = 'rest'; m.target = null; }
  },
  scp_idle(e) { const o = mns.get(e.monster); if (o) scpState(o, 'idle'); const m = (S.monsters || []).find(q => q.id === e.monster); if (m) { m.state = 'idle'; m.target = null; } },
  lava_on(e) {
    for (let i = 0; i < N * N; i++) if (S.cells[i] === 2) { const el = $('squares').children[i]; el.classList.remove('lavawarn'); el.classList.add('lava'); el.animate([{ filter: 'brightness(3)' }, { filter: 'none' }], { duration: 700, delay: Math.random() * 300 }); }
    flashScreen('rgba(255,90,0,.25)'); shake(1.5); play('hurt', 0.6);
    if (!calm) for (let i = 0; i < N * N; i++) if (S.cells[i] === 2 && Math.random() < 0.3) burst(...center(i % N, Math.floor(i / N)), '#ff8a1a', 6, 2.4);
  },
  lava_spread(e) {
    flashScreen('rgba(255,90,0,.2)'); play('hurt', 0.6); if (!calm) shake(1.2);
    e.cells.forEach((c, k) => setTimeout(() => {
      S.cells[c.y * N + c.x] = 2; const el = sqEl(c.x, c.y); el.classList.add('water', 'lava');
      el.animate([{ filter: 'brightness(3)', transform: 'scale(.6)' }, { filter: 'none', transform: 'none' }], { duration: 500, easing: 'ease-out' });
      if (!calm || k % 3 === 0) burst(...center(c.x, c.y), '#ff8a1a', 8, 2.4);
    }, Math.min(900, k * 25)));
    S.bush = (S.bush || []).filter(i => !e.cells.some(c => c.y * N + c.x === i)); renderChaos(); renderDecor();
    floatText(...(e.cells[0] ? [e.cells[0].x, e.cells[0].y - 0.6] : [N / 2, N / 2]), 'Лава выходит из берегов!', '#ff9a3d', 0.7);
  },
  lava_off(e) {
    for (const [x, y] of (e && e.land) || []) { S.cells[y * N + x] = 1; const el = sqEl(x, y); el.classList.remove('water', 'lava', 'lavawarn'); addScorch(x, y); puff(...center(x, y), 2, 0.5); }
    [...$('squares').children].forEach((el, i) => { if (el.classList.contains('lava')) puff(...center(i % N, Math.floor(i / N)), 3, 0.5); el.classList.remove('lava', 'lavawarn'); }); S.lava = null; applyState();
  },
  heli_move(e) { flyHeli(e.from, e.to, 950); if (S.heli) { S.heli.x = e.to[0]; S.heli.y = e.to[1]; S.heli.mark = null; } renderChaos(); },
  heli_mark(e) { if (S.heli) S.heli.mark = [e.x, e.y]; renderChaos(); play(Math.random() < 0.5 ? 'heli-target-1' : 'heli-target-2', 1); if (e.owner === me) toast('Вертолёт навёлся на твою фигуру — уводи её!', 'warn'); },
  heli_salvo(e) {
    const [hx, hy] = center(...e.from);
    play(Math.random() < 0.5 ? 'heli-dive-1' : 'heli-dive-2', 1);
    // пикирует на цель: рывок к метке и вниз, потом обратно
    if (heliEl) { const a = +heliEl.dataset.ang || 0, mx = e.cells.reduce((q, c) => q + c.x, 0) / e.cells.length, my = e.cells.reduce((q, c) => q + c.y, 0) / e.cells.length, px = e.from[0] + (mx - e.from[0]) * 0.45, py = e.from[1] + (my - e.from[1]) * 0.45, ang = Math.atan2(my - e.from[1], mx - e.from[0]) * 180 / Math.PI + 90;
      let a1 = ang; while (a1 - a < -180) a1 += 360; while (a1 - a > 180) a1 -= 360;
      heliEl.animate([{ transform: heliT(...e.from, a) }, { transform: heliT(px, py, a1) + ' scale(.82) rotateX(25deg)', offset: 0.35 }, { transform: heliT(px, py, a1) + ' scale(.82)', offset: 0.7 }, { transform: heliT(...e.from, a1) }], { duration: 2200, easing: 'ease-in-out' });
      heliShadow.animate([{ transform: heliT(...e.from, a, 1) }, { transform: heliT(px - 0.6, py - 0.9, a1, 1) + ' scale(.95)', offset: 0.35 }, { transform: heliT(px - 0.6, py - 0.9, a1, 1) + ' scale(.95)', offset: 0.7 }, { transform: heliT(...e.from, a1, 1) }], { duration: 2200, easing: 'ease-in-out' });
      heliEl.dataset.ang = a1; placeHeli(...e.from); }
    const from2 = heliEl ? [e.from[0] + (e.cells[0].x - e.from[0]) * 0.45, e.from[1] + (e.cells[0].y - e.from[1]) * 0.45] : e.from;
    e.cells.forEach((c, i) => setTimeout(() => {
      const path = rocketPath(from2, [c.x, c.y], 0.3 + Math.random() * 0.4);
      flyRocket(path, 0.35, 1, 420).then(() => { explode(c.x, c.y); if (c.hit) { burst(...center(c.x, c.y), '#ffb347', 20, 4); } else floatText(c.x, c.y - 0.5, 'мимо', '#ddd', 0.5); addScorch(c.x, c.y); });
      puff(...center(...from2), 3, 0.8);
    }, 800 + i * 110));
    play('move-opponent', 0.7);
    if (S.heli) S.heli.mark = null; setTimeout(renderChaos, 200);
  },
  heli_aa(e) {
    if (!heliEl) return;
    const [ax, ay] = center(...e.aaPos), r = heliEl.getBoundingClientRect(), w = $('layerFloat').getBoundingClientRect(), sc = w.width / ($('layerFloat').offsetWidth || 1);
    const bx = (r.left + r.width / 2 - w.left) / sc, by = (r.top + r.height / 2 - w.top) / sc;
    for (let k = 0; k < 5; k++) setTimeout(() => { const tr = document.createElement('div'); tr.className = 'tracer'; tr.style.left = ax + 'px'; tr.style.top = ay + 'px'; tr.style.width = Math.hypot(bx - ax, by - ay) + 'px'; tr.style.transform = `rotate(${Math.atan2(by - ay, bx - ax)}rad)`; $('layerFloat').appendChild(tr); tr.animate([{ opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }, { opacity: 0 }], { duration: 260 }).finished.then(() => tr.remove()); }, k * 70);
    play('aa-gun', 0.8);
    setTimeout(() => { if (e.hit) { burst(bx, by, '#ffb347', 24, 4); puff(bx, by, 10, 1); play('aa-boom', 0.9); } else floatText(Math.round(bx / s - 0.5), Math.round(by / s - 0.5) - 0.5, 'мимо', '#ddd', 0.6); }, 360);
  },
  heli_down(e) {
    loopSound('heli-rotor', false);
    if (!heliEl) makeHeli();
    heliEl.dataset.dying = 1; const el = heliEl, sh = heliShadow; heliEl = heliShadow = null;
    const a = +el.dataset.ang || 0, [cx, cy] = center(e.x, e.y);
    el.classList.add('falling');
    const smk = setInterval(() => { const r = el.getBoundingClientRect(), w = $('layerFloat').getBoundingClientRect(), sc = w.width / ($('layerFloat').offsetWidth || 1); puff((r.left + r.width / 2 - w.left) / sc, (r.top + r.height / 2 - w.top) / sc, 3, 0.6, 1.3); burst((r.left + r.width / 2 - w.left) / sc, (r.top + r.height / 2 - w.top) / sc, '#ff8a1a', 3, 1.5); }, 60);
    el.animate([{ transform: heliT(e.x, e.y, a) }, { transform: heliT(e.x + 0.6, e.y - 0.4, a + 400) + ' scale(.95)', offset: 0.5 }, { transform: heliT(e.x, e.y, a + 900) + ' scale(.7)' }], { duration: 1300, easing: 'ease-in', fill: 'forwards' }).finished.then(() => {
      clearInterval(smk); el.remove(); explode(e.x, e.y); setTimeout(() => explode(e.x, e.y), 180); shake(4); addScorch(e.x, e.y); burst(cx, cy, '#555', 30, 5);
      const wreck = document.createElement('div'); wreck.className = 'heli wreck'; wreck.innerHTML = HELI_SVG; wreck.style.transform = heliT(e.x, e.y, a + 900) + ' scale(.7)'; $('layerObj').appendChild(wreck);
      wreck.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 6000, fill: 'forwards' }).finished.then(() => wreck.remove());
      for (const d of e.crates) { if (!S.drops.find(q => q.id === d.id)) S.drops.push({ ...d }); const o = crs.get(d.id) || makeCrate(d); updCrate(o, d); const tr = T(e.x, e.y); o.el.animate([{ transform: tr + ' scale(.3)' }, { transform: T((e.x + d.x) / 2, (e.y + d.y) / 2 - 1) }, { transform: T(d.x, d.y) }], { duration: 600, easing: 'ease-out' }); }
    });
    sh.animate([{ opacity: 0.25 }, { opacity: 0 }], { duration: 1300, fill: 'forwards' }).finished.then(() => sh.remove());
    floatText(e.x, e.y - 1, 'Вертолёт сбит!', '#ffcf3d', 0.9);
    if (e.by === me) toast('Твоя ПВО сбила вертолёт! Забирай ящики');
    S.heli = null;
  },
  heli_leave(e) {
    loopSound('heli-rotor', false);
    if (!heliEl) return; const n = N, to = [e.x < n / 2 ? -5 : n + 4, e.y < n / 2 ? -5 : n + 4];
    flyHeli([e.x, e.y], to, 1400); const el = heliEl, sh = heliShadow; heliEl = heliShadow = null; el.dataset.dying = 1;
    setTimeout(() => { el.remove(); sh.remove(); }, 1500); S.heli = null; renderChaos();
  },
  hog_ride(e) { S.hog = null; renderChaos(); hogRun(e); },
  tornado(e) {
    if (!tornEl) makeTornado();
    tornEl.animate([{ transform: T(...e.from) }, { transform: T(...e.to) }], { duration: 600, easing: 'ease-in-out' }); tornEl.style.transform = T(...e.to);
    if (S.tornado) { S.tornado.x = e.to[0]; S.tornado.y = e.to[1]; }
    playAny(['wind']) || 0;
    e.throws.forEach((t, i) => setTimeout(() => {
      const o = pcs.get(t.piece); if (!o) return;
      const [fx, fy] = t.from, [tx, ty] = t.to, mx = (fx + tx) / 2, my = (fy + ty) / 2 - 2.2;
      o.el.style.zIndex = 900;
      o.el.animate([{ transform: T(fx, fy) }, { transform: T(e.to[0], e.to[1] - 1) + ' rotate(360deg) scale(.8)', offset: 0.3 }, { transform: T(mx, my) + ' rotate(720deg) scale(1.3)', offset: 0.65 }, { transform: T(tx, ty) + ' rotate(1080deg)' }], { duration: 900, easing: 'ease-in-out' }).finished.then(() => { o.el.style.zIndex = 10 + ty * 2; puff(...center(tx, ty), 5, 0.7); });
      o.el.style.transform = T(tx, ty); o.x = tx; o.y = ty;
      const pc = S.pieces.find(q => q.id === t.piece); if (pc) { pc.x = tx; pc.y = ty; }
    }, 450 + i * 90));
  },
  tornado_end(e) { if (tornEl) { const el = tornEl; tornEl = null; el.animate([{ opacity: 1, transform: T(e.x, e.y) }, { opacity: 0, transform: T(e.x, e.y) + ' scale(.3)' }], { duration: 400, fill: 'forwards' }).finished.then(() => el.remove()); } S.tornado = null; },

  site_ruined(e) {
    const c = (S.cities || []).find(q => q.id === e.city); if (c) { c.ruined = true; c.owner = null; }
    const o = cts.get(e.city); if (o && c) updCity(o, c);
    addScorch(e.x, e.y); puff(...center(e.x, e.y), 16, 1.3);
    floatText(e.x, e.y - 0.8, e.kind === 'quarry' ? 'Шахта разбомблена!' : 'Город разбомблен!', '#ff6b4a', 0.85);
    if (e.prev === me) toast(`Твоя ${e.kind === 'quarry' ? 'шахта разбомблена' : 'город разбомблен'} — доход пропал`.replace('Твоя город', 'Твой город'), 'err');
    else if (e.id === me) toast(e.kind === 'quarry' ? 'Шахта разбомблена: больше никому не даёт дохода' : 'Город разбомблен: больше никому не даёт дохода');
    renderEco();
  },
  airdrop(e) { flyPlane(e); if (!calm) toast(`Аирдроп! Ящик упадёт в центр через ${e.land - S.round} круга: фигура и ${S.cfg.dropCoins} монет тому, кто его заберёт`); },
  crate_land(e) {
    const d = (S.drops || []).find(o => o.id === e.crate); if (d) { d.landed = true; d.x = e.x; d.y = e.y; }
    const o = crs.get(e.crate); if (!o) return;
    const drop = o.el.querySelector('.drop'), from = drop.style.transform;
    o.el.style.transform = T(e.x, e.y);
    drop.style.transform = 'translateY(0px)';
    drop.animate([{ transform: from }, { transform: 'translateY(0px) scale(1.06,.9)', offset: 0.8 }, { transform: 'translateY(0px)' }], { duration: 520, easing: 'ease-in' });
    o.el.querySelector('.chute').animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(35%,25%) rotate(70deg) scale(.6,.3)', opacity: 0 }], { duration: 700, delay: 380, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => { puff(...center(e.x, e.y), 8, 0.7); burst(...center(e.x, e.y), '#b89c6a', 10, 1.8); play('build', 0.6); o.el.classList.add('landed'); o.el.querySelector('.eta').textContent = ''; o.el.style.zIndex = 8 + e.y * 2; }, 420);
  },
  crate_open(e) {
    if (e.chinook && RP) { const o = crs.get(e.crate); if (o) { crs.delete(e.crate); o.el.remove(); } S.drops = S.drops.filter(d => d.id !== e.crate); for (const pc of e.pieces) if (pc) { if (!S.pieces.find(q => q.id === pc.id)) S.pieces.push({ ...pc }); const po = pcs.get(pc.id) || makePiece(pc); updPiece(po, pc); } burst(...center(e.x, e.y), '#ffd34d', 24, 3, { star: true }); return; }
    if (e.chinook) { const o = crs.get(e.crate); if (o) { crs.delete(e.crate); o.el.remove(); } S.drops = S.drops.filter(d => d.id !== e.crate); for (const pc of e.pieces) if (pc) { if (!S.pieces.find(q => q.id === pc.id)) S.pieces.push({ ...pc }); const po = pcs.get(pc.id) || makePiece(pc); updPiece(po, pc); po.el.style.opacity = 0; } bumpBlocks(e.id, e.blocks); burst(...center(e.x, e.y), '#ffd34d', 24, 3, { star: true }); chinookCase(e, () => { for (const pc of e.pieces) if (pc) { const po = pcs.get(pc.id); if (po) { po.el.style.opacity = ''; po.el.animate([{ transform: T(e.x, e.y) + ' scale(.3)', opacity: 0 }, { transform: T(pc.x, pc.y) }], { duration: 500, easing: 'ease-out' }); burst(...center(pc.x, pc.y), '#ffd34d', 14, 2.4, { star: true }); } } chinookLootPanel(e); }); return; }
    S.drops = (S.drops || []).filter(o => o.id !== e.crate);
    const o = crs.get(e.crate), [cx, cy] = center(e.x, e.y);
    if (o) { o.dying = true; o.el.querySelector('.box').animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.25)', opacity: 1, offset: 0.3 }, { transform: 'scale(.4) rotate(12deg)', opacity: 0 }], { duration: 420, fill: 'forwards' }).finished.then(() => { o.el.remove(); crs.delete(e.crate); }); }
    burst(cx, cy, '#c9a46a', 22, 3.2); burst(cx, cy, '#ffd34d', 16, 2.6, { star: true });
    const k = E.kingOf(S, e.id); if (k) for (let i = 0; i < 6; i++) flyBrick(e.x, e.y, k.x, k.y, 200 + i * 60);
    floatText(e.x, e.y - 0.7, `+${e.coins}${ic('brick')}`, '#ffd34d', 1);
    const reveal = () => {
      if (e.piece) {
        const pc = e.piece; if (!S.pieces.find(q => q.id === pc.id)) S.pieces.push({ ...pc });
        const po = pcs.get(pc.id) || makePiece(pc); updPiece(po, pc);
        po.el.animate([{ transform: T(e.x, e.y) + ' scale(.3)', opacity: 0 }, { transform: T(e.x, e.y) + ' translateY(-40%) scale(1.1)', opacity: 1, offset: 0.5 }, { transform: T(pc.x, pc.y) }], { duration: 520, delay: 150, easing: 'ease-out', fill: 'backwards' });
        burst(...center(pc.x, pc.y), RARITY[e.kind].c, 18, 3, { star: true });
      }
      if (e.id === me) toast(`Ящик твой: ${e.piece ? E.PIECE_NAMES[e.kind] + ' и ' : e.extra ? E.PIECE_NAMES[e.kind] + ' (фигур максимум — монетами) и ' : ''}+${e.coins} монет`);
    };
    bumpBlocks(e.id, e.blocks);
    const reveal2 = () => { reveal(); if (e.card && !RP) setTimeout(() => cardDropRoll(e), 1200); };
    if (e.roll && !RP) caseOpen(e, reveal2); else { reveal2(); if (e.id === me) play('pawn-max', 0.8); }
  },
  crate_lost(e) { const o = crs.get(e.crate); if (o) { o.dying = true; o.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300 }).finished.then(() => { o.el.remove(); crs.delete(e.crate); }); } S.drops = (S.drops || []).filter(q => q.id !== e.crate); },
  fire_mark(e) {
    if (!S.fire) S.fire = { mark: null, burn: null }; S.fire.mark = [e.x, e.y];
    const el = sqEl(e.x, e.y); el.classList.add('firemark');
    el.animate([{ filter: 'brightness(1.8)' }, { filter: 'none' }], { duration: 350 });
    floatText(e.x, e.y - 0.6, 'Скоро загорится!', '#ff9a3d', 0.6);
    const o = [...pcs.values()].find(q => q.x === e.x && q.y === e.y);
    if (o && o.owner === me) toast('Клетка под твоей фигурой скоро загорится — уходи!', 'warn');
  },
  fire(e) {
    if (!S.fire) S.fire = { mark: null, burn: null };
    if (e.crate != null) { const c = crs.get(e.crate); if (c) { c.el.remove(); crs.delete(e.crate); } S.drops = (S.drops || []).filter(q => q.id !== e.crate); }
    S.fire.mark = null; S.fire.burn = { x: e.x, y: e.y, until: S.round + 2 };
    const el = sqEl(e.x, e.y); el.classList.remove('firemark'); el.classList.add('burning');
    const [cx, cy] = center(e.x, e.y);
    burst(cx, cy, '#ff7a1a', 26, 3.4, { life: 30 }); burst(cx, cy, '#ffd34d', 14, 2.4, { star: true }); puff(cx, cy, 10, 1);
    const burnEl = (node, base) => node.animate([{ transform: base, filter: 'none', opacity: 1 }, { transform: base, filter: 'brightness(2.2) sepia(1) saturate(4) hue-rotate(-20deg)', opacity: 1, offset: 0.35 }, { transform: base + ' scale(.75) translateY(10%)', filter: 'brightness(.15) blur(1.5px)', opacity: 0 }], { duration: 1000, easing: 'ease-in', fill: 'forwards' }).finished.then(() => node.remove());
    for (const id of e.pieces || []) { const o = pcs.get(id); if (o) { burnEl(o.el, T(e.x, e.y)); pcs.delete(id); } S.pieces = S.pieces.filter(q => q.id !== id); }
    for (const [ids, m, key] of [[e.pawns, pws, 'pawns'], [e.structs, sts, 'structs'], [e.walls, wls, 'walls']]) for (const id of ids || []) { const o = m.get(id); if (o) { burnEl(o.el, o.el.style.transform); m.delete(id); } S[key] = (S[key] || []).filter(q => q.id !== id); }
    setTimeout(() => { puff(cx, cy, 14, 1.2); burst(cx, cy, '#3a332c', 16, 1.6, { life: 40 }); }, 700);
    play('hurt', 0.5);
    if ((e.pieces || []).length) shake(0.4);
  },
  fire_out(e) {
    if (S.fire) S.fire.burn = null;
    const el = sqEl(e.x, e.y); el.classList.remove('burning');
    puff(...center(e.x, e.y), 8, 0.8); addScorch(e.x, e.y);
  },
  mine_boom(e) {
    // мина на миг показывается и взрывается
    const m = document.createElement('div'); m.className = 'obj st minereveal'; m.style.transform = T(e.x, e.y);
    m.innerHTML = `<div class="body">${pieceSVG('mine', colorOf(e.id))}</div>`; $('layerObj').appendChild(m);
    m.animate([{ opacity: 0, transform: T(e.x, e.y) + ' scale(.6)' }, { opacity: 1, transform: T(e.x, e.y) + ' scale(1.15)' }], { duration: 160 }).finished.then(() => m.remove());
    const sm = sts.get(e.mine); if (sm) { sm.el.remove(); sts.delete(e.mine); }
    setTimeout(() => explode(e.x, e.y), 140);
    if (e.id === me) toast('Твоя мина сработала!'); else floatText(e.x, e.y - 0.8, 'Мина!', '#ff6b6b', 0.9);
  },
  tower_mark(e) {
    const o = pcs.get(e.piece); if (o) o.el.classList.add('tmark');
    const t = sts.get(e.tower); if (t) t.el.querySelector('.body').animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px #ff4d4d)' }, { filter: 'none' }], { duration: 400 });
    if (o && o.owner === me) toast('Твоя фигура в зоне башни — уведи её, иначе через ход её расстреляют', 'warn');
  },
  arrows(e) { arrowVolley(e.from, [e.x, e.y], e.piece); },
  barracks_spawn(e) {
    const pc = e.piece;
    if (!S.pieces.find(o => o.id === pc.id)) S.pieces.push({ ...pc });
    const o = pcs.get(pc.id) || makePiece(pc); updPiece(o, pc);
    o.el.animate([{ transform: T(...e.from), opacity: 0 }, { transform: T(pc.x, pc.y), opacity: 1 }], { duration: 300, easing: 'ease-out' });
    burst(...center(pc.x, pc.y), colorOf(pc.owner), 12, 2.5);
    if (e.id === me) play('build');
  },
  deposit(e) {
    const k = E.kingOf(S, e.id);
    if (k) for (let i = 0; i < Math.min(6, Math.ceil(e.cost / 8)); i++) flyBrick(k.x, k.y, e.x, e.y, i * 55);
    bumpBlocks(e.id, e.blocks); if (e.id === me) play('build');
    const b = S.structs.find(o => o.id === e.bank); if (b) b.dep = { kind: e.kind, cost: e.cost, pay: e.pay, at: e.at };
  },
  bank_pay(e) {
    const k = E.kingOf(S, e.id);
    if (k) for (let i = 0; i < 7; i++) flyBrick(e.x, e.y, k.x, k.y, i * 60);
    floatText(e.x, e.y - 0.7, `+${e.pay}${ic('brick')}`, '#ffd34d', 1.05);
    burst(...center(e.x, e.y), '#ffd34d', 18, 3, { star: true });
    bumpBlocks(e.id, e.blocks); if (e.id === me) { play('pawn-max', 0.7); toast(`Вклад вернулся: +${e.pay} монет`); }
  },
  boat(e) {
    const b = e.boat;
    if (!S.boats) S.boats = [];
    if (!S.boats.find(o => o.id === b.id)) S.boats.push({ ...b });
    const o = bts.get(b.id) || makeBoat(b); updBoat(o, b);
    o.el.animate([{ transform: T(b.x, b.y) + ' translateY(-60%)', opacity: 0 }, { transform: T(b.x, b.y), opacity: 1 }], { duration: 320, easing: 'ease-out' });
    setTimeout(() => splash(b.x, b.y, 1), 250);
    bumpBlocks(e.id, e.blocks); if (e.id === me) play('build');
  },
  boat_move(e) {
    const o = bts.get(e.boat); if (!o) return;
    o.el.animate([{ transform: T(...e.from) }, { transform: T(...e.to) }], { duration: 340, easing: 'ease-in-out' });
    o.el.style.transform = T(...e.to); o.x = e.to[0]; o.y = e.to[1];
    splash(e.to[0], e.to[1], 0.5);
    play(e.id === me ? 'move-self' : 'move-opponent');
    lastHl([e.from, e.to]);
  },
  boat_sinking(e) {
    const key = e.x + ',' + e.y;
    if (!sks.has(key)) {
      const el = document.createElement('div'); el.className = 'obj wreck';
      el.innerHTML = `<div class="body">${pieceSVG('boat', '#8a8a8a')}</div><div class="bubbles"><i></i><i></i><i></i></div>`;
      el.style.transform = T(e.x, e.y); el.style.zIndex = 8 + e.y * 2; $('layerObj').appendChild(el); sks.set(key, el);
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
    }
    splash(e.x, e.y, 1);
    floatText(e.x, e.y - 0.8, 'Судно тонет!', '#7fc4ff', 0.75);
    const o = pcs.get(e.piece); if (o && o.owner === me) toast('Судно тонет: уведи фигуру на берег, иначе она утонет вместе с ним', 'warn');
  },
  sink(e) {
    const key = e.x + ',' + e.y, w = sks.get(key), o = e.piece != null ? pcs.get(e.piece) : null;
    for (const el of [w && w.querySelector('.body'), o && o.el]) if (el) el.animate([{ transform: el === o?.el ? T(e.x, e.y) : 'none', opacity: 1 }, { transform: (el === o?.el ? T(e.x, e.y) : '') + ' translateY(25%) rotate(-25deg) scale(.6)', opacity: 0, filter: 'blur(2px) brightness(.6)' }], { duration: 900, easing: 'ease-in', fill: 'forwards' });
    setTimeout(() => { if (w) { w.remove(); sks.delete(key); } }, 950);
    for (let i = 0; i < 3; i++) setTimeout(() => splash(e.x, e.y, 0.7 + i * 0.3), i * 250);
    if (o && o.owner === me) toast('Фигура утонула вместе с судном', 'err');
    play('hurt', 0.6);
  },
  respawn(e) {
    const bo = sts.get(e.bag);
    if (bo) { bo.el.animate([{ opacity: 1 }, { opacity: 0, transform: bo.el.style.transform + ' scale(1.3)' }], { duration: 300, fill: 'forwards' }).finished.then(() => bo.el.remove()); sts.delete(e.bag); }
    const p = E.player(S, e.id);
    if (p) p.blocks = 0;
    bumpBlocks(e.id, 0);
    if (!e.piece) return;
    const k = e.piece;
    if (!S.pieces.find(o => o.id === k.id)) S.pieces.push({ ...k });
    const o = pcs.get(k.id) || makePiece(k); updPiece(o, k);
    o.el.animate([{ transform: T(k.x, k.y) + ' scale(.2)', opacity: 0, filter: 'brightness(3) blur(3px)' }, { transform: T(k.x, k.y) + ' scale(1.25)', opacity: 1, offset: 0.6 }, { transform: T(k.x, k.y), filter: 'none' }], { duration: 525, delay: 200, easing: 'ease-out', fill: 'backwards' });
    setTimeout(() => { burst(...center(k.x, k.y), '#ffffff', 26, 3.5, { star: true }); burst(...center(k.x, k.y), colorOf(e.id), 18, 3); }, 350);
    floatText(k.x, k.y - 0.7, 'Король спасён!', '#9ad84b', 0.75);
    lastHl([[k.x, k.y]]);
    play('pawn-max', 0.7);
    if (e.id === me) toast(`Король проснулся в спальном мешке! Монеты ушли ${e.by ? E.player(S, e.by)?.name || 'врагу' : 'в никуда'}. Мешков осталось: ${e.left}`, 'warn');
    else toast(`${p ? p.name : 'Игрок'}: король спасся в спальном мешке`, 'warn');
  },
  struct(e) {
    const w = e.struct;
    if (!S.structs.find(o => o.id === w.id)) S.structs.push({ ...w });
    const o = sts.get(w.id) || makeStruct(w);
    updStruct(o, w);
    o.el.animate([{ transform: T(w.x, w.y) + ' translateY(-140%) scale(.5)', opacity: 0 }, { transform: T(w.x, w.y) }], { duration: 420, easing: 'ease-in' });
    setTimeout(() => { burst(...center(w.x, w.y), '#b9b4aa', 22, 3.2); shake(0.8); }, 360);
    if (e.id === me) play('build');
    bumpBlocks(e.id, e.blocks);
    lastHl([[w.x, w.y]]);
  },
  launch(e) {
    // в момент выбора цели — только зона; ракеты взлетают в ход удара
    zoneFlash(e.x, e.y, e.id === me, e.mortar);
    if (e.from) lastHl([e.from, [e.x, e.y]]);
    playAny(['lock', 'target']) || play(e.id === me ? 'move-self' : 'move-opponent');
    const so = e.from && [...sts.values()].find(o => o.x === e.from[0] && o.y === e.from[1]);
    if (so) so.el.querySelector('.body').animate([{ filter: 'none' }, { filter: 'drop-shadow(0 0 6px #ff5a3d) brightness(1.2)' }, { filter: 'none' }], { duration: 450 });
  },
  strike(e) {
    const rolls = e.rolls || [], pre = rolls.length ? 1100 : 0;
    rolls.forEach((r, i) => setTimeout(() => rollDice(r), i * 120));
    const from = e.from || [e.x - 7, e.y - 9];
    setTimeout(() => {
      e.missiles.forEach((m, i) => {
        const seed = rseed(e.strike, i), path = rocketPath(from, m.to, seed);
        const end = m.hit ? 1 : m.t, start = e.from ? 0 : Math.max(0, Math.min(0.3, end - 0.3)), dur = Math.max(450, 1300 * (end - start));
        setTimeout(() => {
          if (e.from) { burst(...center(...from), '#ffb347', 10, 2.4, { g: 0.05, life: 18 }); puff(...center(...from), 10, 1.6); }
          if (i === 0 && e.from) play(e.mortar ? 'mortar-shot' : 'rocket', 0.9);
          if (m.hit && i === e.missiles.findIndex(q => q.hit)) setTimeout(() => play(e.mortar ? 'mortar-whistle' : 'whistle', 0.85), Math.max(0, dur - (e.mortar ? 1400 : 1300)));
          const so = e.from && [...sts.values()].find(o => o.x === from[0] && o.y === from[1]);
          if (so) so.el.querySelector('.body').animate([{ transform: 'none' }, { transform: 'translateY(6%)' }, { transform: 'none' }], { duration: 160 });
          if (!m.hit && m.aaPos) setTimeout(() => aaFire(m.aaPos, path(end)), Math.max(0, dur - 260));
          flyRocket(path, start, end, dur, { fadeIn: !e.from }).then(pt => { if (m.hit) explode(m.to[0], m.to[1], { mortar: e.mortar }); else airBurst(pt, m.crash); });
        }, i * 200);
      });
    }, pre);
    setTimeout(() => { for (const z of $('layerHl').querySelectorAll('.zoneflash')) z.remove(); }, pre + 2300);
  },
  city(e) {
    const o = cts.get(e.city), col = colorOf(e.owner), p = E.player(S, e.owner);
    const c = S.cities.find(q => q.id === e.city); if (c) c.owner = e.owner;
    if (o && c) { updCity(o, c); o.el.animate([{ transform: T(e.x, e.y) + ' scale(1.2)', filter: 'brightness(1.6)' }, { transform: T(e.x, e.y), filter: 'none' }], { duration: 400 }); }
    if (!e.owner) { puff(...center(e.x, e.y), 10, 1.2, 1); floatText(e.x, e.y - 0.75, c && c.kind === 'quarry' ? 'Шахта ничья' : 'Город ничей', '#ddd', 0.75); if (e.prev === me) { play('illegal'); toast(`Твой ${c && c.kind === 'quarry' ? 'шахта' : 'город'} стал ничьим: в зоне поровну фигур`.replace('Твой шахта', 'Твоя шахта'), 'warn'); } return; }
    burst(...center(e.x, e.y), col, 22, 3.5); burst(...center(e.x, e.y), '#ffd34d', 10, 2.5, { star: true });
    const q = c && c.kind === 'quarry', inc = c ? E.siteIncome(S, c) : S.cfg.cityIncome;
    floatText(e.x, e.y - 0.75, q ? 'Шахта захвачена!' : 'Город захвачен!', col, 0.75);
    if (e.owner === me) { play('build'); toast(`${q ? 'Шахта' : 'Город'} твой: +${inc} монет каждый ход`); }
    else if (e.prev === me) { play('illegal'); toast(`${p ? p.name : 'Враг'} отбил твою ${q ? 'шахту' : 'город'}`.replace('твою город', 'твой город'), 'warn'); }
  },
  give(e) {
    for (let k = 0; k < Math.min(8, e.amount); k++) flyBrick(e.from[0], e.from[1], e.at[0], e.at[1], k * 60);
    floatText(e.at[0], e.at[1] - 0.55, `+${e.amount}${ic('brick')}`, '#ffd34d', 0.95);
    bumpBlocks(e.id, e.blocks); setTimeout(() => bumpBlocks(e.to, e.toBlocks), 450);
    play('build');
    if (e.to === me) toast(`${E.player(S, e.id)?.name} передал тебе ${e.amount} монет`);
  },
};
// ================= ХАОС: отрисовка =================
const mns = new Map(), bloods = [];
let heliEl = null, heliShadow = null, tornEl = null;
const SCP_SVG = `<svg viewBox="0 0 120 160" class="scpsvg"><g class="pose crouch"><g class="sobber" style="transform-origin:45px 152px">
  <path d="M44 150 C54 138 62 126 70 112 C74 124 76 138 79 152 L88 154" fill="none" stroke="#1b1918" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M44 150 C54 138 62 126 70 112 C74 124 76 138 79 152 L88 154" fill="none" stroke="#dcd8d3" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path class="torso" d="M36 154 C30 140 30 122 38 110 C44 100 54 96 62 98 C66 104 60 112 54 120 C48 130 46 142 47 154 Z" fill="#dcd8d3" stroke="#1b1918" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M38 118 C40 120 43 120 45 118 M36 126 C38 128 41 128 43 126 M36 134 C38 136 41 136 43 134" fill="none" stroke="#1b1918" stroke-width=".9" opacity=".55"/>
  <g fill="#1b1918" opacity=".5"><circle cx="34" cy="128" r="1.1"/><circle cx="35" cy="120" r="1.1"/><circle cx="38" cy="113" r="1.1"/><circle cx="43" cy="106" r="1.1"/></g>
  <path d="M50 152 C60 140 68 130 76 118 C80 128 82 140 84 152 L93 154" fill="none" stroke="#1b1918" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M50 152 C60 140 68 130 76 118 C80 128 82 140 84 152 L93 154" fill="none" stroke="#dcd8d3" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M64 100 C70 98 76 100 80 104 C84 110 82 118 76 120 C70 122 64 118 62 112 C61 106 62 102 64 100 Z" fill="#dcd8d3" stroke="#1b1918" stroke-width="1.8"/>
  <path d="M58 102 C66 112 74 118 82 116 C86 112 86 104 82 98" fill="none" stroke="#1b1918" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 102 C66 112 74 118 82 116 C86 112 86 104 82 98" fill="none" stroke="#dcd8d3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(82 98) rotate(160)" fill="none" stroke="#1b1918" stroke-width="1.5" stroke-linecap="round">
  <path d="M-1 1 C0 9 -2 17 -5 24"/><path d="M1 1 C3 10 2 18 0 26"/><path d="M3 1 C6 10 6 18 5 25"/><path d="M5 0 C9 7 11 14 12 20"/><path d="M-2 0 C-5 5 -7 10 -9 14"/>
  <path d="M-1 1 C0 9 -2 17 -5 24" stroke="#e8c9c4" stroke-width=".7"/><path d="M1 1 C3 10 2 18 0 26" stroke="#e8c9c4" stroke-width=".7"/><path d="M3 1 C6 10 6 18 5 25" stroke="#e8c9c4" stroke-width=".7"/><path d="M5 0 C9 7 11 14 12 20" stroke="#e8c9c4" stroke-width=".7"/>
  <path d="M-3 -2 C-1 -6 5 -6 7 -2 C7 2 3 4 1 4 C-2 4 -4 1 -3 -2 Z" fill="#dcc4c0" stroke="#1b1918" stroke-width="1.2"/></g>
  <path d="M54 106 C60 120 70 126 80 124" fill="none" stroke="#1b1918" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 106 C60 120 70 126 80 124" fill="none" stroke="#dcd8d3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(80 124) rotate(-100)" fill="none" stroke="#1b1918" stroke-width="1.5" stroke-linecap="round">
  <path d="M-1 1 C0 9 -2 17 -5 24"/><path d="M1 1 C3 10 2 18 0 26"/><path d="M3 1 C6 10 6 18 5 25"/><path d="M5 0 C9 7 11 14 12 20"/><path d="M-2 0 C-5 5 -7 10 -9 14"/>
  <path d="M-1 1 C0 9 -2 17 -5 24" stroke="#e8c9c4" stroke-width=".7"/><path d="M1 1 C3 10 2 18 0 26" stroke="#e8c9c4" stroke-width=".7"/><path d="M3 1 C6 10 6 18 5 25" stroke="#e8c9c4" stroke-width=".7"/><path d="M5 0 C9 7 11 14 12 20" stroke="#e8c9c4" stroke-width=".7"/>
  <path d="M-3 -2 C-1 -6 5 -6 7 -2 C7 2 3 4 1 4 C-2 4 -4 1 -3 -2 Z" fill="#dcc4c0" stroke="#1b1918" stroke-width="1.2"/></g>
  <g class="tears" fill="#8fd0ff"><circle class="t1" cx="78" cy="121" r="1.5"/><circle class="t2" cx="74" cy="122" r="1.3"/></g>
</g></g><g class="pose stand">
  <g class="legB" style="transform-origin:52px 94px"><path d="M52 94 C48 104 44 112 41 121 C39 131 37 141 36 149 L47 153" fill="none" stroke="#1b1918" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M52 94 C48 104 44 112 41 121 C39 131 37 141 36 149 L47 153" fill="none" stroke="#dcd8d3" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="armB" style="transform-origin:71px 52px"><path d="M71 52 C77 64 81 76 83 86 C86 96 88 106 89 114" fill="none" stroke="#1b1918" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M71 52 C77 64 81 76 83 86 C86 96 88 106 89 114" fill="none" stroke="#dcd8d3" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(89 115) rotate(-8)" fill="none" stroke="#1b1918" stroke-width="1.5" stroke-linecap="round">
  <path d="M-1 1 C0 9 -2 17 -5 24"/><path d="M1 1 C3 10 2 18 0 26"/><path d="M3 1 C6 10 6 18 5 25"/><path d="M5 0 C9 7 11 14 12 20"/><path d="M-2 0 C-5 5 -7 10 -9 14"/>
  <path d="M-1 1 C0 9 -2 17 -5 24" stroke="#e8c9c4" stroke-width=".7"/><path d="M1 1 C3 10 2 18 0 26" stroke="#e8c9c4" stroke-width=".7"/><path d="M3 1 C6 10 6 18 5 25" stroke="#e8c9c4" stroke-width=".7"/><path d="M5 0 C9 7 11 14 12 20" stroke="#e8c9c4" stroke-width=".7"/>
  <path d="M-3 -2 C-1 -6 5 -6 7 -2 C7 2 3 4 1 4 C-2 4 -4 1 -3 -2 Z" fill="#dcc4c0" stroke="#1b1918" stroke-width="1.2"/></g></g>
  <path class="torso" d="M47 98 C44 84 50 66 60 54 C65 48 72 44 78 45 C81 50 77 60 70 72 C64 82 60 92 58 100 Z" fill="#dcd8d3" stroke="#1b1918" stroke-width="1.9" stroke-linejoin="round"/>
  <path d="M60 60 C63 62 66 62 68 60 M57 67 C60 69 63 69 66 67 M55 74 C58 76 61 76 63 74" fill="none" stroke="#1b1918" stroke-width=".9" opacity=".55"/>
  <path d="M74 47 C71 52 66 56 62 58" fill="none" stroke="#c7aaa6" stroke-width="3" opacity=".6"/>
  <g class="legF" style="transform-origin:56px 96px"><path d="M56 96 C62 104 68 112 72 119 C71 129 68 140 66 149 L78 153" fill="none" stroke="#1b1918" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 96 C62 104 68 112 72 119 C71 129 68 140 66 149 L78 153" fill="none" stroke="#dcd8d3" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="head">
  <path d="M74 44 C78 40 81 36 84 33" fill="none" stroke="#1b1918" stroke-width="6.4" stroke-linecap="round"/><path d="M74 44 C78 40 81 36 84 33" fill="none" stroke="#dcd8d3" stroke-width="3.8" stroke-linecap="round"/>
  <path d="M80 30 C78 18 86 9 95 10 C103 11 105 20 102 28 C100 33 98 35 97 40 L90 42 C85 40 81 36 80 30 Z" fill="#dcd8d3" stroke="#1b1918" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M84 24 C84 27 85 28 86 28" fill="none" stroke="#1b1918" stroke-width="1"/><ellipse cx="85" cy="25" rx="2" ry="2.8" fill="#c7aaa6" stroke="#1b1918" stroke-width="1"/>
  <ellipse class="eye" cx="99" cy="20" rx="1.4" ry="1.8" fill="#0d0b0b"/>
  <path d="M102 24 C104 25 104 27 102 27" fill="none" stroke="#1b1918" stroke-width="1"/>
  <g class="jaw" style="transform-origin:95px 31px"><path d="M96 31 C100 31 103 33 103 37 C103 44 101 52 97 55 C93 56 91 51 91 46 C91 40 92 33 96 31 Z" fill="#3a0606" stroke="#1b1918" stroke-width="1.6"/>
    <path d="M95 34 C98 35 100 40 99 47 C98 51 96 52 95 50" fill="#8a0e0e"/>
    <path d="M97 55 C97 58 96 61 97 63" stroke="#8a0e0e" stroke-width="1.6" fill="none" class="drip"/></g>
  <path d="M93 39 C90 42 88 44 86 44" fill="none" stroke="#c7aaa6" stroke-width="2" opacity=".7"/></g>
  <g class="armF" style="transform-origin:74px 54px"><path d="M74 54 C82 64 88 76 90 86 C93 96 96 104 98 112" fill="none" stroke="#1b1918" stroke-width="6.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M74 54 C82 64 88 76 90 86 C93 96 96 104 98 112" fill="none" stroke="#dcd8d3" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(98 113) rotate(-14)" fill="none" stroke="#1b1918" stroke-width="1.5" stroke-linecap="round">
  <path d="M-1 1 C0 9 -2 17 -5 24"/><path d="M1 1 C3 10 2 18 0 26"/><path d="M3 1 C6 10 6 18 5 25"/><path d="M5 0 C9 7 11 14 12 20"/><path d="M-2 0 C-5 5 -7 10 -9 14"/>
  <path d="M-1 1 C0 9 -2 17 -5 24" stroke="#e8c9c4" stroke-width=".7"/><path d="M1 1 C3 10 2 18 0 26" stroke="#e8c9c4" stroke-width=".7"/><path d="M3 1 C6 10 6 18 5 25" stroke="#e8c9c4" stroke-width=".7"/><path d="M5 0 C9 7 11 14 12 20" stroke="#e8c9c4" stroke-width=".7"/>
  <path d="M-3 -2 C-1 -6 5 -6 7 -2 C7 2 3 4 1 4 C-2 4 -4 1 -3 -2 Z" fill="#dcc4c0" stroke="#1b1918" stroke-width="1.2"/></g></g>
</g></svg>`;
const BUSH_SVG = '<img src="/pieces/bush.png" alt="" draggable="false">';
const HELI_SVG = `<svg viewBox="0 0 120 170" class="helisvg"><defs><linearGradient id="hgB" x1="0" x2="1"><stop offset="0" stop-color="#353a3f"/><stop offset=".5" stop-color="#5d646b"/><stop offset="1" stop-color="#33383d"/></linearGradient></defs>
<g class="hbody" stroke="#16191c" stroke-linejoin="round">
  <path d="M45 30 L43 94 M77 30 L79 94" stroke="#202428" stroke-width="2.4" stroke-linecap="round"/>
  <path d="M41 36 L47 36 M41 86 L47 86 M73 36 L79 36 M73 86 L79 86" stroke="#202428" stroke-width="2"/>
  <path d="M57 92 L56 150 L64 150 L63 92 Z" fill="url(#hgB)" stroke-width="1.4"/>
  <path d="M46 130 L57 128 L57 134 L46 136 Z M74 130 L63 128 L63 134 L74 136 Z" fill="#4a5056" stroke-width="1.2"/>
  <path d="M57 146 L63 146 L64 156 L56 156 Z" fill="#41474d" stroke-width="1.2"/>
  <g class="trotor"><rect x="47" y="150" width="9" height="2.2" rx="1" fill="#1b1b1b" stroke="none"/><rect x="50.5" y="146.5" width="2.2" height="9" rx="1" fill="#1b1b1b" stroke="none"/></g>
  <path d="M28 58 L92 58 L92 66 L28 66 Z" fill="#41474d" stroke-width="1.4"/>
  <g fill="#3a4045" stroke-width="1.2"><rect x="24" y="52" width="9" height="22" rx="4"/><rect x="87" y="52" width="9" height="22" rx="4"/></g>
  <g fill="#111" stroke="none"><circle cx="26.5" cy="54.5" r="1"/><circle cx="30.5" cy="54.5" r="1"/><circle cx="28.5" cy="57" r="1"/><circle cx="89.5" cy="54.5" r="1"/><circle cx="93.5" cy="54.5" r="1"/><circle cx="91.5" cy="57" r="1"/></g>
  <path d="M60 12 C70 12 74 22 74 34 L74 86 C74 94 68 98 60 98 C52 98 46 94 46 86 L46 34 C46 22 50 12 60 12 Z" fill="url(#hgB)" stroke-width="1.8"/>
  <path d="M60 14 C67 14 71 20 72 30 L48 30 C49 20 53 14 60 14 Z" fill="#26333d" stroke-width="1.2"/>
  <path d="M60 14 L60 30 M50 24 L70 24" stroke="#46525c" stroke-width="1"/>
  <path d="M53 17 C56 15.5 59 15.5 61 16" stroke="#8fb4cc" stroke-width="1.4" fill="none" opacity=".8"/>
  <rect x="49" y="46" width="9" height="34" rx="4" fill="#4b5157" stroke-width="1.2"/><rect x="62" y="46" width="9" height="34" rx="4" fill="#4b5157" stroke-width="1.2"/>
  <rect x="50.5" y="80" width="6" height="5" rx="1.5" fill="#1d2124" stroke="none"/><rect x="63.5" y="80" width="6" height="5" rx="1.5" fill="#1d2124" stroke="none"/>
  <path d="M49 40 L71 40" stroke="#2a2f34" stroke-width="1"/>
  <circle cx="60" cy="62" r="4.5" fill="#2b3035" stroke-width="1.4"/>
</g>
<circle class="rdisc" cx="60" cy="62" r="56" fill="rgba(25,28,30,.13)"/>
<g class="rotor" style="transform-origin:60px 62px"><g fill="#191b1d"><rect x="58" y="6" width="4" height="112" rx="2"/><rect x="4" y="60" width="112" height="4" rx="2"/></g><g fill="#191b1d" opacity=".35" transform="rotate(20 60 62)"><rect x="58.5" y="6" width="3" height="112" rx="1.5"/><rect x="4" y="60.5" width="112" height="3" rx="1.5"/></g></g></svg>`;
// хог райдер — кадры из GIF игрока (public/hog-sheet.png, 9 кадров бега)
function scpState(o, st) { o.el.classList.toggle('rage', st === 'rage'); o.el.classList.toggle('idle', st === 'idle' || st === 'rest'); o.el.classList.toggle('rest', st === 'rest'); }
function makeMonster(m) {
  const el = document.createElement('div'); el.className = 'obj monster ' + m.kind;
  el.innerHTML = m.kind === 'pea' || m.kind === 'creeper' || m.kind === 'wolf' ? `<div class="mshadow"></div><div class="mfig"><img src="/cards/${m.kind === 'pea' ? 'peashooter' : m.kind}.png" alt="" draggable="false">${m.kind === 'wolf' ? `<i class="wtint" style="--c:${colorOf(m.owner)}"></i>` : ''}</div><i class="mown" style="--c:${colorOf(m.owner)}"></i>` : m.kind === 'boar' || m.kind === 'bear' ? `<div class="mshadow"></div><div class="mfig"><img src="/pieces/${m.kind}.png" alt="" draggable="false"></div>` : m.kind === 'zombie' ? `<div class="mshadow"></div><div class="mfig"><div class="zb">${pieceSVG(PIECE_KEYS[m.z], { brute: '#8a6a3a', boom: '#d0662a', mute: '#8a5ac0', boss: '#b03434' }[m.zt] || '#5f8a3a')}</div><i class="eye e1"></i><i class="eye e2"></i></div>` : m.kind === 'scp' ? `<div class="mshadow"></div><div class="mfig">${SCP_SVG}</div>` : `<div class="slime"></div><div class="mfig">${pieceSVG('snail', '#a6d44f')}<i class="eye e1"></i><i class="eye e2"></i></div>`;
  if (m.zt) { el.classList.add('z-' + m.zt); el.querySelector('.zb').innerHTML = zombieSVG(m.zt); el.insertAdjacentHTML('beforeend', (m.zt === 'shield' ? '<div class="zshield"><i></i></div>' : '') + '<span class="zhp"></span>'); }
  $('layerObj').appendChild(el);
  const o = { el, kind: m.kind }; mns.set(m.id, o); return o;
}
function updMonster(o, m) {
  o.el.style.transform = T(m.x, m.y); o.el.style.zIndex = 9 + m.y * 2; o.x = m.x; o.y = m.y;
  if (m.kind === 'scp') scpState(o, m.state);
  const hp = o.el.querySelector('.zhp'); if (hp) hp.textContent = m.hp > 1 ? m.hp : '';
  const sh = o.el.querySelector('.zshield'); if (sh) sh.style.transform = `rotate(${MG_ANG[m.face || 0] + 90}deg)`;
  o.el.classList.toggle('stunned', !!m.zt && m.next > S.round + 1);
  o.el.classList.toggle('flip', !!o.flip);
}
function renderChaos() {
  const L = $('layerChaos'); if (!L) return; L.innerHTML = '';
  const mark = (x, y, cls, txt) => { const d = document.createElement('div'); d.className = 'cmark ' + cls; d.style.transform = T(x, y); if (txt != null) d.innerHTML = `<b>${txt}</b>`; L.appendChild(d); return d; };
  for (const i of S.bush || []) { const b = mark(i % N, (i / N) | 0, 'bush'); b.dataset.i = i; b.innerHTML = BUSH_SVG; }
  for (const m of S.meteors || []) mark(m.x, m.y, 'mtr' + (m.at - S.round <= 1 ? ' soon' : ''), m.at - S.round);
  for (const sp of S.spawns || []) mark(sp.x, sp.y, 'spawn ' + sp.kind, sp.at - S.round);
  for (const sp of S.zspawns || []) { const d = mark(sp.x, sp.y, 'zspawn' + (sp.zt ? ' typed' : '') + (sp.zt === 'digger' ? ' dig' : '')); if (sp.zt) d.innerHTML = zombieSVG(sp.zt); }
  if (S.chinook) mark(S.chinook.x, S.chinook.y, 'chinmark');
  if (S.together && S.evac) { for (let dy = -S.cfg.evacR; dy <= S.cfg.evacR; dy++) for (let dx = -S.cfg.evacR; dx <= S.cfg.evacR; dx++) mark(S.evac.x + dx, S.evac.y + dy, 'evaczone'); mark(S.evac.x, S.evac.y, 'evacpad').innerHTML = pieceSVG('pad', '#f2f2f2'); }
  for (const m of S.molotovs || []) mark(m.x, m.y, 'molmark');
  for (const sc of S.scans || []) for (const i of sc.cells) if (S.cells[i]) mark(i % N, (i / N) | 0, 'scanned');
  for (const b of S.bananas || []) mark(b.x, b.y, 'banana').innerHTML = '<img src="/cards/banana.png" alt="">';
  for (const po of S.portals || []) { mark(po.a[0], po.a[1], 'portal pa'); mark(po.b[0], po.b[1], 'portal pb'); }
  for (const sm of S.smokes || []) { const d = mark(sm.x - 1, sm.y - 1, 'smokecloud'); d.innerHTML = '<i></i><i></i><i></i><i></i><i></i>'; }
  for (const h of S.holes || []) { const d = mark(h.x - 2, h.y - 2, 'holezone'); d.innerHTML = '<i class="sw"></i><i class="core"></i>'; }
  if (S.hog) { for (let j = 0; j < N; j++) { const [x, y] = S.hog.axis === 'x' ? [j, S.hog.line] : [S.hog.line, j]; if (S.cells[y * N + x]) mark(x, y, 'hogline'); }
    const st = S.hog.dir > 0 ? 0 : N - 1, [ax, ay] = S.hog.axis === 'x' ? [st, S.hog.line] : [S.hog.line, st];
    const a = mark(ax, ay, 'hogarrow'); a.style.setProperty('--rot', (S.hog.axis === 'x' ? (S.hog.dir > 0 ? 0 : 180) : (S.hog.dir > 0 ? 90 : 270)) + 'deg'); }
  if (S.heli) {
    const v = S.cfg.heliVision, d = mark(S.heli.x - v, S.heli.y - v, 'helivision'); d.style.width = d.style.height = `calc(var(--s) * ${2 * v + 1})`;
    if (S.heli.mark) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) mark(S.heli.mark[0] + dx, S.heli.mark[1] + dy, 'helimark' + (dx || dy ? '' : ' c'));
  }
  // чудовища
  const ids = new Set((S.monsters || []).map(m => m.id));
  for (const m of S.monsters || []) updMonster(mns.get(m.id) || makeMonster(m), m);
  for (const [id, o] of mns) if (!ids.has(id)) { o.el.remove(); mns.delete(id); }
  for (const o of pcs.values()) o.el.classList.remove('hunted', 'byscp', 'bybear', 'bysnail');
  for (const m of S.monsters || []) { const t = m.target != null && pcs.get(m.target); if (t) t.el.classList.add('hunted', m.kind === 'scp' ? 'byscp' : m.kind === 'bear' ? 'bybear' : 'bysnail'); }
  // вертолёт
  loopSound('heli-rotor', !!S.heli && !S.over, 0.55);
  loopSound('chinook-loop', (!!S.chinook || !!chinEl?.leaving) && !S.over, 0.7);
  if (S.chinook && !chinEl) { makeChinook(); chinEl.style.transform = chinT(S.chinook.x, S.chinook.y, 0); chinShadow.style.transform = chinT(S.chinook.x, S.chinook.y, 0, 1); }
  if (!S.chinook && chinEl && !chinEl.leaving) removeChinook();
  if (S.heli) { if (!heliEl) makeHeli(); placeHeli(S.heli.x, S.heli.y); }
  else if (heliEl && !heliEl.dataset.dying) { heliEl.remove(); heliShadow.remove(); heliEl = heliShadow = null; }
  // торнадо
  if (S.tornado) { if (!tornEl) makeTornado(); tornEl.style.transform = T(S.tornado.x, S.tornado.y); }
  else if (tornEl) { tornEl.remove(); tornEl = null; }
  // кровь держится 5 кругов
  for (let i = bloods.length - 1; i >= 0; i--) if (S.round - bloods[i].r > 5) { bloods[i].el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 800 }).finished.then(() => bloods[i]?.el.remove()); bloods.splice(i, 1); }
}
function makeHeli() {
  heliShadow = document.createElement('div'); heliShadow.className = 'heli shadow'; heliShadow.innerHTML = HELI_SVG; $('layerObj').appendChild(heliShadow);
  heliEl = document.createElement('div'); heliEl.className = 'heli'; heliEl.innerHTML = HELI_SVG; $('layerFloat').appendChild(heliEl);
  heliEl.dataset.ang = 0;
}
const heliT = (x, y, ang, sh) => `translate(${(x + 0.5) * s + (sh ? s * 1.2 : 0)}px,${(y + 0.5) * s + (sh ? s * 1.8 : 0)}px) translate(-50%,-50%) rotate(${ang}deg)`;
function placeHeli(x, y) { const a = +heliEl.dataset.ang || 0; heliEl.style.transform = heliT(x, y, a); heliShadow.style.transform = heliT(x, y, a, 1); }
function flyHeli(from, to, dur) {
  if (!heliEl) makeHeli();
  const ang = from[0] === to[0] && from[1] === to[1] ? +heliEl.dataset.ang : Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI + 90;
  const a0 = +heliEl.dataset.ang || 0; let a1 = ang; while (a1 - a0 > 180) a1 -= 360; while (a1 - a0 < -180) a1 += 360;
  heliEl.dataset.ang = a1;
  for (const [el, sh] of [[heliEl, 0], [heliShadow, 1]]) el.animate([{ transform: heliT(...from, a0, sh) }, { transform: heliT(...from, a1, sh), offset: 0.2 }, { transform: heliT(...to, a1, sh) }], { duration: dur, easing: 'ease-in-out', fill: 'forwards' }).finished.then(() => { el.style.transform = heliT(...to, a1, sh); el.getAnimations().forEach(a => a.cancel()); });
}
function makeTornado() {
  tornEl = document.createElement('div'); tornEl.className = 'obj tornado';
  tornEl.innerHTML = '<div class="tzone"></div><div class="tw">' + [0, 1, 2, 3, 4, 5].map(i => `<i style="--i:${i}"></i>`).join('') + '</div><div class="deb">' + [0, 1, 2, 3, 4, 5, 6].map(i => `<b style="--i:${i}"></b>`).join('') + '</div>';
  $('layerObj').appendChild(tornEl);
}
function bannerChaos(title, sub, icon, cls) {
  const d = document.createElement('div'); d.className = 'chaosban' + (cls ? ' ' + cls : '');
  d.innerHTML = `<small>${icon || 'ХАОС'}</small><b>${title}</b>${sub ? `<span>${sub}</span>` : ''}`;
  document.body.appendChild(d);
  d.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(1.6) rotate(-4deg)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1) rotate(-2deg)', offset: 0.15 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.03) rotate(-2deg)', offset: 0.8 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.9) rotate(-2deg)' }], { duration: 2400, easing: 'ease-out' }).finished.then(() => d.remove());
}
function bloodAt(x, y, big) {
  const d = document.createElement('div'); d.className = 'blood' + (big ? ' big' : '');
  d.style.transform = T(x, y) + ` rotate(${Math.random() * 360}deg) scale(${0.7 + Math.random() * 0.5})`;
  d.style.setProperty('--r1', 30 + Math.random() * 30 + '%'); d.style.setProperty('--r2', 30 + Math.random() * 30 + '%');
  $('layerScorch').appendChild(d); bloods.push({ el: d, r: S.round });
  d.animate([{ opacity: 0, transform: d.style.transform.replace(/scale\([^)]*\)/, 'scale(.2)') }, { opacity: 1 }], { duration: 260, easing: 'ease-out' });
}
function gore(x, y, chunks, col) {
  const [cx, cy] = center(x, y), L = $('layerFloat');
  bloodAt(x, y, true);
  burst(cx, cy, '#8a0f0f', calm ? 20 : 60, 5.5, { size: 5 }); burst(cx, cy, '#c21b1b', calm ? 10 : 30, 4, { size: 3.5 });
  for (const [X, Y] of chunks) {
    for (let k = 0; k < (calm ? 1 : 2); k++) {
      const c = document.createElement('div'); c.className = 'chunk' + (k ? ' bone' : ''); c.style.setProperty('--pc', col);
      const [tx, ty] = center(X, Y), jx = (Math.random() - 0.5) * s * 0.5, jy = (Math.random() - 0.5) * s * 0.5, h = s * (0.8 + Math.random());
      L.appendChild(c);
      const rot = (Math.random() - 0.5) * 900;
      c.animate([{ transform: `translate(${cx}px,${cy}px) rotate(0deg) scale(.6)` }, { transform: `translate(${(cx + tx + jx) / 2}px,${(cy + ty + jy) / 2 - h}px) rotate(${rot / 2}deg) scale(1)` }, { transform: `translate(${tx + jx}px,${ty + jy}px) rotate(${rot}deg) scale(.9)` }], { duration: 520 + Math.random() * 200, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'forwards' })
        .finished.then(() => { bloodAt(X, Y); c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 2500, delay: 1500, fill: 'forwards' }).finished.then(() => c.remove()); });
    }
  }
}
function hogRun(e) {
  const cells = []; for (let j = 0; j < N; j++) cells.push(e.axis === 'x' ? [j, e.line] : [e.line, j]);
  if (e.dir < 0) cells.reverse();
  const first = cells[0], last = cells[cells.length - 1], dx = Math.sign(last[0] - first[0]), dy = Math.sign(last[1] - first[1]);
  const from = [first[0] - dx * 2, first[1] - dy * 2], to = [last[0] + dx * 2, last[1] + dy * 2];
  const el = document.createElement('div'); el.className = 'hog'; el.innerHTML = '<div class="hogspr"></div>'; $('layerFloat').appendChild(el);
  const rot = dx > 0 ? 90 : dx < 0 ? -90 : dy > 0 ? 180 : 0;   // спрайт бежит «вверх»
  const P = (x, y) => `translate(${(x + 0.5) * s}px,${(y + 0.5) * s}px) translate(-50%,-50%) rotate(${rot}deg)`;
  const dur = 3900, total = N + 4;
  el.animate([{ transform: P(...from) }, { transform: P(...to) }], { duration: dur, easing: 'linear', fill: 'forwards' }).finished.then(() => el.remove());
  play('hog-music', 0.9);
  floatText(first[0], first[1] - 0.8, 'ХОГ РАЙДЕЕЕР!', '#ffcf3d', 1.1);
  const dustT = setInterval(() => { const r = el.getBoundingClientRect(), w = $('layerFloat').getBoundingClientRect(); if (!el.isConnected) return clearInterval(dustT); const sc = w.width / ($('layerFloat').offsetWidth || 1); puff((r.left + r.width / 2 - w.left) / sc, (r.bottom - w.top) / sc - s * 0.2, 2, 0.6, 0.8); }, 70);
  setTimeout(() => clearInterval(dustT), dur + 50);
  for (const h of e.hits) {
    const k = cells.findIndex(([x, y]) => x === h.x && y === h.y);
    setTimeout(() => {
      const M = { struct: sts, pawn: pws, wall: wls }[h.what], o = M && M.get(h.id);
      if (o) { const tr = T(h.x, h.y); o.el.animate([{ transform: tr, opacity: 1 }, { transform: tr + ` translate(${dx * 30}%,${dy * 30 - 40}%) rotate(${dx * 60 + 20}deg) scale(.8)`, opacity: 1, offset: 0.4 }, { transform: tr + ` translate(${dx * 90}%,${dy * 90 + 30}%) rotate(${dx * 160 + 40}deg) scale(.3)`, opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.then(() => o.el.remove()); M.delete(h.id); }
      burst(...center(h.x, h.y), '#8a7a62', 18, 3.4); puff(...center(h.x, h.y), 6, 1); shake(0.8); play('hurt', 0.5);
      if (h.what === 'struct') S.structs = S.structs.filter(q => q.id !== h.id); else if (h.what === 'pawn') S.pawns = S.pawns.filter(q => q.id !== h.id); else S.walls = (S.walls || []).filter(q => q.id !== h.id);
    }, ((k + 2) / total) * dur);
  }
}

// ---------- декор: цветы, камни, черепа (одинаковый у всех игроков) ----------
const DECOR = {"flower1":"<ellipse cx=\"10\" cy=\"5.4\" rx=\"2.6\" ry=\"4.2\" fill=\"#fbfbf6\" stroke=\"#c9c6b8\" stroke-width=\".5\" transform=\"rotate(0 10 10)\"/><ellipse cx=\"10\" cy=\"5.4\" rx=\"2.6\" ry=\"4.2\" fill=\"#fbfbf6\" stroke=\"#c9c6b8\" stroke-width=\".5\" transform=\"rotate(60 10 10)\"/><ellipse cx=\"10\" cy=\"5.4\" rx=\"2.6\" ry=\"4.2\" fill=\"#fbfbf6\" stroke=\"#c9c6b8\" stroke-width=\".5\" transform=\"rotate(120 10 10)\"/><ellipse cx=\"10\" cy=\"5.4\" rx=\"2.6\" ry=\"4.2\" fill=\"#fbfbf6\" stroke=\"#c9c6b8\" stroke-width=\".5\" transform=\"rotate(180 10 10)\"/><ellipse cx=\"10\" cy=\"5.4\" rx=\"2.6\" ry=\"4.2\" fill=\"#fbfbf6\" stroke=\"#c9c6b8\" stroke-width=\".5\" transform=\"rotate(240 10 10)\"/><ellipse cx=\"10\" cy=\"5.4\" rx=\"2.6\" ry=\"4.2\" fill=\"#fbfbf6\" stroke=\"#c9c6b8\" stroke-width=\".5\" transform=\"rotate(300 10 10)\"/><circle cx=\"10\" cy=\"10\" r=\"2.6\" fill=\"#f4c430\" stroke=\"#c49412\" stroke-width=\".5\"/>","flower2":"<ellipse cx=\"10\" cy=\"5.6\" rx=\"3.4\" ry=\"4.4\" fill=\"#e98bbd\" stroke=\"#b45b8a\" stroke-width=\".5\" transform=\"rotate(45 10 10)\"/><ellipse cx=\"10\" cy=\"5.6\" rx=\"3.4\" ry=\"4.4\" fill=\"#e98bbd\" stroke=\"#b45b8a\" stroke-width=\".5\" transform=\"rotate(135 10 10)\"/><ellipse cx=\"10\" cy=\"5.6\" rx=\"3.4\" ry=\"4.4\" fill=\"#e98bbd\" stroke=\"#b45b8a\" stroke-width=\".5\" transform=\"rotate(225 10 10)\"/><ellipse cx=\"10\" cy=\"5.6\" rx=\"3.4\" ry=\"4.4\" fill=\"#e98bbd\" stroke=\"#b45b8a\" stroke-width=\".5\" transform=\"rotate(315 10 10)\"/><circle cx=\"10\" cy=\"10\" r=\"2.1\" fill=\"#fff2a8\" stroke=\"#d9b84a\" stroke-width=\".4\"/>","flower3":"<ellipse cx=\"10\" cy=\"5.8\" rx=\"3.6\" ry=\"3.8\" fill=\"#ffd23f\" stroke=\"#c99a10\" stroke-width=\".5\" transform=\"rotate(0 10 10)\"/><ellipse cx=\"10\" cy=\"5.8\" rx=\"3.6\" ry=\"3.8\" fill=\"#ffd23f\" stroke=\"#c99a10\" stroke-width=\".5\" transform=\"rotate(72 10 10)\"/><ellipse cx=\"10\" cy=\"5.8\" rx=\"3.6\" ry=\"3.8\" fill=\"#ffd23f\" stroke=\"#c99a10\" stroke-width=\".5\" transform=\"rotate(144 10 10)\"/><ellipse cx=\"10\" cy=\"5.8\" rx=\"3.6\" ry=\"3.8\" fill=\"#ffd23f\" stroke=\"#c99a10\" stroke-width=\".5\" transform=\"rotate(216 10 10)\"/><ellipse cx=\"10\" cy=\"5.8\" rx=\"3.6\" ry=\"3.8\" fill=\"#ffd23f\" stroke=\"#c99a10\" stroke-width=\".5\" transform=\"rotate(288 10 10)\"/><circle cx=\"10\" cy=\"10\" r=\"2\" fill=\"#e08a00\"/>","flower4":"<g transform=\"translate(-3 -3) scale(.62)\"><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(0 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(72 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(144 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(216 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(288 10 10)\"/><circle cx=\"10\" cy=\"10\" r=\"1.6\" fill=\"#fff07a\"/></g><g transform=\"translate(8 4) scale(.5)\"><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(0 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(72 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(144 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(216 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(288 10 10)\"/><circle cx=\"10\" cy=\"10\" r=\"1.6\" fill=\"#fff07a\"/></g><g transform=\"translate(5 9) scale(.55)\"><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(0 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(72 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(144 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(216 10 10)\"/><ellipse cx=\"10\" cy=\"6.4\" rx=\"2.8\" ry=\"3\" fill=\"#7fb8ff\" stroke=\"#4a7fc0\" stroke-width=\".5\" transform=\"rotate(288 10 10)\"/><circle cx=\"10\" cy=\"10\" r=\"1.6\" fill=\"#fff07a\"/></g>","stone1":"<path d=\"M4 12 C3 8 6 5 10 5 C15 5 17 8 16 12 C15 15 12 16 9 15.5 C6 15 4.5 14 4 12 Z\" fill=\"#9a9a94\" stroke=\"#6b6b66\" stroke-width=\".7\"/><path d=\"M7 8 C8.5 6.8 11 6.6 12.5 7.4\" fill=\"none\" stroke=\"#c9c9c3\" stroke-width=\"1.1\" stroke-linecap=\"round\"/>","stone2":"<ellipse cx=\"7.2\" cy=\"11.5\" rx=\"3.8\" ry=\"3\" fill=\"#9a9a94\" stroke=\"#6b6b66\" stroke-width=\".7\"/><ellipse cx=\"13.2\" cy=\"8.6\" rx=\"3\" ry=\"2.4\" fill=\"#a3a39d\" stroke=\"#6b6b66\" stroke-width=\".7\"/><ellipse cx=\"12.8\" cy=\"14\" rx=\"2.1\" ry=\"1.7\" fill=\"#8f8f89\" stroke=\"#6b6b66\" stroke-width=\".6\"/><path d=\"M5.3 10.4 C6.3 9.6 7.8 9.5 8.8 10\" fill=\"none\" stroke=\"#c9c9c3\" stroke-width=\".9\" stroke-linecap=\"round\"/><path d=\"M11.8 7.7 C12.6 7.2 13.6 7.2 14.3 7.6\" fill=\"none\" stroke=\"#c9c9c3\" stroke-width=\".8\" stroke-linecap=\"round\"/>","stone3":"<path d=\"M3 11 L6 6 L13 5 L17 9 L15 14 L8 15.5 Z\" fill=\"#8f8f89\" stroke=\"#6b6b66\" stroke-width=\".7\" stroke-linejoin=\"round\"/><path d=\"M6 6 L9 10 L17 9 M9 10 L8 15.5\" fill=\"none\" stroke=\"#7a7a74\" stroke-width=\".5\"/><path d=\"M7 7 L12 6\" stroke=\"#c9c9c3\" stroke-width=\".9\" stroke-linecap=\"round\"/>","stone4":"<path d=\"M4.5 10.5 C4.5 7.5 7.5 6 10.5 6.2 C14 6.4 15.8 8.6 15.5 11 C15.2 13.6 12.6 14.8 9.8 14.6 C6.8 14.4 4.5 13 4.5 10.5 Z\" fill=\"#a3a39d\" stroke=\"#6b6b66\" stroke-width=\".7\"/><path d=\"M7 8.4 C8.6 7.4 11 7.3 12.6 7.9\" fill=\"none\" stroke=\"#c9c9c3\" stroke-width=\"1\" stroke-linecap=\"round\"/><path d=\"M9 12.2 C10.4 12.6 12 12.4 13 11.8\" fill=\"none\" stroke=\"#8a8a84\" stroke-width=\".6\" stroke-linecap=\"round\"/>","skull1":"<path d=\"M10 3.5 C14.4 3.5 16.5 6.4 16.3 9.6 C16.1 11.6 15 12.6 14.2 13 L14 15.6 C14 16.3 13.4 16.7 12.7 16.7 L7.3 16.7 C6.6 16.7 6 16.3 6 15.6 L5.8 13 C5 12.6 3.9 11.6 3.7 9.6 C3.5 6.4 5.6 3.5 10 3.5 Z\" fill=\"#ece6d6\" stroke=\"#5e564a\" stroke-width=\".7\"/><ellipse cx=\"7.6\" cy=\"10\" rx=\"1.7\" ry=\"1.9\" fill=\"#2a2420\"/><ellipse cx=\"12.4\" cy=\"10\" rx=\"1.7\" ry=\"1.9\" fill=\"#2a2420\"/><path d=\"M10 11.6 L9.1 13.2 L10.9 13.2 Z\" fill=\"#2a2420\"/><path d=\"M8 14.5 L8 16.5 M10 14.5 L10 16.5 M12 14.5 L12 16.5\" stroke=\"#5e564a\" stroke-width=\".6\"/><path d=\"M6.5 5.6 C7.6 4.8 9 4.5 10.2 4.6\" fill=\"none\" stroke=\"#fff\" stroke-width=\".8\" stroke-linecap=\"round\" opacity=\".8\"/>","skull2":"<g transform=\"rotate(-28 10 10)\"><path d=\"M10 4 C14 4 16 6.6 15.8 9.5 C15.6 11.3 14.6 12.2 13.9 12.6 L13.8 14.6 C13.8 15.2 13.3 15.6 12.7 15.6 L7.3 15.6 C6.7 15.6 6.2 15.2 6.2 14.6 L6.1 12.6 C5.4 12.2 4.4 11.3 4.2 9.5 C4 6.6 6 4 10 4 Z\" fill=\"#e3dcc8\" stroke=\"#5e564a\" stroke-width=\".7\"/><ellipse cx=\"7.8\" cy=\"9.8\" rx=\"1.6\" ry=\"1.8\" fill=\"#2a2420\"/><ellipse cx=\"12.2\" cy=\"9.8\" rx=\"1.6\" ry=\"1.8\" fill=\"#2a2420\"/><path d=\"M10 11.3 L9.2 12.8 L10.8 12.8 Z\" fill=\"#2a2420\"/><path d=\"M8.3 13.8 L8.3 15.4 M10 13.8 L10 15.4 M11.7 13.8 L11.7 15.4\" stroke=\"#5e564a\" stroke-width=\".55\"/><path d=\"M11.5 4.4 L12.3 6.2 L11.4 7.4\" fill=\"none\" stroke=\"#5e564a\" stroke-width=\".55\" stroke-linecap=\"round\"/></g>","skull3":"<path d=\"M10 5 C13.8 5 15.6 7.4 15.4 10.1 C15.3 11.7 14.4 12.6 13.6 13 L13.5 13.8 L6.5 13.8 L6.4 13 C5.6 12.6 4.7 11.7 4.6 10.1 C4.4 7.4 6.2 5 10 5 Z\" fill=\"#d9d1bb\" stroke=\"#5e564a\" stroke-width=\".7\"/><ellipse cx=\"7.9\" cy=\"10.1\" rx=\"1.5\" ry=\"1.7\" fill=\"#2a2420\"/><ellipse cx=\"12.1\" cy=\"10.1\" rx=\"1.5\" ry=\"1.7\" fill=\"#2a2420\"/><path d=\"M10 11.5 L9.3 12.8 L10.7 12.8 Z\" fill=\"#2a2420\"/><path d=\"M8.8 5.4 L9.4 7.2 L8.6 8.4 L9.2 9.2\" fill=\"none\" stroke=\"#5e564a\" stroke-width=\".6\" stroke-linecap=\"round\"/><path d=\"M6.8 15.6 L13.2 15.6 L12.6 16.8 L7.4 16.8 Z\" fill=\"#d9d1bb\" stroke=\"#5e564a\" stroke-width=\".6\" transform=\"rotate(14 10 16)\"/>"};
const DECOR_KINDS = [['flower1', 3], ['flower2', 3], ['flower3', 3], ['flower4', 3], ['stone1', 3], ['stone2', 3], ['stone3', 3], ['stone4', 3], ['skull1', 1.4], ['skull2', 1.4], ['skull3', 1.4]];
let decorKey = null, decorEls = [];
function mulberry(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function buildDecor() {
  const L = $('layerDecor'); if (!L) return;
  const key = S.decorSeed + ':' + N; if (key === decorKey) return; decorKey = key;
  L.innerHTML = ''; decorEls = new Array(N * N).fill(null);
  if (S.decorSeed == null) return;
  const r = mulberry(S.decorSeed), tot = DECOR_KINDS.reduce((a, k) => a + k[1], 0);
  const land = S.cells.filter(v => v === 1).length, want = Math.max(3, Math.round((10 + (S.decorSeed % 3)) * N * N / 400)), chance = Math.min(1, want / Math.max(1, land));   // 10–12 клеток на всю карту
  for (let i = 0; i < N * N; i++) {
    const roll = r(), pickR = r() * tot, sz = r(), px = r(), py = r(), rot = r();
    if (S.cells[i] !== 1 || roll > chance) continue;
    let acc = 0, kind = DECOR_KINDS[0][0]; for (const [k, w] of DECOR_KINDS) { acc += w; if (pickR <= acc) { kind = k; break; } }
    const sk = kind.startsWith('skull'), w = sk ? 0.2 + sz * 0.05 : 0.24 + sz * 0.08;
    const d = document.createElement('div'); d.className = 'decor';
    const x = i % N, y = (i / N) | 0;
    d.style.cssText = `width:calc(var(--s)*${w.toFixed(3)});height:calc(var(--s)*${w.toFixed(3)});left:calc(var(--s)*${(x + 0.1 + px * (0.8 - w)).toFixed(3)});top:calc(var(--s)*${(y + 0.1 + py * (0.8 - w)).toFixed(3)});transform:rotate(${Math.round(sk ? (rot - 0.5) * 60 : rot * 360)}deg)`;
    d.innerHTML = `<svg viewBox="0 0 20 20">${DECOR[kind]}</svg>`;
    L.appendChild(d); decorEls[i] = d;
  }
}
function renderDecor() {
  buildDecor();
  if (!decorEls.length) return;
  const busy = new Set(), add = o => busy.add(o.y * N + o.x);
  for (const arr of [S.pieces, S.pawns, S.structs, S.walls, S.boats, S.cities, S.drops, S.monsters]) for (const o of arr || []) add(o);
  for (const i of S.bush || []) busy.add(i);
  for (const i of S.grass || []) busy.add(i); for (const i of S.grassBurnt || []) busy.add(i);
  const gone = new Set(S.craters || []);
  for (let i = 0; i < decorEls.length; i++) {
    const d = decorEls[i]; if (!d) continue;
    if (gone.has(i)) { d.remove(); decorEls[i] = null; continue; }
    const x = i % N, y = (i / N) | 0;
    d.classList.toggle('hid', busy.has(i) || S.cells[i] !== 1 || E.burningAt(S, x, y));
  }
}

// ---------- открытие аирдропа как кейса (видно всем) ----------
const RARITY = { 1: { c: '#b0c3d9', n: 'Конь' }, 2: { c: '#d32ce6', n: 'Слон' }, 3: { c: '#eb4b4b', n: 'Ладья' }, 4: { c: '#ffd700', n: 'Ферзь' } };
const caseSound = () => play(['case-chmoshik', 'case-rik', 'case-musor', 'case-babka'][Math.floor(Math.random() * 4)], 0.9);
/** Перед открытием кейса — короткий баннер «КРУТИТЬ» (2,5 с) на месте ленты. */
function caseBanner(then) {
  caseSound();
  document.querySelectorAll('.casebanner').forEach(x => x.remove());
  const v = document.createElement('video'); v.className = 'casebanner';
  Object.assign(v, { src: '/casebanner.webm', muted: true, autoplay: true, playsInline: true, preload: 'auto', disablePictureInPicture: true });
  document.body.appendChild(v);
  let done = false; const fin = () => { if (done) return; done = true; v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).finished.then(() => v.remove()); then(); };
  v.onended = fin; v.onerror = fin; setTimeout(fin, 2800);
  v.play().catch(fin);
}
function caseOpen(e, done) { caseBanner(() => caseOpenRun(e, done)); }
function caseOpenRun(e, done) {
  const p = E.player(S, e.id), W = 104, CNT = 48, WIN = 40;
  const roll = () => { const r = Math.random(); return r < 0.45 ? 1 : r < 0.8 ? 2 : r < 0.97 ? 3 : 4; };
  const items = Array.from({ length: CNT }, (_, i) => i === WIN ? e.kind : roll());
  document.querySelectorAll('.caseopen').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'caseopen';
  ov.innerHTML = `<div class="ctitle"><b style="color:${p ? p.color : '#fff'}">${p ? esc(p.name) : '?'}</b> открывает аирдроп</div><div class="cwin"><div class="cstrip">${items.map(k => `<div class="ccard" style="--rc:${RARITY[k].c}"><div class="cimg">${pieceSVG(PIECE_KEYS[k], '#f2f2f2')}</div><div class="cname">${RARITY[k].n}</div></div>`).join('')}</div><div class="cmark"></div></div>`;
  document.body.appendChild(ov);
  const strip = ov.querySelector('.cstrip'), win = ov.querySelector('.cwin');
  const off = (Math.random() - 0.5) * W * 0.7, target = -(WIN * W + W / 2 - win.clientWidth / 2 + off);
  ov.animate([{ opacity: 0, transform: 'translate(-50%,-12px)' }, { opacity: 1, transform: 'translate(-50%,0)' }], { duration: 250, fill: 'both' });
  const an = strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${target}px)` }], { duration: 4500, easing: 'cubic-bezier(.08,.6,.12,1)', fill: 'forwards' });
  let last = -1; const t0 = performance.now();
  const tick = () => { if (!ov.isConnected) return; const m = new DOMMatrixReadOnly(getComputedStyle(strip).transform); const idx = Math.floor((-m.m41 + win.clientWidth / 2) / W); if (idx !== last) { last = idx; play('tick', 0.3); } if (performance.now() - t0 < 4450) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  an.finished.then(() => {
    strip.children[WIN].classList.add('won');
    play(e.kind >= 3 ? 'pawn-max' : 'build', 1); if (e.kind === 4) flashScreen('rgba(255,215,0,.3)');
    done();
    setTimeout(() => ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => ov.remove()), 900);
  }).catch(() => { ov.remove(); done(); });
}
const brillLast = () => document.querySelectorAll('#layerHl .hl.last').forEach(d => { d.classList.remove('last'); d.classList.add('brill'); });
function brilliantFx(e) {
  brillLast();
  { const o = pcs.get(e.piece); if (o) { let bd = o.el.querySelector('.badge'); if (!bd) { bd = document.createElement('div'); bd.className = 'badge'; bd.innerHTML = badgeSVG(4); o.el.appendChild(bd); } bd.animate([{ transform: 'scale(0) rotate(-140deg)' }, { transform: 'scale(1.7) rotate(12deg)', offset: 0.6 }, { transform: 'none' }], { duration: 450, easing: 'ease-out' }); } const pc = S.pieces.find(q => q.id === e.piece); if (pc) pc.brilliant = true; }
  play(e.kind === 4 ? 'sacrifice-queen' : 'sacrifice-rook', 1);
  const [x, y] = e.to, d = document.createElement('div'); d.className = 'brillfx'; d.innerHTML = '<b>!!</b>';
  d.style.transform = T(x, y); d.style.width = d.style.height = s + 'px'; d.style.fontSize = s * 0.3 + 'px'; $('layerFloat').appendChild(d);
  d.animate([{ opacity: 0, scale: '0.3' }, { opacity: 1, scale: '1.25', offset: 0.15 }, { opacity: 1, scale: '1', offset: 0.85 }, { opacity: 0 }], { duration: 2400 }).finished.then(() => d.remove());
  burst(...center(x, y), '#1baca6', 26, 3.4, { star: true }); flashScreen('rgba(27,172,166,.2)');
  floatText(x, y - 1, 'Бриллиантовый ход!', '#26c6be', 0.9);
}
// ---------- зомби ----------
function tracer(from, to) {
  const a = center(...from), b = center(...to), len = Math.hypot(b[0] - a[0], b[1] - a[1]), el = document.createElement('div');
  el.className = 'tracer'; el.style.width = Math.min(len, s * 0.9) + 'px'; $('layerFloat').appendChild(el);
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  el.animate([{ transform: `translate(${a[0]}px,${a[1]}px) rotate(${ang}deg)` }, { transform: `translate(${b[0]}px,${b[1]}px) rotate(${ang}deg) translateX(-100%)` }], { duration: 160, easing: 'linear' }).finished.then(() => el.remove());
}
const ZSND = { groan: ['zombie-groan-1', 'zombie-groan-2'], bite: ['zombie-bite'], rise: ['zombie-groan-1'], death: ['zombie-death-1'], wave: ['zombie-wave'] };
let zGroanAt = 0;
function zsound(k, v = 0.8) { const l = ZSND[k]; play(l[Math.floor(Math.random() * l.length)], v); }
function zombieAppear(m, rise) {
  if (!S.monsters) S.monsters = []; if (!S.monsters.find(q => q.id === m.id)) S.monsters.push({ ...m });
  S.zspawns = (S.zspawns || []).filter(o => o.x !== m.x || o.y !== m.y);
  const o = mns.get(m.id) || makeMonster(m); updMonster(o, m);
  o.el.querySelector('.mfig').animate([{ transform: 'translateY(70%) scaleY(.1)', opacity: 0, filter: 'brightness(.3)' }, { transform: 'translateY(10%) rotate(-12deg)', opacity: 1, offset: 0.6 }, { transform: 'none', filter: 'none' }], { duration: rise ? 700 : 420, easing: 'ease-out' });
  const [cx, cy] = center(m.x, m.y); burst(cx, cy, '#5b4a32', rise ? 18 : 10, 2.2); puff(cx, cy, 4, 0.5);
  if (rise) { if (!S.together) floatText(m.x, m.y - 0.9, 'Восстал!', '#b5e07a', 0.7); zsound('rise', 0.8); }
  renderChaos();
}
// ---------- перерыв ----------
function pauseAsk(m) {
  $('pauseAsk')?.remove();
  const d = document.createElement('div'); d.id = 'pauseAsk'; d.className = 'pauseask';
  const mine = m.by !== me;
  d.innerHTML = `<b>⏸ ${esc(m.name)} просит перерыв на 45 с</b><span class="pv">${mine ? `нужно одобрение ${m.need === 1 ? 'одного' : 'двоих'}` : 'ждём одобрения…'}</span>${mine ? '<div class="pb"><button class="btn green sm" data-y="1">Одобрить</button><button class="btn gray sm" data-y="0">Нет</button></div>' : ''}<i class="pt"></i>`;
  document.body.appendChild(d);
  d.querySelector('.pt').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: m.ms, fill: 'forwards' });
  d.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { if (b.dataset.y === '1') send({ t: 'pause_vote', yes: true }); else d.remove(); d.querySelector('.pb')?.remove(); });
  setTimeout(() => d.remove(), m.ms + 500);
  if (mine) play('check', 0.6);
}
// последний предложенный трек хранится в браузере (IndexedDB), чтобы предложить его снова одной кнопкой
const lastTrackDB = () => new Promise((ok, fail) => { const r = indexedDB.open('ca-music', 1); r.onupgradeneeded = () => r.result.createObjectStore('t'); r.onsuccess = () => ok(r.result); r.onerror = () => fail(r.error); });
async function lastTrack(set) {
  try {
    const db = await lastTrackDB();
    return await new Promise((ok, fail) => { const tx = db.transaction('t', set ? 'readwrite' : 'readonly'), st = tx.objectStore('t'), q = set ? st.put(set, 'last') : st.get('last'); q.onsuccess = () => ok(set || q.result || null); q.onerror = () => fail(q.error); });
  } catch { return null; }
}
async function proposeTrack(file, title) {
  const r = await (await fetch(`/api/music/${code}/up?tok=${encodeURIComponent(token)}`, { method: 'POST', headers: { 'Content-Type': 'audio/mpeg', 'X-Title': encodeURIComponent(title) }, body: file })).json();
  if (!r.err) lastTrack({ blob: file, title });
  return r;
}
/** Меню «Предложить музыку»: свой mp3 до 10 МБ и название. */
function openMusicMenu() {
  const mm = room.members.find(x => x.id === me), left = 2 - (mm?.mus || 0), cur = room.music;
  modal(`<div class="mhead"><h2>🎵 Предложить музыку</h2><p>${cur ? `Сейчас играет «${esc(cur.title)}» (${esc(cur.name)})` : 'Сейчас музыки нет'}</p></div>
    <div class="mbody"><form id="musForm" class="lform">
      <label class="musfile"><input type="file" id="musFile" accept=".mp3,audio/mpeg"><span id="musFileName">Выбрать mp3 (до 10 МБ)</span></label>
      <input id="musTitle" maxlength="60" placeholder="Название песни" required>
      <small>Нужно одобрение двух других человек. Можно включить ${left > 0 ? `ещё ${left} ${ru(left, 'трек', 'трека', 'треков')}` : 'не больше 2 треков'} за партию. Новый трек обрывает текущий.</small>
      <div class="lerr" id="musErr"></div>
      <button class="btn green" type="submit" ${left <= 0 ? 'disabled' : ''}>Предложить</button>
      <button class="btn gray" type="button" id="musLast" hidden ${left <= 0 ? 'disabled' : ''}>ПОСЛЕДНЕЕ</button></form></div>
    <div class="mfoot"><button class="btn gray" id="musClose">Закрыть</button></div>`);
  $('musClose').onclick = closeModal;
  lastTrack().then(t => {
    const b = $('musLast'); if (!t || !b) return;
    b.hidden = false; b.innerHTML = `ПОСЛЕДНЕЕ · «${esc(t.title)}»`;
    b.onclick = async () => {
      b.disabled = true; b.textContent = 'Загружаю…';
      try { const r = await proposeTrack(t.blob, t.title); if (r.err) { $('musErr').textContent = r.err; b.disabled = false; b.innerHTML = `ПОСЛЕДНЕЕ · «${esc(t.title)}»`; return; } closeModal(); toast('Трек отправлен на голосование'); }
      catch { $('musErr').textContent = 'Не получилось загрузить'; b.disabled = false; }
    };
  });
  $('musFile').onchange = e => { const f = e.target.files[0]; $('musFileName').textContent = f ? `${f.name} · ${(f.size / 1048576).toFixed(1)} МБ` : 'Выбрать mp3 (до 10 МБ)'; if (f && !$('musTitle').value) $('musTitle').value = f.name.replace(/\.mp3$/i, '').slice(0, 60); };
  $('musForm').onsubmit = async ev => {
    ev.preventDefault();
    const f = $('musFile').files[0], title = $('musTitle').value.trim();
    if (!f) return $('musErr').textContent = 'Выбери mp3-файл';
    if (f.size > 10 * 1048576) return $('musErr').textContent = 'Файл больше 10 МБ';
    if (!title) return $('musErr').textContent = 'Напиши название';
    const btn = ev.submitter || $('musForm').querySelector('button'); btn.disabled = true; btn.textContent = 'Загружаю…';
    try {
      const r = await proposeTrack(f, title);
      if (r.err) { $('musErr').textContent = r.err; btn.disabled = false; btn.textContent = 'Предложить'; return; }
      closeModal(); toast('Трек отправлен на голосование');
    } catch { $('musErr').textContent = 'Не получилось загрузить'; btn.disabled = false; btn.textContent = 'Предложить'; }
  };
}
function musicAsk(m) {
  $('musicAsk')?.remove();
  const d = document.createElement('div'); d.id = 'musicAsk'; d.className = 'pauseask';
  const mine = m.by !== me;
  d.innerHTML = `<b>🎵 ${esc(m.name)} предлагает «${esc(m.title)}»</b><span class="pv">${mine ? `нужно одобрение ${m.need === 1 ? 'одного' : 'двоих'}` : 'ждём одобрения…'}</span>${mine ? '<div class="pb"><button class="btn green sm" data-y="1">Одобрить</button><button class="btn gray sm" data-y="0">Нет</button></div>' : ''}<i class="pt"></i>`;
  document.body.appendChild(d);
  d.querySelector('.pt').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: m.ms, fill: 'forwards' });
  d.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { if (b.dataset.y === '1') send({ t: 'music_vote', yes: true }); else d.remove(); d.querySelector('.pb')?.remove(); });
  setTimeout(() => d.remove(), m.ms + 500);
  if (mine) play('check', 0.6);
}
function showPause(m) {
  $('pauseOv')?.remove();
  const d = document.createElement('div'); d.id = 'pauseOv'; d.className = 'pauseov';
  const me_ = myP(), t0 = m.at || Date.now(), max = m.max || 45000;
  d.innerHTML = `<div class="pbox"><div class="pic">⏸</div><b>ПЕРЕРЫВ</b><small>попросил ${esc(m.name || '')}</small><div class="ptime">0:45</div>${me_ && me_.alive ? '<button class="btn green" id="btnResume">Продолжить</button>' : ''}<small class="pnote">Доска скрыта, часы стоят. Игра продолжится сама.</small></div>`;
  document.body.appendChild(d); document.body.classList.add('paused');
  if ($('btnResume')) $('btnResume').onclick = () => send({ t: 'pause_resume' });
  const tick = () => { if (!d.isConnected || !d.querySelector('.ptime')) return; const sec = Math.max(0, Math.ceil((t0 + max - Date.now()) / 1000)); d.querySelector('.ptime').textContent = `0:${String(sec).padStart(2, '0')}`; setTimeout(tick, 500); };
  tick();
}
function resumeCountdown(ms) {
  const d = $('pauseOv'); if (!d) return;
  const box = d.querySelector('.pbox'); let n = Math.round(ms / 1000);
  const step = () => { if (!d.isConnected) return; if (n <= 0) { d.remove(); document.body.classList.remove('paused'); return; } box.innerHTML = `<div class="pcount">${n}</div><small>игра продолжается</small>`; play('tick', 0.6); n--; setTimeout(step, 1000); };
  step();
}
// ---------- Чинук ----------
const CHINOOK_SVG = `<svg viewBox="0 0 120 300" class="chsvg"><defs><linearGradient id="chB" x1="0" x2="1"><stop offset="0" stop-color="#3a4630"/><stop offset=".5" stop-color="#66764f"/><stop offset="1" stop-color="#36412d"/></linearGradient></defs>
  <rect x="44" y="40" width="32" height="222" rx="15" fill="url(#chB)" stroke="#1f2618" stroke-width="2.5"/>
  <path d="M48 46 Q60 22 72 46 Z" fill="#2c3a4a" stroke="#1f2618" stroke-width="2"/>
  <rect x="48" y="52" width="24" height="12" rx="4" fill="#2c3a4a" opacity=".85"/>
  <g fill="#4d5a3c" stroke="#1f2618" stroke-width="2"><rect x="30" y="205" width="16" height="34" rx="7"/><rect x="74" y="205" width="16" height="34" rx="7"/></g>
  <rect x="50" y="232" width="20" height="40" rx="8" fill="#55633f" stroke="#1f2618" stroke-width="2"/>
  <g fill="#1f2618" opacity=".55"><circle cx="60" cy="100" r="3"/><circle cx="60" cy="130" r="3"/><circle cx="60" cy="160" r="3"/></g>
  <circle cx="60" cy="70" r="7" fill="#2a3322"/><circle cx="60" cy="236" r="7" fill="#2a3322"/>
  <g class="rot r1" style="transform-origin:60px 70px"><circle cx="60" cy="70" r="58" fill="rgba(30,35,25,.18)"/><g stroke="#1b1f16" stroke-width="5" stroke-linecap="round"><line x1="60" y1="70" x2="60" y2="13"/><line x1="60" y1="70" x2="109" y2="99"/><line x1="60" y1="70" x2="11" y2="99"/></g></g>
  <g class="rot r2" style="transform-origin:60px 236px"><circle cx="60" cy="236" r="58" fill="rgba(30,35,25,.18)"/><g stroke="#1b1f16" stroke-width="5" stroke-linecap="round"><line x1="60" y1="236" x2="60" y2="179"/><line x1="60" y1="236" x2="109" y2="265"/><line x1="60" y1="236" x2="11" y2="265"/></g></g>
  <g class="hang"><line x1="60" y1="150" x2="60" y2="150" stroke="#222" stroke-width="2"/></g></svg>`;
let chinEl = null, chinShadow = null;
const chinT = (x, y, ang, sh) => `translate(${(x + 0.5) * s + (sh ? s * 1.4 : 0)}px,${(y + 0.5) * s + (sh ? s * 2.1 : 0)}px) translate(-50%,-50%) rotate(${ang}deg)`;
function makeChinook() {
  chinShadow = document.createElement('div'); chinShadow.className = 'chinook shadow'; chinShadow.innerHTML = CHINOOK_SVG; $('layerObj').appendChild(chinShadow);
  chinEl = document.createElement('div'); chinEl.className = 'chinook'; chinEl.innerHTML = CHINOOK_SVG + '<div class="chcrate"><img src="/pieces/chinook-crate.png" alt=""></div>'; $('layerFloat').appendChild(chinEl);
}
function removeChinook() { chinEl?.remove(); chinShadow?.remove(); chinEl = chinShadow = null; }
function flyChinook(from, to, ang, dur) {
  if (!chinEl) makeChinook();
  chinEl.dataset.ang = ang;
  for (const [el, sh] of [[chinEl, 0], [chinShadow, 1]]) {
    // продолжаем с текущей точки, если прошлый полёт не закончился
    const cur = getComputedStyle(el).transform, start = cur && cur !== 'none' && el.getAnimations().length ? cur : chinT(...from, ang, sh);
    el.getAnimations().forEach(a => a.cancel());
    const an = el.animate([{ transform: start }, { transform: chinT(...to, ang, sh) }], { duration: dur, easing: 'cubic-bezier(.35,0,.25,1)', fill: 'forwards' });
    el.__an = an;
    an.finished.then(() => { if (el.__an !== an) return; el.style.transform = chinT(...to, ang, sh); an.cancel(); }).catch(() => { });
  }
}
/** Ящик Чинука: четыре ленты кейса крутятся разом (2 фигуры, 2 карты), потом итог. */
function chinookCase(e, onDone) { caseBanner(() => chinookCaseRun(e, onDone)); }
function chinookCaseRun(e, onDone) {
  const p = E.player(S, e.id), W = 104, CNT = 44, WIN = 36;
  const pieceIt = k => ({ color: RARITY[k].c, html: `<div class="cimg">${pieceSVG(PIECE_KEYS[k], '#f2f2f2')}</div><div class="cname">${RARITY[k].n}</div>` });
  const rarIt = r => ({ color: RCOL[r], html: `<div class="cimg rar" style="background:${RCOL[r]}"></div><div class="cname">${E.RARITY_NAMES[r]}</div>` });
  const rollK = () => { const r = Math.random(); return r < 0.45 ? 1 : r < 0.8 ? 2 : r < 0.97 ? 3 : 4; };
  const rows = [...e.kinds.map(k => ({ seq: Array.from({ length: CNT }, (_, i) => pieceIt(i === WIN ? k : rollK())) })),
    ...e.cards.map(c => ({ seq: Array.from({ length: CNT }, (_, i) => rarIt(i === WIN ? E.CARDS[c].r : 1 + Math.floor(Math.random() * 4))) }))];
  document.querySelectorAll('.caseopen').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'caseopen multi';
  ov.innerHTML = `<div class="ctitle"><b style="color:${p ? p.color : '#fff'}">${p ? esc(p.name) : '?'}</b> открывает ящик Чинука</div>` + rows.map(r => `<div class="cwin"><div class="cstrip">${r.seq.map(it => `<div class="ccard" style="--rc:${it.color}">${it.html}</div>`).join('')}</div><div class="cmark"></div></div>`).join('');
  document.body.appendChild(ov);
  ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'both' });
  const wins = [...ov.querySelectorAll('.cwin')];
  const all = wins.map((wv, i) => {
    const strip = wv.querySelector('.cstrip'), target = -(WIN * W + W / 2 - wv.clientWidth / 2 + (Math.random() - 0.5) * W * 0.7);
    const an = strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${target}px)` }], { duration: 3800 + i * 450, easing: 'cubic-bezier(.08,.6,.12,1)', fill: 'forwards' });
    if (i === 0) { let last = -1; const t0 = performance.now(); const tick = () => { if (!ov.isConnected) return; const m = new DOMMatrixReadOnly(getComputedStyle(strip).transform); const idx = Math.floor((-m.m41 + wv.clientWidth / 2) / W); if (idx !== last) { last = idx; play('tick', 0.3); } if (performance.now() - t0 < 3750) requestAnimationFrame(tick); }; requestAnimationFrame(tick); }
    return an.finished.then(() => { strip.children[WIN].classList.add('won'); play(i < 2 ? 'build' : 'tick', 0.8); }).catch(() => { });
  });
  Promise.all(all).then(() => setTimeout(() => { ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => ov.remove()); onDone(); }, 500));
}
function chinookLootPanel(e) {
  const p = E.player(S, e.id), ov = document.createElement('div'); ov.className = 'chinloot';
  const items = [...e.kinds.map((k, i) => `<div class="lslot"><div class="lpiece" style="--rc:${RARITY[k].c}">${pieceSVG(PIECE_KEYS[k], p ? p.color : '#eee')}<b>${E.PIECE_NAMES[k]}${e.pieces[i] ? '' : ' → монеты'}</b></div></div>`), ...e.cards.map(c => `<div class="lslot">${gameCardHTML(c)}</div>`)];
  ov.innerHTML = `<div class="ltitle"><b style="color:${p ? p.color : '#fff'}">${p ? esc(p.name) : '?'}</b> вскрыл ящик Чинука</div><div class="lrow">${items.join('')}</div>`;
  document.body.appendChild(ov);
  [...ov.querySelectorAll('.lslot')].forEach((sl, i) => sl.animate([{ transform: 'rotateY(90deg) scale(.6)', opacity: 0 }, { transform: 'rotateY(0) scale(1)', opacity: 1 }], { duration: 380, delay: 250 + i * 420, easing: 'ease-out', fill: 'backwards' }));
  for (let i = 0; i < 4; i++) setTimeout(() => (i < 2 ? play('build', 0.8) : csnd('card-draw', 0.8)), 250 + i * 420);
  ov.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: 4000, fill: 'forwards' }).finished.then(() => ov.remove());
}
// ---------- кусты ----------
const grassEls = new Map();
/** Кусты поверх фигур: в своём кусте (и где видно врага) — полупрозрачные. Сожжённые — декор под объектами. */
function renderGrass() {
  if (!S) return;
  const live = new Set((S.grass || []).filter(i => S.cells[i])), L = $('layerObj');
  for (const [i, el] of grassEls) if (!live.has(i)) { el.remove(); grassEls.delete(i); }
  for (const i of live) {
    let el = grassEls.get(i);
    const x = i % N, y = (i / N) | 0;
    if (!el) { el = document.createElement('div'); el.className = 'grass'; el.innerHTML = '<img src="/pieces/grass.png" alt="" draggable="false">'; L.appendChild(el); grassEls.set(i, el); el.style.setProperty('--gr', ((i * 37) % 7 - 3) + 'deg'); el.classList.toggle('gflip', i % 2 === 1); }
    el.style.transform = T(x, y); el.style.zIndex = 11 + y * 2;
    el.classList.toggle('thin', [S.pieces, S.structs || [], S.pawns || []].some(l => l.some(o => o.x === x && o.y === y)));
    el.classList.toggle('onfire', (S.bfire || []).some(f => f.i === i));
  }
  const D = $('layerDecor'); D.querySelectorAll('.grassburnt').forEach(d => d.remove());
  for (const i of S.grassBurnt || []) { if (!S.cells[i]) continue; const d = document.createElement('div'); d.className = 'grassburnt'; d.style.transform = T(i % N, (i / N) | 0); d.innerHTML = '<img src="/pieces/grass-burnt.png" alt="">'; D.appendChild(d); }
}
// ---------- карты ----------
const RCOL = ['', '#9aa0a6', '#3b82f6', '#ef4444', '#f5b301'];
const csnd = (n, v = 0.8) => play('cards/' + n, v);
const COOP_CARD = {
  pea: 'Ставится у короля. Каждый круг стреляет по горизонтали: зомби получает урон и пропускает ход',
  banana: 'Зомби, вставший на кожуру, два круга не ходит', flash: 'Зомби в 2 клетках от короля пропускают ход',
  smoke: 'Дым 3×3 на 2 круга: зомби не видят фигуры внутри', creeper: 'Идёт к ближайшему зомби и взрывается рядом. Задевает всех вокруг',
  hook: 'Подтягивает зомби по прямой вплотную к своей фигуре, он пропускает ход', fus: 'Зомби в 2 клетках от короля отлетают на 2 клетки',
  pack: 'Два волка охраняют короля и грызут зомби рядом', pacman: 'Едет по ряду и съедает всех зомби в нём',
  midas: 'Зомби вплотную к твоей ладье или ферзю превращается в золото: +10 монет', impostor: 'Зомби в 3 клетках от короля 3 круга воюет за тебя (не босс)',
  thor: 'Молния от короля на 3 клетки убивает зомби на линии', timestop: 'Орда замирает на 2 круга', snap: 'Исчезает половина орды, кроме боссов',
};
function gameCardHTML(key) {
  const c = E.CARDS[key]; if (!c) return '';
  return `<div class="gcard r${c.r}" style="--rc:${RCOL[c.r]}"><div class="gart"><img src="/cards/${c.img}.png" alt="" draggable="false"></div><div class="ggems">${'<i></i>'.repeat(c.r)}</div><div class="gnm">${c.name}</div><div class="gln"></div><div class="gtx">${(S && S.together && COOP_CARD[key]) || c.text}</div></div>`;
}
let cardAim = null, cardAimUsed = 0, lastThrow = null, handCount = -1;
function cardsUsedNow() { const p = myP(); return p && p.cardUse && p.cardUse.turn === S.turnNo ? p.cardUse.n : 0; }
function renderHand() {
  let h = $('hand'); if (!h) { h = document.createElement('div'); h.id = 'hand'; document.body.appendChild(h); }
  const p = myP(), cards = S && p && p.alive && !S.over && !$('room').classList.contains('hidden') ? (p.cards || []) : [];
  const act = canAct() && cardsUsedNow() < S.cfg.cardsPerTurn && !(p && p.bonusTurn);
  const key = cards.join(',') + '|' + act + '|' + (cardAim ? cardAim.idx : '') + '|' + Math.round($('board').getBoundingClientRect().left) + '|' + innerHeight;
  if (h.dataset.key === key) return; h.dataset.key = key;
  if (handCount >= 0 && cards.length > handCount) csnd('card-draw', 0.7);
  handCount = cards.length;
  // размер карт — по свободному месту слева от доски
  const gap = $('board').getBoundingClientRect().left || 120, cw = Math.max(104, Math.min(230, gap - 26)), sc = cw / 200, ch = 280 * sc;
  const avail = innerHeight - 140, step = Math.min(ch * 0.42, (avail - ch) / Math.max(1, cards.length - 1));
  h.style.setProperty('--hs', sc); h.style.width = cw + 'px';
  h.innerHTML = cards.map((k, i) => `<div class="hslot${cardAim && cardAim.idx === i ? ' aim' : ''}" data-i="${i}" style="top:${i * step}px;z-index:${i + 1};width:${cw}px;height:${ch}px">${gameCardHTML(k)}</div>`).join('');
  h.style.height = (cards.length ? (cards.length - 1) * step + ch : 0) + 'px';
  h.classList.toggle('dim', !act); h.classList.toggle('hidden', !cards.length);
  const layout = hov => h.querySelectorAll('.hslot').forEach((sl, i) => {
    if (hov == null) { sl.style.top = i * step + 'px'; sl.classList.remove('hov', 'squeeze'); return; }
    const small = Math.min(step, ch * 0.16);   // остальные съезжаются в стопку
    const top = i < hov ? i * small : i === hov ? hov * small : hov * small + ch * 1.08 + (i - hov - 1) * small;
    sl.style.top = top + 'px'; sl.classList.toggle('hov', i === hov); sl.classList.toggle('squeeze', i !== hov);
  });
  h.onmouseleave = () => layout(null);
  h.querySelectorAll('.hslot').forEach((sl, i) => {
    sl.onmouseenter = () => { csnd('card-hover', 0.35); layout(i); };
    sl.onclick = e => { e.stopPropagation(); useCard(+sl.dataset.i, sl); };
  });
}
const AIM_HINT = { kingAdj: 'Выбери клетку рядом с королём', nearOwn: 'Выбери клетку рядом со своей фигурой', any: 'Выбери клетку', row: 'Выбери ряд — Пакман проедет по нему', roll: 'Куда прыгнет король?', portal: 'Выбери клетку первого портала', ownPiece: 'Выбери свою фигуру', impostor: 'Выбери вражескую фигуру рядом с королём', midas: 'Выбери вражеского коня или пешку рядом со своей ладьёй или ферзём', enemyLine: 'Выбери врага на прямой от своей фигуры', thor: 'Выбери направление удара молнии' };
function useCard(i, el) {
  if (cardAim && cardAim.idx === i) { cancelCardAim(); return; }
  if (!canAct()) { toast('Карты — только в свой ход', 'warn'); el.animate([{ translate: '0 0' }, { translate: '6px 0' }, { translate: '-6px 0' }, { translate: '0 0' }], { duration: 250 }); return; }
  if (cardsUsedNow() >= S.cfg.cardsPerTurn) { toast(`Не больше ${S.cfg.cardsPerTurn} карт за ход`, 'warn'); return; }
  if (myP().bonusTurn) { toast('Время остановлено: сейчас можно только строить', 'warn'); return; }
  const key = myP().cards[i], tg = E.cardTargets(S, me, key);
  lastThrow = el.querySelector('.gcard').getBoundingClientRect();
  if (!tg) { send({ t: 'card', idx: i }); return; }
  if (!tg.length) { toast('Сейчас эту карту некуда бросить', 'warn'); return; }
  cardAim = { idx: i, key, tg, first: null };
  document.body.classList.add('cardaim'); showCardTargets(); renderHand();
  toast(AIM_HINT[E.CARDS[key].t] || 'Выбери цель');
}
function showCardTargets() {
  const L = $('layerHint'); L.querySelectorAll('.ctg').forEach(d => d.remove());
  if (!cardAim) return;
  const col = RCOL[E.CARDS[cardAim.key].r];
  for (const [x, y] of cardAim.tg) { const d = document.createElement('div'); d.className = 'ctg'; d.style.transform = T(x, y); d.style.setProperty('--rc', col); L.appendChild(d); }
  if (cardAim.first) { const d = document.createElement('div'); d.className = 'ctg first'; d.style.transform = T(...cardAim.first); d.style.setProperty('--rc', col); L.appendChild(d); }
}
function cancelCardAim() { cardAim = null; document.body.classList.remove('cardaim'); showCardTargets(); renderHand(); }
$('board').addEventListener('pointerdown', e => {
  if (sellAim) {
    e.stopPropagation(); e.preventDefault(); cardAimUsed = performance.now();
    const { gx, gy } = toGrid(e, $('board').getBoundingClientRect());
    if (e.button !== 2 && sellAim.some(([x, y]) => x === gx && y === gy)) send({ t: 'sell', x: gx, y: gy });
    cancelSell(); return;
  }
  if (!cardAim) return;
  e.stopPropagation(); e.preventDefault(); cardAimUsed = performance.now();
  if (e.button === 2) { cancelCardAim(); return; }
  const { gx, gy } = toGrid(e, $('board').getBoundingClientRect());
  if (!cardAim.tg.some(([x, y]) => x === gx && y === gy)) { cancelCardAim(); return; }
  if (cardAim.key === 'portal' && !cardAim.first) { cardAim.first = [gx, gy]; cardAim.tg = E.cardTargets(S, me, 'portal', [gx, gy]); showCardTargets(); toast('Теперь клетку второго портала'); return; }
  const a = { t: 'card', idx: cardAim.idx, x: gx, y: gy };
  if (cardAim.first) { a.x = cardAim.first[0]; a.y = cardAim.first[1]; a.x2 = gx; a.y2 = gy; }
  send(a); cancelCardAim();
}, true);
$('board').addEventListener('click', e => { if (performance.now() - cardAimUsed < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
$('board').addEventListener('contextmenu', e => { if (cardAim || performance.now() - cardAimUsed < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && cardAim) cancelCardAim(); if (e.key === 'Escape' && sellAim) cancelSell(); });
// ---------- продажа ----------
let sellAim = null;
function startSell() {
  if (sellAim) { cancelSell(); return; }
  if (!canAct()) { toast('Продавать можно только в свой ход', 'warn'); return; }
  const p = myP(); if (E.sellsLeft(S, p) <= 0) { toast(`Не больше ${S.cfg.sellsPerTurn} продаж за ход`, 'warn'); return; }
  const tg = E.sellTargets(S, me); if (!tg.length) { toast(S.together ? 'Рядом с королём, ладьёй и ферзём нечего продать' : 'Рядом с королём нечего продать', 'warn'); return; }
  if (cardAim) cancelCardAim();
  sellAim = tg; document.body.classList.add('cardaim');
  const L = $('layerHint');
  for (const [x, y] of tg) { const inf = E.sellInfo(S, me, x, y), d = document.createElement('div'); d.className = 'ctg sellt'; d.style.transform = T(x, y); d.style.setProperty('--rc', '#ffd34d'); d.innerHTML = `<b>+${Math.floor(inf.price * S.cfg.sellShare)}</b>`; L.appendChild(d); }
  toast(`Выбери, что продать (50% цены). Ход не тратится. Осталось продаж: ${E.sellsLeft(S, p)}`);
  $('btnSell')?.classList.add('on');
}
function cancelSell() { sellAim = null; document.body.classList.remove('cardaim'); $('layerHint').querySelectorAll('.sellt').forEach(d => d.remove()); $('btnSell')?.classList.remove('on'); }
/** Экранная точка центра клетки. */
function cellScreen(x, y) { const el = sqEl(x, y); if (!el) { const r = $('board').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; } const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }
/** Полёт карты на доску: с тенью, быстро и плавно. */
function flyCard(e) {
  const c = E.CARDS[e.card]; if (!c) return;
  const mine = e.id === me, from = mine && lastThrow ? lastThrow : null; lastThrow = null;
  const [tx, ty] = e.x != null ? cellScreen(e.x, e.y) : [innerWidth / 2, innerHeight / 2];
  const fx = from ? from.left + from.width / 2 : -60, fy = from ? from.top + from.height / 2 : innerHeight * 0.65;
  const w = document.createElement('div'); w.className = 'flycard'; w.innerHTML = gameCardHTML(e.card);
  const sh = document.createElement('div'); sh.className = 'flyshadow';
  document.body.append(sh, w);
  const D = c.r >= 3 ? 750 : 580, sc0 = from ? from.width / 200 : 0.7, sc1 = 0.85, arc = Math.min(220, Math.hypot(tx - fx, ty - fy) * 0.35);
  const kf = [], ks = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10, ez = 1 - Math.pow(1 - t, 2.2), x = fx + (tx - fx) * ez, y = fy + (ty - fy) * ez - Math.sin(Math.PI * t) * arc;
    const sc = sc0 + (sc1 - sc0) * ez + Math.sin(Math.PI * t) * 0.3;
    kf.push({ transform: `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${(1 - ez) * -200 + 0}deg) scale(${sc})` });
    ks.push({ transform: `translate(${fx + (tx - fx) * ez + 18}px,${fy + (ty - fy) * ez + 26}px) translate(-50%,-50%) scale(${(sc0 + (sc1 - sc0) * ez) * (1 - Math.sin(Math.PI * t) * 0.35)})`, opacity: 0.25 + 0.25 * (1 - Math.sin(Math.PI * t)) });
  }
  csnd('card-throw', 0.8);
  if (c.r === 3) { csnd('card-mythic', 0.9); bannerChaos(c.name, c.text, 'МИФИЧЕСКАЯ КАРТА'); }
  if (c.r === 4) { csnd('card-legendary', 0.9); bannerChaos(c.name, c.text, 'ЛЕГЕНДАРНАЯ КАРТА', 'legend'); }
  sh.animate(ks, { duration: D, fill: 'forwards' });
  w.animate(kf, { duration: D, fill: 'forwards' }).finished.then(() => {
    csnd('card-land', 0.9);
    const end = kf[10].transform;
    w.animate([{ transform: end, opacity: 1, filter: 'brightness(1)' }, { transform: end.replace(/scale\([^)]*\)/, `scale(${sc1 * 1.12})`), opacity: 1, filter: 'brightness(2.2)', offset: 0.25 }, { transform: end.replace(/scale\([^)]*\)/, `scale(${sc1 * 1.3})`), opacity: 0, filter: 'brightness(3)' }], { duration: 420, fill: 'forwards' }).finished.then(() => w.remove());
    sh.animate([{ opacity: 0.5 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => sh.remove());
    if (e.x != null) burst(...center(e.x, e.y), RCOL[c.r], c.r >= 3 ? 30 : 16, c.r >= 3 ? 4 : 2.6, { star: c.r >= 2 });
  });
  if (!mine) { const p = E.player(S, e.id); if (p) toast(`${p.name} играет карту «${c.name}»`); }
}
/** Лента-кейс общего вида (блок «?», редкость карты). items: [{html, color}], win — индекс. */
function rollStrip(title, items, win, onDone) {
  const W = 104, CNT = 46, WIN = 38;
  const seq = Array.from({ length: CNT }, (_, i) => i === WIN ? items[win] : items[Math.floor(Math.random() * items.length)]);
  document.querySelectorAll('.caseopen').forEach(x => x.remove());
  const ov = document.createElement('div'); ov.className = 'caseopen';
  ov.innerHTML = `<div class="ctitle">${title}</div><div class="cwin"><div class="cstrip">${seq.map(it => `<div class="ccard" style="--rc:${it.color}">${it.html}</div>`).join('')}</div><div class="cmark"></div></div>`;
  document.body.appendChild(ov);
  const strip = ov.querySelector('.cstrip'), wv = ov.querySelector('.cwin');
  const target = -(WIN * W + W / 2 - wv.clientWidth / 2 + (Math.random() - 0.5) * W * 0.7);
  ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 250, fill: 'both' });
  const an = strip.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${target}px)` }], { duration: 4500, easing: 'cubic-bezier(.08,.6,.12,1)', fill: 'forwards' });
  let last = -1; const t0 = performance.now();
  const tick = () => { if (!ov.isConnected) return; const m = new DOMMatrixReadOnly(getComputedStyle(strip).transform); const idx = Math.floor((-m.m41 + wv.clientWidth / 2) / W); if (idx !== last) { last = idx; play('tick', 0.3); } if (performance.now() - t0 < 4450) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
  an.finished.then(() => { strip.children[WIN].classList.add('won'); onDone && onDone(ov); setTimeout(() => ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => ov.remove()), 900); }).catch(() => { ov.remove(); onDone && onDone(); });
}
/** Аирдроп: после фигуры — прокрут редкости карты, потом сама карта. */
function cardDropRoll(e) {
  const c = E.CARDS[e.card]; if (!c) return;
  const p = E.player(S, e.id);
  const items = [1, 2, 3, 4].map(r => ({ color: RCOL[r], html: `<div class="cimg rar" style="background:${RCOL[r]}"></div><div class="cname">${E.RARITY_NAMES[r]}</div>` }));
  rollStrip(`<b style="color:${p ? p.color : '#fff'}">${p ? esc(p.name) : '?'}</b> получает карту`, items, c.r - 1, () => {
    csnd('card-draw', 0.9); if (c.r >= 3) csnd(c.r === 4 ? 'card-legendary' : 'card-mythic', 0.8);
    const big = document.createElement('div'); big.className = 'cardreveal'; big.innerHTML = gameCardHTML(e.card); document.body.appendChild(big);
    big.animate([{ transform: 'translate(-50%,-50%) rotateY(90deg) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotateY(0) scale(1.05)', opacity: 1, offset: 0.3 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 1, offset: 0.85 }, { transform: 'translate(-50%,-60%) scale(.8)', opacity: 0 }], { duration: 1900, easing: 'ease-out', fill: 'forwards' }).finished.then(() => big.remove());
  });
}
// --- эффекты отдельных карт ---
function setStun(id, on) { const o = pcs.get(id); if (o) o.el.classList.toggle('stunned', on); const pc = S.pieces.find(q => q.id === id); if (pc) pc.stun = on ? 1 : 0; }
function slidePiece(id, from, to, dur = 320, hop = 0) {
  const o = pcs.get(id), pc = S.pieces.find(q => q.id === id); if (pc) { pc.x = to[0]; pc.y = to[1]; }
  if (!o) return; o.x = to[0]; o.y = to[1];
  const kf = hop ? [{ transform: T(...from) }, { transform: T((from[0] + to[0]) / 2, (from[1] + to[1]) / 2 - hop) + ' rotate(180deg)' }, { transform: T(...to) + ' rotate(360deg)' }] : [{ transform: T(...from) }, { transform: T(...to) }];
  o.el.animate(kf, { duration: dur, easing: 'ease-out' }); o.el.style.transform = T(...to); o.el.style.zIndex = 10 + to[1] * 2;
}
function lineFx(from, to, cls, dur) {
  const [ax, ay] = center(...from), [bx, by] = center(...to), d = document.createElement('div'); d.className = cls;
  d.style.width = Math.hypot(bx - ax, by - ay) + 'px'; d.style.transform = `translate(${ax}px,${ay}px) rotate(${Math.atan2(by - ay, bx - ax)}rad)`;
  $('layerFloat').appendChild(d); return d;
}
function boltPath(ax, ay, bx, by) { const n = 10; let p = `M${ax},${ay}`; for (let i = 1; i < n; i++) { const t = i / n, px = ax + (bx - ax) * t, py = ay + (by - ay) * t, nx = -(by - ay), ny = bx - ax, l = Math.hypot(nx, ny) || 1, j = (Math.random() - 0.5) * s * 0.7; p += ` L${px + nx / l * j},${py + ny / l * j}`; } return p + ` L${bx},${by}`; }
const CARD_FX = {
  card_play(e) { flyCard(e); },
  repair(e) {   // руины отстраиваются по частям, гаечный ключ стучит
    const c = S.cities.find(q => q.id === e.city), o = cts.get(e.city);
    bumpBlocks(e.id, e.blocks); renderRepairs();
    if (c) c.ruined = false;
    if (!o || !c) return;
    o.el.classList.remove('ruined'); o.owner = undefined; updCity(o, c);
    const body = o.el.querySelector('.body');
    body.animate([{ clipPath: 'inset(100% 0 0 0)', filter: 'brightness(.4) sepia(.6)' }, { clipPath: 'inset(75% 0 0 0)', filter: 'brightness(.5) sepia(.6)', offset: 0.25 }, { clipPath: 'inset(75% 0 0 0)', offset: 0.3 }, { clipPath: 'inset(50% 0 0 0)', filter: 'brightness(.65) sepia(.4)', offset: 0.5 }, { clipPath: 'inset(50% 0 0 0)', offset: 0.55 }, { clipPath: 'inset(22% 0 0 0)', filter: 'brightness(.8) sepia(.2)', offset: 0.75 }, { clipPath: 'inset(22% 0 0 0)', offset: 0.8 }, { clipPath: 'inset(0 0 0 0)', filter: 'brightness(1.6)', offset: 0.92 }, { clipPath: 'inset(0 0 0 0)', filter: 'none' }], { duration: 2100, easing: 'ease-out' });
    const sc = document.createElement('div'); sc.className = 'scaffold'; sc.style.transform = T(e.x, e.y); $('layerFloat').appendChild(sc);
    sc.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 2100, fill: 'forwards' }).finished.then(() => sc.remove());
    const w = document.createElement('div'); w.className = 'wrench'; w.innerHTML = WRENCH_SVG; w.style.transform = T(e.x + 0.45, e.y - 0.45); $('layerFloat').appendChild(w);
    w.animate([{ opacity: 0, rotate: '0deg' }, { opacity: 1, rotate: '0deg', offset: 0.08 }, ...Array.from({ length: 4 }, (_, i) => [{ rotate: '-14deg', offset: 0.14 + i * 0.2, easing: 'ease-in' }, { rotate: '0deg', offset: 0.2 + i * 0.2, easing: 'ease-out' }]).flat(), { opacity: 1, rotate: '0deg', offset: 0.95 }, { opacity: 0, rotate: '0deg' }], { duration: 2200, fill: 'forwards' }).finished.then(() => w.remove());   // спокойные удары, без тряски
    const [cx, cy] = center(e.x, e.y);
    play('repair', 0.9);
    for (let i = 0; i < 4; i++) setTimeout(() => { burst(cx + s * 0.25, cy - s * 0.1, '#ffd34d', 7, 1.6, { star: true }); puff(cx, cy + s * 0.3, 3, 0.6, 0.6); }, 280 + i * 440);
    setTimeout(() => { burst(cx, cy, '#a8f08a', 22, 3, { star: true }); play('pawn-max', 0.7); }, 1950);
  },
  molotov_throw(e) {   // бутылка летит дугой и ложится на клетку, клетка помечается
    csnd('card-throw', 0.8);
    const b = document.createElement('div'); b.className = 'molfly'; b.innerHTML = '<img src="/cards/molotov.png" alt="">'; $('layerFloat').appendChild(b);
    const [ax, ay] = e.from, [bx, by] = [e.x, e.y], h = 1.6;
    const kf = Array.from({ length: 11 }, (_, i) => { const t = i / 10, x = ax + (bx - ax) * t, y = ay + (by - ay) * t - h * 4 * t * (1 - t); return { transform: T(x, y) + ` rotate(${t * 540}deg) scale(${0.7 + 0.3 * Math.sin(t * Math.PI)})` }; });
    b.animate(kf, { duration: 700, easing: 'linear', fill: 'forwards' }).finished.then(() => { b.remove(); (S.molotovs ||= []).push({ x: e.x, y: e.y }); renderChaos(); burst(...center(e.x, e.y), '#ff9a3d', 6, 1.2); });
  },
  molotov_hit(e) {   // вспышка: стекло, огненный шар, клетка горит
    S.molotovs = (S.molotovs || []).filter(m => m.x !== e.x || m.y !== e.y); renderChaos();
    csnd('molotov-hit', 0.95); if (!calm) shake(1.4); flashScreen('rgba(255,140,40,.22)');
    const [cx, cy] = center(e.x, e.y);
    const f = document.createElement('div'); f.className = 'molboom'; f.style.transform = T(e.x, e.y); f.innerHTML = '<i></i><i></i><i></i>'; $('layerFloat').appendChild(f);
    f.animate([{ opacity: 0, scale: '0.3' }, { opacity: 1, scale: '1.3', offset: 0.25 }, { opacity: 1, scale: '1.05', offset: 0.7 }, { opacity: 0, scale: '0.9' }], { duration: 1000, easing: 'ease-out' }).finished.then(() => f.remove());
    burst(cx, cy, '#ffcf3d', 20, 3.4); burst(cx, cy, '#ff5a1f', 16, 2.6); burst(cx, cy, '#e8f4ff', 10, 2.2, { star: true }); puff(cx, cy, 10, 1.2, 1.1);
    (S.bfire ||= []).push({ i: e.y * N + e.x }); setTimeout(renderGrass, 200);
  },
  bush_fire(e) {   // огонь перекинулся на соседние кусты
    csnd('bush-fire', 0.55);
    for (const [x, y] of e.cells) { (S.bfire ||= []).push({ i: y * N + x }); const [cx, cy] = center(x, y); burst(cx, cy, '#ff9a3d', 7, 1.6); burst(cx, cy, '#ffe27a', 4, 1.1, { star: true }); }
    renderGrass();
  },
  para_plane(e) {   // самолёт с десантом: песня играет целиком, самолёт вылетает так, чтобы прыжок пришёлся на пик
    const [fx0, fy0] = e.from, [tx0, ty0] = e.to, [dx0, dy0] = e.drop;
    const lead = Math.max(0, VDV_PEAK * 1000 - 4000 * Math.hypot(dx0 - fx0, dy0 - fy0) / Math.hypot(tx0 - fx0, ty0 - fy0));
    vdvMusic(); if (e.para != null) paraHold.add(e.para);
    if (e.id === me) bumpBlocks(e.id, e.blocks);
    setTimeout(() => FX.para_fly(e), lead);
  },
  para_fly(e) {
    const pl = document.createElement('div'); pl.className = 'plane'; pl.innerHTML = PLANE_SVG; $('layerFloat').appendChild(pl);
    const sh = document.createElement('div'); sh.className = 'plane shadow'; sh.innerHTML = PLANE_SVG; $('layerObj').appendChild(sh);
    for (const el of [pl, sh]) { el.style.width = s * 5.2 + 'px'; el.style.height = s * 4.16 + 'px'; }
    const [fx, fy] = e.from, [tx, ty] = e.to, [dx, dy] = e.drop, ang = Math.atan2(ty - fy, tx - fx) * 180 / Math.PI + 90;
    const total = Math.hypot(tx - fx, ty - fy), tDrop = Math.hypot(dx - fx, dy - fy) / total, DUR = 4000, dropMs = DUR * tDrop;
    const PT = (x, y, sd) => `translate(${(x + 0.5) * s + (sd ? s * 1.2 : 0)}px,${(y + 0.5) * s + (sd ? s * 1.8 : 0)}px) translate(-50%,-50%) rotate(${ang}deg)`;
    if (!e.shot) {
      for (const [el, sd] of [[pl, 0], [sh, 1]]) el.animate([{ transform: PT(fx, fy, sd) }, { transform: PT(tx, ty, sd) }], { duration: DUR, easing: 'linear', fill: 'forwards' }).finished.then(() => el.remove());
      setTimeout(() => {   // прыжок
        paraHold.delete(e.para); if (paraDone.has(e.para)) return;
        const pid = e.para ?? -1; if (!(S.paras ||= []).some(o => o.id === pid)) S.paras.push({ id: pid, owner: e.id, cells: e.cells, land: e.land }); renderParas();
        for (const [x, y] of e.cells) { const o = prs.get(`${pid}:${x}:${y}`); o?.el.animate([{ transform: T(dx, dy) + ' scale(.3)', opacity: 0 }, { transform: T(x, y), opacity: 1 }], { duration: 700, easing: 'ease-out' }); }
        if (!calm) shake(0.6);
      }, dropMs);
      return;
    }
    // сбит: ракета ПВО, самолёт кувыркается и падает
    const [ax, ay] = e.shot.at, tHit = Math.hypot(ax - fx, ay - fy) / total * DUR;
    for (const [el, sd] of [[pl, 0], [sh, 1]]) el.animate([{ transform: PT(fx, fy, sd) }, { transform: PT(ax, ay, sd) }], { duration: tHit, easing: 'linear', fill: 'forwards' });
    const aa = sts.get(e.shot.aa);
    setTimeout(() => {
      play('aa-boom', 0.8); flashScreen('rgba(255,160,60,.25)'); burst(...center(ax, ay), '#ffcf3d', 22, 3.2); puff(...center(ax, ay), 10, 1.2, 1.1);
      const cx = ax + (tx - fx) / total * 2, cy = ay + (ty - fy) / total * 2 + 1;
      for (const [el, sd] of [[pl, 0], [sh, 1]]) el.animate([{ transform: PT(ax, ay, sd) }, { transform: PT(cx, cy, sd).replace(/rotate\([^)]*\)/, `rotate(${ang + 540}deg)`) + ' scale(.55)', opacity: 1 }], { duration: 1200, easing: 'ease-in', fill: 'forwards' }).finished.then(() => el.remove());
      const smoke = setInterval(() => puff(...center(ax, ay), 2, 0.6, 0.5), 120); setTimeout(() => clearInterval(smoke), 1100);
      setTimeout(() => { play('mortar-boom-1', 0.9); if (!calm) shake(2.2); burst(...center(cx, cy), '#ff7a1f', 30, 3.6); burst(...center(cx, cy), '#3a3a3a', 14, 2, { star: false }); puff(...center(cx, cy), 14, 1.6, 1.4); try { vdvAudio?.pause(); } catch { } }, 1200);
      bumpBlocks(e.shot.by, e.shot.blocks);
    }, tHit);
    if (aa) setTimeout(() => aa.el.animate([{ filter: 'brightness(2)' }, { filter: 'none' }], { duration: 400 }), Math.max(0, tHit - 300));
  },
  para_land(e) {   // десант коснулся земли
    paraDone.add(e.para); paraHold.delete(e.para);
    S.paras = (S.paras || []).filter(o => o.id !== e.para && !(o.id === -1 && o.owner === e.id)); renderParas();
    for (const pc of e.pieces) {
      if (!S.pieces.find(q => q.id === pc.id)) S.pieces.push({ ...pc });
      const po = pcs.get(pc.id) || makePiece(pc); updPiece(po, pc);
      po.el.animate([{ transform: T(pc.x, pc.y - 0.6) + ' scale(1.1)' }, { transform: T(pc.x, pc.y) }], { duration: 380, easing: 'cubic-bezier(.5,0,.8,.4)' });
      setTimeout(() => puff(...center(pc.x, pc.y), 6, 0.9, 0.8), 360);
    }
    play('place', 0.8);
  },
  scan(e) {   // спутник 5G: волны летят к кустам, радар просвечивает их, одна клетка выгорает
    const o = sts.get(e.sat); if (o) o.el.querySelector('.body')?.animate([{ transform: 'none' }, { transform: 'rotate(-12deg) scale(1.1)' }, { transform: 'rotate(8deg)' }, { transform: 'none' }], { duration: 700 });
    play('sat-ping', 0.8);
    const cx = e.cells.reduce((a, c) => a + c[0], 0) / e.cells.length, cy = e.cells.reduce((a, c) => a + c[1], 0) / e.cells.length;
    const [ax, ay] = center(...e.from), [bx, by] = center(cx, cy), ang = Math.atan2(by - ay, bx - ax);
    for (let i = 0; i < 4; i++) setTimeout(() => {
      const w = document.createElement('div'); w.className = 'satwave'; w.style.width = w.style.height = s * 1.2 + 'px';
      $('layerFloat').appendChild(w);
      w.animate([{ transform: `translate(${ax}px,${ay}px) translate(-50%,-50%) rotate(${ang}rad) scale(.4)`, opacity: 0.9 }, { transform: `translate(${bx}px,${by}px) translate(-50%,-50%) rotate(${ang}rad) scale(1.3)`, opacity: 0.25 }], { duration: 650, easing: 'ease-in' }).finished.then(() => w.remove());
    }, i * 130);
    setTimeout(() => {
      for (const [x, y] of e.cells) {
        const d = document.createElement('div'); d.className = 'radar'; d.style.transform = T(x, y); d.innerHTML = '<i></i>'; $('layerFloat').appendChild(d);
        d.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' }).finished.then(() => d.remove());
      }
    }, 650);
    setTimeout(() => {
      const [x, y] = e.burn, [px, py] = center(x, y); play('sat-zap', 0.8);
      const z = document.createElement('div'); z.className = 'radwave'; z.style.transform = T(x, y); $('layerFloat').appendChild(z);
      z.animate([{ scale: '0.2', opacity: 1 }, { scale: '2.2', opacity: 0 }], { duration: 700, easing: 'ease-out' }).finished.then(() => z.remove());
      burst(px, py, '#b6ff3d', 18, 2.6); burst(px, py, '#3dffb0', 10, 1.8, { star: true });
    }, 1300);
  },
  bump(e) {   // упёрлись в спрятанного в кусте врага
    const moved = e.from[0] !== e.to[0] || e.from[1] !== e.to[1];
    if (moved) slidePiece(e.piece, e.from, e.to, 300);
    setTimeout(() => {
      const o = pcs.get(e.piece); if (o) { const [ax, ay] = e.at, dx = (ax - e.to[0]) * 0.25, dy = (ay - e.to[1]) * 0.25; o.el.animate([{ transform: T(...e.to) }, { transform: T(e.to[0] + dx, e.to[1] + dy) }, { transform: T(...e.to) }], { duration: 220, easing: 'ease-out' }); }
      play('illegal', 0.8); puff(...center(...e.at), 8, 1, 0.8);
    }, moved ? 280 : 0);
  },
  chinook_in(e) {
    S.chinook = { x: e.x, y: e.y, drop: S.round + 1 }; renderChaos();
    const R = N + 4, dx = Math.cos(e.ang), dy = Math.sin(e.ang), ang = e.ang * 180 / Math.PI + 90;
    flyChinook([e.x - dx * R, e.y - dy * R], [e.x, e.y], ang, 6500);
    loopSound('chinook-loop', true, 0.7);
  },
  chinook_drop(e) {
    const c = chinEl && chinEl.querySelector('.chcrate'); if (c) c.remove();
    if (chinEl) chinEl.leaving = true;
    S.chinook = null; renderChaos();
    if (!S.drops.find(d => d.id === e.crate.id)) S.drops.push({ ...e.crate });
    const o = crs.get(e.crate.id) || makeCrate(e.crate); updCrate(o, e.crate);
    o.el.querySelector('.drop').animate([{ transform: `translateY(${-s * 2.5}px) scale(1.4)` }, { transform: 'translateY(0) scale(1)' }], { duration: 260, easing: 'ease-in' });
    setTimeout(() => { play('chinook-crash', 0.9); if (!calm) shake(2.6); puff(...center(e.x, e.y), 16, 1.6, 1.3); burst(...center(e.x, e.y), '#8a7a5a', 22, 3); }, 250);
    setTimeout(() => { if (chinEl) { const a = +chinEl.dataset.ang || 0, r = (a - 90) * Math.PI / 180, R = N + 6, el = chinEl; el.leaving = true; flyChinook([e.x, e.y], [e.x + Math.cos(r) * R, e.y + Math.sin(r) * R], a, 9000); setTimeout(() => { if (chinEl === el) { removeChinook(); if (!S.chinook) loopSound('chinook-loop', false); } }, 8800); } else loopSound('chinook-loop', false); }, 900);
  },
  chinook_away(e) { S.chinook = null; renderChaos(); removeChinook(); loopSound('chinook-loop', false); },
  crate_unlock(e) { play('chinook-open', 1); const o = crs.get(e.crate); if (o) { o.el.classList.add('unlocked'); o.el.animate([{ filter: 'brightness(2.5)' }, { filter: 'none' }], { duration: 500 }); } burst(...center(e.x, e.y), '#ffd34d', 14, 2.4, { star: true }); floatText(e.x, e.y - 0.8, 'Открыто!', '#ffd34d', 0.8); },
  grass_enter(e) { const el = grassEls.get(e.y * N + e.x); if (el) el.querySelector('img').animate([{ rotate: '0deg' }, { rotate: '-7deg' }, { rotate: '6deg' }, { rotate: '-3deg' }, { rotate: '0deg' }], { duration: 450, easing: 'ease-out' }); burst(...center(e.x, e.y), '#6fbf4a', 6, 1.6); },
  grass_burn(e) { S.bfire = (S.bfire || []).filter(f => f.i !== e.y * N + e.x); S.grass = (S.grass || []).filter(i => i !== e.y * N + e.x); (S.grassBurnt ||= []).push(e.y * N + e.x); burst(...center(e.x, e.y), '#ff9a3d', 10, 2.2); puff(...center(e.x, e.y), 4, 0.6); renderGrass(); },
  sell(e) {
    const MAP = { piece: pcs, struct: sts, pawn: pws, wall: wls, boat: bts }[e.what], o = MAP && MAP.get(e.oid);
    if (o) { MAP.delete(e.oid); o.el.animate([{ opacity: 1, transform: T(e.x, e.y) }, { opacity: 0, transform: T(e.x, e.y) + ' translateY(-30%) scale(.6)' }], { duration: 400, fill: 'forwards' }).finished.then(() => o.el.remove()); }
    const arr = { piece: 'pieces', struct: 'structs', pawn: 'pawns', wall: 'walls', boat: 'boats' }[e.what]; if (arr && S[arr]) S[arr] = S[arr].filter(q => q.id !== e.oid);
    burst(...center(e.x, e.y), '#ffd34d', 16, 2.6, { star: true }); floatText(e.x, e.y - 0.6, `+${e.gain}${ic('brick')}`, '#ffd34d', 0.9);
    bumpBlocks(e.id, e.blocks); if (e.id === me) play('pawn-max', 0.6);
  },
  banana(e) { const b = e.banana; if (!S.bananas) S.bananas = []; if (b.owner === me || (S.teams && E.ally(S, b.owner, me))) { S.bananas.push(b); renderChaos(); csnd('banana-drop', 0.7); } },
  banana_slip(e) { S.bananas = (S.bananas || []).filter(b => b.id !== e.banana); renderChaos(); csnd('banana-slip', 0.9); floatText(e.x, e.y - 0.6, 'Скользко!', '#ffe27a', 0.8); },
  knock(e) {
    slidePiece(e.piece, e.from, e.to, e.why === 'fus' ? 380 : 300);
    if (e.died) { const o = pcs.get(e.piece); if (o) o.el.animate([{ opacity: 1 }, { opacity: 0, filter: 'blur(2px)' }], { duration: 300, delay: 250, fill: 'forwards' }); }
  },
  stun(e) { setStun(e.piece, true); },
  flash(e) {
    csnd('flashbang', 0.9);
    const f = document.createElement('div'); f.className = 'flashfx'; document.body.appendChild(f);
    f.animate([{ opacity: 0 }, { opacity: 1, offset: 0.06 }, { opacity: 1, offset: 0.35 }, { opacity: 0 }], { duration: 1600 }).finished.then(() => f.remove());
    for (const id of e.pieces) setStun(id, true);
  },
  smoke(e) { (S.smokes ||= []).push(e.smoke); renderChaos(); csnd('smoke-call', 0.9); setTimeout(() => csnd('smoke', 0.6), 500); puff(...center(e.smoke.x, e.smoke.y), 18, 1.6, 1.4); },
  smoke_end(e) { S.smokes = (S.smokes || []).filter(o => o.id !== e.smoke); renderChaos(); },
  qblock(e) {
    csnd('qblock-hit', 0.9);
    const p = E.player(S, e.id);
    const items = [
      { color: '#ffd34d', html: `<div class="cimg big">5</div><div class="cname">монет</div>`, k: 5 }, { color: '#ffd34d', html: `<div class="cimg big">10</div><div class="cname">монет</div>`, k: 10 },
      { color: '#ffb020', html: `<div class="cimg big">15</div><div class="cname">монет</div>`, k: 15 }, { color: '#e94b4b', html: `<div class="cimg">${pieceSVG('pawn', '#f2f2f2')}</div><div class="cname">гриб</div>`, k: 'mush' },
      { color: '#666', html: `<div class="cimg big">∅</div><div class="cname">пусто</div>`, k: 0 }];
    const win = items.findIndex(it => it.k === e.out);
    rollStrip(`<b style="color:${p ? p.color : '#fff'}">${p ? esc(p.name) : '?'}</b> бьёт по блоку «?»`, items, Math.max(0, win), () => {
      if (e.out === 'mush') { csnd('qblock-mushroom', 0.9); if (e.piece) { if (!S.pieces.find(q => q.id === e.piece.id)) S.pieces.push({ ...e.piece }); const o = pcs.get(e.piece.id) || makePiece(e.piece); updPiece(o, e.piece); burst(...center(e.piece.x, e.piece.y), '#e94b4b', 14, 2.4); } }
      else if (e.out) csnd('qblock-coin', 0.8); else csnd('qblock-nothing', 0.8);
      if (e.coins) { floatText(e.x, e.y - 0.8, `+${e.coins}${ic('brick')}`, '#ffd34d', 0.9); bumpBlocks(e.id, e.blocks); }
    });
  },
  hook(e) {
    csnd('hook-throw', 0.8);
    const ln = lineFx(e.src, e.from, 'chainfx'); ln.animate([{ transform: ln.style.transform + ' scaleX(0)' }, { transform: ln.style.transform + ' scaleX(1)' }], { duration: 300, fill: 'forwards' });
    setTimeout(() => { csnd('hook-hit', 0.9); slidePiece(e.piece, e.from, e.to, 380); const st = ln.style.transform; ln.animate([{ transform: st + ' scaleX(1)' }, { transform: st + ' scaleX(0)' }], { duration: 380, fill: 'forwards' }).finished.then(() => ln.remove()); }, 320);
  },
  coinflip(e) {
    csnd('coin-flip', 0.9);
    const [cx, cy] = center(e.x, e.y), d = document.createElement('div'); d.className = 'coinfx'; d.innerHTML = '<img src="/cards/coin.png" alt="">';
    d.style.transform = `translate(${cx}px,${cy}px)`; $('layerFloat').appendChild(d);
    d.querySelector('img').animate([{ transform: 'translateY(0) rotateX(0)' }, { transform: `translateY(${-s * 2.2}px) rotateX(1080deg)`, offset: 0.5 }, { transform: 'translateY(0) rotateX(2160deg)' }], { duration: 1300, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => {
      csnd(e.win ? 'qblock-coin' : 'qblock-nothing', 0.8);
      floatText(e.x, e.y - 0.9, e.win ? `Орёл! +${e.d}${ic('brick')}` : `Решка… ${e.d}${ic('brick')}`, e.win ? '#ffd34d' : '#ff6b6b', 0.85);
      bumpBlocks(e.id, e.blocks); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, delay: 300, fill: 'forwards' }).finished.then(() => d.remove());
    }, 1300);
  },
  roll(e) { csnd('roll', 0.9); slidePiece(e.piece, e.from, e.to, 560, 0.8); const g = document.createElement('div'); dust(e.from[0], e.from[1], '#c9b48a'); setTimeout(() => puff(...center(...e.to), 6, 0.7), 520); void g; },
  fus(e) {
    csnd('fusrodah', 1); if (!calm) shake(2);
    const [cx, cy] = center(e.x, e.y);
    for (let i = 0; i < 3; i++) { const r = document.createElement('div'); r.className = 'fusring'; r.style.left = cx + 'px'; r.style.top = cy + 'px'; $('layerFloat').appendChild(r); r.animate([{ width: '0px', height: '0px', opacity: 0.9 }, { width: s * 6 + 'px', height: s * 6 + 'px', opacity: 0 }], { duration: 700, delay: i * 120, easing: 'ease-out', fill: 'forwards' }).finished.then(() => r.remove()); }
  },
  portal(e) { (S.portals ||= []).push(e.portal); renderChaos(); csnd('portal-shoot', 0.9); burst(...center(...e.portal.a), '#2ee6d6', 14, 2.4); setTimeout(() => burst(...center(...e.portal.b), '#b05cff', 14, 2.4), 200); },
  portal_jump(e) {
    csnd('portal-enter', 0.9); const o = pcs.get(e.piece), pc = S.pieces.find(q => q.id === e.piece); if (pc) { pc.x = e.to[0]; pc.y = e.to[1]; }
    if (!o) return; o.x = e.to[0]; o.y = e.to[1];
    o.el.animate([{ transform: T(...e.from), opacity: 1 }, { transform: T(...e.from) + ' scale(.1) rotate(180deg)', opacity: 0, offset: 0.45 }, { transform: T(...e.to) + ' scale(.1) rotate(-180deg)', opacity: 0, offset: 0.55 }, { transform: T(...e.to), opacity: 1 }], { duration: 560 });
    o.el.style.transform = T(...e.to); o.el.style.zIndex = 10 + e.to[1] * 2;
  },
  portal_end(e) { S.portals = (S.portals || []).filter(o => o.id !== e.portal); renderChaos(); },
  clone(e) { csnd('clone-poof', 0.9); const pc = e.piece; if (!S.pieces.find(q => q.id === pc.id)) S.pieces.push({ ...pc }); const o = pcs.get(pc.id) || makePiece(pc); updPiece(o, pc); puff(...center(pc.x, pc.y), 10, 1); o.el.animate([{ transform: T(...e.from), opacity: 0 }, { transform: T(pc.x, pc.y), opacity: 1 }], { duration: 450, easing: 'ease-out' }); },
  clone_poof(e) { csnd('clone-poof', 0.7); puff(...center(e.x, e.y), 10, 1); const o = pcs.get(e.piece); if (o) { pcs.delete(e.piece); o.el.animate([{ opacity: 1 }, { opacity: 0, filter: 'blur(3px)' }], { duration: 300, fill: 'forwards' }).finished.then(() => o.el.remove()); } S.pieces = S.pieces.filter(q => q.id !== e.piece); },
  shield(e) {
    csnd('shield-up', 0.9);
    for (const w of e.walls) { if (!S.walls.find(q => q.id === w.id)) S.walls.push({ ...w }); const o = wls.get(w.id) || makeWall(w); updWall(o, w); o.el.animate([{ clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 450, easing: 'ease-out' }); }
  },
  shield_end(e) { const o = wls.get(e.wall); if (o) { wls.delete(e.wall); o.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).finished.then(() => o.el.remove()); } S.walls = S.walls.filter(w => w.id !== e.wall); },
  pack(e) {
    csnd('wolf-howl', 0.9);
    for (const m of e.wolves) { if (!S.monsters.find(q => q.id === m.id)) S.monsters.push({ ...m }); const o = mns.get(m.id) || makeMonster(m); updMonster(o, m); const fromX = m.x < N / 2 ? -2 : N + 1; o.el.animate([{ transform: T(fromX, m.y), opacity: 0 }, { transform: T(m.x, m.y), opacity: 1 }], { duration: 900, easing: 'ease-out' }); }
  },
  wolf_attack(e) { csnd('wolf-attack', 0.9); const o = mns.get(e.monster); if (o) { o.flip = e.to[0] < e.from[0]; updMonster(o, { x: e.to[0], y: e.to[1], kind: 'wolf' }); o.el.animate([{ transform: T(...e.from) }, { transform: T((e.from[0] + e.to[0]) / 2, (e.from[1] + e.to[1]) / 2 - 0.4) }, { transform: T(...e.to) }], { duration: 320 }); } const m = S.monsters.find(q => q.id === e.monster); if (m) { m.x = e.to[0]; m.y = e.to[1]; } },
  pacman(e) {
    const W = N, d = document.createElement('div'); d.className = 'pacfx' + (e.ltr ? '' : ' rtl'); d.innerHTML = '<img src="/cards/pacman.png" alt="">';
    $('layerFloat').appendChild(d);
    const x0 = e.ltr ? -1 : W, dir = e.ltr ? 1 : -1, perCell = 1500 / (W + 1);
    const x1 = e.stop ? e.stop.x - dir * 0.62 : (e.ltr ? W : -1), dur = Math.abs(x1 - x0) * perCell;
    const run = d.animate([{ transform: T(x0, e.y) }, { transform: T(x1, e.y) }], { duration: dur, easing: 'linear', fill: 'forwards' });
    const chomp = d.querySelector('img').animate([{ scale: '1 1' }, { scale: '1 .7' }, { scale: '1 1' }], { duration: 240, iterations: Math.ceil(dur / 240) });
    for (let t = 0; t < dur; t += 600) setTimeout(() => csnd('pacman', 0.6), t);
    for (const [x, y] of e.eaten) setTimeout(() => burst(...center(x, y), '#ffe27a', 8, 2), Math.abs(x - x0) * perCell);
    if (!e.stop) { run.finished.then(() => d.remove()); return; }
    // ферзь/король отбивает Пакмана: тот отлетает, кувыркаясь, и «умирает»
    setTimeout(() => {
      chomp.cancel();
      const o = pcs.get(e.stop.piece);
      if (o) o.el.animate([{ transform: T(e.stop.x, e.y) }, { transform: T(e.stop.x - dir * 0.12, e.y) + ' scale(1.25) rotate(' + (-dir * 12) + 'deg)', offset: 0.25 }, { transform: T(e.stop.x, e.y) + ' scale(.95)', offset: 0.6 }, { transform: T(e.stop.x, e.y) }], { duration: 520, easing: 'ease-out' });
      csnd('shield-hit-1', 0.9); if (!calm) shake(1.6); flashScreen('rgba(255,255,255,.18)');
      burst(...center(e.stop.x - dir * 0.5, e.y), '#ffffff', 16, 3, { star: true });
      const bx = x1 - dir * 3.2, by = e.y - 1.6;
      d.animate([
        { transform: T(x1, e.y) + ' rotate(0deg) scale(1)' },
        { transform: T((x1 + bx) / 2, e.y - 2.4) + ' rotate(' + (-dir * 360) + 'deg) scale(1.1)', offset: 0.45 },
        { transform: T(bx, by) + ' rotate(' + (-dir * 720) + 'deg) scale(.9)' }], { duration: 700, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).finished.then(() => {
        csnd('pac-death', 0.9);
        const img = d.querySelector('img'); img.style.filter = 'grayscale(1) brightness(1.4)';
        d.animate([{ transform: T(bx, by) + ' scale(.9)', opacity: 1 }, { transform: T(bx, by + 0.4) + ' scaleX(1.25) scaleY(.15)', opacity: 1, offset: 0.7 }, { transform: T(bx, by + 0.5) + ' scale(0)', opacity: 0 }], { duration: 900, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { burst(...center(bx, by + 0.4), '#ffe27a', 14, 2.2, { star: true }); puff(...center(bx, by + 0.4), 8, 1, 0.8); d.remove(); });
      });
    }, dur);
  },
  hole(e) { (S.holes ||= []).push(e.hole); renderChaos(); csnd('blackhole', 0.8); if (!calm) shake(1); },
  hole_pull(e) { csnd('blackhole', 0.45); for (const p of e.pulls) { if (pcs.get(p.id)) slidePiece(p.id, p.from, p.to, 500); const o = mns.get(p.id); if (o) { updMonster(o, { x: p.to[0], y: p.to[1] }); } } },
  hole_end(e) { S.holes = (S.holes || []).filter(o => o.id !== e.hole); S.cells[e.y * N + e.x] = 0; const el = sqEl(e.x, e.y); if (el) el.classList.add('void'); renderChaos(); csnd('blackhole-fall', 0.9); burst(...center(e.x, e.y), '#222', 22, 3); if (!calm) shake(1.5); },
  midas(e) {
    const o = pcs.get(e.piece); csnd('qblock-coin', 0.9);
    if (e.src) { const ln = lineFx(e.src, [e.x, e.y], 'goldray'); ln.animate([{ opacity: 0 }, { opacity: 1, offset: 0.3 }, { opacity: 0 }], { duration: 700, fill: 'forwards' }).finished.then(() => ln.remove()); }
    if (o) { pcs.delete(e.piece); o.el.classList.add('golden'); o.el.animate([{ transform: T(e.x, e.y) }, { transform: T(e.x, e.y) + ' scale(1.15)', offset: 0.6 }, { transform: T(e.x, e.y) + ' scale(.2) translateY(-60%)', opacity: 0 }], { duration: 1300, easing: 'ease-in', fill: 'forwards' }).finished.then(() => o.el.remove()); }
    S.pieces = S.pieces.filter(q => q.id !== e.piece);
    setTimeout(() => { burst(...center(e.x, e.y), '#ffd34d', 30, 3.6, { star: true }); floatText(e.x, e.y - 0.7, `Золото! +${e.gold}${ic('brick')}`, '#ffd34d', 0.9); bumpBlocks(e.id, e.blocks); csnd('qblock-coin', 0.7); }, 800);
  },
  impostor(e) {
    csnd('impostor', 0.9);
    const ov = document.createElement('div'); ov.className = 'impfx'; const p = E.player(S, e.id);
    ov.innerHTML = `<img src="/cards/impostor.png" alt=""><b>Перебежчик!</b><small>${E.PIECE_NAMES[e.kind]} теперь играет за ${p ? esc(p.name) : '?'}</small>`;
    document.body.appendChild(ov);
    ov.animate([{ opacity: 0 }, { opacity: 1, offset: 0.12 }, { opacity: 1, offset: 0.8 }, { opacity: 0 }], { duration: 2200, fill: 'forwards' }).finished.then(() => ov.remove());
    ov.querySelector('img').animate([{ transform: 'translateX(-60vw) rotate(0)' }, { transform: 'translateX(60vw) rotate(720deg)' }], { duration: 2200, easing: 'linear' });
    setTimeout(() => { const pc = S.pieces.find(q => q.id === e.piece); if (pc) { pc.owner = e.id; const o = pcs.get(pc.id); if (o) { o.owner = e.id; o.body.innerHTML = pieceSVG(PIECE_KEYS[pc.kind], colorOf(e.id)); updPiece(o, pc); } burst(...center(pc.x, pc.y), colorOf(e.id), 20, 3); } }, 1400);
  },
  thor(e) {
    csnd('thunder-zap', 0.9); setTimeout(() => csnd('thunder', 0.8), 900);
    const dk = document.createElement('div'); dk.className = 'stormdark'; document.body.appendChild(dk);
    dk.animate([{ opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 1500, fill: 'forwards' }).finished.then(() => dk.remove());
    const last = e.line[e.line.length - 1] || e.from, [ax, ay] = center(...e.from), [bx, by] = center(...last);
    const sv = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); sv.setAttribute('class', 'boltfx'); sv.setAttribute('width', N * s); sv.setAttribute('height', N * s);
    sv.innerHTML = `<path d="${boltPath(ax, ay, bx, by)}" stroke="#bfe6ff" stroke-width="${s * 0.12}" fill="none" stroke-linejoin="round"/><path d="${boltPath(ax, ay, bx, by)}" stroke="#fff" stroke-width="${s * 0.05}" fill="none"/>`;
    $('layerFloat').appendChild(sv);
    sv.animate([{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 0.3, offset: 0.25 }, { opacity: 1, offset: 0.4 }, { opacity: 0 }], { duration: 900, fill: 'forwards' }).finished.then(() => sv.remove());
    flashScreen('rgba(200,230,255,.45)'); if (!calm) shake(2.2);
    for (const [x, y] of e.line) { burst(...center(x, y), '#bfe6ff', 6, 2); addScorch(x, y); }
  },
  timestop(e) {
    csnd('timestop', 1);
    document.body.classList.add('timestop');
    const p = E.player(S, e.id); floatText(N / 2, N / 2, `Время остановлено${p ? ': ' + esc(p.name) + ' строит ещё раз' : ''}`, '#e8e8e8', 1);
  },
  timestop_turn(e) { if (e.id === me) toast('Время остановлено: дополнительный ход — только стройка'); },
  timestop_end(e) { csnd('timestop-end', 0.9); document.body.classList.remove('timestop'); },
  snap(e) {
    csnd('snap', 1); flashScreen('rgba(255,215,0,.35)'); if (!calm) shake(1);
    setTimeout(() => csnd('dust', 0.9), 500);
    e.pieces.forEach((q, i) => setTimeout(() => {
      const o = pcs.get(q.id); if (o) { pcs.delete(q.id); o.el.animate([{ opacity: 1, filter: 'none', transform: T(q.x, q.y) }, { opacity: 0, filter: 'blur(4px) sepia(1)', transform: T(q.x + 0.6, q.y - 0.3) }], { duration: 900, fill: 'forwards' }).finished.then(() => o.el.remove()); }
      for (let k = 0; k < 14; k++) { const d = document.createElement('i'); d.className = 'dustp'; const [cx, cy] = center(q.x, q.y); d.style.transform = `translate(${cx + (Math.random() - 0.5) * s * 0.6}px,${cy + (Math.random() - 0.5) * s * 0.6}px)`; $('layerFloat').appendChild(d); d.animate([{ opacity: 0.9 }, { opacity: 0, transform: d.style.transform + ` translate(${s * (1 + Math.random() * 1.5)}px,${-s * Math.random()}px)` }], { duration: 1200 + Math.random() * 600, fill: 'forwards' }).finished.then(() => d.remove()); }
      S.pieces = S.pieces.filter(x => x.id !== q.id);
    }, 500 + i * Math.min(140, 1800 / Math.max(1, e.pieces.length))));
  },
  creeper_hiss(e) { csnd('creeper-hiss', 0.9); const o = mns.get(e.monster); if (o) o.el.classList.add('hiss'); },
  creeper_boom(e) {
    csnd('creeper-boom', 0.9); if (!calm) shake(2.5);
    for (const m of S.monsters.filter(q => q.kind === 'creeper' && q.x === e.x && q.y === e.y)) { const o = mns.get(m.id); if (o) { mns.delete(m.id); o.el.remove(); } }
    S.monsters = S.monsters.filter(q => !(q.kind === 'creeper' && q.x === e.x && q.y === e.y));
    for (const [x, y] of e.cells) { burst(...center(x, y), '#ff9a3d', 14, 3.2); puff(...center(x, y), 6, 1); addScorch(x, y); }
    flashScreen('rgba(255,200,120,.3)');
  },
  pea_shot(e) {
    for (const sh of e.shots) {
      const [ax, ay] = center(e.x, e.y), [bx, by] = center(...sh.to), d = document.createElement('i'); d.className = 'peafx'; $('layerFloat').appendChild(d);
      d.animate([{ transform: `translate(${ax}px,${ay - s * 0.15}px)` }, { transform: `translate(${bx}px,${by - s * 0.15}px)` }], { duration: 420, easing: 'linear', fill: 'forwards' }).finished.then(() => { d.remove(); if (sh.hit) { csnd('pea-hit', 0.8); burst(bx, by, '#9be37a', 8, 2); } });
    }
    const o = mns.get(e.monster); if (o) o.el.querySelector('img')?.animate([{ scale: '1' }, { scale: '1.15 .9' }, { scale: '1' }], { duration: 200 });
  },
};

Object.assign(FX, CARD_FX);
// ---------- птица с монетами ----------
const coinBirds = new Map();
function coinBird(e) {
  const el = document.createElement('div'); el.className = 'coinbird';
  el.innerHTML = `<div class="cbsprite">${BIRD}</div><div class="cbag">${ic('brick')}<b>5</b></div>`;
  document.body.appendChild(el);
  const W = innerWidth, H = innerHeight, ltr = e.a < 0.5, y = H * (0.15 + e.y * 0.55), dur = 7000;
  const kf = []; for (let k = 0; k <= 12; k++) { const t = k / 12; kf.push({ transform: `translate(${ltr ? -120 + (W + 240) * t : W + 120 - (W + 240) * t}px,${y + Math.sin(t * Math.PI * 3) * 26}px)` }); }
  el.classList.toggle('rtl', !ltr);
  el.animate(kf, { duration: dur, easing: 'linear', fill: 'both' }).finished.then(() => { el.remove(); coinBirds.delete(e.bird); });
  el.onpointerdown = ev => { ev.preventDefault(); ev.stopPropagation(); if (el.classList.contains('taken')) return; send({ t: 'grabbird', bird: e.bird }); };
  coinBirds.set(e.bird, el);
  try { gullCry(); } catch {}
}
// ---------- вода: всплеск и круги ----------
function splash(x, y, k = 1) {
  const [cx, cy] = center(x, y);
  burst(cx, cy, '#d6efff', Math.round(14 * k), 2.6 * k, { size: 3.5, life: 26 });
  const r = document.createElement('div'); r.className = 'ripple'; r.style.left = cx + 'px'; r.style.top = cy + 'px'; r.style.width = r.style.height = s * 1.4 * k + 'px';
  $('layerFloat').appendChild(r);
  r.animate([{ opacity: 0.9, transform: 'translate(-50%,-50%) scale(.2)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.3)' }], { duration: 700, easing: 'ease-out' }).finished.then(() => r.remove());
}
// ---------- стрелы сторожевой башни ----------
/** Три точные стрелы из башни; фигура падает в сторону от башни. */
const arrowKilled = new Set();
function arrowVolley(from, to, pieceId) {
  const [ax, ay0] = center(...from), [bx, by] = center(...to), ay = ay0 - s * 0.55, L = $('layerFloat');
  const o = pcs.get(pieceId);
  if (o) { pcs.delete(pieceId); arrowKilled.add(pieceId); o.el.style.zIndex = 900; }
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const arc = Math.min(s * 0.9, len * 0.18), stuck = [];
  [0, 150, 300].forEach((delay, i) => {
    const a = document.createElement('div'); a.className = 'arrow'; L.appendChild(a);
    // точка попадания: тело фигуры, чуть разные места
    const tx = bx - ux * s * 0.12 + (i - 1) * -uy * s * 0.12, ty = by - s * 0.15 - uy * s * 0.12 + (i - 1) * ux * s * 0.12;
    const kf = [0, 0.25, 0.5, 0.75, 1].map(t => {
      const x = ax + (tx - ax) * t, y = ay + (ty - ay) * t - Math.sin(Math.PI * t) * arc;
      const vy = (ty - ay) - Math.cos(Math.PI * t) * Math.PI * arc, vx = tx - ax;
      return { transform: `translate(${x}px,${y}px) rotate(${Math.atan2(vy, vx)}rad)` };
    });
    a.style.transform = kf[0].transform;
    setTimeout(() => play('move-opponent', 0.35), delay);
    a.animate(kf, { duration: 340, delay, easing: 'cubic-bezier(.3,0,.7,1)', fill: 'backwards' }).finished.then(() => {
      a.style.transform = kf[4].transform; stuck.push(a);
      burst(tx, ty, '#e9e1cc', 5, 1.4);
      if (o && i < 2) o.el.animate([{ transform: T(...to) }, { transform: T(...to) + ` translate(${ux * 7}%,${uy * 7}%)` }, { transform: T(...to) }], { duration: 160, easing: 'ease-out' });
    });
  });
  // после третьей стрелы фигура падает по направлению полёта стрел
  setTimeout(() => {
    const side = ux >= 0 ? 1 : -1, fx = ux * 22, fy = uy * 22 + 12;
    const fall = [{ transform: T(...to), opacity: 1 }, { transform: T(...to) + ` translate(${fx * 0.4}%,${fy * 0.2}%) rotate(${side * 25}deg)`, opacity: 1, offset: 0.35 }, { transform: T(...to) + ` translate(${fx}%,${fy}%) rotate(${side * 90}deg) scale(.95)`, opacity: 1, offset: 0.75 }, { transform: T(...to) + ` translate(${fx}%,${fy}%) rotate(${side * 90}deg) scale(.95)`, opacity: 0, filter: 'brightness(.6)' }];
    if (o) o.el.animate(fall, { duration: 1100, easing: 'ease-in', fill: 'forwards' }).finished.then(() => { o.el.remove(); arrowKilled.delete(pieceId); });
    for (const a of stuck) a.animate([{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { duration: 1100, fill: 'forwards' }).finished.then(() => a.remove());
    setTimeout(() => { const [cx, cy] = [bx + ux * s * 0.3, by + uy * s * 0.3 + s * 0.15]; burst(cx, cy, '#6b5a42', 12, 2); dust(...to, o ? colorOf(o.owner) : '#999'); play('hurt', 0.5); }, 420);
  }, 300 + 340 + 60);
}
// ---------- кубик ПВО ----------
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const FACE_ROT = { 1: 'rotateX(0deg) rotateY(0deg)', 6: 'rotateY(180deg)', 2: 'rotateY(-90deg)', 5: 'rotateY(90deg)', 3: 'rotateX(-90deg)', 4: 'rotateX(90deg)' };
function rollDice(r) {
  if (!r.aaPos) return;
  play('dice-' + (1 + Math.floor(Math.random() * 9)), 0.8);
  const [ax, ay] = center(...r.aaPos), size = s * 0.78;
  const tx = ax + s * 0.9, ty = ay - s * 0.2;
  const w = document.createElement('div'); w.className = 'dice'; w.style.setProperty('--ds', size + 'px');
  w.innerHTML = `<div class="dshadow"></div><div class="cube">${[1, 2, 3, 4, 5, 6].map(f => `<div class="df f${f}">${[...Array(9)].map((_, i) => `<i class="${PIPS[f].includes(i) ? 'on' : ''}"></i>`).join('')}</div>`).join('')}</div>`;
  $('layerFloat').appendChild(w);
  const cube = w.querySelector('.cube'), sh = w.querySelector('.dshadow');
  const spinA = `rotateX(${720 + Math.floor(Math.random() * 3) * 90}deg) rotateY(${540 + Math.floor(Math.random() * 3) * 90}deg) rotateZ(${Math.random() * 90}deg)`;
  const fin = FACE_ROT[r.face] + ` rotateZ(${(Math.random() - 0.5) * 30}deg)`;
  const fromX = tx - s * 3, fromY = ty - s * 4;
  w.animate([
    { transform: `translate(${fromX - size / 2}px,${fromY - size / 2}px) scale(1.6)`, opacity: 0 },
    { transform: `translate(${tx - size / 2}px,${ty - size / 2}px) scale(1)`, opacity: 1, offset: 0.55 },
    { transform: `translate(${tx + s * 0.25 - size / 2}px,${ty - s * 0.35 - size / 2}px) scale(1.08)`, offset: 0.72 },
    { transform: `translate(${tx + s * 0.35 - size / 2}px,${ty - size / 2}px) scale(1)` },
  ], { duration: 820, easing: 'cubic-bezier(.3,.1,.5,1)', fill: 'forwards' });
  cube.animate([{ transform: spinA }, { transform: fin }], { duration: 820, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'forwards' });
  sh.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 0.45, transform: 'scale(1)' }], { duration: 820, fill: 'forwards' });
  playAny(['dice', 'roll']) || play('move-opponent', 0.7);
  setTimeout(() => {
    const all = r.face >= 5, ok2 = r.cap >= 2, col = all ? '#5ee0d6' : ok2 ? '#9ad84b' : '#ffb347';
    floatText(r.aaPos[0] + 1.25, r.aaPos[1] - 0.9, all ? 'ПВО: все!' : ok2 ? 'ПВО ×' + r.cap : 'ПВО ×1', col, all ? 0.9 : 0.75);
    burst(tx + s * 0.35, ty, col, all ? 22 : 10, all ? 3.2 : 2.2, { g: 0, life: 16, star: all });
    if (all) playAny(['pawn-max']);
  }, 830);
  setTimeout(() => w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: 'forwards' }).finished.then(() => w.remove()), 2600);
}
// ---------- эмоции ----------
const EMOTE_NAMES = ['Привет', 'Хм…', 'Ха-ха!', 'Шестёрки!', 'Фью~', 'Улыбка', 'Подмигнуть', 'Есть!', 'Класс!', 'Цветы', 'Бе-бе', 'Круто'];
let emoteReady = 0;
function showEmote(id, e) {
  const k = S && E.kingOf(S, id);
  if (!k) return;
  const o = pcs.get(k.id); if (!o) return;
  o.el.querySelector('.emote')?.remove();
  const b = document.createElement('div'); b.className = 'emote';
  b.innerHTML = `<img src="/emotes/e${e}.png" alt="" draggable="false">`;
  o.el.appendChild(b);
  b.animate([{ transform: 'translate(-50%, 20%) scale(.2)', opacity: 0 }, { transform: 'translate(-50%, -6%) scale(1.08)', opacity: 1, offset: 0.6 }, { transform: 'translate(-50%, 0) scale(1)' }], { duration: 320, easing: 'ease-out' });
  b.querySelector('img').animate([{ transform: 'rotate(-6deg)' }, { transform: 'rotate(6deg)' }], { duration: 700, iterations: 4, direction: 'alternate', easing: 'ease-in-out' });
  playAny(['emote-' + e, 'emote']) || play('move-opponent', 0.6);
  setTimeout(() => b.animate([{ opacity: 1, transform: 'translate(-50%, 0) scale(1)' }, { opacity: 0, transform: 'translate(-50%, -30%) scale(.9)' }], { duration: 300, fill: 'forwards' }).finished.then(() => b.remove()), 3400);
}
function openEmotes() {
  if (!S || !myP()?.alive || !myP()?.king) return toast('Эмоции доступны, пока жив твой король', 'err');
  const left = Math.ceil((emoteReady - Date.now()) / 1000);
  closePop();
  const pop = document.createElement('div'); pop.className = 'pop emotes';
  pop.innerHTML = `<h5>Эмоции${left > 0 ? ` <small>через ${left} с</small>` : ''}</h5><div class="egrid">${EMOTE_NAMES.map((n, i) => `<button data-e="${i + 1}" ${left > 0 ? 'disabled' : ''}><img src="/emotes/e${i + 1}.png" alt=""></button>`).join('')}</div>`;
  $('emoteBtn').parentElement.appendChild(pop); popEl = pop;
  pop.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { send({ t: 'emote', e: +b.dataset.e }); emoteReady = Date.now() + 20000; closePop(); updEmoteBtn(); });
}
function updEmoteBtn() {
  const b = $('emoteBtn'); if (!b) return;
  const left = Math.ceil((emoteReady - Date.now()) / 1000);
  b.classList.toggle('cd', left > 0); b.dataset.cd = left > 0 ? left : '';
}
setInterval(updEmoteBtn, 500);
// ---------- туман: фигура вышла из тумана или ушла в него ----------
function fogMove(o, e, map, create) {
  if (e.to && !o && create) { o = create(); }
  if (e.to && o) {
    o.x = e.to[0]; o.y = e.to[1]; o.el.style.transform = T(...e.to);
    o.el.animate([{ opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'none' }], { duration: 262 });
    lastHl([e.to]);
  } else if (!e.to && o) {
    o.el.animate([{ opacity: 1 }, { opacity: 0, filter: 'blur(4px)' }], { duration: 225, fill: 'forwards' }).finished.then(() => o.el.remove());
    map.delete([...map.entries()].find(([, v]) => v === o)?.[0]);
  }
}
// ---------- ракеты ----------
const ROCKET = '<svg viewBox="-4 0 20 34"><path d="M6 0C9.4 4 10.4 9 10.4 14v11H1.6V14C1.6 9 2.6 4 6 0z" fill="#f4f4f4" stroke="#333" stroke-width="1.3"/><path d="M6 0C8.3 2.4 9.3 5 9.6 7.4H2.4C2.7 5 3.7 2.4 6 0z" fill="#e5484d" stroke="#333" stroke-width="1"/><path d="M1.6 17-2.6 27h4.2zM10.4 17l4.2 10h-4.2z" fill="#9a9a9a" stroke="#333" stroke-width="1.1"/><path d="M3 25h6l-1 3H4z" fill="#555"/></svg>';
const rseed = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
/** Неровная дуга от станции к клетке: позиция на земле, высота и боковой «вилянец». */
function rocketPath(from, to, seed) {
  const [ax, ay] = center(...from), [bx, by] = center(...to);
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const bend = (seed - 0.5) * L * 0.55, H = Math.min(5.5, 1.6 + L / s * 0.3) * s;
  return t => {
    const arc = Math.sin(Math.PI * t), wob = Math.sin(t * Math.PI * 3 + seed * 9) * s * 0.35 * arc;
    const gx = ax + dx * t + nx * (bend * arc + wob), gy = ay + dy * t + ny * (bend * arc + wob);
    return { gx, gy, h: H * arc * (t < 0.5 ? 1 : 1) , H };
  };
}
function flyRocket(path, t0, t1, dur, o = {}) {
  return new Promise(res => {
    const L = $('layerFloat');
    const r = document.createElement('div'); r.className = 'rocket'; r.innerHTML = ROCKET;
    const sh = document.createElement('div'); sh.className = 'rocket shadow'; sh.innerHTML = ROCKET;
    const sz = s * 0.42; for (const el of [sh, r]) { el.style.width = sz + 'px'; el.style.height = sz * 1.7 + 'px'; L.appendChild(el); }
    const t00 = performance.now(); let last = null, k = 0;
    const step = now => {
      const q = Math.min(1, (now - t00) / dur), e = o.fadeOut ? q * q * 0.6 + q * 0.4 : q < 1 ? q : 1, t = t0 + (t1 - t0) * (o.fadeOut ? e : q);
      const p = path(t), x = p.gx, y = p.gy - p.h, sc = 0.75 + (p.h / p.H) * 0.75;
      const ang = last ? Math.atan2(y - last[1], x - last[0]) * 180 / Math.PI + 90 : 0;
      const op = o.fadeOut ? Math.min(1, (1 - q) * 3) : o.fadeIn ? Math.min(1, q * 5) : 1;
      r.style.transform = `translate(${x - sz / 2}px,${y - sz * 0.85}px) rotate(${ang}deg) scale(${sc})`; r.style.opacity = op;
      sh.style.transform = `translate(${p.gx + p.h * 0.35 - sz / 2}px,${p.gy + p.h * 0.12 - sz * 0.85}px) rotate(${ang}deg) scale(${0.9 - p.h / p.H * 0.25})`; sh.style.opacity = op * (0.35 - p.h / p.H * 0.15);
      if (last && k++ % 1 === 0 && op > 0.2) { const tx = x - Math.sin(ang * Math.PI / 180) * sz * 0.8 * sc, ty = y + Math.cos(ang * Math.PI / 180) * sz * 0.8 * sc; puff(tx, ty, 1, 0.3, sc); if (k % 2) parts.push({ x: tx, y: ty, vx: 0, vy: 0, g: 0, life: 8, t: 0, size: 4 * sc, color: '#ffb347' }); }
      last = [x, y];
      if (q < 1) requestAnimationFrame(step);
      else { r.remove(); sh.remove(); res({ x, y, gx: p.gx, gy: p.gy }); }
    };
    requestAnimationFrame(step);
  });
}
function puff(x, y, n = 6, power = 1, sc = 1) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = power * Math.random(); parts.push({ x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 4, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.15, g: -0.004, life: 45 + Math.random() * 35, t: 0, size: (5 + Math.random() * 5) * sc, color: Math.random() < 0.5 ? '#e9e6df' : '#c9c4ba', smoke: true }); }
}
function zoneFlash(x, y, own, mortar) {
  for (const [X, Y] of E.strikeArea(S, x, y, mortar)) {
    const d = document.createElement('div'); d.className = 'hl strike zoneflash' + (own ? ' own' : '') + (X === x && Y === y ? ' tgt' : ''); d.style.transform = T(X, Y); $('layerHl').appendChild(d);
    d.animate([{ opacity: 0, transform: T(X, Y) + ' scale(.4)' }, { opacity: 1, transform: T(X, Y) }], { duration: 285, delay: (Math.abs(X - x) + Math.abs(Y - y)) * 70, easing: 'ease-out', fill: 'backwards' });
  }
}
function fxEl(cls, x, y, size) {
  const d = document.createElement('div'); d.className = cls; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.width = d.style.height = size + 'px';
  $('layerFloat').appendChild(d); return d;
}
/** Взрыв ракеты: вспышка, огненный шар, ударная волна, искры, обломки и столб дыма. */
function explode(x, y, opt = {}) {
  const [cx, cy] = center(x, y), water = S.cells[y * N + x] === 2;
  const fl = fxEl('gflash', cx, cy, s * 3.2);
  fl.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.15 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.1)' }], { duration: 420, easing: 'ease-out' }).finished.then(() => fl.remove());
  const sh = fxEl('shock', cx, cy, s * 2.6);
  sh.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(.15)', borderWidth: '6px' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.25)', borderWidth: '1px' }], { duration: 480, easing: 'cubic-bezier(.2,.6,.3,1)' }).finished.then(() => sh.remove());
  if (!calm) {
    // огненный шар из нескольких клубов
    for (let k = 0; k < 4; k++) {
      const ox = (Math.random() - 0.5) * s * 0.7, oy = (Math.random() - 0.5) * s * 0.5 - k * s * 0.08, size = s * (1.1 + Math.random() * 0.7);
      const fb = fxEl('fireball', cx + ox, cy + oy, size);
      fb.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.2)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: 0.25 }, { opacity: 0, transform: `translate(-50%,calc(-50% - ${s * 0.4}px)) scale(1.35)`, filter: 'brightness(.6)' }], { duration: 520 + k * 70, delay: k * 45, easing: 'ease-out', fill: 'backwards' }).finished.then(() => fb.remove());
    }
    // тёмный дым поднимается следом
    for (let k = 0; k < 3; k++) {
      const db = fxEl('fireball dark', cx + (Math.random() - 0.5) * s * 0.6, cy, s * (1 + Math.random() * 0.5));
      db.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5)' }, { opacity: 0.8, transform: `translate(-50%,calc(-50% - ${s * 0.3}px)) scale(1)`, offset: 0.3 }, { opacity: 0, transform: `translate(-50%,calc(-50% - ${s * 1.3}px)) scale(1.7)` }], { duration: 1500 + k * 200, delay: 200 + k * 90, easing: 'ease-out', fill: 'backwards' }).finished.then(() => db.remove());
    }
  }
  // искры с хвостами
  for (let i = 0; i < (calm ? 6 : 22); i++) { const a = Math.random() * Math.PI * 2, v = 3 + Math.random() * 5; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2, g: 0.18, life: 22 + Math.random() * 18, t: 0, size: 2 + Math.random() * 1.5, color: Math.random() < 0.5 ? '#ffe08a' : '#ff9a3c', spark: true }); }
  // обломки земли
  if (!water) for (let i = 0; i < (calm ? 4 : 12); i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.4, v = 2.5 + Math.random() * 3.5; parts.push({ x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 0.22, life: 34 + Math.random() * 14, t: 0, size: 3 + Math.random() * 3, color: Math.random() < 0.5 ? '#4a3d2e' : '#6b5a42', conf: true, rot: Math.random() * 6 }); }
  else burst(cx, cy, '#cfe9ff', 30, 5, { size: 4, life: 34 });
  puff(cx, cy, calm ? 4 : 12, 1.2, 1.2);
  if (!water) addScorch(x, y).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 225 });
  shake(2.8); if (opt.mortar) play('mortar-boom-' + (1 + Math.floor(Math.random() * 2)), 0.95); else playAny(['explosion', 'boom']) || play('hurt');
}
function aaFire(aa, pt) {
  play('aa-gun', 0.8);
  const [ax, ay] = center(...aa), tx = pt.gx, ty = pt.gy - pt.h;
  const o = [...sts.values()].find(q => q.x === aa[0] && q.y === aa[1]);
  if (o) o.el.querySelector('.body').animate([{ transform: 'none' }, { transform: `translate(${-(tx - ax) / 40}px,${-(ty - ay) / 40}px) scale(.94)` }, { transform: 'none' }], { duration: 90, iterations: 3 });
  for (let k = 0; k < 3; k++) setTimeout(() => {
    burst(ax, ay - s * 0.25, '#ffe08a', 8, 2.5, { g: 0, life: 10, size: 3 }); puff(ax, ay - s * 0.25, 3, 0.6, 0.7);
    const l = document.createElement('div'); l.className = 'tracer';
    const jx = tx + (Math.random() - 0.5) * s * 0.4, jy = ty + (Math.random() - 0.5) * s * 0.4, len = Math.hypot(jx - ax, jy - ay);
    l.style.width = len + 'px'; l.style.left = ax + 'px'; l.style.top = (ay - s * 0.25) + 'px'; l.style.transform = `rotate(${Math.atan2(jy - ay + s * 0.25, jx - ax)}rad)`;
    $('layerFloat').appendChild(l); l.animate([{ opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)', offset: 0.4 }, { opacity: 0, clipPath: 'inset(0 0 0 60%)' }], { duration: 165 }).finished.then(() => l.remove());
  }, k * 90);
  playAny(['aa', 'flak']) || play('move-opponent', 0.8);
}
function airBurst(pt, crash) {
  const x = pt.x, y = pt.y;
  burst(x, y, '#ffcf4d', 18, 4, { g: 0.02, life: 22 }); burst(x, y, '#ffffff', 8, 3, { g: 0, life: 12 }); puff(x, y, 10, 1, 1.1);
  const fl = document.createElement('div'); fl.className = 'boom small'; fl.style.left = x + 'px'; fl.style.top = y + 'px'; fl.style.width = fl.style.height = s + 'px';
  $('layerFloat').appendChild(fl); fl.animate([{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 1 }, { transform: 'translate(-50%,-50%) scale(1)', opacity: 0 }], { duration: 285 }).finished.then(() => fl.remove());
  play('aa-boom', 0.9);
  // обломки падают на клетку под траекторией
  const [cx, cy] = center(...crash), deb = document.createElement('div'); deb.className = 'rocket debris'; deb.innerHTML = ROCKET;
  const sz = s * 0.34; deb.style.width = sz + 'px'; deb.style.height = sz * 1.7 + 'px'; $('layerFloat').appendChild(deb);
  const t0 = performance.now(), dur = 520, spin = (Math.random() < 0.5 ? -1 : 1) * 540;
  const step = now => {
    const q = Math.min(1, (now - t0) / dur), px = x + (cx - x) * q, py = y + (cy - y) * q * q;
    deb.style.transform = `translate(${px - sz / 2}px,${py - sz * 0.85}px) rotate(${spin * q}deg) scale(${1 - q * 0.3})`;
    if (Math.random() < 0.6) puff(px, py, 1, 0.2, 0.7);
    if (q < 1) requestAnimationFrame(step);
    else { deb.remove(); burst(cx, cy, '#8a8378', 14, 2.6); burst(cx, cy, '#ff8a3d', 8, 2, { life: 16 }); puff(cx, cy, 8, 0.8); if (S.cells[crash[1] * N + crash[0]] === 1) addScorch(crash[0], crash[1]); shake(0.7); }
  };
  requestAnimationFrame(step);
}
function flashBadge(o) { o.el.classList.add('showbadge'); clearTimeout(o.bt); o.bt = setTimeout(() => o.el.classList.remove('showbadge'), 1800); }
function dust(x, y, col) {
  const [cx, cy] = center(x, y), n = calm ? 18 : 60;
  for (let i = 0; i < n; i++) {
    const px = cx + (Math.random() - 0.5) * s * 0.7, py = cy + (Math.random() - 0.2) * s * 0.8;
    parts.push({ x: px, y: py, vx: (Math.random() - 0.5) * 0.8, vy: -0.4 - Math.random() * 1.6, g: -0.015, life: 50 + Math.random() * 50, t: 0, size: 2 + Math.random() * 3, color: Math.random() < 0.5 ? col : '#9a9894', conf: true, rot: Math.random() * 6 });
  }
}
function poofPawn(id, col) {
  const o = pws.get(id); if (!o) return;
  const m = new DOMMatrix(getComputedStyle(o.el).transform);
  burst(m.e + s / 2, m.f + s / 2, col, 16, 3);
  o.el.animate([{ transform: o.el.style.transform, opacity: 1 }, { transform: o.el.style.transform + ' scale(1.4)', opacity: 0 }], { duration: 225 }).finished.then(() => o.el.remove());
  pws.delete(id);
}
function lastHl(sqs) { lastSqs = sqs; const L = $('layerHl'); L.querySelectorAll('.last').forEach(x => x.remove()); for (const [x, y] of sqs) { const d = document.createElement('div'); d.className = 'hl last'; d.style.transform = T(x, y); L.appendChild(d); } }
function bumpBlocks(id, v) {
  if (v == null) return;
  if (S) { const p = E.player(S, id); if (p) p.blocks = v; }
  document.querySelectorAll(`[data-blocks="${id}"]`).forEach(el => { el.textContent = v; el.animate([{ transform: 'scale(1.5)', color: '#ffd34d' }, { transform: 'scale(1)' }], { duration: 300 }); });
}
function floatText(x, y, html, color = '#fff', size = 1) {
  const d = document.createElement('div'); d.className = 'float';
  d.innerHTML = html; d.style.color = color; d.style.left = (x + 0.5) * s + 'px'; d.style.top = (y + 0.5) * s + 'px'; d.style.fontSize = (s * 0.42 * size) + 'px';
  $('layerFloat').appendChild(d); setTimeout(() => d.remove(), 1150);
}
function flyBrick(fx, fy, tx, ty, delay) {
  const d = document.createElement('div'); d.className = 'float'; d.style.animation = 'none';
  d.innerHTML = ic('brick'); d.style.fontSize = s * 0.38 + 'px'; d.style.left = '0'; d.style.top = '0';
  $('layerFloat').appendChild(d);
  const [ax, ay] = center(fx, fy), [bx, by] = center(tx, ty), mx = (ax + bx) / 2, my = Math.min(ay, by) - s * 1.4;
  d.animate([{ transform: `translate(${ax}px,${ay}px) translate(-50%,-50%) scale(.4)`, opacity: 0 }, { transform: `translate(${mx}px,${my}px) translate(-50%,-50%) scale(1)`, opacity: 1, offset: 0.5 }, { transform: `translate(${bx}px,${by}px) translate(-50%,-50%) scale(.5)`, opacity: 0.2 }], { duration: 390, delay, easing: 'ease-in-out', fill: 'backwards' }).finished.then(() => d.remove());
}
function shake(level) {
  if (calm) return;
  const b = $('boardWrap'), k = level * 2;
  b.animate([{ transform: 'none' }, { transform: `translate(${-k}px,${k / 2}px)` }, { transform: `translate(${k}px,${-k / 2}px)` }, { transform: `translate(${-k / 2}px,${-k / 3}px)` }, { transform: 'none' }], { duration: 240 });
}
function flashScreen(col) {
  const d = document.createElement('div'); d.style.cssText = `position:fixed;inset:0;background:${col};pointer-events:none;z-index:90`;
  document.body.appendChild(d); d.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 375 }).finished.then(() => d.remove());
}

// ---------- частицы ----------
const parts = [];
function burst(x, y, color, n, power = 3, o = {}) {
  if (calm) n = Math.ceil(n / 3);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = power * (0.4 + Math.random() * 0.8);
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - power * 0.5, g: o.g ?? 0.16, life: (o.life ?? 42) * (0.6 + Math.random() * 0.6), t: 0, size: (o.size ?? 3.5) * (0.6 + Math.random() * 0.8), color, star: o.star && Math.random() < 0.6, rot: Math.random() * 6 });
  }
}
function confetti() {
  const W = N * s, cols = ['#81b64c', '#f7c631', '#5b8bd6', '#1baca6', '#e5484d', '#ff6fa8', '#fff'];
  for (let i = 0; i < 220; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * W * 0.6, vx: (Math.random() - 0.5) * 1.5, vy: 1.5 + Math.random() * 2.5, g: 0.02, life: 260, t: 0, size: 4 + Math.random() * 4, color: cols[i % cols.length], conf: true, rot: Math.random() * 6 });
}
function drawStar(c, x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
function fxLoop() {
  const cv = $('fx'), c = cv.getContext('2d');
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.restore();   // очищаем весь холст при любом масштабе браузера
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.t++; p.vy += p.g; p.x += p.vx; p.y += p.vy; p.vx *= 0.985; p.rot += 0.15;
    if (p.t > p.life) { parts.splice(i, 1); continue; }
    c.globalAlpha = Math.min(1, (p.life - p.t) / 15); c.fillStyle = p.color;
    if (p.smoke) { c.globalAlpha = 0.42 * (1 - p.t / p.life); c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + p.t / p.life * 1.4), 0, 7); c.fill(); continue; }
    if (p.spark) { c.strokeStyle = p.color; c.lineWidth = p.size; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 2.2, p.y - p.vy * 2.2); c.stroke(); continue; }
    if (p.star) drawStar(c, p.x, p.y, p.size * 1.3);
    else if (p.conf) { c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
    else { c.beginPath(); c.arc(p.x, p.y, p.size / 2, 0, 7); c.fill(); }
  }
  c.globalAlpha = 1;
  tickClocks();
  requestAnimationFrame(fxLoop);
}

// ======================= ЧАСЫ =======================
function clockMs(id) {
  let v = clocks[id] ?? 0;
  if (running && id === turnCur) v -= Math.max(0, performance.now() - clockRef);
  return Math.max(0, v);
}
function fmtClock(ms) {
  if (ms < 10000) return `0:0${Math.floor(ms / 1000)}.${Math.floor(ms / 100) % 10}`;
  const t = Math.ceil(ms / 1000); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
}
const lowMs = () => (S && E.MODES[S.mode]?.low) || 20000;
let lowWarned = false;
/** «+N» зелёным у часов после хода (прибавка времени). */
function clockBump(id) {
  const inc = room && E.MODES[room.settings.mode] ? E.MODES[room.settings.mode].inc / 1000 : 0;
  if (!inc) return;
  document.querySelectorAll(`[data-clock="${id}"]`).forEach(el => {
    const b = document.createElement('span'); b.className = 'cinc'; b.textContent = `+${inc}`;
    el.appendChild(b);
    b.animate([{ opacity: 0, transform: 'translate(-50%, 6px) scale(.8)' }, { opacity: 1, transform: 'translate(-50%, -4px) scale(1.05)', offset: 0.3 }, { opacity: 0, transform: 'translate(-50%, -18px) scale(1)' }], { duration: 750, easing: 'cubic-bezier(.3,0,.3,1)' }).finished.then(() => b.remove());
    el.animate([{ boxShadow: '0 0 0 0 rgba(129,182,76,0)' }, { boxShadow: '0 0 0 3px rgba(129,182,76,.7)' }, { boxShadow: '0 0 0 0 rgba(129,182,76,0)' }], { duration: 500 });
  });
}
let lastTick = null;
function tickClocks() {
  if (S && me && running && turnCur === me) { const ms = clockMs(me); if (ms < lowMs() && ms > 0 && !lowWarned) { lowWarned = true; play('lowtime'); } else if (ms >= lowMs()) lowWarned = false;
    const sec = Math.ceil(ms / 1000); if (ms > 0 && sec <= 10 && sec !== lastTick && !S.over) { lastTick = sec; play('tick', sec <= 3 ? 0.9 : 0.55); } else if (sec > 10) lastTick = null; }
  const low = !!(S && me && running && turnCur === me && !S.over && clockMs(me) < lowMs());
  if (document.body.classList.contains('lowtime') !== low) document.body.classList.toggle('lowtime', low);
  document.querySelectorAll('[data-clock]').forEach(el => {
    const id = el.dataset.clock, ms = clockMs(id), txt = fmtClock(ms);
    const t = el.querySelector('.ct') || el;
    if (t.textContent !== txt) t.textContent = txt;
    el.classList.toggle('on', running && id === turnCur);
    el.classList.toggle('low', ms < lowMs() && S && E.player(S, id)?.alive);
  });
}

// ======================= КАРТОЧКИ ИГРОКОВ =======================
function armyHTML(id) {
  const ps = E.piecesOf(S, id).sort((a, b) => a.kind - b.kind);
  return `<span class="army">${ps.map(o => pieceSVG(PIECE_KEYS[o.kind], colorOf(id))).join('')}</span>`;
}
function renderCards() {
  if (RP && RP.bg && !RP.inFinal) return finalUI(renderCards);
  const top = $('cardTop'), bot = $('cardBottom');
  if (!S) {
    const mm = room && room.members.find(m => m.id === me);
    top.innerHTML = room ? `<div class="av" style="background:#3a3835">${pieceSVG('knight', '#81b64c')}</div><div class="who"><div class="nm">Комната ${esc(room.code)}</div><div class="meta">Игроков: ${room.members.filter(m => m.role === 'player').length} · ждём старта</div></div>` : '';
    bot.innerHTML = mm ? `<div class="av" style="background:#3a3835">${pieceSVG('king', mm.color)}</div><div class="who"><div class="nm">${esc(mm.name)} <small>(ты)</small></div><div class="meta">${mm.role === 'player' ? 'Игрок' : 'Зритель'}</div></div>` : '';
    return;
  }
  const alive = S.order.filter(id => E.player(S, id).alive);
  const cur = E.currentId(S);
  const next = id => { const i = alive.indexOf(id); return alive[(i + 1) % alive.length]; };
  const mine = myP();
  const bottomId = mine ? mine.id : cur;
  let topId = cur !== bottomId ? cur : next(cur);
  if (topId === bottomId) topId = S.players.find(p => p.id !== bottomId)?.id;
  bot.innerHTML = cardHTML(E.player(S, bottomId), cur);
  top.innerHTML = topId ? cardHTML(E.player(S, topId), cur) : '';
}
const fmtInc = v => Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',');
function cardHTML(p, cur) {
  if (!p) return '';
  const alive = S.order.filter(id => E.player(S, id).alive), i = alive.indexOf(cur), nx = alive[(i + 1) % alive.length];
  const tag = !p.alive ? `<span class="tag-next">${p.place} место</span>` : !p.king ? '<span class="tag-next kingdead">король пал</span>' : p.id === cur && !S.over ? '<span class="tag-turn">ХОДИТ</span>' : p.id === nx && !S.over ? '<span class="tag-next">ДАЛЕЕ</span>' : '';
  return `<div class="av" style="background:#3a3835">${pieceSVG('king', p.king ? p.color : '#777')}</div>
    <div class="who"><div class="nm">${nickMedal(p.id)}${esc(p.name)}${p.id === me ? ' <small>(ты)</small>' : ''} ${S.teams ? teamChip(p.team) : ''} ${tag}</div>
    <div class="meta">${p.hidden ? '<span class="fogtxt">скрыто туманом</span>' : p.id === me ? `${armyHTML(p.id)}<span class="mutedtxt">казна — справа</span>` : `${armyHTML(p.id)}<span class="bk"><i>${ICON.brick}</i><span data-blocks="${p.id}">${coins(p)}</span></span><span>+${fmtInc(E.incomeOf(S, p.id))}/ход</span><span>ферм ${E.pawnsOf(S, p.id).length}/${E.farmCap(S, p.id)}</span>`}</div></div>
    <div class="clock" data-clock="${p.id}"><span class="ci">${ICON.clock}</span><span class="ct">${fmtClock(clockMs(p.id))}</span></div>`;
}

// ======================= ПАНЕЛЬ =======================
function renderPanel() {
  if (RP && RP.bg && !RP.inFinal) return finalUI(renderPanel);
  const el = $('gameTop');
  renderEco();
  if (!room) { el.innerHTML = '<div class="waiting">Подключаюсь…</div>'; return; }
  if (!S) { $('gameNav').innerHTML = ''; $('gameMid').classList.add('lobby'); return renderLobby(el); }
  $('gameMid').classList.remove('lobby');
  $('phTitle').textContent = S.over ? 'Партия окончена' : 'Игра';
  const p = myP(), cur = E.current(S), my = canAct();
  let coach;
  if (S.over) coach = S.together ? (S.winTeam != null ? 'Орда отбита! Хозяин может начать реванш.' : 'Крепость пала. Хозяин может начать реванш.') : S.teams ? (S.winTeam != null ? `Победила команда <b>${E.TEAM_NAMES[S.winTeam]}</b>. Хозяин может начать реванш.` : 'Ничья.') : S.winner ? `Победил <b>${esc(E.player(S, S.winner).name)}</b>. Хозяин может начать реванш.` : 'Ничья.';
  else if (!p) coach = `Ты смотришь партию. Ходит <b>${esc(cur.name)}</b>.`;
  else if (!p.alive) coach = `Ты выбыл (${p.place} место). Можно смотреть и писать в чат.`;
  else if (turnCur !== me) {
    const alive = S.order.filter(id => E.player(S, id).alive), dist = (alive.indexOf(me) - alive.indexOf(cur.id) + alive.length) % alive.length;
    coach = `Ходит <b>${esc(cur.name)}</b>. ${dist === 1 ? 'Ты следующий — готовься!' : `Твой ход через ${dist}.`} Можно поставить премув: фигуру, покупку или постройку.`;
  } else if (pending) coach = 'Отправляю ход…';
  else if (mode === 'move') { const pc = selObj(); coach = !pc ? '' : pc.kind === 5 ? `Пешка ходит вперёд на 1 или 2 клетки${pc.moved ? '' : ' (первый ход — в любую из 4 сторон; потом она идёт только туда)'} и бьёт по диагонали вперёд.` : `${E.PIECE_NAMES[pc.kind]}: выбери клетку. Серое кольцо — взятие, красное — взятие короля.`; }
  else if (mode === 'buy') coach = `Куда поставить <b>${E.PIECE_ACC[buyKind]}</b>? Зелёные клетки — рядом с королём.`;
  else if (mode === 'build' && S.together) coach = `Ферма ставится у короля, ладьи или ферзя и приносит монеты каждый ход. Сейчас ${E.pawnsOf(S, me).length}/${E.farmCap(S, me)}.`;
  else if (mode === 'turret') coach = `Турель стреляет сама, патронов ${S.cfg.ztAmmo}. Ставится рядом с королём, ладьёй или ферзём.`;
  else if (mode === 'mg') coach = 'Пулемёт стреляет по линии, пока своя фигура вплотную. Нажми на него, чтобы повернуть или перезарядить.';
  else if (mode === 'build') coach = `Ферма приносит монеты каждый ход, её можно улучшать кликом. Сейчас ${E.pawnsOf(S, me).length}/${E.farmCap(S, me)} — дом даёт +${S.cfg.housePawns} к лимиту.`;
  else if (mode === 'tower') coach = `Сторожевая башня: вражеская фигура в зоне-ромбе (2 клетки по прямой) получает метку, и если через ход она всё ещё в зоне — её расстреляют стрелами. Башни не ставят ближе ${S.cfg.towerRadius} клеток друг к другу.`;
  else if (mode === 'lab') coach = `Лаборатория (${S.cfg.labCost} монет): кликни по ней и выбери исследование — Амфибии, Точная артиллерия, Удобрения или Военная академия. Бесплатно и без траты хода: каждое изучается 3 круга, по одному за раз.`;
  else if (mode === 'barracks') coach = `Казарма раз в ${S.cfg.barracksEvery} хода бесплатно выпускает лёгкую фигуру (коня или слона) рядом с собой, если есть место и не превышен лимит фигур.`;
  else if (mode === 'mine') coach = 'Мина ставится рядом с королём или ладьёй. Враги её не видят: фигура, вставшая на мину, взрывается.';
  else if (mode === 'boat') coach = `Рыбацкое судно ставится на воду рядом с королём, ладьёй или ферзём. Пустое ходит на 1 клетку по воде; фигура может запрыгнуть на него и плыть своим ходом. Доход +${S.cfg.fishIncome} — только на рыбной точке 🐟 (одна на озеро).`;
  else if (mode === 'boatmove') coach = 'Куда поплыть? Чем дальше от берега, тем больше улов.';
  else if (mode === 'house') coach = `Дом увеличивает лимит ферм на ${S.cfg.housePawns}. Можно до ${S.cfg.maxHouses} домов. Выбери клетку рядом с королём, ладьёй или ферзём.`;
  else if (mode === 'layer') coach = `Миномёт (${S.cfg.layerCost} монет): раз в ${S.cfg.layerCooldown} хода сразу кладёт ${S.cfg.layerMines} мины в квадрат 5×5 на расстоянии до ${S.cfg.siloRange} клеток. Одну мину видят все — над ней флажок. Ставится рядом с королём, ладьёй или ферзём.`;
  else if (mode === 'aim' && S.structs.find(o => o.id === sel)?.type === 'layer') coach = 'Куда класть мины? Жёлтый квадрат 5×5 — туда упадут 4 мины (только на пустые клетки).';
  else if (mode === 'mortar') coach = `Гранатомёт (${S.cfg.mortarCost} монет): бьёт одним снарядом по любой клетке карты, перезарядка ${S.cfg.mortarCooldown} ход. В ${Math.round(S.cfg.mortarMiss * 100)}% случаев снаряд уходит в соседнюю клетку крестом. Вражеская ПВО сбивает его всегда.`;
  else if (mode === 'aim' && S.structs.find(o => o.id === sel)?.type === 'mortar') coach = 'Куда стрелять? Любая клетка. Красный крест — куда может упасть снаряд (в центр с шансом 80%).';
  else if (mode === 'silo') coach = `Ракетная станция раз в ${S.cfg.siloCooldown} хода запускает залп из ${S.cfg.salvo} ракет на расстояние до ${S.cfg.siloRange} клеток. Выбери клетку рядом с королём, ладьёй или ферзём.`;
  else if (mode === 'bag') coach = `Спальный мешок спасает короля: если его возьмут, он появится на мешке, но все твои монеты достанутся тому, кто его взял. Мешок один на доске, за партию — ${S.cfg.bagsPerGame}.`;
  else if (mode === 'aa') coach = `Когда над её зоной 5×5 летят вражеские ракеты, пушка ПВО бросает кубик: «1» — собьёт одну ракету, «2»–«4» — три, «5»–«6» — все.`;
  else if (mode === 'aim') coach = `Наведи на клетку — красный квадрат 3×3 покажет зону удара. ${S.cfg.salvo} ракеты взлетят в начале твоего следующего хода и уничтожат всё, что стоит в зоне, даже своих.`;
  else coach = `<b>Твой ход!</b> Перетащи фигуру или купи новую. Взятие короля выбивает игрока. Доход: +${fmtInc(E.incomeOf(S, me))} монет в начале хода.${S.teams && S.players.some(q => E.canGive(S, me, q.id)) ? ' Нажми на короля союзника, чтобы передать ему монеты.' : ''}`;

  let acts = '';
  if (p && p.alive && !S.over) {
    const dis = c => (!my || c) ? 'disabled' : '';
    const bdis = (type, cantNow) => my ? (cantNow ? 'disabled' : '') : (canPlan() && canPlanBuild(type) ? '' : 'disabled');
    const shopOk = k => my ? E.canBuy(S, me, k) : canPlan() && E.canBuy(S, me, k, coinsNextTurn());
    acts = `<div class="shop">${[5, 1, 2, 3, 4].map(k => `<button class="shopbtn ${mode === 'buy' && buyKind === k ? 'on' : ''} ${!my ? 'plan' : ''}" data-buy="${k}" ${shopOk(k) ? '' : 'disabled'}><span class="si">${pieceSVG(PIECE_KEYS[k], p.color)}</span><b>${E.PIECE_NAMES[k]}</b><small>${S.cfg.buy[k]} ${ic('brick')}</small><kbd>${k}</kbd></button>`).join('')}</div>
      <div class="acts compact">${ACT_LIST.filter(([t]) => S.together ? !['aa', 'tower', 'house', 'bag', 'sat', 'lab', 'layer'].includes(t) : !['turret', 'mg', 'wire', 'flamer', 'depot', 'forge'].includes(t)).map(([type, key]) => type === 'silo' ? siloBtn(p, dis) : type === 'mortar' ? mortarBtn(p, dis, bdis) : type === 'layer' ? mortarBtn(p, dis, bdis, 'layer', 'Q') : actBtn(p, type, key, bdis)).join('')}
    </div>`;
  }
  const isMe = turnCur === me && !S.over;
  document.body.classList.toggle('myturn', canAct() || (isMe && !!myP()?.alive && running));
  el.innerHTML = `<div class="turnbar ${isMe ? 'me' : ''}"><span class="dot" style="background:${cur.color}"></span>${S.over ? 'Партия окончена' : isMe ? 'Твой ход' : 'Ходит ' + esc(cur.name)}<span class="sub">${S.fog ? `туман до ${S.cfg.fogLiftRound} круга · ` : ''}Круг ${S.round}${S.warn.length ? ' · обвал через ' + Math.min(...S.warn.map(w => w.dropRound - S.round)): ''}</span></div>
    <div class="coach"><div class="ava">${pieceSVG('knight', '#ffffff')}</div><div class="bub">${coach}</div></div>
    ${acts}`;
  $('moveList').innerHTML = moveRows();
  $('gameNav').innerHTML = `<div class="navbar">${p && p.alive && !S.over ? `<button class="btn gray emobtn" id="emoteBtn" title="Эмоция над твоим королём (раз в 20 с)"><img src="/emotes/e6.png" alt=""></button>` : p ? '' : '<span class="stat">Зритель</span>'}<span class="sp"></span>${p && p.alive && !S.over ? '<button class="btn gray" id="btnResign">' + ICON.flag.replace('<svg', '<svg width="14" height="14"') + ' Сдаться</button>' : ''}${p && p.alive && !S.over ? '<button class="btn gray" id="btnSell" title="Продать фигуру или постройку рядом с королём за 50% цены (до 2 за ход, ход не тратится)"><img class="bico" src="/pieces/sell.png" alt="">Продать</button>' : ''}${p && p.alive && !S.over ? '<button class="btn gray" id="btnPause" title="Попросить перерыв (остальные игроки должны согласиться)">'+'<svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor"><rect x="2.5" y="2" width="3" height="10" rx="1"/><rect x="8.5" y="2" width="3" height="10" rx="1"/></svg> Перерыв</button>' : ''}${p && !S.over ? '<button class="btn gray" id="btnMusic" title="Предложить свою музыку (mp3 до 10 МБ, нужно два одобрения)"><svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor"><path d="M6 2.5 14 1v9.6a2.2 2.2 0 1 1-1.4-2V4.2L7.4 5.2v7.4A2.2 2.2 0 1 1 6 10.6z"/></svg></button>' : ''}${!S.over && room.hostId === me ? '<button class="btn gray" id="btnAdmin">Админ</button>' : ''}${claimBtn()}${S.over ? '<button class="btn gray" id="btnResults">Итоги</button>' : ''}${S.over && room.hostId === me ? '<button class="btn green sm" id="btnRe">Реванш</button>' : ''}</div>`;
  if ($('btnResults')) $('btnResults').onclick = () => showOverModal();
  if ($('emoteBtn')) { $('emoteBtn').onclick = e => { e.stopPropagation(); openEmotes(); }; $('emoteBtn').onpointerdown = e => e.stopPropagation(); updEmoteBtn(); }
  el.querySelectorAll('[data-buy]').forEach(b => b.onpointerdown = e => shopDrag(e, b, 'buy', +b.dataset.buy, () => toggleBuy(+b.dataset.buy)));
  el.querySelectorAll('.shopbtn[data-buy], .act[data-a]').forEach(b => {
    const key = b.dataset.buy != null ? 'p' + b.dataset.buy : ({ fire: 'silo', mfire: 'mortar', build: 'farm' }[b.dataset.a] || b.dataset.a);
    const i = document.createElement('span'); i.className = 'sinfo'; i.textContent = 'i'; i.title = 'Что это?'; b.appendChild(i);
    i.onpointerdown = ev => { ev.stopPropagation(); ev.preventDefault(); };
    i.onclick = ev => { ev.stopPropagation(); ev.preventDefault(); showShopInfo(key, i); };
  });
  el.querySelectorAll('.act').forEach(b => {
    const a = b.dataset.a;
    const click = () => { if (a === 'fire') onStructKey(E.structsOf(S, me, 'silo')[0]); else if (a === 'mfire') onStructKey(S.structs.find(o => +o.id === +b.dataset.m)); else if (a === 'build') toggleBuild(); else toggleStruct(a); };
    if (a === 'fire' || a === 'mfire') b.onclick = click; else b.onpointerdown = e => shopDrag(e, b, a, null, click);
  });
  if ($('btnPause')) $('btnPause').onclick = () => send({ t: 'pause_req' });
  if ($('btnMusic')) $('btnMusic').onclick = openMusicMenu;
  if ($('btnSell')) { $('btnSell').onclick = e => { e.stopPropagation(); startSell(); }; $('btnSell').onpointerdown = e => e.stopPropagation(); }
  if ($('btnResign')) $('btnResign').onclick = () => { if (window.confirm('Сдаться и выйти из партии?')) send({ t: 'resign' }); };
  if ($('btnRe')) $('btnRe').onclick = () => send({ t: 'rematch' });
  if ($('btnAdmin')) $('btnAdmin').onclick = openAdmin;
  if ($('btnClaim')) $('btnClaim').onclick = () => send({ t: 'claim_host' });
  const ml = $('moveList'); if (!ml.classList.contains('hidden')) ml.scrollTop = ml.scrollHeight;
  ml.querySelectorAll('.mrow').forEach(r => r.onclick = () => {
    for (const [x, y] of JSON.parse(r.dataset.sqs)) { const d = document.createElement('div'); d.className = 'hl flash'; d.style.transform = T(x, y); $('layerHl').appendChild(d); setTimeout(() => d.remove(), 1600); }
  });
}
// ---------- левая панель экономики ----------
function renderEco() {
  const el = $('eco'); if (!el) return;
  const p = myP();
  if (!S || !p) { el.innerHTML = S ? '<div class="ecocard"><div class="eh">Зритель</div></div>' : ''; el.classList.toggle('empty', !S); return; }
  const farms = E.pawnsOf(S, me), inc = E.incomeOf(S, me), cities = E.citiesOf(S, me).length, inh = E.inheritOf(S, me);
  const row = (label, val, cls = '') => `<div class="er ${cls}"><span>${label}</span><b>${val}</b></div>`;
  el.classList.remove('empty');
  el.innerHTML = `<div class="ecocard">
    <div class="eh">Казна</div>
    <div class="coinsbig"><i>${ICON.brick}</i><span data-blocks="${me}">${p.blocks}</span></div>
    <div class="incbig">+${fmtInc(inc)} <small>за ход</small></div>
    <div class="ebreak">
      ${row('Базовый доход', '+' + S.cfg.turnIncome)}
      ${row(`Фермы (${farms.length})`, '+' + fmtInc(E.farmIncome(S, me)))}
      ${cities ? row(`Город и шахты (${cities})`, '+' + E.sitesIncome(S, me), 'gold') : ''}
      ${inh ? row('Фермы союзников', '+' + fmtInc(inh), 'blue') : ''}
      ${E.boatsOf(S, me).length ? row(`Суда (${E.boatsOf(S, me).length})`, '+' + E.boatsIncome(S, me), 'blue') : ''}
      ${p.research ? row(`🔬 ${E.TECH_NAMES[p.research.key]}`, `через ${Math.max(0, p.research.at - p.turns)}`, 'gold') : ''}
      ${Object.keys(p.tech || {}).length ? row('Улучшения', Object.keys(p.tech).map(k => TECH_ICON[k]).join(' '), 'blue') : ''}
    </div>
  </div>
  <div class="ecocard">
    <div class="er big"><span>Фермы</span><b>${farms.length}<small>/${E.farmCap(S, me)}</small></b></div>
    <div class="farmbar">${[...Array(E.farmCap(S, me))].map((_, i) => `<i class="${farms[i] ? 'on l' + farms[i].level : ''}"></i>`).join('')}</div>
    ${row('Дома', `${E.structsOf(S, me, 'house').length}/${S.cfg.maxHouses}`)}
    ${row('Фигуры', S.cfg.maxPieces >= 99 ? `${E.piecesOf(S, me).length}` : `${E.piecesOf(S, me).length}/${S.cfg.maxPieces}`)}
    ${row('Город / шахты', `${E.citiesOf(S, me).filter(c => c.kind !== 'quarry').length}/1 · ${E.citiesOf(S, me).filter(c => c.kind === 'quarry').length}/${(S.cities || []).filter(c => c.kind === 'quarry').length}`)}
  </div>
  ${!canAct() && canPlan() ? `<div class="ecocard dim">${row('К след. ходу', coinsNextTurn() + ' ' + ICON.brick)}</div>` : ''}`;
}
// ---------- подсказки: меняются раз в 15 секунд ----------
const TIPS = [
  'Фигуры можно перетаскивать мышкой — так быстрее, чем кликать.',
  'Пока ходят другие, выбери фигуру и клетку — это премув, ход сыграется сам.',
  'Премув покупки учитывает доход: можно заранее заказать фигуру на деньги следующего хода.',
  'Спальный мешок спасает короля: он проснётся на мешке, но все монеты уйдут тому, кто его взял.',
  'Ракетная станция бьёт залпом из 4 ракет по квадрату 3×3 на расстоянии до 12 клеток.',
  'ПВО бросает кубик: «1» — сбивает одну ракету, «2»–«4» — три, «5»–«6» — все.',
  'Держи больше фигур в зоне 5×5 вокруг города, чтобы захватить его: +5 монет каждый ход.',
  'Шахта даёт +3 монеты за ход тому, у кого больше фигур в квадрате 3×3 вокруг неё.',
  'Гранатомёт бьёт по любой клетке карты, но вражеская ПВО сбивает его снаряд всегда.',
  'Миномёт сразу кладёт 4 мины в квадрат 5×5. Одна из них с флажком — её видят все.',
  'Цифры в углу клеток — сапёр: сколько чужих мин рядом. Открываются там, где побывали твои фигуры. Shift + правый клик — свой флажок.',
  'Аирдроп: ящик в центре даёт коня, слона или ладью и 15 монет — встань на него первым.',
  'Когда арена сжалась до 6×6, начинается пожар: уводи фигуры с клетки, помеченной огоньком.',
  'Пешка всегда может шагнуть на 1 или на 2 клетки вперёд.',
  'Дом добавляет +2 к лимиту ферм. Домов можно до трёх.',
  'Пешка стоит 5 монет. Первым ходом она выбирает сторону — дальше идёт только туда, на 1 или 2 клетки.',
  'Наведи мышь на пешку — стрелка покажет, куда она ходит.',
  'Ферму можно улучшать кликом по ней: до 4 уровня.',
  'Правый клик по клетке ставит метку, её видят все.',
  'Конь, который бьёт короля и тяжёлую фигуру сразу, — бриллиантовый ход!',
  'Кнопка «Эмоции» внизу панели — облачко над твоим королём.',
  'Сторожевая башня расстреливает врагов, которые задержались в её зоне дольше хода.',
  'Лаборатория: Удобрения дают +1 монету с каждой фермы навсегда.',
  'Изучи Амфибии — ладьи и ферзи пройдут прямо через озёра.',
  'Мину видишь только ты и союзники — ставь её на пути к королю.',
  'Поставь судно на рыбную точку 🐟 в озере — +5 монет за ход.',
  'Запрыгни ладьёй на своё судно — и переплывай озеро одним ходом.',
  'Казарма раз в три хода бесплатно выдаёт коня или слона.',
];
let tipI = Math.floor(Math.random() * TIPS.length);
function showTip() {
  tipI = (tipI + 1 + Math.floor(Math.random() * (TIPS.length - 1))) % TIPS.length;
  for (const id of ['tipTop', 'tipLobby']) {
    const el = $(id); if (!el) continue;
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250 }).finished.then(() => { el.innerHTML = `<span class="tb">Совет</span>${esc(TIPS[tipI])}`; el.animate([{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); });
  }
}
showTip(); setInterval(showTip, 15000);
const ACT_LIST = [['build', 'Z'], ['house', 'X'], ['silo', 'C'], ['mortar', 'G'], ['layer', 'Q'], ['aa', 'V'], ['bag', 'B'], ['tower', 'N'], ['lab', 'M'], ['barracks', 'K'], ['mine', 'L'], ['boat', 'J'], ['sat', 'Y'], ['turret', 'U'], ['mg', 'I'], ['flamer', 'P'], ['wire', 'O'], ['depot', 'H'], ['forge', 'F']];
const ACT_NAMES = { mortar: 'Гранатомёт', layer: 'Миномёт', build: 'Ферма', house: 'Дом', aa: 'ПВО', bag: 'Спальник', tower: 'Башня', lab: 'Лаборатория', barracks: 'Казарма', mine: 'Мина', boat: 'Судно', sat: 'Спутник 5G', turret: 'Турель', mg: 'Пулемёт', wire: 'Проволока', flamer: 'Огнемёт', depot: 'Склад', forge: 'Кузница' };
function actBtn(p, type, key, bdis) {
  const cost = type === 'build' ? S.cfg.pawnCost : E.structCost(S, me, type);
  const cnt = type !== 'build' && S.cfg[E.STRUCT[type]?.max] >= 99 ? `${E.countOf(S, me, type)}` : type === 'build' ? `${E.pawnsOf(S, me).length}/${E.farmCap(S, me)}` : type === 'bag' ? `ост. ${E.bagsLeft(S, me)}` : `${E.countOf(S, me, type)}/${S.cfg[E.STRUCT[type].max]}`;
  const can = type === 'build' ? E.canBuild(S, me) : E.canStruct(S, me, type);
  return `<button class="act ${mode === type ? 'on' : ''}" data-a="${type}" ${bdis(type, !can)} title="${ACT_NAMES[type]} · ${key}"><span class="ai">${pieceSVG(BUILD_IMG[type], p.color)}</span><span class="at"><b>${ACT_NAMES[type]}</b><small>${cost} ${ic('brick')} · ${cnt}</small></span><kbd>${key}</kbd></button>`;
}
function mortarBtn(p, dis, bdis, type = 'mortar', key = 'G') {
  const ms = E.structsOf(S, me, type);
  const ready = ms.find(o => E.siloReady(S, o) && !(S.strikes || []).some(q => q.silo === o.id));
  if (!ms.length || (!ready && E.canStruct(S, me, type))) return actBtn(p, type, key, bdis);
  if (!ready) return `<button class="act fire" disabled><span class="ai">${pieceSVG(type, p.color)}</span><span class="at"><b>${ACT_NAMES[type]}</b><small>заряжается</small></span><kbd>${key}</kbd></button>`;
  return `<button class="act fire ${mode === 'aim' && sel === ready.id ? 'on' : ''}" data-a="mfire" data-m="${ready.id}" ${dis(false)}><span class="ai">${pieceSVG(type, p.color)}</span><span class="at"><b>${type === 'layer' ? 'Мины!' : 'Огонь!'}</b><small>${type === 'layer' ? `до ${S.cfg.siloRange} клеток` : 'любая клетка'}</small></span><kbd>${key}</kbd></button>`;
}
function siloBtn(p, dis) {
  const si = E.structsOf(S, me, 'silo')[0], my = canAct();
  if (!si) return `<button class="act ${mode === 'silo' ? 'on' : ''}" data-a="silo" ${my ? dis(!E.canStruct(S, me, 'silo')) : (canPlan() && canPlanBuild('silo') ? '' : 'disabled')}><span class="ai">${pieceSVG('silo', p.color)}</span><span class="at"><b>Ракеты</b><small>${S.cfg.siloCost} ${ic('brick')} · 0/1</small></span><kbd>C</kbd></button>`;
  const w = E.siloWait(S, si);
  return `<button class="act fire ${mode === 'aim' && sel === si.id ? 'on' : ''}" data-a="fire" ${dis(w > 0)}><span class="ai">${pieceSVG('silo', p.color)}</span><span class="at"><b>${w ? 'Перезарядка' : 'Залп!'}</b><small>${w ? `ещё ${w} ${ru(w, 'ход', 'хода', 'ходов')}` : `до ${E.siloRangeOf(S, me)} кл.`}</small></span><kbd>C</kbd></button>`;
}
// ---------- перетаскивание прямо из магазина ----------
const SHOP = {
  buy: { img: k => pieceSVG(PIECE_KEYS[k], myP().color), targets: () => E.buyTargets(S, me), act: (k, x, y) => ({ type: 'buy', kind: k, x, y }), ok: k => E.canBuy(S, me, k) },
  build: { img: () => pieceSVG('farm', myP().color), targets: () => E.targetsFor(S, me, 'build'), act: (k, x, y) => ({ type: 'build', x, y }), ok: () => E.canBuild(S, me) },
  house: { img: () => pieceSVG('house', myP().color), targets: () => E.buildTargets(S, me), act: (k, x, y) => ({ type: 'house', x, y }), ok: () => E.canStruct(S, me, 'house') },
  silo: { img: () => pieceSVG('silo', myP().color), targets: () => E.buildTargets(S, me), act: (k, x, y) => ({ type: 'silo', x, y }), ok: () => E.canStruct(S, me, 'silo') },
  mortar: { img: () => pieceSVG('mortar', myP().color), targets: () => E.buildTargets(S, me), act: (k, x, y) => ({ type: 'mortar', x, y }), ok: () => E.canStruct(S, me, 'mortar') },
  aa: { img: () => pieceSVG('aa', myP().color), targets: () => E.buildTargets(S, me), act: (k, x, y) => ({ type: 'aa', x, y }), ok: () => E.canStruct(S, me, 'aa') },
  bag: { img: () => pieceSVG('bag', myP().color), targets: () => E.buildTargets(S, me), act: (k, x, y) => ({ type: 'bag', x, y }), ok: () => E.canStruct(S, me, 'bag') },
  ...Object.fromEntries(['tower', 'lab', 'barracks', 'mine', 'boat', 'sat', 'turret', 'mg', 'wire', 'flamer', 'depot', 'forge'].map(t => [t, { img: () => pieceSVG(t, myP().color), targets: () => E.targetsFor(S, me, t), act: (k, x, y) => ({ type: t, x, y }), ok: () => E.canStruct(S, me, t) }])),
};
function shopDrag(e, btn, kind, k, click) {
  if (e.button !== 0 || btn.disabled) return;
  const spec = SHOP[kind];
  const planning = !canAct() && canPlan() && (kind === 'buy' ? E.canBuy(S, me, k, coinsNextTurn()) : canPlanBuild(kind));
  if (!spec || (!(canAct() && spec.ok(k)) && !planning)) return click();
  e.preventDefault();
  const sx = e.clientX, sy = e.clientY, targets = spec.targets(), key = t => t[0] + ',' + t[1];
  const set = new Set(targets.map(key));
  let ghost = null, preview = null, moved = false, cell = null;
  const move = ev => {
    if (!moved && Math.hypot(ev.clientX - sx, ev.clientY - sy) < 6) return;
    if (!moved) {
      moved = true;
      setMode(kind === 'build' ? 'build' : kind, k);   // подсветка клеток, куда можно поставить
      ghost = document.createElement('div'); ghost.className = 'dragghost' + (kind === 'wall' ? ' wl' : '');
      ghost.innerHTML = spec.img(k); ghost.style.width = ghost.style.height = s * view.k + 'px';
      document.body.appendChild(ghost);
      preview = document.createElement('div'); preview.className = 'hl preset' + (kind === 'wall' ? ' wl' : ''); preview.innerHTML = spec.img(k); preview.style.display = 'none';
      $('layerHint').appendChild(preview);
    }
    const rect = $('board').getBoundingClientRect(), { gx, gy } = toGrid(ev, rect);
    cell = set.has(gx + ',' + gy) ? [gx, gy] : null;
    ghost.style.transform = `translate(${ev.clientX - s * view.k / 2}px,${ev.clientY - s * view.k / 2}px)`;
    ghost.style.opacity = cell ? 0 : 0.9;
    if (!preview.isConnected) $('layerHint').appendChild(preview);   // слой подсветки мог перерисоваться
    preview.style.display = cell ? '' : 'none';
    if (cell) preview.style.transform = T(...cell);
    for (const h of $('layerHint').children) h.classList.toggle('dragover', cell && +h.dataset.x === cell[0] && +h.dataset.y === cell[1]);
  };
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up);
    if (ghost) ghost.remove(); if (preview) preview.remove();
    if (!moved) return click();
    if (cell && kind === 'buy' && (canAct() || planning)) buyAt(k, ...cell);
    else if (cell && canAct()) sendAct(spec.act(k, ...cell));
    else if (cell && planning) planBuild(kind, ...cell);
    else setMode(null);
  };
  addEventListener('pointermove', move); addEventListener('pointerup', up);
}
function moveRows() {
  return S.log.slice(-150).map(l => {
    const p = E.player(S, l.id) || { color: '#8a8a8a', name: l.kind === 'chaos' ? 'ХАОС' : l.kind === 'airdrop' ? 'Аирдроп' : 'Арена' };
    let badge = '';
    if (l.kind === 'upgrade_pawn') badge = `<span class="mb">${badgeSVG(+l.san.slice(-1))}</span>`;
    else if (l.kind === 'buy') badge = `<span class="mb">${pieceSVG(PIECE_KEYS[E.PIECE_SAN.indexOf(l.san.slice(1).split(' ')[0])], p.color)}</span>`;
    else if (l.kind === 'move') badge = `<span class="mb">${pieceSVG(PIECE_KEYS[E.PIECE_SAN.indexOf(l.san.split(' ')[0])], p.color)}</span>`;
    if (l.san.endsWith('!!')) badge += `<span class="mb">${badgeSVG(4)}</span>`;
    if (l.kind === 'silo' || l.kind === 'launch' || l.kind === 'strike') badge = `<span class="mb">${pieceSVG('silo', p.color)}</span>`;
    if (l.kind === 'aa') badge = `<span class="mb">${pieceSVG('aa', p.color)}</span>`;
    if (l.kind === 'bag' || l.kind === 'respawn') badge = `<span class="mb">${pieceSVG('bag', p.color)}</span>`;
    if (l.kind === 'give') badge = `<span class="mb">${ICON.brick}</span>`;
    return `<div class="mrow ${l.kind === 'kill' || l.san.includes('✝') ? 'kill' : ''} ${l.kind === 'strike' ? 'boomrow' : ''} ${l.san.endsWith('!!') ? 'brill' : ''}" data-sqs='${JSON.stringify(l.sqs || [])}'><span class="r">${l.round}.</span><span class="d" style="background:${p.color}"></span><span class="w">${esc(p.name)}</span>${badge}<span class="s">${esc(l.san)}</span></div>`;
  }).join('') || '<div class="waiting">Ходов пока нет</div>';
}
/** Кнопка «Стать хозяином» — только тому, кто вошёл под профилем суперадмина и ещё не хозяин. */
function claimBtn() { return room && room.hostId !== me && room.members.find(m => m.id === me)?.su ? '<button class="btn gray sm" id="btnClaim">👑 Стать хозяином</button>' : ''; }
function renderLobby(el) {
  $('phTitle').textContent = 'Новая партия'; $('phRound').textContent = '';
  const host = room.hostId === me, mm = room.members.find(m => m.id === me);
  const players = room.members.filter(m => m.role === 'player'), specs = room.members.filter(m => m.role === 'spectator');
  const used = new Set(players.filter(m => m.id !== me).map(m => m.color));
  const link = location.origin + '/r/' + room.code;
  const modeIcon = { bullet: '<img class="pz" src="/bullet.png" alt="">', blitz: '<img class="pz" src="/blitz.png" alt="">', rapid: '<img class="pz" src="/rapid.png" alt="">' };
  el.innerHTML = `<div class="tscroll">
    <div class="tipline lobbytip" id="tipLobby"><span class="tb">Совет</span>${esc(TIPS[tipI])}</div>
    <div class="sect"><h4>Комната</h4><div class="roomcode"><b>${esc(room.code)}</b><button class="btn gray sm" id="btnCopy"><span style="width:16px;height:16px;display:inline-block">${ICON.copy}</span>Ссылка</button></div></div>
    <div class="sect"><h4>Контроль времени</h4><div class="modes">${Object.entries(E.MODES).map(([k, v]) => `<button class="mode ${room.settings.mode === k ? 'on' : ''}" data-mode="${k}" ${host ? '' : 'disabled'}><div class="mi">${modeIcon[k]}</div><b>${v.name}</b><span>${v.label}</span></button>`).join('')}</div>
      <div class="optrow"><span>Сжатие доски${room.settings.rts ? ' <small>(в RTS выключено)</small>' : ''}</span><input type="checkbox" id="optShrink" ${room.settings.shrink && !room.settings.rts ? 'checked' : ''} ${host && !room.settings.rts ? '' : 'disabled'} style="accent-color:var(--green);width:18px;height:18px"></div>
      <div class="optrow"><span>ХАОС <small>(событие каждые 5 кругов)</small></span><input type="checkbox" id="optChaos" ${room.settings.chaos ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:#e5484d;width:18px;height:18px"></div>
      <div class="optrow"><span>ТУРБО <small>(+30 монет, фермы ×3, карта меньше)</small></span><input type="checkbox" id="optTurbo" ${room.settings.turbo ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:#f5a623;width:18px;height:18px"></div>
      <div class="optrow"><span>ЗОМБИ <small>(волны зомби с краёв карты)</small></span><input type="checkbox" id="optZombie" ${room.settings.zombie ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:#7fbf4d;width:18px;height:18px"></div>
      <div class="optrow"><span>ЗОМБИ ВМЕСТЕ <small>(все в одной команде: крепость, ${E.CFG.ztWaves} волн, турели)</small></span><input type="checkbox" id="optTogether" ${room.settings.together ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:#b0d94a;width:18px;height:18px"></div>
      <div class="optrow"><span>МИНИ <small>(карта 8×8, сужение до 6×6, до 6 игроков)</small></span><input type="checkbox" id="optMini" ${room.settings.mini ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:#5aa9e6;width:18px;height:18px"></div>
      <div class="optrow"><span>КАРТЫ <small>(сколько карт у каждого на старте)</small></span><select id="optCards" ${host ? '' : 'disabled'}>${Array.from({ length: 16 }, (_, k) => `<option value="${k}" ${(room.settings.cards | 0) === k ? 'selected' : ''}>${k}</option>`).join('')}</select></div>
      <div class="optrow"><span>Командный режим <small>две команды, союзников бить нельзя</small></span><input type="checkbox" id="optTeams" ${room.settings.teams ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:var(--green);width:18px;height:18px"></div>
      <div class="optrow"><span>RTS <small>туман войны до ${E.CFG.fogLiftRound} круга, только с командами</small></span><input type="checkbox" id="optRts" ${room.settings.rts ? 'checked' : ''} ${host ? '' : 'disabled'} style="accent-color:var(--green);width:18px;height:18px"></div>
      <div class="optrow"><span>Максимум игроков</span><select id="optMax" ${host ? '' : 'disabled'}>${Array.from({ length: 11 }, (_, i) => i + 2).map(n => `<option ${room.settings.maxPlayers === n ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
    <div class="sect"><h4>Игроки · ${players.length}/${room.settings.maxPlayers}${room.settings.teams && host ? '<button class="btn gray sm" id="btnShuffle" style="float:right;margin-top:-6px">Перемешать</button>' : ''}</h4>${room.settings.teams ? teamLobby(players, host) : ''}<div class="plist" ${room.settings.teams ? 'style="display:none"' : ''}>${players.map(m => `<div class="pl ${m.connected ? '' : 'off'}"><span class="sw" style="background:#3a3835">${m.pid && m.av ? `<img class="pav" src="/api/p/avatar/${m.pid}?v=${m.av}" alt="">` : pieceSVG('king', m.color)}</span><span class="n${m.pid ? ' plink' : ''}" ${m.pid ? `data-prof="${m.pid}"` : ''}>${esc(m.name)}${m.id === room.hostId ? `<i title="Хозяин">${ICON.crown}</i>` : ''}${m.bot ? '<small>бот</small>' : ''}${m.id === me ? '<small>(ты)</small>' : ''}</span>${host && m.id !== me ? `<button class="x" data-kick="${m.id}" title="Убрать">×</button>` : ''}</div>`).join('')}</div>
      ${host ? `<button class="btn gray sm" id="btnBot" style="margin-top:10px" ${players.length >= room.settings.maxPlayers ? 'disabled' : ''}><span style="width:16px;height:16px;display:inline-block">${ICON.bot}</span>Добавить бота</button>` : ''}
      ${specs.length ? `<p style="color:var(--muted);font-size:13px;margin:10px 0 0">Зрители: ${specs.map(m => esc(m.name)).join(', ')}</p>` : ''}</div>
    ${claimBtn() ? `<div class="sect">${claimBtn()}</div>` : ''}
    ${mm ? `<div class="sect"><h4>Ты</h4><div class="field" style="margin:0"><input id="myNick" maxlength="16" value="${esc(mm.name)}"></div>
      ${mm.role === 'player' ? `<div class="colors">${COLORS.map(c => `<button style="background:${c}" data-color="${c}" class="${c === mm.color ? 'on' : ''} ${used.has(c) ? 'taken' : ''}" ${used.has(c) ? 'disabled' : ''}></button>`).join('')}</div>` : ''}
      <button class="btn gray sm" id="btnRole" style="margin-top:12px">${mm.role === 'player' ? 'Только смотреть' : 'Играть'}</button></div>` : ''}
  </div>
  <div class="pbottom">${host ? `<button class="btn big green" id="btnStart" ${players.length < 2 ? 'disabled' : ''}>Начать игру</button>${players.length < 2 ? '<div class="waiting">Нужно минимум 2 игрока: позови друга или добавь бота</div>' : ''}` : '<div class="waiting">Ждём, когда хозяин начнёт партию…</div>'}</div>`;
  $('btnCopy').onclick = () => { navigator.clipboard?.writeText(link).then(() => toast('Ссылка скопирована')).catch(() => prompt('Ссылка на комнату:', link)); };
  el.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => send({ t: 'settings', mode: b.dataset.mode }));
  if ($('optShrink')) $('optShrink').onchange = e => send({ t: 'settings', shrink: e.target.checked });
  if ($('optChaos')) $('optChaos').onchange = e => send({ t: 'settings', chaos: e.target.checked });
  if ($('optTurbo')) $('optTurbo').onchange = e => send({ t: 'settings', turbo: e.target.checked });
  if ($('optMini')) $('optMini').onchange = e => send({ t: 'settings', mini: e.target.checked });
  if ($('optCards')) $('optCards').onchange = e => send({ t: 'settings', cards: +e.target.value });
  if ($('optZombie')) $('optZombie').onchange = e => send({ t: 'settings', zombie: e.target.checked });
  if ($('optTogether')) $('optTogether').onchange = e => send({ t: 'settings', together: e.target.checked });
  if ($('optTeams')) $('optTeams').onchange = e => send({ t: 'settings', teams: e.target.checked });
  if ($('optRts')) $('optRts').onchange = e => send({ t: 'settings', rts: e.target.checked });
  if ($('btnShuffle')) $('btnShuffle').onclick = () => send({ t: 'shuffle_teams' });
  el.querySelectorAll('[data-team]').forEach(b => b.onclick = () => send({ t: 'team', team: +b.dataset.team, id: b.dataset.who || undefined }));
  if ($('optMax')) $('optMax').onchange = e => send({ t: 'settings', maxPlayers: +e.target.value });
  el.querySelectorAll('[data-kick]').forEach(b => b.onclick = () => send({ t: 'kick', id: b.dataset.kick }));
  el.querySelectorAll('[data-prof]').forEach(b => b.onclick = () => openProfile(b.dataset.prof));
  if ($('btnBot')) $('btnBot').onclick = () => send({ t: 'add_bot' });
  if ($('btnStart')) $('btnStart').onclick = () => send({ t: 'start' });
  if ($('myNick')) $('myNick').onchange = e => { const n = e.target.value.trim(); if (n) { localStorage.setItem('ca.name', n); send({ t: 'profile', name: n }); } };
  el.querySelectorAll('[data-color]').forEach(b => b.onclick = () => { localStorage.setItem('ca.color', b.dataset.color); send({ t: 'profile', color: b.dataset.color }); });
  if ($('btnClaim')) $('btnClaim').onclick = () => send({ t: 'claim_host' });
  if ($('btnRole')) $('btnRole').onclick = () => send({ t: 'role', role: mm.role === 'player' ? 'spectator' : 'player' });
  showLobbyBanner();
}
function teamLobby(players, host) {
  return `<div class="tcols">${[0, 1].map(t => `<div class="tcol t${t}"><div class="th">${E.TEAM_NAMES[t]} · ${players.filter(m => (m.team | 0) === t).length}${players.find(m => m.id === me && (m.team | 0) !== t) ? `<button class="btn gray sm" data-team="${t}">Перейти</button>` : ''}</div>
    ${players.filter(m => (m.team | 0) === t).map(m => `<div class="pl ${m.connected ? '' : 'off'}"><span class="sw" style="background:#3a3835">${m.pid && m.av ? `<img class="pav" src="/api/p/avatar/${m.pid}?v=${m.av}" alt="">` : pieceSVG('king', m.color)}</span><span class="n${m.pid ? ' plink' : ''}" ${m.pid ? `data-prof="${m.pid}"` : ''}>${esc(m.name)}${m.id === room.hostId ? `<i title="Хозяин">${ICON.crown}</i>` : ''}${m.bot ? '<small>бот</small>' : ''}${m.id === me ? '<small>(ты)</small>' : ''}</span>${host && m.id !== me ? `<button class="x" data-team="${1 - t}" data-who="${m.id}" title="В другую команду">⇄</button><button class="x" data-kick="${m.id}" title="Убрать">×</button>` : ''}</div>`).join('')}</div>`).join('')}</div>`;
}
function showLobbyBanner() {
  if (S || !room) return;
  const bb = $('boardBanner'); bb.classList.remove('hidden');
  const n = room.members.filter(m => m.role === 'player').length;
  bb.innerHTML = `<div class="bb"><h2>Комната ${esc(room.code)}</h2><p>Игроков: ${n} из ${room.settings.maxPlayers}</p><p style="margin-top:8px">Отправь друзьям ссылку из панели справа</p></div>`;
  lobbyVideo(true);
}
/** В лобби вместо пустой доски — Subway Surfers без звука, по кругу. */
function lobbyVideo(on) {
  let v = $('lobbyVid');
  if (!on) { if (v) { v.pause(); v.remove(); } document.body.classList.remove('lobbyvid'); return; }
  if (!v) {
    v = document.createElement('div'); v.id = 'lobbyVid';
    v.innerHTML = '<video class="bg" src="/subway.mp4" autoplay muted loop playsinline preload="auto" disablepictureinpicture></video><video class="fg" src="/subway.mp4" autoplay muted loop playsinline preload="auto" disablepictureinpicture></video>';
    $('board').appendChild(v);
    const [bg, fg] = v.querySelectorAll('video'); bg.muted = fg.muted = true;
    fg.addEventListener('timeupdate', () => { if (Math.abs(bg.currentTime - fg.currentTime) > 0.3) bg.currentTime = fg.currentTime; });
    v.pause = () => { bg.pause(); fg.pause(); };
    Promise.all([bg.play(), fg.play()]).catch(() => { });
  }
  document.body.classList.add('lobbyvid');
}
function hideBanner() { $('boardBanner').classList.add('hidden'); lobbyVideo(false); }

function renderPlayersTab() {
  if (RP && RP.bg && !RP.inFinal) return finalUI(renderPlayersTab);
  const el = $('tab-players');
  if (!S) {
    el.innerHTML = `<div class="tscroll ptable">${room ? room.members.map(m => `<div class="pr"><span class="sw" style="background:#3a3835">${pieceSVG('king', m.color)}</span><div class="info"><b>${esc(m.name)}</b><small>${m.role === 'player' ? 'игрок' : 'зритель'}${m.bot ? ' · бот' : ''}${m.connected ? '' : ' · не в сети'}</small></div></div>`).join('') : ''}</div>`;
    return;
  }
  const cur = E.currentId(S);
  const order = [...S.order].sort((a, b) => { const A = E.player(S, a), B = E.player(S, b); return (B.alive - A.alive) || (A.alive ? S.order.indexOf(a) - S.order.indexOf(b) : A.place - B.place); });
  el.innerHTML = `<div class="tscroll ptable">${order.map(id => {
    const p = E.player(S, id), online = room ? room.members.find(m => m.id === id) : null;
    return `<div class="pr ${p.alive && id === cur && !S.over ? 'cur' : ''} ${p.alive ? '' : 'dead'}"><span class="sw" style="background:#3a3835">${pieceSVG('king', p.king ? p.color : '#777')}</span>
      <div class="info"><b>${esc(p.name)}${id === me ? ' (ты)' : ''} ${S.teams ? teamChip(p.team) : ''}</b><small>${p.alive ? p.hidden ? '<span class="fogtxt">скрыто туманом</span>' : `${armyHTML(id)}<span>${ic('brick')} <span data-blocks="${id}">${coins(p)}</span></span><span>+${fmtInc(E.incomeOf(S, id))}/ход</span>${p.king ? '' : '<span class="kingdead">король пал</span>'}` : `${p.place} место · ${causeText(p.cause)}`}${online && !online.connected && !online.bot ? ' · не в сети' : ''}</small></div>
      <span class="mc" data-clock="${id}">${fmtClock(clockMs(id))}</span></div>`;
  }).join('')}</div>`;
}


// ======================= ЧАТ, ТОСТЫ, МОДАЛКИ =======================
let unread = false;
function addChat(i, quiet) {
  const d = document.createElement('div'); d.className = 'cm' + (i.sys ? ' sys' : '') + (i.ach ? ' achmsg ' + i.ach : '');
  d.innerHTML = i.sys ? esc(i.text) : `<b style="color:${i.color}">${esc(i.name)}</b>${esc(i.text)}`;
  const L = $('chatList'); L.appendChild(d); L.scrollTop = L.scrollHeight;
  if (!quiet && !i.sys && (!$('tab-game').classList.contains('on') || $('chatBox').classList.contains('hidden'))) $('chatBadge').classList.remove('hidden');
  void unread;
}
$('chatForm').onsubmit = e => { e.preventDefault(); const t = $('chatInput').value.trim(); if (t) send({ t: 'chat', text: t }); $('chatInput').value = ''; };
let showMoves = false;
function setMoves(on) {
  showMoves = on;
  $('moveList').classList.toggle('hidden', !on); $('chatBox').classList.toggle('hidden', on);
  $('tabMovesTxt').textContent = on ? 'Чат' : 'Ходы';
  if (on) { const ml = $('moveList'); ml.scrollTop = ml.scrollHeight; } else { $('chatBadge').classList.add('hidden'); const L = $('chatList'); L.scrollTop = L.scrollHeight; }
}
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => {
  // кнопка «Ходы/Чат» переключает нижнюю часть вкладки «Игра»: чат или таблица ходов
  const tab = b.dataset.tab === 'moves' ? 'game' : b.dataset.tab;
  if (b.dataset.tab === 'moves') setMoves($('tab-game').classList.contains('on') ? !showMoves : true);
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x.dataset.tab === tab));
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('on', x.id === 'tab-' + tab));
});
function toast(text, kind = '') {
  const d = document.createElement('div'); d.className = 'toast ' + kind;
  const icon = kind === 'err' ? '/badges/loss.png' : kind === 'warn' ? '/badges/lvl1.png' : '/badges/lvl2.png';
  d.innerHTML = `<img class="ti" src="${icon}" alt=""><span>${esc(text)}</span>`;
  $('toasts').appendChild(d); setTimeout(() => d.remove(), 3100);
  while ($('toasts').children.length > 4) $('toasts').firstChild.remove();
}
function modal(html) { $('mbox').innerHTML = html; $('modal').classList.remove('hidden'); }
function closeModal() { $('modal').classList.add('hidden'); }
function renderAll() { renderPanel(); renderCards(); renderPlayersTab(); }
// ======================= ПРОФИЛИ =======================
const PROF = { token: localStorage.getItem('ca.ptoken') || null, me: null };
const papi = async (what, body) => {
  const r = await fetch('/api/p/' + what, { method: body ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', ...(PROF.token ? { Authorization: 'Bearer ' + PROF.token } : {}) }, body: body ? JSON.stringify(body) : undefined });
  try { return await r.json(); } catch { return { err: 'Сервер не ответил' }; }
};
const avatarHTML = (p, cls = 'pav') => p && p.avatar ? `<img class="${cls}" src="/api/p/avatar/${p.id}?v=${p.avv || 1}" alt="">` : `<span class="${cls} nopav">${pieceSVG('king', p && p.color || '#ddd')}</span>`;
function profBtn() {
  const b = $('btnProfile'); if (!b) return;
  b.innerHTML = PROF.me ? `${avatarHTML(PROF.me, 'pavs')}<span>${esc(PROF.me.name)}</span>` : 'Войти';
  b.onclick = () => PROF.me ? openProfile(PROF.me.id) : openLogin();
}
async function initProfile() {
  profBtn();
  if (!PROF.token) return;
  const r = await papi('me');
  if (r.profile) { PROF.me = r.profile; PROF.me.avv = Date.now(); } else { PROF.token = null; localStorage.removeItem('ca.ptoken'); }
  profBtn();
}
function setSession(token, profile) {
  PROF.token = token; PROF.me = profile; if (profile) profile.avv = Date.now();
  if (token) localStorage.setItem('ca.ptoken', token); else localStorage.removeItem('ca.ptoken');
  profBtn(); send({ t: 'profile', ptoken: token || null }); loadTop();
}
function openLogin(tab = 'login') {
  modal(`<div class="mhead"><h2>Профиль</h2><p>Необязательно: с профилем копится статистика и можно попасть в топ</p></div>
    <div class="mbody"><div class="otabs" style="margin:0 0 12px"><button class="otab ${tab === 'login' ? 'on' : ''}" data-lt="login">Вход</button><button class="otab ${tab === 'register' ? 'on' : ''}" data-lt="register">Регистрация</button></div>
    <form id="loginForm" class="lform"><input id="lfName" maxlength="16" placeholder="Ник" autocomplete="username" required><input id="lfPass" type="password" placeholder="Пароль" autocomplete="${tab === 'login' ? 'current-password' : 'new-password'}" required>${tab === 'register' ? '<small>Ник — 2–16 символов, пароль — от 4 символов. Восстановить пароль нельзя, запомни его.</small>' : ''}<div class="lerr" id="lfErr"></div>
    <button class="btn green" type="submit">${tab === 'login' ? 'Войти' : 'Создать профиль'}</button></form></div>
    <div class="mfoot"><button class="btn gray" id="lfClose">Закрыть</button></div>`);
  document.querySelectorAll('[data-lt]').forEach(b => b.onclick = () => openLogin(b.dataset.lt));
  $('lfClose').onclick = closeModal;
  $('lfName').value = localStorage.getItem('ca.name') || ''; $('lfName').focus();
  $('loginForm').onsubmit = async ev => {
    ev.preventDefault();
    const r = await papi(tab, { name: $('lfName').value, pass: $('lfPass').value });
    if (r.err) { $('lfErr').textContent = r.err; return; }
    setSession(r.token, r.profile); localStorage.setItem('ca.name', r.profile.name); closeModal(); toast(`Привет, ${r.profile.name}!`);
  };
}
// ---------- достижения ----------
const MEDALS = {};   // ключ → файл картинки, если медаль уже нарисована
fetch('/api/medals').then(r => r.json()).then(l => { for (const f of l) MEDALS[f.replace(/\.\w+$/, '')] = '/medals/' + f; }).catch(() => {});
const medalHTML = (a, cls = '') => `<div class="medal ${cls} ${MEDALS[a.key] ? 'img' : ''} ${a.legend ? 'legend' : ''}">${MEDALS[a.key] ? `<img src="${MEDALS[a.key]}" alt="">` : `<span class="ph">${G.medal}</span>`}</div>`;
function achToast(key) {
  const a = ACH.find(q => q.key === key); if (!a) return;
  let box = $('achBox'); if (!box) { box = document.createElement('div'); box.id = 'achBox'; document.body.appendChild(box); }
  const el = document.createElement('div'); el.className = 'achpop' + (a.legend ? ' legend' : '');
  el.innerHTML = `${medalHTML(a)}<div><small>${a.legend ? '★ Легендарное достижение!' : 'Достижение получено!'}</small><b>${esc(a.name)}</b><span>${esc(a.text)}</span></div>`;
  box.appendChild(el);
  play('achievement', 0.9);
  el.animate([{ transform: 'translateY(120%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.2,.8,.2,1)' });
  setTimeout(() => el.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(120%)', opacity: 0 }], { duration: 450, easing: 'ease-in' }).finished.then(() => el.remove()), 5500);
  if (PROF.me && PROF.me.stats) PROF.me.stats.ach = { ...(PROF.me.stats.ach || {}), [key]: Date.now() };
}
async function openAch(p) {
  const got = (p.stats && p.stats.ach) || {}, n = ACH.filter(a => got[a.key]).length, mine = PROF.me && p.id === PROF.me.id;
  const ps = await fetch('/api/p/achstats').then(r => r.json()).catch(() => ({ pct: {} }));
  const pct = k => ps.pct && ps.pct[k] != null ? ps.pct[k] : 0;
  const list = [...ACH].sort((a, b) => (got[b.key] ? 1 : 0) - (got[a.key] ? 1 : 0) || (got[a.key] || 0) - (got[b.key] || 0));
  const cur = p.stats && p.stats.medal;
  modal(`<div class="mhead"><h2>Достижения</h2><p>${esc(p.name)} · ${n} из ${ACH.length}</p><div class="achbar"><i style="width:${n / ACH.length * 100}%"></i></div></div>
    <div class="mbody achlist">${list.map(a => `<div class="achrow ${got[a.key] ? 'got' : 'lock'} ${cur === a.key ? 'worn' : ''} ${a.legend ? 'legend' : ''}"><div class="mframe">${medalHTML(a)}</div><div>${a.legend ? '<i class="lgtag">★ Легендарное</i>' : ''}<b>${esc(a.name)}</b><span>${esc(a.text)}</span><em>${String(pct(a.key)).replace('.', ',')}% игроков получили это достижение</em></div><small>${got[a.key] ? new Date(got[a.key]).toLocaleDateString('ru-RU') : gi('lock')}${mine && got[a.key] ? `<button class="btn ${cur === a.key ? 'green' : 'gray'} sm" data-wear="${cur === a.key ? '' : a.key}">${cur === a.key ? 'В профиле ✓' : 'В профиль'}</button>` : ''}</small></div>`).join('')}</div>
    <div class="mfoot"><button class="btn gray" id="achBack">Назад</button></div>`);
  $('achBack').onclick = () => openProfile(p.id);
  document.querySelectorAll('[data-wear]').forEach(b => b.onclick = async () => {
    const r = await papi('update', { medal: b.dataset.wear || null });
    if (r.err) return toast(r.err, 'err');
    setSession(PROF.token, r.profile); send({ t: 'profile', ptoken: PROF.token });
    toast(b.dataset.wear ? 'Медаль теперь видна у твоего ника' : 'Медаль убрана');
    openAch(r.profile);
  });
}
/** Медаль игрока у ника (выбрана в профиле). */
function nickMedal(pid) {
  const mm = room && room.members && room.members.find(q => q.id === pid), a = mm && mm.medal && ACH.find(q => q.key === mm.medal);
  return a ? `<span class="nmedal${a.legend ? ' legend' : ''}" title="${esc(a.name)}: ${esc(a.text)}">${medalHTML(a)}</span>` : '';
}
const STAT_ROWS = ['games', 'wins', 'podiums', 'captures', 'kingKills', 'lost', 'earned', 'bought', 'built', 'cards', 'launched', 'brill', 'mvp', 'rounds'];
async function openProfile(id) {
  const r = id === PROF.me?.id ? { profile: (await papi('me')).profile } : await papi('user/' + id);
  const p = r.profile; if (!p) return toast(r.err || 'Профиль не найден', 'err');
  const mine = PROF.me && p.id === PROF.me.id; if (mine) { p.avv = PROF.me.avv; PROF.me = { ...PROF.me, ...p }; }
  const st = p.stats, wr = st.games ? Math.round(st.wins / st.games * 100) : 0;
  modal(`<div class="mhead prof"><div class="pbig">${avatarHTML(p, 'pavb')}</div><h2>${p.stats && p.stats.medal && ACH.find(a => a.key === p.stats.medal) ? `<span class="nmedal big">${medalHTML(ACH.find(a => a.key === p.stats.medal))}</span>` : ''}${esc(p.name)}</h2><p>${st.games ? `${st.wins} ${ru(st.wins, 'победа', 'победы', 'побед')} из ${st.games} · ${wr}%` : 'Ещё нет сыгранных партий'}</p></div>
    <div class="mbody"><div class="pstats">${STAT_ROWS.map(k => `<div title="${STAT_META[k][2]}">${STAT_META[k][0]()}<b>${st[k] || 0}</b><span>${STAT_META[k][1]}</span></div>`).join('')}</div>
    <p class="stnote">Считаются партии без ботов и без админ-панели.</p>
    <button class="btn green achbtn" id="pfAch">🏅 Достижения · ${ACH.filter(a => st.ach && st.ach[a.key]).length}/${ACH.length}</button>
    ${mine ? `<div class="pedit"><label class="btn gray sm">Сменить аватар<input type="file" id="pfAv" accept="image/*" hidden></label>${p.avatar ? '<button class="btn gray sm" id="pfAvDel">Убрать аватар</button>' : ''}<button class="btn gray sm" id="pfOut">Выйти</button></div>` : ''}</div>
    <div class="mfoot"><button class="btn gray" id="pfClose">Закрыть</button></div>`);
  $('pfClose').onclick = closeModal;
  $('pfAch').onclick = () => openAch(p);
  if (!mine) return;
  $('pfOut').onclick = async () => { await papi('logout', {}); setSession(null, null); closeModal(); toast('Ты вышел из профиля'); };
  if ($('pfAvDel')) $('pfAvDel').onclick = async () => { const r2 = await papi('update', { avatar: null }); if (r2.profile) { setSession(PROF.token, r2.profile); openProfile(p.id); } };
  $('pfAv').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const img = new Image(); img.src = URL.createObjectURL(f); await img.decode().catch(() => null);
    if (!img.width) return toast('Не получилось открыть картинку', 'err');
    const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), k = Math.max(160 / img.width, 160 / img.height);
    g.drawImage(img, (160 - img.width * k) / 2, (160 - img.height * k) / 2, img.width * k, img.height * k);
    let url = c.toDataURL('image/webp', 0.85); if (!url.startsWith('data:image/webp')) url = c.toDataURL('image/jpeg', 0.85);
    const r2 = await papi('update', { avatar: url });
    if (r2.err) return toast(r2.err, 'err');
    setSession(PROF.token, r2.profile); openProfile(p.id);
  };
}
// топ игроков слева в лобби
function placeTopPanel() {   // слева от доски, а если места нет — поверх её левого края (там размытый фон видео)
  const el = $('topPanel'), b = $('board'); if (!el || !b) return;
  const r = b.getBoundingClientRect(), w = 180;
  el.style.width = w + 'px'; el.style.top = Math.max(60, r.top + 10) + 'px';
  el.style.left = (r.left - w - 16 >= 8 ? r.left - w - 16 : r.left + 10) + 'px';
}
addEventListener('resize', () => setTimeout(placeTopPanel, 60));
let topTimer = null;
async function loadTop() {
  const r = await papi('top'); const el = $('topPanel'); if (!el || !r.top) return;
  el.innerHTML = `<h4>Топ игроков</h4>${r.top.length ? r.top.map((p, i) => `<div class="trow ${PROF.me && p.id === PROF.me.id ? 'me' : ''}" data-prof="${p.id}"><span class="tn">${i + 1}</span>${avatarHTML(p, 'pavs')}<span class="tnm">${esc(p.name)}</span><b>${p.stats.wins}</b></div>`).join('') : '<p class="tempty">Пока пусто — сыграй партию без ботов, войдя в профиль</p>'}<small>по числу побед</small>`;
  el.querySelectorAll('[data-prof]').forEach(b => b.onclick = () => openProfile(b.dataset.prof));
}
function topPanel(show) {
  let el = $('topPanel');
  if (show && !el) { el = document.createElement('div'); el.id = 'topPanel'; document.body.appendChild(el); loadTop(); clearInterval(topTimer); topTimer = setInterval(loadTop, 30000); }
  if (show) placeTopPanel();
  if (!show && el) { el.remove(); clearInterval(topTimer); }
}
/** Во время фонового повтора панели показывают итог партии, а доска — повтор. */
function finalUI(fn) { const k = S; RP.inFinal = true; S = RP.saved.S; try { fn(); } finally { S = k; if (RP) RP.inFinal = false; } }


function renderRules() {
  const cfg = E.CFG;
  const rows = [['king', 'Король', '1 клетка в любую сторону', 'есть с начала'], ['pawn', 'Пешка', 'вперёд на 1 или 2 (первым ходом выбирает одну из 4 сторон), бьёт по диагонали вперёд', cfg.buy[5]], ['knight', 'Конь', 'буквой «Г», перепрыгивает', cfg.buy[1]], ['bishop', 'Слон', 'по диагонали сколько угодно', cfg.buy[2]], ['rook', 'Ладья', 'по прямой сколько угодно', cfg.buy[3]], ['queen', 'Ферзь', 'в любую сторону сколько угодно', cfg.buy[4]]];
  $('tab-rules').innerHTML = `<div class="tscroll rules">
    <h3>Цель</h3><p>Сохранить своего короля, когда все остальные потеряли своих. Доска 20×20, игроки ходят по очереди.</p>
    <h3>Фигуры</h3><table>${rows.map(r => `<tr><td><div class="rp">${pieceSVG(r[0], '#f4f4f4')}</div></td><td><b>${r[1]}</b></td><td>${r[2]}</td><td>${r[3]}${typeof r[3] === 'number' ? ' монет' : ''}</td></tr>`).join('')}</table>
    <p>Купленная фигура появляется на свободной клетке рядом с королём. ${cfg.maxPieces >= 99 ? 'Армия не ограничена. ' : `Всего не больше ${cfg.maxPieces} фигур вместе с королём. `}Пешка первым ходом выбирает сторону и дальше идёт только туда — наведи на неё мышь, стрелка покажет направление.</p>
    <h3>Ход</h3><p>За ход одно действие: сходить фигурой, купить фигуру, поставить или улучшить ферму, построить постройку, дать залп. В начале хода: +${cfg.turnIncome} монеты, доход ферм и городов.</p>
    <h3>Взятие</h3><p>Встал на клетку врага — забрал фигуру или постройку. У всех одна жизнь. За фигуру получаешь половину её цены, за ферму +${cfg.pawnReward}, за постройку — половину цены, за короля — половину монет его хозяина.</p>
    <h3>Король пал</h3><p>Если твоего короля взяли, ты сразу выбываешь и армия исчезает. В командном режиме твои фермы остаются и приносят 50% дохода союзнику, у которого меньше всего монет.</p>
    <h3>Фермы</h3><p>${cfg.pawnCost} монет, ставится только рядом с королём (клавиша Z). Не ходит, приносит монеты каждый ход. Нажми на ферму — откроется улучшение. Без домов можно ${cfg.maxPawns} ферм${cfg.rtsMaxPawns !== cfg.maxPawns ? ` (в RTS — ${cfg.rtsMaxPawns})` : ''}, каждый дом добавляет ещё ${cfg.housePawns}.</p>
    <table>${BADGES.map((b, i) => `<tr><td><span class="bdg">${badgeSVG(i + 1)}</span></td><td>Уровень ${i + 1}</td><td>+${cfg.pawnIncome[i]} за ход</td><td>${i === 0 ? cfg.pawnCost + ' (постройка)' : cfg.pawnUp[i - 1]}</td></tr>`).join('')}</table>
    <h3>Дом</h3><p>${cfg.houseCost} монет, до ${cfg.maxHouses} штук (клавиша X). Каждый дом +${cfg.housePawns} к лимиту ферм.</p>
    <h3>ХАОС</h3><p>Если хозяин включил ХАОС, каждые ${cfg.chaosEvery} кругов случается событие:</p><p><b>Метеоритный дождь</b> — ${cfg.meteorCount} клеток помечаются цифрами; каждый круг на одну из них падает метеорит и уничтожает всё, потом клетка ${cfg.meteorBurn} круга горит.<br><b>Улитка-убийца</b> — появляется в центре (через 2 круга после метки), неуязвима, раз в ${cfg.snailEvery} круга ползёт к жертве как король и съедает её, потом выбирает фигуру другого игрока.<br><b>SCP-096</b> — сидит и плачет, пока какая-нибудь фигура не сможет его взять («посмотрит»). Тогда кричит и бежит к ней по 2 клетки за круг, разрывает, потом ${cfg.scpRest} круга сидит. Убить нельзя.<br><b>Лава</b> — через круг вся вода на ${cfg.lavaRounds} круга становится лавой: суда и всё на воде сгорает. Ещё через круг лава один раз выходит из берегов на соседние клетки суши и сжигает всё на них; когда лава остывает, там остаётся гарь.<br><b>Патрульный вертолёт</b> — ${cfg.heliRounds} кругов летает над ареной; заметив ладью или ферзя в ${cfg.heliVision} клетках, наводится и в следующем круге даёт залп из 6 фугасов в 2 ряда, каждый с шансом 50% разрывает то, во что попал. Как только он влетает в зону ПВО, она стреляет: одна пушка сбивает с шансом 50%, две — наверняка. Сбитый вертолёт роняет 4 ящика (по половине аирдропа).<br><b>Хог райдер</b> — отмечает линию и в следующем круге проносится по ней, снося все постройки.<br><b>Заросли</b> — в середине карты вырастает таинственный куст; раз в 2 круга он захватывает 2 соседние клетки (в первую очередь с фигурами и постройками) и уничтожает всё на них. Сквозь куст ходить нельзя; ракеты, миномёт и метеориты его выжигают.<br><b>Дикий кабан</b> — выходит с края арены и бродит по клетке за круг; подошла фигура вплотную — всегда убегает от неё на 2 круга; взявший его получает ${cfg.boarReward} монет.<br><b>Медведь</b> — выходит с края и идёт к самой слабой ближайшей фигуре. Оказавшись вплотную к фигуре, с шансом 50% задирает её, иначе убегает от неё на 2 круга; короля не трогает — убегает. Взявший медведя получает ${cfg.bearReward} монет.<br><b>Торнадо</b> — ${cfg.tornadoRounds} круга бродит по полю и раскидывает фигуры из своей зоны 3×3. Улитка и SCP-096 бывают не больше одного раза за партию.</p>
    <h3>Режим ТУРБО</h3><p>Хозяин комнаты может включить ТУРБО: на старте на 30 монет больше, фермы приносят в 3 раза больше, карта на 20% меньше.</p>
    <h3>Карты</h3><p>Хозяин комнаты задаёт, сколько карт у каждого на старте (0–15); ещё по карте даёт каждый аирдроп (после фигуры крутится редкость: обычная 45%, редкая 25%, мифическая 15%, легендарная 15%). Карты лежат слева. Сыграть карту можно только в свой ход — ход она не тратит; не больше ${cfg.cardsPerTurn || 2} карт за ход. Нажми на карту, затем на подсвеченную клетку (Esc — отмена).<br>${Object.values(E.CARDS).map(c => `<b style="color:${RCOL[c.r]}">${c.name}</b> — ${c.text}.`).join('<br>')}</p>
    <h3>Чинук</h3><p>Изредка (10%) вместо аирдропа прилетает Чинук — только пока арена не начала сужаться. Он зависает над зоной города, и через круг без парашюта роняет тяжёлый ящик: всё на этой клетке уничтожается. Ящик заперт 6 кругов и стоит как стена — его не пройти и не сломать. Когда таймер дойдёт до нуля, первая фигура, вставшая на ящик, получает 2 фигуры и 2 карты.</p>
    <h3>Кусты</h3><p>На каждой карте растут кусты. Фигура в кусте не видна врагам, пока рядом с ней (вплотную) нет их фигуры; король тоже может прятаться. Сквозь спрятанного врага можно пролететь, а встав на его клетку — взять. Враги видят только шорох, когда фигура входит в куст. Ракеты, миномёт, метеориты, пожар и взрывы сжигают куст насовсем.</p>
    <h3>Продажа</h3><p>Кнопка «💰 Продать» внизу: в свой ход можно продать до ${cfg.sellsPerTurn || 2} своих фигур или построек, стоящих вплотную к королю, за 50% их цены. Ход не тратится.</p>
    <h3>Режим МИНИ</h3><p>Карта 8×8 сразу и сужается только до 6×6, дальше пожар. Город в центре с зоной 3×3, две шахты, одно-два маленьких озера. До 6 игроков.</p>
    <h3>Режим ЗОМБИ ВМЕСТЕ</h3><p>Все игроки (и боты) — одна команда против орды. В центре общая <b>крепость</b> (${cfg.fortHp} прочности). Нужно отбить ${cfg.ztWaves} волн. Проигрыш — крепость пала или не осталось королей.<br><b>${cfg.ztActions} действия за ход</b>, можно дважды одной фигурой. Стрелки показывают, что сделает орда: жёлтая — шаг, красная — удар. Кнопка «Зомби» над доской объясняет каждый тип.<br><b>Турели и пулемёты</b> без лимита, каждая следующая дороже (+${cfg.turretStep} и +${cfg.mgStep}). ${cfg.ztAmmo} выстрелов, потом перезарядка: своя фигура вплотную, действие и ${cfg.ztReloadCost} монет.<br>Зомби грызут постройки рядом с собой. Фермы ставятся и постройки продаются у короля, ладьи и ферзя. Аирдропы падают далеко от крепости, и орда может растоптать ящик. Карты действуют на зомби. Выбывшего союзника можно вернуть за ${cfg.reviveCost} монет.<br><b>Детали</b> общие на команду: падают с зомби (с сильных чаще, с босса 3) и лежат на земле, пока своя фигура не встанет на клетку; аирдроп даёт ещё 2. За ${cfg.upParts} детали турель, пулемёт, огнемёт или миномёт получают одно из двух улучшений (нажми на постройку). <b>Кузница</b>: своя фигура вплотную получает броню за ${cfg.armorParts} деталь, броня держит один укус. <b>Ветераны</b>: фигура, убившая ${cfg.vetStar} зомби, получает звезду и броню; каждые ${cfg.vetPromote} — повышение (пешка → конь, конь и слон → ладья).<br><b>Огнемёт</b> жжёт ${cfg.flamerRange} клетки вперёд без стрелка. <b>Колючая проволока</b> держит зомби на круг. <b>Склад патронов</b> подносит по патрону постройкам в 2 клетках.<br><b>Машины</b> стоят на карте сломанными: комбайн (2 детали), пикап с пулемётом (2) и танк (3). Почини фигурой вплотную, посади водителя (не короля), езди и заправляйся (${cfg.refuelCost} монет за ${cfg.carFuel} поездок). Зомби грызут машины; сломанная выпускает водителя.<br><b>Гнёзда</b> вырастают на краю карты на ${cfg.nestWaves.join(', ')}-й волнах и выпускают зомби; ломаются одним ударом чего угодно. <b>Боссы</b>: на 5-й волне Таран (сносит постройки с одного удара), на 10-й Матка (рожает зомби каждый круг).<br><b>Финал</b>: на последней волне появляется площадка, через ${cfg.evacWait} круга прилетает Чинук. Победа — когда все живые короли стоят на площадке 3×3.</p>
    <h3>Режим ЗОМБИ</h3><p>С ${cfg.zombieFirst || 6}-го круга раз в ${cfg.zombieEvery || 4} круга с краёв арены вылезает волна зомби-пешек — минимум ${cfg.zombieMin || 4}, и каждая следующая больше (места появления помечены за круг). Зомби идут к ближайшей фигуре и кусают её; укушенная фигура через круг встаёт зомби той же фигуры и ходит по 2 клетки. Король от укуса погибает. Зомби, взятый любой фигурой, умирает насовсем (+${cfg.zombieReward || 1} монета); ракеты, миномёт и мины тоже их убивают.</p>
    <h3>Бриллиантовый ход !!</h3><p>Если ладья или ферзь берёт фигуру слабее себя и при этом встаёт под удар фигуры слабее себя — это жертва: ход помечается !! и играет особый звук. Просто для красоты.</p>
    <h3>Птицы с монетами</h3><p>Дважды за игру над экраном пролетает птица с мешочком монет. Кто первым по ней кликнет — получает 5 монет.</p>
    <h3>Аирдроп</h3><p>Город всегда стоит в центре арены. С ${cfg.dropFirst}-го круга примерно раз в ${cfg.dropEvery} кругов над ареной пролетает грузовой самолёт и сбрасывает ящик в зону города. Ящик спускается на парашюте ${cfg.dropFall} круга — цифра рядом показывает, сколько осталось. Встань на приземлившийся ящик любой фигурой (или стой под ним, когда он падает) — получишь ${cfg.dropCoins} монет и случайную фигуру — её выбор крутится как кейс: конь (серый), слон (розовый), ладья (красная) или очень редко ферзь (жёлтый). Если фигур уже максимум, вместо неё дадут её стоимость монетами. Лежащий ящик закрывает линию: встать на него можно, а бить сквозь него — нет.</p>
    <h3>Пожар</h3><p>Арена сужается до 6×6 и дальше не уменьшается. Вместо этого начинается пожар: каждый второй круг случайная клетка помечается огоньком, а в следующем круге вспыхивает — всё, что на ней стоит (фигуры, фермы, постройки), сгорает. Клетка горит два круга, на неё нельзя встать; когда она догорает, помечается следующая.</p>
    <h3>Город и шахты</h3><p>На карте один город — далеко от королей. Зона захвата 5×5, как у ПВО. У кого в зоне больше фигур, тот захватывает город и получает +${cfg.cityIncome} монет каждый ход. Ракетная станция может разбомбить город или шахту: если целиться прямо в него, одна ракета точно попадёт. Разбомблённый город или шахта горит и дымится, зоны и дохода у него больше нет; руины можно снести взятием (монет не дают) или восстановить: поставь фигуру в зону руин и нажми на гаечный ключ — город за ${cfg.repairCity}, шахта за ${cfg.repairQuarry} монет (тратит ход). Восстановленный город ничей, пока кто-то не займёт зону. Шахт минимум ${cfg.quarries}: ближе к центру, не ближе 3 клеток к королям и не вплотную к зоне города; в командном режиме их 4, поровну на половинах обеих команд. Зона шахты 3×3, она даёт +${cfg.quarryIncome} монеты за ход. На клетку города или шахты встать нельзя. Владелец сохраняется, пока кто-то не соберёт в зоне больше фигур; если фигур поровну — город ничей.</p>
    <h3>Вода</h3><p>Озёра каждый раз разные. На воду нельзя встать, ладья, слон и ферзь через неё не скользят, конь перепрыгивает. В центре доски воды не бывает.</p>
    <h3>Шах</h3><p>Король под ударом подсвечивается красным. Пока король под шахом, премув не сыграется.</p>
    <h3>Миномёт</h3><p>${cfg.mortarCost} монет, до ${cfg.maxMortars} штук (клавиша G, или нажми на миномёт). Наводится как ракетная станция, но на любую клетку карты, и стреляет одним снарядом; перезарядка ${cfg.mortarCooldown} ход. Зона — крест из 5 клеток: с шансом ${100 - Math.round(cfg.mortarMiss * 100)}% снаряд падает в центр, иначе в одну из четырёх соседних клеток. Король в кресте получает шах. Вражеская ПВО сбивает снаряд всегда, если он пролетает над её зоной.</p>
    <h3>Где строить</h3><p>Фермы — только рядом с королём, мины — рядом с королём или ладьёй. Все остальные постройки и суда ставятся рядом с королём, ладьёй или ферзём; конь, слон и пешка строить не могут.</p>
    <h3>Ракетная станция</h3><p>${cfg.siloCost} монет, одна на игрока (клавиша C, или нажми на станцию). Раз в ${cfg.siloCooldown} хода: выбираешь квадрат 3×3 на расстоянии до ${cfg.siloRange} клеток — он краснеет для всех, король в нём получает шах. В начале твоего следующего хода ${cfg.salvo} ракеты взлетают и падают в случайные клетки зоны, уничтожая всё, даже своих. Остаётся гарь на ${cfg.scorchRounds} круга.</p>
    <h3>Пушка ПВО</h3><p>${cfg.aaCost} монет, без ограничения по числу (клавиша V). Если над её зоной 5×5 летят вражеские ракеты, пушка бросает кубик: «1» — сбивает одну ракету, «2»–«4» — три, «5»–«6» — весь залп. Обломки падают под траекторией и ничего не ломают.</p>
    <h3>Спальный мешок</h3><p>${cfg.bagCost} монет (клавиша B). На доске один мешок, за партию — не больше ${cfg.bagsPerGame}. Если короля возьмут, он появится на мешке, но все твои монеты достанутся тому, кто его взял.</p>
    <h3>Спутник 5G</h3><p>${cfg.satCost} монет, один на игрока (клавиша Y). Нажми на спутник и выбери до 3 соседних клеток кустов в любом месте карты: до конца твоего следующего хода ты видишь всё, что в них спрятано, а одна из клеток выгорает. Фигуры и постройки в выгоревшем кусте остаются целы. Использование тратит ход, перезарядки нет.<br><b>Вызов десанта</b> (тоже тратит ход): ${cfg.paraCost} монет за самолёт плюс цена каждой фигуры (до ${cfg.paraMax}). Выбери точку — фигуры спрыгнут в квадрат 3×3 вокруг неё и ${cfg.paraFall} круга будут спускаться на парашютах: сбить их нельзя, но можно подложить мину. Вражеская фигура на клетке приземления раздавлена. Самолёт, пролетающий через зону вражеского ПВО, сбивают: одно ПВО — 50%, два — 100%; сбивший получает 10 монет и половину цены фигур.</p>
    <h3>Сторожевая башня</h3><p>${cfg.towerCost} монет, до ${cfg.maxTowers} штук (клавиша N). Зона — ромб на 2 клетки по прямой. Вражеская фигура в зоне в начале твоего хода получает метку-мишень; если в начале следующего твоего хода она всё ещё там — её расстреливают стрелами. Каждая башня за ход стреляет только по одной помеченной фигуре — самой ценной. Пройти зону можно, стоять в ней — нет. Башни не ставят ближе ${cfg.towerRadius} клеток друг к другу.</p>
    <h3>Лаборатория</h3><p>${cfg.labCost} монет, одна (клавиша M). Кликни по ней и выбери исследование — оно бесплатное и не тратит ход, но идёт 3 круга, после чего улучшение действует навсегда. Изучать можно по одному за раз, со временем — все. Если лабораторию сломают, текущее исследование пропадёт, и его можно начать заново.<br>${Object.entries(cfg.research).map(([k]) => `${TECH_ICON[k]} <b>${E.TECH_NAMES[k]}</b>: ${E.TECH_TEXT[k]}.`).join('<br>')}</p>
    <h3>Казарма</h3><p>${cfg.barracksCost} монет, одна (клавиша K). Раз в ${cfg.barracksEvery} хода бесплатно выпускает лёгкую фигуру — коня или слона — рядом с собой (если есть место и не превышен лимит фигур).</p>
    <h3>Мина</h3><p>${cfg.mineCost} монет, до ${cfg.maxMines} штук (клавиша L). Ставится только рядом с королём или ладьёй. Её видят только ты и союзники. Вражеская фигура, вставшая на мину, взрывается; если проехать мимо, не останавливаясь, — ничего не будет.</p>
    <h3>Рыбацкое судно</h3><p>${cfg.boatCost} монет, до ${cfg.maxBoats} (клавиша J). Ставится на воду рядом с королём, ладьёй или ферзём. Пустое судно ходит на 1 клетку по воде, как король (нажми на судно). Своя фигура (не пешка) может запрыгнуть на пустое судно — тогда судно плывёт её ходом по воде (ладья — по прямой, конь — буквой Г и т. д.), а сойти можно на первую клетку берега: фигура выпрыгивает на сушу, судно остаётся у берега. Доход приносит только рыбная точка 🐟 — одна клетка на каждом озере, ближайшая к центру арены: судно на ней даёт +${cfg.fishIncome} за ход. Судно можно взять любой фигурой, которая до него достаёт: она встаёт на судно, и через ход оно тонет — вместе с фигурой, если та не успела уйти на берег.</p>
    <h3>Командный режим</h3><p>Две команды, союзники появляются рядом. Бить фигуры союзника нельзя. Король вплотную к королю союзника — нажми на его короля и передай монеты, ход не тратится. Побеждает команда, у которой остался хотя бы один король.</p>
    <h3>RTS</h3><p>Только с командами. Туман войны до ${cfg.fogLiftRound}-го круга: видны клетки, куда твои и союзные фигуры могут сходить или ударить, и соседние. Доска не сужается, ферм можно до ${cfg.rtsMaxPawns} без домов.</p>
    <h3>Сжатие</h3><p>С ${cfg.shrinkStartRound}-го круга края доски краснеют и через ${cfg.warnRounds} круга обваливаются вместе со всем, что на них стоит. Если последние короли падают одновременно, побеждает тот, у кого сильнее армия.</p>
    <h3>Часы</h3><p>Пуля 30 с +1, Блиц 1 мин +2, Рапид 1,5 мин +3 за ход. Время вышло — ты выбыл.</p>
    <h3>Перерыв</h3><p>Кнопка «⏸ Перерыв» внизу. Перерыв один на партию: его должны одобрить двое (игроки или зрители) за 15 секунд. Перерыв длится до 45 секунд: доска скрыта у всех, часы стоят; «Продолжить» может нажать любой игрок раньше.</p>
    <h3>Управление</h3><p>Перетащи фигуру или нажми на неё и выбери клетку; выбрал фигуру — можно кликнуть по врагу, чтобы взять. 1–5 — купить коня, слона, ладью, ферзя, пешку (кнопки магазина можно тащить на доску). Z — ферма, X — дом, C — станция или залп, G — миномёт или выстрел, V — ПВО, B — мешок, N — башня, M — банк, K — казарма, L — мина, J — судно. Правая кнопка — метка для всех. Esc — отмена. Пока ходят другие — премув хода или покупки. «Эмоции» — облачко над твоим королём раз в 20 секунд.</p></div>`;
}

// ======================= ВЕРСИЯ =======================
// Меняй при каждом обновлении: номер и три слова о главном.
const VERSION = { n: 89, note: 'армия без ограничений, мины остаются после смерти, ПВО сильнее' };
$('ver').textContent = `version ${VERSION.n}: ${VERSION.note}`;

// ======================= СТАРТ =======================
initTop();
initProfile();
fillIcons(document.body);
Promise.all([loadPieces(), initSound()]).then(() => { initHome(); renderRules(); route(); });
requestAnimationFrame(fxLoop);
watchEmoji();
window.__ca = { skeletonRun, renderSweep, checkMinePend, addChat, achToast, openAch, send: o => send(o), animateEvents: ev => animateEvents(ev), canAct: () => canAct(), S: () => S, E, act: a => sendAct(a), me: () => me };   // для отладки из консоли
