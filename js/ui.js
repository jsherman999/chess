// Tiny DOM helper and shared bits of interface.
import { readFen, sqXY } from './board.js';
import { getLine } from './lines.js';

export function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'html') el.innerHTML = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(c => c != null && c !== false));
  return el;
}

const I = {
  back: '<path d="M15 5l-7 7 7 7"/>', prev: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>',
  start: '<path d="M18 6l-6 6 6 6M11 6l-6 6 6 6"/>', play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  pause: '<path d="M8.5 6v12M15.5 6v12" stroke-width="3.2"/>', flip: '<path d="M7 4v14M7 18l-3-3M7 18l3-3M17 20V6M17 6l-3 3M17 6l3 3"/>',
  gear: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  undo: '<path d="M9 7L4.5 11.5 9 16M5 11.5h9a5 5 0 0 1 0 10h-2" transform="translate(0 -2)"/>',
  hint: '<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.5 10.900c.6.5.9 1.100.9 1.800h5.200c0-.7.3-1.300.9-1.800A6 6 0 0 0 12 3.5z"/>',
  flag: '<path d="M6 21V4M6 4.5h11l-2.5 4 2.5 4H6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
};
export const icon = name => h('span', { class: 'ic', 'aria-hidden': 'true', html: `<svg viewBox="0 0 24 24">${I[name]}</svg>` });

export const button = (label, props, ico) => h('button', { type: 'button', ...props }, ico && icon(ico), h('span', {}, label));
export const iconButton = (ico, label, props) => h('button', { type: 'button', 'aria-label': label, title: label, ...props, class: `ib ${props?.class || ''}` }, icon(ico));

// A static diagram for lists.
export function diagram(fen, flipped = false) {
  let s = '';
  for (const [sq, p] of readFen(fen)) {
    const [x, y] = sqXY(sq);
    s += `<use href="#pc-${p.type}" class="pc-${p.color}" x="${flipped ? 7 - x : x}" y="${flipped ? y : 7 - y}" width="1" height="1"/>`;
  }
  return h('span', { class: 'dia', 'aria-hidden': 'true', html: `<svg viewBox="0 0 8 8"><rect class="lt" width="8" height="8"/><path class="dk" d="${DARK}"/>${s}</svg>` });
}
let DARK = '';
for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) if ((x + y) % 2) DARK += `M${x} ${y}h1v1h-1z`;

export const sideName = c => (c === 'w' ? 'White' : 'Black');
export const plyLabel = p => `${p.num}${p.color === 'w' ? '.' : '...'} ${p.san}${p.nag}`;

// Scoresheet: numbered rows, White and Black columns.
export function scoresheet(plies, onPick) {
  const rows = [];
  for (const [i, p] of plies.entries()) {
    if (p.color === 'w' || !rows.length) rows.push({ n: p.num, cells: p.color === 'w' ? [] : [null] });
    rows.at(-1).cells.push([p, i]);
  }
  const buttons = [];
  const el = h('ol', { class: 'score', 'aria-label': 'Moves' }, rows.map(r => h('li', {}, h('b', {}, String(r.n)),
    [0, 1].map(c => {
      const cell = r.cells[c];
      if (!cell) return h('span', { class: 'none' }, c === 0 && r.cells[0] === null ? '...' : '');
      const [p, i] = cell;
      const b = h('button', { type: 'button', class: p.text ? 'noted' : '', onclick: () => onPick?.(i) }, p.san + p.nag);
      buttons[i] = b;
      return b;
    }))));
  let on = -1;
  return {
    el,
    mark(i) {
      buttons[on]?.removeAttribute('aria-current');
      on = i;
      buttons[i]?.setAttribute('aria-current', 'true');
    },
  };
}

// Keeps the explanation on screen when the sheet is short or has been scrolled.
export function showNote(note) {
  const sheet = note.closest('.sheet'), n = note.getBoundingClientRect(), s = sheet.getBoundingClientRect();
  if (n.top < s.top - 2 || n.bottom > s.bottom) sheet.scrollTop += note.parentElement.getBoundingClientRect().top - s.top;
}

export const stemFen = o => getLine(o.stemLine ??= { pgn: o.stem }).plies.at(-1).fen;
