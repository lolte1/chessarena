// Звуки из файлов в /sounds (список отдаёт сервер). Синтеза нет.
const buf = {};
let ctx = null, master = null, vol = +(localStorage.getItem('ca.vol') ?? 0.8), muted = localStorage.getItem('ca.mute') === '1';
let noVoices = localStorage.getItem('ca.novoice') === '1';
let musicOn = localStorage.getItem('ca.music') !== '0', music = null, musicWanted = false;
const files = {};

export async function initSound() {
  try { const list = await (await fetch('/api/sounds')).json(); for (const f of list) files[f.replace(/\.(mp3|wav|ogg)$/i, '')] = '/sounds/' + f; } catch { /* */ }
  const unlock = () => { ensureCtx(); if (musicWanted) startMusic(); if (ambWanted) startAmbient(); nmPlay(); };
  addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
}
function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = muted ? 0 : vol; master.connect(ctx.destination);
  for (const [name, url] of Object.entries(files)) if (!LOOPS.includes(name)) fetch(url).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(d => { buf[name] = d; }).catch(() => { });
}
let sfxOff = false;
/** Глушит игровые звуки (фоновый повтор партии). */
export function setSfxOff(v) { sfxOff = v; if (v) for (const n of Object.keys(loops)) loopSound(n, false); }
export function play(name, gain = 1) {
  if (!ctx || muted || sfxOff || !buf[name]) return;
  if (noVoices && name.startsWith('promote-')) return;
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = buf[name]; g.gain.value = gain * (0.92 + Math.random() * 0.08); s.playbackRate.value = 0.98 + Math.random() * 0.04;
  s.connect(g); g.connect(master); s.start();
}
/** Играет первый звук из списка, который есть в папке sounds. */
export function playAny(names, gain = 1) { for (const n of names) if (buf[n]) { play(n, gain); return true; } return false; }
// ---------- музыка меню ----------
export function menuMusic(on) {
  musicWanted = on;
  if (on) startMusic(); else if (music) { fade(music, 0, 600, () => music.pause()); }
}
function startMusic() {
  if (!files['menu-music'] || !musicOn || muted || !musicWanted) return;
  if (!music) { music = new Audio(files['menu-music']); music.loop = true; music.volume = 0; }
  if (music.paused) music.play().then(() => fade(music, 0.35 * vol, 1200)).catch(() => { });
}
function fade(a, to, ms, done) {
  const from = a.volume, t0 = performance.now();
  const step = () => { const k = Math.min(1, (performance.now() - t0) / ms); a.volume = from + (to - from) * k; if (k < 1) requestAnimationFrame(step); else done && done(); };
  step();
}
// ---------- фон во время партии: ветер и тихая музыка по кругу, изредка чайки ----------
const LOOPS = ['menu-music', 'wind', 'game-music'];
let ambOn = localStorage.getItem('ca.amb') !== '0', ambWanted = false;
const amb = {};
const AMB_VOL = { wind: 0.22, 'game-music': 0.16 };
export function ambient(on) {
  ambWanted = on;
  if (on) startAmbient(); else stopAmbient();
}
function startAmbient() {
  if (!ambOn || muted || !ambWanted) return;
  for (const name of ['wind', 'game-music']) {
    if (!files[name]) continue;
    let a = amb[name];
    if (!a) { a = amb[name] = new Audio(files[name]); a.loop = true; a.volume = 0; }
    if (a.paused) a.play().then(() => fade(a, AMB_VOL[name] * vol, 2000)).catch(() => { });
  }
}
/** Крик чаек, когда над доской пролетает стая (случайно один из двух звуков). */
export function gullCry() {
  if (!ambOn || muted) return;
  const have = ['gull-1', 'gull-2'].filter(n => buf[n]);
  if (have.length) play(have[Math.floor(Math.random() * have.length)], 0.5);
}
function stopAmbient() {
  for (const a of Object.values(amb)) if (!a.paused) fade(a, 0, 800, () => a.pause());
}
export function setAmbient(on) { ambOn = on; localStorage.setItem('ca.amb', on ? '1' : '0'); if (on) startAmbient(); else stopAmbient(); }
// ---------- музыка игроков в партии: сначала заставка один раз, потом трек по кругу ----------
let nmUrl = null, nmIntro = null, nmLoop = null;
const nmVol = () => 0.45 * vol;
function nmPlay() {
  if (!nmUrl || muted || !musicOn) return;
  if (nmIntro && !nmIntro.done) { if (nmIntro.paused) nmIntro.play().catch(() => { }); return; }
  if (!nmLoop) { nmLoop = new Audio(nmUrl); nmLoop.loop = true; }
  nmLoop.volume = nmVol(); if (nmLoop.paused) nmLoop.play().catch(() => { });
}
/** url — трек, который теперь играет у всех (null — выключить). Новый трек обрывает старый. */
export function playTrack(url) {
  if (url === nmUrl) return;
  for (const a of [nmIntro, nmLoop]) if (a && !a.paused) fade(a, 0, 500, () => a.pause());
  nmIntro = null; nmLoop = null; nmUrl = url;
  if (!url) return;
  nmIntro = new Audio('/music/intro.mp3'); nmIntro.volume = Math.min(1, 0.6 * vol);
  const me = nmIntro; nmIntro.onended = () => { me.done = true; if (nmIntro === me) nmPlay(); };
  nmPlay();
}
export const normalMusic = on => { if (!on) playTrack(null); };
function nmPause() { for (const a of [nmIntro, nmLoop]) if (a) a.pause(); }
// ---------- настройки ----------
export const soundState = () => ({ vol, muted, musicOn, noVoices, ambOn });
export function setNoVoices(v) { noVoices = v; localStorage.setItem('ca.novoice', v ? '1' : '0'); }
export function setVolume(v) { vol = v; localStorage.setItem('ca.vol', v); if (master && !muted) master.gain.value = v; if (music && !music.paused) music.volume = 0.35 * v; if (nmLoop) nmLoop.volume = nmVol(); if (nmIntro) nmIntro.volume = Math.min(1, 0.6 * v); for (const [n, a] of Object.entries(amb)) if (!a.paused) a.volume = AMB_VOL[n] * v; }
export function setMuted(m) {
  muted = m; localStorage.setItem('ca.mute', m ? '1' : '0');
  if (master) master.gain.value = m ? 0 : vol;
  if (m && music) music.pause(); else if (!m) startMusic();
  if (m) nmPause(); else nmPlay();
  if (m) stopAmbient(); else startAmbient();
}
export function setMusic(on) { musicOn = on; localStorage.setItem('ca.music', on ? '1' : '0'); if (!on && music) music.pause(); else startMusic(); if (!on) nmPause(); else nmPlay(); }
/** Зацикленный звук из буфера (например, вертолёт): on — включить с плавным нарастанием, off — затухание. */
const loops = {};
export function loopSound(name, on, gain = 1) {
  if (!ctx) return;
  if (sfxOff) on = false;
  if (on) {
    if (loops[name] || !buf[name] || muted) return;
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[name]; s.loop = true;
    if (!/\.wav$/i.test(files[name] || '')) { s.loopStart = 0.06; s.loopEnd = Math.max(0.1, buf[name].duration - 0.06); }   // wav-петли бесшовные — крутим целиком
    g.gain.value = 0; g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.8);
    s.connect(g); g.connect(master); s.start();
    loops[name] = { s, g };
  } else if (loops[name]) {
    const { s, g } = loops[name]; delete loops[name];
    g.gain.cancelScheduledValues(ctx.currentTime); g.gain.setValueAtTime(g.gain.value, ctx.currentTime); g.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.2);
    setTimeout(() => { try { s.stop(); } catch { /* */ } }, 1300);
  }
}
