// Свои значки вместо эмодзи: единый линейный стиль, 24×24, цвет — от текста (currentColor), кое-где свой.
// Любой эмодзи из карты EMOJI, попавший на страницу (интерфейс, журнал ходов, чат, сообщения сервера), заменяется значком.
const S = (body, extra = '') => `<svg class="gsv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" ${extra}>${body}</svg>`;
const F = (body, color) => `<svg class="gsv" viewBox="0 0 24 24" fill="${color || 'currentColor'}" stroke="none">${body}</svg>`;
export const G = {
  skull: S('<path d="M12 3a7 7 0 0 0-7 7c0 2.4 1.2 4 2.5 5v3h9v-3c1.3-1 2.5-2.6 2.5-5a7 7 0 0 0-7-7z" fill="#ece6d6" fill-opacity=".9"/><circle cx="9.3" cy="11" r="1.7" fill="currentColor"/><circle cx="14.7" cy="11" r="1.7" fill="currentColor"/><path d="M12 13.5l-.8 1.6h1.6zM10 18v2.5M12 18v2.5M14 18v2.5"/>'),
  lock: S('<rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" fill-opacity=".25"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/><circle cx="12" cy="16" r="1.3" fill="currentColor"/>'),
  unlock: S('<rect x="5" y="11" width="14" height="10" rx="2" fill="currentColor" fill-opacity=".25"/><path d="M8 11V8a4 4 0 0 1 7.6-1.7"/><circle cx="12" cy="16" r="1.3" fill="currentColor"/>'),
  star: F('<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/>', '#ffd640'),
  check: S('<path d="M4.5 12.5l5 5 10-11"/>', 'stroke-width="2.6"'),
  close: S('<path d="M6 6l12 12M18 6L6 18"/>', 'stroke-width="2.6"'),
  play: F('<path d="M7 4.5v15l12-7.5z"/>'),
  back: F('<path d="M17 4.5v15L5 12z"/>'),
  pause: F('<rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/>'),
  first: F('<rect x="4" y="4.5" width="3" height="15" rx="1"/><path d="M20 4.5v15L8 12z"/>'),
  last: F('<rect x="17" y="4.5" width="3" height="15" rx="1"/><path d="M4 4.5v15L16 12z"/>'),
  hourglass: S('<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>'),
  music: S('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5" fill="currentColor"/><circle cx="17.5" cy="16" r="2.5" fill="currentColor"/>'),
  heli: S('<path d="M3 5h16M11 5v3"/><path d="M5 12a6 4 0 0 1 12 0v2H7a2 2 0 0 1-2-2z" fill="currentColor" fill-opacity=".3"/><path d="M17 12h4M21 10v4M8 18h8M10 14v4M14 14v4"/>'),
  fish: S('<path d="M3 12c3-4 9-5 13 0-4 5-10 4-13 0z" fill="currentColor" fill-opacity=".25"/><path d="M16 12l5-3v6z"/><circle cx="7.5" cy="11.5" r=".9" fill="currentColor"/>'),
  fuel: S('<rect x="4" y="4" width="10" height="16" rx="1.5"/><path d="M4 10h10M14 8l4 2v7a1.5 1.5 0 0 0 3 0V9l-3-3"/>'),
  lab: S('<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4a2 2 0 0 0 1.8-3l-5-9V3"/><path d="M7 15h10" /><circle cx="10" cy="18" r=".8" fill="currentColor"/><circle cx="14" cy="17" r=".8" fill="currentColor"/>'),
  zombie: S('<path d="M7 9a5 5 0 0 1 10 0v4a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z" fill="#7fae4a" fill-opacity=".85"/><circle cx="10" cy="10" r="1.2" fill="#e5332a" stroke="none"/><circle cx="14" cy="10.5" r="1" fill="#e5332a" stroke="none"/><path d="M10 14h4M9 16v5M15 16v5"/>'),
  fort: S('<path d="M4 21V9h3v3h3V9h4v3h3V9h3v12z" fill="currentColor" fill-opacity=".25"/><path d="M10 21v-4a2 2 0 0 1 4 0v4"/>'),
  plans: S('<path d="M5 19L19 5M10 5h9v9"/>', 'stroke-width="2.4"'),
  dice: S('<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>'),
  gear: S('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/><circle cx="12" cy="12" r="7"/>'),
  nest: S('<path d="M3 13c2 5 16 5 18 0" fill="currentColor" fill-opacity=".25"/><path d="M3 13c3 1 15 1 18 0M5 15l3-2M19 15l-3-2M9 17l2-3M15 17l-2-3"/><ellipse cx="12" cy="10" rx="3" ry="3.5" fill="currentColor" fill-opacity=".2"/>'),
  crate: S('<path d="M3 8l9-4 9 4v9l-9 4-9-4z" fill="currentColor" fill-opacity=".2"/><path d="M3 8l9 4 9-4M12 12v9"/>'),
  broom: S('<path d="M19 3l-7 9"/><path d="M12 12l-3-1-5 6 4 4 6-5z" fill="currentColor" fill-opacity=".3"/><path d="M7 15l3 3"/>'),
  leaf: S('<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z" fill="#5fae3a" fill-opacity=".6"/><path d="M5 19l9-9"/>'),
  fire: F('<path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-3-1-6 1-9z" fill="#ff7a1a"/><path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1.5 1-2.5 3-5z" fill="#ffd640"/>'),
  rocket: S('<path d="M12 2c4 3 5 8 4 13H8C7 10 8 5 12 2z" fill="currentColor" fill-opacity=".25"/><circle cx="12" cy="9" r="1.6"/><path d="M8 15l-3 3 3 1M16 15l3 3-3 1M10 18l2 4 2-4"/>'),
  log: S('<ellipse cx="18" cy="12" rx="3" ry="5"/><path d="M18 7H6a3 5 0 0 0 0 10h12"/><path d="M17 12h1"/>'),
  chain: S('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  crystal: S('<path d="M12 2l6 7-6 13-6-13z" fill="#e8d34a" fill-opacity=".55"/><path d="M6 9h12M12 2v20"/>'),
  crown: S('<path d="M3 8l4 4 5-7 5 7 4-4-2 11H5z" fill="#ffd640" fill-opacity=".5"/><path d="M5 19h14"/>'),
  medal: S('<path d="M8 2h8l-2 7h-4z" fill="currentColor" fill-opacity=".25"/><circle cx="12" cy="15" r="6" fill="#ffd640" fill-opacity=".45"/><path d="M12 12.5l.9 1.8 2 .3-1.4 1.4.3 2-1.8-1-1.8 1 .3-2-1.4-1.4 2-.3z" fill="currentColor"/>'),
  bag: S('<path d="M9 3h6l-2 4h-2z"/><path d="M11 7h2c4 2 7 6 7 10a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4c0-4 3-8 7-10z" fill="#ffd640" fill-opacity=".4"/><path d="M12 11v7M14 12.5h-3a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3h-3"/>'),
  pick: S('<path d="M4 8c5-5 11-5 16 0"/><path d="M12 5l-7 16"/>'),
  city: S('<path d="M3 21V10l5-3v14M8 21V4h8v17M16 21V9l5 2v10" fill="currentColor" fill-opacity=".2"/><path d="M11 8h2M11 12h2M11 16h2"/>'),
  boom: F('<path d="M12 1l2.2 5.6 5.4-3-2 5.8 5.4 1.6-5.2 2.6 3.2 4.9-5.7-.9L14 23l-2-5.3L10 23l-1.3-5.4-5.7.9 3.2-4.9L1 11l5.4-1.6-2-5.8 5.4 3z" fill="#ff7a1a"/><circle cx="12" cy="12" r="3.5" fill="#ffd640"/>'),
  portal: S('<path d="M12 12a2 2 0 1 1 2 2 4 4 0 0 1-6-2 6 6 0 0 1 8-6 8 8 0 0 1 2 11 10 10 0 0 1-14 2"/>'),
  car: S('<path d="M4 15l2-6h12l2 6v4H4z" fill="currentColor" fill-opacity=".25"/><path d="M4 15h16"/><circle cx="7.5" cy="19" r="1.8" fill="currentColor"/><circle cx="16.5" cy="19" r="1.8" fill="currentColor"/>'),
  sat: S('<rect x="9" y="9" width="6" height="6" rx="1" transform="rotate(45 12 12)"/><path d="M4 4l4 4M16 16l4 4"/><rect x="1.5" y="1.5" width="5" height="5" transform="rotate(45 4 4)" fill="currentColor" fill-opacity=".3"/><rect x="17.5" y="17.5" width="5" height="5" transform="rotate(45 20 20)" fill="currentColor" fill-opacity=".3"/>'),
  bomb: S('<circle cx="11" cy="14" r="7" fill="currentColor" fill-opacity=".3"/><path d="M15 9l3-3M18 6l1-2M20 7l2-1"/>'),
  wrench: S('<path d="M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z" fill="currentColor" fill-opacity=".25"/>'),
  plane: S('<path d="M12 2c1 0 1.5 1 1.5 2v6l8 4v2l-8-2v5l3 2v1l-4.5-1L7.5 22v-1l3-2v-5l-8 2v-2l8-4V4c0-1 .5-2 1.5-2z" fill="currentColor" fill-opacity=".3"/>'),
  bear: S('<circle cx="6" cy="6" r="2.5" fill="currentColor" fill-opacity=".3"/><circle cx="18" cy="6" r="2.5" fill="currentColor" fill-opacity=".3"/><circle cx="12" cy="13" r="7" fill="#8a5a2a" fill-opacity=".5"/><ellipse cx="12" cy="16" rx="3" ry="2"/><circle cx="9.5" cy="11.5" r=".8" fill="currentColor"/><circle cx="14.5" cy="11.5" r=".8" fill="currentColor"/>'),
  boar: S('<path d="M4 14c0-5 4-8 9-8s7 3 7 6l2 2-2 2H8l-2 3-1-3z" fill="#6a4a3a" fill-opacity=".55"/><path d="M18 14l2-3M7 7L5 4"/><circle cx="15" cy="11" r=".8" fill="currentColor"/>'),
  swords: S('<path d="M4 4l10 10M20 4L10 14M14 14l-2 2 3 3 2-2M10 14l2 2-3 3-2-2M17 17l3 3M7 17l-3 3"/>'),
  hammer: S('<path d="M14 4l6 6-3 3-6-6z" fill="currentColor" fill-opacity=".3"/><path d="M12 9L3 18a2 2 0 0 0 3 3l9-9"/>'),
  shield: S('<path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor" fill-opacity=".25"/><path d="M12 6v12"/>'),
  card: S('<rect x="5" y="3" width="14" height="18" rx="2" fill="currentColor" fill-opacity=".2"/><path d="M12 8l2.5 4-2.5 4-2.5-4z" fill="#e5332a" stroke="none"/>'),
  scream: S('<circle cx="12" cy="12" r="9" fill="#ffd640" fill-opacity=".4"/><ellipse cx="12" cy="16" rx="2" ry="3" fill="currentColor"/><path d="M8 9l1.5 1.5M16 9l-1.5 1.5"/>'),
  blood: F('<path d="M12 2c3 5 7 9 7 13a7 7 0 0 1-14 0c0-4 4-8 7-13z" fill="#c0262b"/>'),
  bow: S('<path d="M5 3c8 2 14 8 16 16"/><path d="M5 3l16 16M3 21l12-12M15 9l1-4M15 9l4-1"/>'),
  bird: S('<path d="M3 13c3-1 5-4 9-4 3 0 5 2 6 4l3 1-3 1c-1 3-4 5-8 5-4 0-6-3-7-7z" fill="currentColor" fill-opacity=".3"/><circle cx="15" cy="12" r=".8" fill="currentColor"/>'),
  coin: F('<circle cx="12" cy="12" r="9" fill="#e8b23a"/><circle cx="12" cy="12" r="6" fill="none" stroke="#a87914" stroke-width="1.6"/>'),
};
/** Эмодзи → значок. Шахматные символы и стрелки-текст не трогаем. */
export const EMOJI = {
  '💀': 'skull',
  '🔒': 'lock', '🔓': 'unlock', '★': 'star', '⭐': 'star', '✓': 'check', '✔': 'check', '✕': 'close', '✖': 'close', '❌': 'close', '▶': 'play', '◀': 'back', '⏸': 'pause', '⏮': 'first', '⏭': 'last', '⏳': 'hourglass',
  '🎵': 'music', '🎶': 'music', '🚁': 'heli', '🐟': 'fish', '⛽': 'fuel', '🔬': 'lab', '🧟': 'zombie', '🏰': 'fort', '➚': 'plans', '🎲': 'dice', '⚙': 'gear', '🪺': 'nest', '📦': 'crate', '🧹': 'broom', '🌿': 'leaf',
  '🔥': 'fire', '🚀': 'rocket', '🪵': 'log', '⛓': 'chain', '🜍': 'crystal', '👑': 'crown', '🏅': 'medal', '💰': 'bag', '⛏': 'pick', '🏙': 'city', '💥': 'boom', '🌀': 'portal', '🚗': 'car', '📡': 'sat', '💣': 'bomb',
  '🔧': 'wrench', '✈': 'plane', '🐻': 'bear', '🐗': 'boar', '⚔': 'swords', '⚒': 'hammer', '🛡': 'shield', '🃏': 'card', '😱': 'scream', '🩸': 'blood', '🏹': 'bow', '🐦': 'bird', '🪙': 'coin',
};
export const gi = name => `<i class="gi gi-${name}">${G[name] || ''}</i>`;
const RX = new RegExp(`(${Object.keys(EMOJI).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\uFE0F?`, 'gu');
/** Заменить эмодзи в строке HTML на значки. */
export const deEmoji = html => String(html).replace(RX, (m, e) => gi(EMOJI[e]));
const SKIP = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'OPTION', 'SELECT', 'TITLE', 'SVG']);
function fixText(node) {
  const t = node.nodeValue; RX.lastIndex = 0; if (!t || !RX.test(t)) return;
  const p = node.parentNode; if (!p || SKIP.has(p.nodeName.toUpperCase()) || p.closest?.('svg')) return;
  const span = document.createElement('span'); span.className = 'gtxt'; RX.lastIndex = 0;
  span.innerHTML = t.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(RX, (m, e) => gi(EMOJI[e]));
  p.replaceChild(span, node);
}
function walk(root) {
  if (root.nodeType === 3) return fixText(root);
  if (root.nodeType !== 1 || SKIP.has(root.nodeName.toUpperCase())) return;
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), list = [];
  for (let n = tw.nextNode(); n; n = tw.nextNode()) list.push(n);
  list.forEach(fixText);
}
/** Следить за страницей и заменять эмодзи, где бы они ни появились. */
export function watchEmoji() {
  walk(document.body);
  new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fixText(m.target); else m.addedNodes.forEach(walk); } })
    .observe(document.body, { childList: true, subtree: true, characterData: true });
}
