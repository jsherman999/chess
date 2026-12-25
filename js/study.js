// One opening or mating pattern: watch it, practice it, then take it to a real game.
import { Chess } from '../vendor/chess.js';
import { OPENINGS } from './data/openings.js';
import { MATES } from './data/mates.js';
import { getLine, posKey } from './lines.js';
import { book } from './book.js';
import { readFen, FILES } from './board.js';
import { h, button, iconButton, scoresheet, plyLabel, sideName, showNote } from './ui.js';
import { record, score } from './store.js';
import { playMove } from './sound.js';

export function kingInCheck(fen, san) {
  if (!/[+#]/.test(san || '')) return null;
  const c = fen.split(' ')[1];
  for (const [sq, p] of readFen(fen)) if (p.type === 'k' && p.color === c) return sq;
  return null;
}

// For a finished mate: which flight squares are covered, and which the king's own pieces block.
export function explainMate(fen) {
  const g = new Chess(fen), me = g.turn(), foe = me === 'w' ? 'b' : 'w';
  const king = [...readFen(fen)].find(([, p]) => p.type === 'k' && p.color === me)[0];
  const board = new Chess(fen, { skipValidation: true });
  board.remove(king);
  const cover = [], x = FILES.indexOf(king[0]), y = +king[1];
  for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
    if (!dx && !dy) continue;
    const sq = (FILES[x + dx] || '') + (y + dy);
    if (!/^[a-h][1-8]$/.test(sq)) continue;
    const own = g.get(sq)?.color === me;
    if (own) cover.push({ sq, kind: 'own' });
    else if (board.isAttacked(sq, foe)) cover.push({ sq, kind: 'hit' });
  }
  return cover;
}

export function study(ctx, kind, id, lineId, params) {
  const list = kind === 'mate' ? MATES : OPENINGS;
  const item = list.find(o => o.id === id);
  if (!item) return null;
  const line = item.lines.find(l => l.id === lineId) || item.lines[0];
  const mate = kind === 'mate';
  const { start, plies } = getLine(line);
  const n = plies.length;
  const { board } = ctx;
  let side = params.get('side') || line.you || (mate ? start.split(' ')[1] : item.side);
  let mode = params.get('mode') === 'practice' ? 'practice' : params.get('mode') === 'watch' ? 'watch' : mate && line.name.startsWith('Your turn') ? 'practice' : 'watch';
  let at = 0, timer = 0, auto = false, gone = false;

  ctx.chrome({ kind: 'study', tab: mate ? 'mates' : 'openings', heading: item.name, backTo: mate ? '#/mates' : '#/openings' });

  // Layout
  const note = h('div', { class: 'note', 'aria-live': 'polite' });
  const pick = h('select', { 'aria-label': 'Line', onchange: e => ctx.go(`#/${kind}/${item.id}/${e.target.value}?mode=${mode}`) },
    item.lines.map(l => h('option', { value: l.id, selected: l === line }, (score(kind, item, l) === 2 ? '\u2713 ' : '') + l.name)));
  const modes = h('div', { class: 'seg modes', role: 'group', 'aria-label': 'Mode' },
    h('button', { type: 'button', 'data-v': 'watch', onclick: () => setMode('watch') }, 'Watch'),
    h('button', { type: 'button', 'data-v': 'practice', onclick: () => setMode('practice') }, mate ? 'Solve' : 'Practice'),
    !mate && h('button', { type: 'button', onclick: () => ctx.go(playLink()) }, 'Play'));
  const sheetMoves = scoresheet(plies, i => { if (mode === 'watch') { stopAuto(); show(i + 1); } });
  const transport = h('div', { class: 'transport' });
  const root = h('div', { class: 'study' },
    h('div', { class: 'stage' }, ctx.boardHost), transport,
    h('div', { class: 'sheet scroll' },
      h('div', { class: 'sheet-head' }, h('h1', {}, item.name), h('p', { class: 'meta' }, item.alt && h('span', {}, item.alt), h('span', {}, `Page ${item.page} in the book`), item.eco && h('span', {}, `ECO ${item.eco}`))),
      h('div', { class: 'picker' }, h('span', { class: 'select' }, pick), modes),
      h('div', { class: 'lesson' }, note, sheetMoves.el), about()));
  ctx.main.replaceChildren(root);

  function about() {
    const ul = l => h('ul', {}, l.map(t => h('li', {}, t)));
    if (mate) return h('div', { class: 'ideas' }, h('h2', {}, 'How it works'), h('p', {}, item.intro), h('h2', {}, 'When to look for it'), h('p', {}, item.see));
    return h('div', { class: 'ideas' }, h('h2', {}, 'About this opening'), h('p', {}, item.intro),
      h('h2', {}, 'What White wants'), ul(item.white), h('h2', {}, 'What Black wants'), ul(item.black),
      h('h2', {}, 'If you remember one thing'), h('p', { class: 'key' }, item.key));
  }
  // A line that ends in mate leaves nothing to play, so start that opening from move one.
  const ended = /#/.test(plies[n - 1].san);
  const playLink = () => (ended ? `#/play?opening=${item.id}&side=${side}` : `#/play?from=${item.id}/${line.id}&side=${side}`);
  const later = (ms, f) => { clearTimeout(timer); timer = setTimeout(() => !gone && f(), ms); };
  const say = (head, text, ...more) => {
    note.replaceChildren(...[head && h('p', { class: 'move' }, head), text && h('p', { class: 'say' }, text), ...more].filter(Boolean));
    if (at) showNote(note);
  };

  function draw(i, animate = true, marks = {}) {
    const back = i < at && at - i === 1 ? plies[i] : null;
    const p = plies[i - 1];
    at = i;
    board.setPosition(p ? p.fen : start, { move: p ? { from: p.from, to: p.to } : null, undo: back, animate, check: p && kingInCheck(p.fen, p.san) });
    board.setMarks(marks);
    sheetMoves.mark(i - 1);
    if (mode === 'practice') sheetMoves.el.querySelectorAll('button').forEach((b, j) => b.classList.toggle('hid', j >= i));
  }

  // Watch
  function show(i, animate = true) {
    i = Math.max(0, Math.min(n, i));
    const forward = i === at + 1, p = plies[i - 1], end = i === n;
    const mated = end && ended;
    draw(i, animate, mated ? { cover: explainMate(p.fen) } : p || {});
    if (forward) playMove(p);
    const turn = (p ? p.fen : start).split(' ')[1];
    if (!i) say(line.lead ? `${sideName(turn)} to move` : line.name, line.lead || item.intro);
    else say(plyLabel(p), p.text || (end ? '' : null), mated && h('p', { class: 'legend' }, h('span', { class: 'k hit' }, 'Covered'), h('span', { class: 'k own' }, 'Blocked by its own pieces')), end && nextSteps());
    paintTransport();
  }
  function nextSteps() {
    const k = item.lines.indexOf(line), next = item.lines[k + 1];
    return h('div', { class: 'cta' },
      mode === 'watch' ? button(mate ? 'Solve it yourself' : 'Practice this line', { class: 'btn main', onclick: () => setMode('practice') })
        : !mate && button(ended ? 'Play this opening' : 'Play on from here', { class: 'btn main', onclick: () => ctx.go(playLink()) }),
      next ? h('a', { class: `btn ${mate && mode === 'practice' ? 'main' : ''}`, href: `#/${kind}/${item.id}/${next.id}?mode=${mode}` }, `Next: ${next.name}`)
        : nextItem() && h('a', { class: `btn ${mate && mode === 'practice' ? 'main' : ''}`, href: `#/${kind}/${nextItem().id}` }, `Next: ${nextItem().name}`));
  }
  const nextItem = () => list[list.indexOf(item) + 1];

  function runAuto() {
    if (!auto) return;
    if (at >= n) { stopAuto(); return; }
    show(at + 1);
    const p = plies[at - 1];
    later(1050 + Math.min(p.text.length * 48, 7500), runAuto);
  }
  function stopAuto() { if (auto) { auto = false; clearTimeout(timer); paintTransport(); } }

  // Practice
  let misses = 0, helped = false, wrongHere = 0, hintStep = 0;
  function begin() {
    clearTimeout(timer);
    misses = wrongHere = hintStep = 0; helped = false;
    board.setFlipped(side === 'b');
    draw(0);
    paintTransport();
    if (line.lead) say(`Your move, as ${sideName(side)}`, line.lead);
    else say(`You are ${sideName(side)}`, `Play the moves of "${line.name}". The other side answers for you.`);
    advance(true);
  }
  function advance(first) {
    if (at >= n) { finish(); return; }
    const p = plies[at];
    if (p.color !== side) {
      later(first ? 700 : 620, () => { draw(at + 1); playMove(p); if (p.text && at < n) say(`${plyLabel(p)}. Your move.`, p.text); else if (at < n) say('Your move', lastWords()); advance(); });
      return;
    }
    wrongHere = 0; hintStep = 0;
    board.allow(new Chess(p.before).moves({ verbose: true }));
  }
  const lastWords = () => { for (let i = at - 1; i >= Math.max(0, at - 2); i--) if (plies[i].text) return plies[i].text; return ''; };
  function tried({ from, to, promotion }) {
    const p = plies[at];
    if (from === p.from && to === p.to && (promotion || '') === (p.promotion || '')) {
      draw(at + 1); playMove(p);
      say(plyLabel(p), p.text || 'Right.');
      if (at < n) advance(); else later(350, finish);
      return;
    }
    const g = new Chess(p.before), m = g.move({ from, to, promotion });
    if (g.isCheckmate()) {
      board.setPosition(g.fen(), { move: m, check: kingInCheck(g.fen(), m.san) }); playMove(m);
      say(m.san, 'That is checkmate too. Well found. The pattern in the book ends a different way, so have a look at that one as well.', nextSteps());
      return;
    }
    misses++; wrongHere++;
    const known = mate ? [] : (book().get(posKey(p.before)) || []).filter(b => b.san === m.san && !b.bad && b.line !== line);
    const here = known.filter(b => b.opening === item), names = new Set(known.map(b => b.opening.name));
    board.setPosition(p.before, { move: at ? { from: plies[at - 1].from, to: plies[at - 1].to } : null, check: at ? kingInCheck(p.before, plies[at - 1].san) : null });
    board.allow(new Chess(p.before).moves({ verbose: true }));
    const why = mate ? `${m.san} lets the king off the hook. Look for something more forcing.`
      : here.length ? `${m.san} belongs to "${here[0].line.name}". This line goes a different way.`
        : names.size === 1 ? `${m.san} is a real move, but it leads to the ${[...names][0]}.`
          : names.size ? `${m.san} is a real move, but it leads to a different opening.` : `${m.san} is not the move in this line.`;
    if (wrongHere >= 2) { hintStep = 2; board.setMarks({ arrows: [{ from: p.from, to: p.to, kind: 'hint' }] }); }
    say('Not that one', wrongHere >= 2 ? `${why} The arrow shows it.` : why);
  }
  function hint() {
    if (at >= n || plies[at].color !== side) return;
    const p = plies[at];
    helped = true; hintStep++;
    board.setMarks(hintStep === 1 ? { squares: [p.from] } : { arrows: [{ from: p.from, to: p.to, kind: 'hint' }] });
    say(hintStep === 1 ? 'Look at this piece' : `The move is ${p.san}`, lastWords());
  }
  function finish() {
    if (gone) return;
    const clean = !misses && !helped, last = plies[n - 1];
    record(kind, item, line, clean ? 2 : 1);
    pick.options[item.lines.indexOf(line)].textContent = (score(kind, item, line) === 2 ? '\u2713 ' : '') + line.name;
    if (ended) board.setMarks({ cover: explainMate(last.fen) });
    say(clean ? 'Learned. No mistakes.' : misses ? `Finished, with ${misses} wrong ${misses === 1 ? 'try' : 'tries'}` : 'Finished, with a hint',
      clean ? last.text : `Do it once without help and it counts as learned. ${last.text}`,
      h('div', { class: 'again' }, button('Do it again', { class: 'btn', onclick: begin })), nextSteps());
  }

  function setMode(m) {
    stopAuto(); clearTimeout(timer);
    mode = m;
    root.dataset.mode = m;
    for (const b of modes.children) if (b.dataset?.v) b.setAttribute('aria-pressed', String(b.dataset.v === m));
    sheetMoves.el.querySelectorAll('button').forEach(b => b.classList.remove('hid'));
    board.onMove = m === 'practice' ? tried : null;
    if (m === 'practice') begin(); else { board.setFlipped(side === 'b'); show(0); }
  }

  function paintTransport() {
    if (mode === 'watch') {
      transport.replaceChildren(
        iconButton('start', 'Back to the start', { disabled: !at, onclick: () => { stopAuto(); show(0); } }),
        iconButton('prev', 'Previous move', { disabled: !at, onclick: () => { stopAuto(); show(at - 1); } }),
        iconButton('next', 'Next move', { class: 'big', disabled: at === n, onclick: () => { stopAuto(); show(at + 1); } }),
        iconButton(auto ? 'pause' : 'play', auto ? 'Pause' : 'Play the line for me', { onclick: () => { if (auto) stopAuto(); else { auto = true; if (at >= n) show(0); paintTransport(); later(at ? 250 : 900, runAuto); } } }),
        iconButton('flip', 'Turn the board around', { onclick: () => board.setFlipped(!board.flipped) }));
    } else {
      transport.replaceChildren(
        button('Restart', { class: 'tb', onclick: begin }, 'start'),
        button('Hint', { class: 'tb', onclick: hint }, 'hint'),
        mate ? button('Turn board', { class: 'tb', onclick: () => board.setFlipped(!board.flipped) }, 'flip')
          : button(`Be ${sideName(side === 'w' ? 'b' : 'w')}`, { class: 'tb', onclick: () => { side = side === 'w' ? 'b' : 'w'; begin(); } }, 'flip'));
    }
  }

  setMode(mode);

  return {
    leave() { gone = true; clearTimeout(timer); board.onMove = null; },
    key_(e) {
      if (mode === 'watch') {
        if (e.key === 'ArrowRight') { stopAuto(); if (at < n) show(at + 1); } else if (e.key === 'ArrowLeft') { stopAuto(); if (at) show(at - 1); } else if (e.key === 'Home') show(0); else if (e.key === 'End') show(n); else if (e.key !== 'f') return;
      }
      if (e.key === 'f') board.setFlipped(!board.flipped);
      else if (mode !== 'watch') return;
      e.preventDefault();
    },
  };
}
