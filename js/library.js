// The two lists: openings grouped by first moves, and mating patterns.
import { OPENINGS, FAMILIES } from './data/openings.js';
import { MATES } from './data/mates.js';
import { h, diagram, stemFen } from './ui.js';
import { score } from './store.js';
import { getLine } from './lines.js';

let filter = { q: '', side: 'all' };

const pips = (kind, item) => {
  const s = item.lines.map(l => score(kind, item, l)), done = s.filter(x => x === 2).length;
  return h('span', { class: 'pips', role: 'img', 'aria-label': `${done} of ${item.lines.length} lines learned` }, s.map(x => h('i', { class: x === 2 ? 'full' : x ? 'half' : '' })));
};

const row = (kind, item, fen, sub) => h('a', { class: 'row', href: `#/${kind}/${item.id}` },
  diagram(fen), h('span', { class: 'row-text' }, h('strong', {}, item.name), item.alt && h('em', {}, item.alt), h('span', { class: 'moves' }, sub), pips(kind, item)),
  h('span', { class: 'pg' }, `p. ${item.page}`));

export function library(ctx, which) {
  ctx.chrome({ kind: 'list', tab: which });
  const root = h('div', { class: 'list scroll' });
  ctx.main.replaceChildren(root);
  const openings = which === 'openings';
  const kind = openings ? 'opening' : 'mate', items = openings ? OPENINGS : MATES;
  const lines = items.reduce((n, o) => n + o.lines.length, 0);
  const learned = items.reduce((n, o) => n + o.lines.filter(l => score(kind, o, l) === 2).length, 0);

  const head = h('div', { class: 'list-head' }, h('h1', {}, openings ? 'Openings' : 'Mates'),
    h('p', {}, openings ? `${items.length} openings, ${lines} lines. ` : `${items.length} patterns, ${lines} positions to solve. `,
      learned ? `You have learned ${learned}.` : openings ? 'Watch one, practice it until it sticks, then play it against the computer.' : 'See how each one works, then find it yourself.'));
  const body = h('div', { class: 'list-body' });
  root.append(head, body);

  if (!openings) {
    body.append(h('div', { class: 'rows' }, MATES.map(m => {
      const { plies } = getLine(m.lines[0]);
      return row('mate', m, plies.at(-1).fen, m.lines[0].fen || m.lines.length ? firstSentence(m.intro) : '');
    })));
    return { key: which };
  }

  const draw = () => {
    const q = filter.q.trim().toLowerCase();
    const hit = o => (filter.side === 'all' || o.side === filter.side)
      && (!q || `${o.name} ${o.alt || ''} ${o.eco} ${o.lines.map(l => l.name).join(' ')} ${o.stem} ${o.stem.replace(/\d+\. /g, '')}`.toLowerCase().includes(q));
    const groups = FAMILIES.map(f => [f, OPENINGS.filter(o => o.family === f.id && hit(o))]).filter(([, l]) => l.length);
    body.replaceChildren(...groups.map(([f, list]) => h('section', {}, h('h2', {}, f.name), h('div', { class: 'rows' }, list.map(o => row('opening', o, stemFen(o), o.stem))))));
    if (!groups.length) body.append(h('p', { class: 'empty' }, 'No opening matches that. Try a name like "Slav" or first moves like "d4 f5".'));
  };
  const search = h('input', { type: 'search', placeholder: 'Name or moves', 'aria-label': 'Search openings', value: filter.q, oninput: e => { filter.q = e.target.value; draw(); } });
  const sides = h('div', { class: 'seg', role: 'group', 'aria-label': 'Which side plays it' }, [['all', 'All'], ['w', 'As White'], ['b', 'As Black']].map(([v, l]) =>
    h('button', { type: 'button', 'aria-pressed': String(filter.side === v), onclick: e => { filter.side = v; for (const b of sides.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); draw(); } }, l)));
  head.append(h('div', { class: 'find' }, search, sides));
  draw();
  return { key: which };
}

const firstSentence = t => t.slice(0, t.indexOf('. ') + 1) || t;

