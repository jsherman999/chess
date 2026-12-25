import { installSprites } from './pieces2d.js';
import { Board } from './board.js';
import { setTheme, THEMES } from './themes.js';
import { h, iconButton, button } from './ui.js';
import { get, set } from './store.js';
import { library } from './library.js';
import { study } from './study.js';
import { play } from './play.js';

installSprites();
const app = document.getElementById('app');

function applyLook() {
  const look = get('look');
  if (look === 'auto') delete document.documentElement.dataset.look; else document.documentElement.dataset.look = look;
}
applyLook();
setTheme(get('theme'));

// One board for the whole app; pages borrow it.
const boardHost = h('div', { class: 'board' });
const board = new Board(boardHost, {
  mode: get('mode'),
  onModeError: () => { paintToggle(); toast('This browser could not start the 3D board, so you are on the 2D one.'); },
});

const toggle = h('div', { class: 'seg dims', role: 'group', 'aria-label': 'Board view' },
  ['2d', '3d'].map(m => h('button', { type: 'button', 'data-m': m, onclick: () => { set('mode', m); board.setMode(m); paintToggle(); } }, m.toUpperCase())));
function paintToggle() { for (const b of toggle.children) b.setAttribute('aria-pressed', String(b.dataset.m === board.mode)); }
paintToggle();

const tilt = button('From above', { class: 'tilt', onclick: () => {
  const v = board.view; if (!v.home) return;
  const top = tilt.dataset.top !== '1';
  tilt.dataset.top = top ? '1' : '';
  tilt.lastChild.textContent = top ? 'From the seat' : 'From above';
  v.home(true, top ? 0.02 : undefined);
} });
boardHost.append(tilt);

const back = h('a', { class: 'ib back', href: '#/openings', 'aria-label': 'Back to the list' });
back.append(iconButton('back', 'Back').firstChild);
const title = h('span', { class: 'where' });
const nav = h('nav', { class: 'tabs', 'aria-label': 'Sections' }, [['openings', 'Openings'], ['mates', 'Mates'], ['play', 'Play']].map(([id, name]) => h('a', { href: `#/${id}`, 'data-tab': id }, name)));
const bar = h('header', { class: 'bar' }, back, h('a', { class: 'brand', href: '#/openings' }, 'Book Moves'), title, nav, h('div', { class: 'tools' }, toggle, iconButton('gear', 'Settings', { onclick: openSettings })));
const main = h('main', { id: 'main' });
app.replaceChildren(bar, main);

let toastTimer;
function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = h('p', { class: 'toast', role: 'status' }, text);
  document.body.append(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.remove(), 4200);
}

function openSettings() {
  const radio = (name, value, label, key, apply, extra) => h('label', { class: `opt ${extra ? 'pic' : ''}` },
    h('input', { type: 'radio', name, value, checked: get(key) === value, onchange: () => { set(key, value); apply(); } }), extra, h('span', {}, label));
  const swatch = t => h('span', { class: 'swatch', html: `<svg viewBox="0 0 2 2"><rect width="2" height="2" fill="${t.css.light}"/><path d="M1 0h1v1H1zM0 1h1v1H0z" fill="${t.css.dark}"/></svg>` });
  const d = h('dialog', { class: 'settings', 'aria-labelledby': 'set-h' },
    h('div', { class: 'set-top' }, h('h2', { id: 'set-h' }, 'Settings'), iconButton('close', 'Close', { onclick: () => d.close() })),
    h('fieldset', {}, h('legend', {}, 'Board'), h('div', { class: 'opts' }, Object.entries(THEMES).map(([id, t]) => radio('theme', id, t.name, 'theme', () => setTheme(id), swatch(t))))),
    h('fieldset', {}, h('legend', {}, 'Page'), h('div', { class: 'opts' }, [['auto', 'Match device'], ['light', 'Light'], ['dark', 'Dark']].map(([v, l]) => radio('look', v, l, 'look', applyLook)))),
    h('label', { class: 'switch' }, h('input', { type: 'checkbox', checked: get('sound'), onchange: e => set('sound', e.target.checked) }), h('span', {}, 'Piece sounds')),
    button('Clear my progress', { class: 'btn quiet', onclick: e => {
      const b = e.currentTarget;
      if (b.dataset.sure) { set('progress', {}); d.close(); route(); toast('Progress cleared.'); } else { b.dataset.sure = 1; b.lastChild.textContent = 'Tap again to clear it for good'; }
    } }));
  d.addEventListener('close', () => d.remove());
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  document.body.append(d);
  d.showModal();
}

let page;
const scrollMemory = {};
function route() {
  const [path, query = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [section = 'openings', id, line] = path.split('/').map(decodeURIComponent);
  const params = new URLSearchParams(query);
  if (page?.key) scrollMemory[page.key] = main.querySelector('.scroll')?.scrollTop;
  page?.leave?.();
  board.onMove = null;
  board.setMarks();
  const ctx = {
    main, board, boardHost, toast,
    go: to => { location.hash = to; },
    chrome({ kind, tab, heading = '', backTo = '#/openings' }) {
      document.body.dataset.page = kind;
      title.textContent = heading;
      back.href = backTo;
      for (const a of nav.children) { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); }
      document.title = heading ? `${heading} | Book Moves` : 'Book Moves: chess openings and mates';
    },
  };
  if (section === 'opening' || section === 'mate') page = study(ctx, section, id, line, params);
  else if (section === 'play') page = play(ctx, params);
  else page = library(ctx, section === 'mates' ? 'mates' : 'openings');
  if (!page) { location.replace('#/openings'); return; }
  const s = main.querySelector('.scroll');
  if (s && page.key && scrollMemory[page.key]) s.scrollTop = scrollMemory[page.key];
}
addEventListener('hashchange', route);
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || document.querySelector('dialog[open]')) return;
  page?.key_?.(e);
});
route();
