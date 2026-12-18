// Звуки из файлов в /sounds (список отдаёт сервер). Синтеза нет.
const buf = {};
let ctx = null, master = null, vol = +(localStorage.getItem('ca.vol') ?? 0.8), muted = localStorage.getItem('ca.mute') === '1';
let noVoices = localStorage.getItem('ca.novoice') === '1';
let musicOn = localStorage.getItem('ca.music') !== '0', music = null, musicWanted = false;
const files = {};

export async function initSound() {
  try { const list = await (await fetch('/api/sounds')).json(); for (const f of list) files[f.replace(/\.(mp3|wav|ogg)$/i, '')] = '/sounds/' + f; } catch { /* */ }
  const unlock = () => { ensureCtx(); if (musicWanted) startMusic(); };
  addEventListener('pointerdown', unlock); addEventListener('keydown', unlock);
}
function ensureCtx() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = muted ? 0 : vol; master.connect(ctx.destination);
  for (const [name, url] of Object.entries(files)) if (name !== 'menu-music') fetch(url).then(r => r.arrayBuffer()).then(b => ctx.decodeAudioData(b)).then(d => { buf[name] = d; }).catch(() => { });
}
export function play(name, gain = 1) {
  if (!ctx || muted || !buf[name]) return;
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
// ---------- настройки ----------
export const soundState = () => ({ vol, muted, musicOn, noVoices });
export function setNoVoices(v) { noVoices = v; localStorage.setItem('ca.novoice', v ? '1' : '0'); }
export function setVolume(v) { vol = v; localStorage.setItem('ca.vol', v); if (master && !muted) master.gain.value = v; if (music && !music.paused) music.volume = 0.35 * v; }
export function setMuted(m) {
  muted = m; localStorage.setItem('ca.mute', m ? '1' : '0');
  if (master) master.gain.value = m ? 0 : vol;
  if (m && music) music.pause(); else if (!m) startMusic();
}
export function setMusic(on) { musicOn = on; localStorage.setItem('ca.music', on ? '1' : '0'); if (!on && music) music.pause(); else startMusic(); }
