// Фигуры нарисовал admin451 (public/pieces/*.png). Белые части перекрашиваются в цвет игрока.
export const PIECE_KEYS = ['king', 'knight', 'bishop', 'rook', 'queen', 'pawn'];
const ALL = ['king', 'queen', 'rook', 'bishop', 'knight', 'pawn', 'silo', 'aa', 'bag', 'farm', 'house', 'city', 'tower', 'bank', 'barracks', 'mine', 'boat', 'quarry', 'crate', 'mortar', 'layer', 'snail', 'lab', 'sat', 'turret', 'mg', 'wire', 'flamer', 'depot', 'forge', 'part', 'combine', 'pickup', 'tank', 'nest', 'pad'];
const IMG = {}, cache = new Map();
export function loadPieces() {
  return Promise.all(ALL.map(k => new Promise(r => { const i = new Image(); i.onload = () => { IMG[k] = i; r(); }; i.onerror = r; i.src = '/pieces/' + k + '.png'; })));
}
export function pieceURL(kind, color, gray = 0) {
  const key = kind + color + gray;
  let u = cache.get(key);
  if (u) return u;
  const img = IMG[kind]; if (!img) return '';
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0, 128, 128);
  x.globalCompositeOperation = 'multiply'; x.fillStyle = color; x.fillRect(0, 0, 128, 128);
  x.globalCompositeOperation = 'destination-in'; x.drawImage(img, 0, 0, 128, 128);
  u = c.toDataURL(); cache.set(key, u);
  return u;
}
export const pieceSVG = (kind, color) => `<img class="pz" draggable="false" alt="" src="${pieceURL(kind, color)}">`;

/** Значки уровня пешки (нарисовал admin451, public/badges). */
export const BADGES = [
  { color: '#f7c045' }, { color: '#96bc4b' }, { color: '#1bada6' }, { color: '#1bada6' },
];
export const badgeSVG = level => `<img class="pz" draggable="false" alt="" src="/badges/lvl${level}.png">`;

export const ICON = {
  brick: '<img class="coin" src="/coin.png" alt="" draggable="false">',
  heart: '<svg viewBox="0 0 32 32"><path d="M16 28C5 20.5 3.2 13.2 6.2 9.2c2.4-3.2 7.2-3 9.8 1.2 2.6-4.2 7.4-4.4 9.8-1.2 3 4 1.2 11.3-9.8 18.8z" fill="#e5484d" stroke="#7a1a1f" stroke-width="2"/></svg>',
  heartEmpty: '<svg viewBox="0 0 32 32"><path d="M16 28C5 20.5 3.2 13.2 6.2 9.2c2.4-3.2 7.2-3 9.8 1.2 2.6-4.2 7.4-4.4 9.8-1.2 3 4 1.2 11.3-9.8 18.8z" fill="#3c3a37" stroke="#5a5753" stroke-width="2"/></svg>',
  clock: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 9v7l5 3" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/></svg>',
  shoot: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="11" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="16" cy="16" r="3.5" fill="currentColor"/><path d="M16 1v7M16 24v7M1 16h7M24 16h7" stroke="currentColor" stroke-width="3"/></svg>',
  pawn: '<svg viewBox="0 0 100 100"><g fill="currentColor"><circle cx="50" cy="27" r="13"/><path d="M37 45c4-4 22-4 26 0l-2 6H39z"/><path d="M40 51h20c0 12 6 20 13 29H27c7-9 13-17 13-29z"/><path d="M22 80h56a4 4 0 0 1 4 4v5a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3v-5a4 4 0 0 1 4-4z"/></g></svg>',
  up: '<svg viewBox="0 0 32 32"><path d="M16 4 4 17h8v11h8V17h8z" fill="currentColor"/></svg>',
  skip: '<svg viewBox="0 0 32 32"><path d="M6 6l12 10L6 26zM20 6h5v20h-5z" fill="currentColor"/></svg>',
  flag: '<svg viewBox="0 0 32 32"><path d="M7 29V4" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M8 5h17l-4 6 4 6H8z" fill="currentColor"/></svg>',
  sound: '<svg viewBox="0 0 32 32"><path d="M5 12h6l7-6v20l-7-6H5z" fill="currentColor"/><path d="M22 11c2 3 2 7 0 10M25 8c4 5 4 11 0 16" stroke="currentColor" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 32 32"><path d="M5 12h6l7-6v20l-7-6H5z" fill="currentColor"/><path d="M22 12l7 8M29 12l-7 8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>',
  trophy: '<svg viewBox="0 0 32 32"><path d="M9 4h14v7a7 7 0 0 1-14 0z" fill="#f7c631" stroke="#8a6200" stroke-width="2"/><path d="M9 7H4c0 5 2 7 5 7M23 7h5c0 5-2 7-5 7" fill="none" stroke="#8a6200" stroke-width="2"/><path d="M16 18v5M12 23h8v5h-8z" fill="#f7c631" stroke="#8a6200" stroke-width="2"/></svg>',
  crown: '<svg viewBox="0 0 32 32"><path d="M4 24 6 9l6 7 4-9 4 9 6-7 2 15z" fill="#f7c631" stroke="#8a6200" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  copy: '<svg viewBox="0 0 32 32"><rect x="10" y="10" width="17" height="17" rx="3" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M6 21V7a2 2 0 0 1 2-2h13" fill="none" stroke="currentColor" stroke-width="2.6"/></svg>',
  bot: '<svg viewBox="0 0 32 32"><rect x="6" y="10" width="20" height="16" rx="4" fill="currentColor"/><circle cx="12" cy="18" r="2.4" fill="#262421"/><circle cx="20" cy="18" r="2.4" fill="#262421"/><path d="M16 4v6" stroke="currentColor" stroke-width="2.4"/><circle cx="16" cy="4" r="2" fill="currentColor"/></svg>',
  chat: '<svg viewBox="0 0 32 32"><path d="M5 6h22v15H13l-6 5v-5H5z" fill="currentColor"/></svg>',
  users: '<svg viewBox="0 0 32 32"><circle cx="12" cy="11" r="5" fill="currentColor"/><path d="M3 27c0-6 4-9 9-9s9 3 9 9z" fill="currentColor"/><circle cx="23" cy="12" r="4" fill="currentColor" opacity=".7"/><path d="M22 19c4 0 7 3 7 8h-6" fill="currentColor" opacity=".7"/></svg>',
  book: '<svg viewBox="0 0 32 32"><path d="M5 6c4-1 8-1 11 2 3-3 7-3 11-2v20c-4-1-8-1-11 2-3-3-7-3-11-2z" fill="currentColor"/><path d="M16 8v20" stroke="#262421" stroke-width="1.6"/></svg>',
  board: '<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="2" fill="currentColor" opacity=".35"/><path d="M4 4h6v6H4zM16 4h6v6h-6zM10 10h6v6h-6zM22 10h6v6h-6zM4 16h6v6H4zM16 16h6v6h-6zM10 22h6v6h-6zM22 22h6v6h-6z" fill="currentColor"/></svg>',
};
