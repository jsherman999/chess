// A game against the computer, from move one or from the end of an opening line.
import { Chess } from '../vendor/chess.js';
import { OPENINGS, FAMILIES } from './data/openings.js';
import { getLine } from './lines.js';
import { bookMoves, nameOpening } from './book.js';
import { engine, LEVELS } from './engine.js';
import { kingInCheck } from './study.js';
import { h, button, iconButton, scoresheet, showNote } from './ui.js';
import { get, set } from './store.js';
import { playMove } from './sound.js';

const START = new Chess().fen();
const uci = m => m.from + m.to + (m.promotion || '');
const cap = s => Math.max(-1500, Math.min(1500, s ?? 0));

export function play(ctx, params) {
  const { board } = ctx;
  let game, cfg, view, pre, gone = false, thinking = false, asking = false, token = 0, timer;

  const note = h('div', { class: 'note', 'aria-live': 'polite' });
  const moves = h('div', { class: 'moves-slot' });
  const extra = h('div', { class: 'extra' });
  const transport = h('div', { class: 'transport' });
  const sheet = h('div', { class: 'sheet scroll' });
  const root = h('div', { class: 'study playing' }, h('div', { class: 'stage' }, ctx.boardHost), transport, sheet);
  ctx.main.replaceChildren(root);

  // Choosing a game
  function setup(prev = {}) {
    token++; engine.stop(); clearTimeout(timer);
    game = null;
    ctx.chrome({ kind: 'setup', tab: 'play' });
    board.onMove = null;
    board.setFlipped(false);
    board.setPosition(START); board.setMarks();
    let side = prev.side || 'w', level = get('level');
    const seg = (label, opts, cur, on) => {
      const g = h('div', { class: 'seg', role: 'group', 'aria-label': label }, opts.map(([v, l]) => h('button', { type: 'button', 'aria-pressed': String(v === cur), onclick: e => { for (const b of g.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); on(v); } }, l)));
      return g;
    };
    const lvName = h('output', { for: 'lv' }), lvNote = h('p', { class: 'hint' });
    const lv = h('input', { type: 'range', id: 'lv', min: '0', max: String(LEVELS.length - 1), step: '1', value: String(level), oninput: () => { level = +lv.value; paint(); } });
    const paint = () => { lvName.textContent = LEVELS[level].name; lvNote.textContent = LEVELS[level].note; lv.setAttribute('aria-valuetext', LEVELS[level].name); };
    paint();
    const opening = h('select', { id: 'op' }, h('option', { value: '' }, 'Anything'), FAMILIES.map(f => h('optgroup', { label: f.name }, OPENINGS.filter(o => o.family === f.id).map(o => h('option', { value: o.id, selected: prev.opening === o.id }, o.name)))));
    const coach = h('input', { type: 'checkbox', checked: get('coach') });
    const sides = seg('Your side', [['w', 'White'], ['b', 'Black'], ['r', 'Surprise me']], side, v => { side = v; board.setFlipped(v === 'b'); });
    opening.onchange = () => { const o = OPENINGS.find(x => x.id === opening.value); if (o) sides.children[o.side === 'w' ? 0 : 1].click(); };
    transport.replaceChildren();
    sheet.replaceChildren(h('form', { class: 'setup', onsubmit: e => {
      e.preventDefault();
      set('level', level); set('coach', coach.checked);
      begin({ side: side === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : side, level, coach: coach.checked, opening: opening.value, moves: [] });
    } },
    h('h1', {}, 'Play the computer'),
    h('div', { class: 'field' }, h('span', { class: 'lab' }, 'Your side'), sides),
    h('div', { class: 'field' }, h('label', { class: 'lab', for: 'lv' }, 'Strength ', lvName), lv, lvNote),
    h('div', { class: 'field' }, h('label', { class: 'lab', for: 'op' }, 'Opening'), h('span', { class: 'select' }, opening), h('p', { class: 'hint' }, 'Pick one and the computer steers toward it for as long as you do.')),
    h('label', { class: 'switch' }, coach, h('span', {}, 'Warn me when I blunder')),
    h('button', { class: 'btn main wide', type: 'submit' }, 'Start game')));
    if (prev.side === 'b') sides.children[1].click();
  }

  // The game
  function begin(c) {
    token++; engine.stop();
    cfg = { ...c, over: null };
    ctx.chrome({ kind: 'study', tab: 'play', heading: `You vs ${LEVELS[cfg.level].name}`, backTo: '#/openings' });
    game = new Chess();
    for (const m of c.moves) game.move({ from: m.slice(0, 2), to: m.slice(2, 4), promotion: m[4] });
    cfg.head = c.head ?? c.moves.length;       // moves given by the opening line, never taken back
    asking = false;
    board.onMove = userMove;
    board.setFlipped(cfg.side === 'b');
    sheet.replaceChildren(h('div', { class: 'sheet-head' }, h('h1', {}, `You against ${LEVELS[cfg.level].name}`)), h('div', { class: 'lesson' }, note, extra, moves));
    engine.load().catch(() => { if (!gone && game) fail(); });
    sync(false);
  }
  const list = () => game.history({ verbose: true });
  const save = () => set('game', { side: cfg.side, level: cfg.level, coach: cfg.coach, opening: cfg.opening, line: cfg.line, head: cfg.head, over: cfg.over, moves: list().map(uci) });

  function outcome() {
    if (cfg.over) return cfg.over;
    if (!game.isGameOver()) return null;
    if (game.isCheckmate()) return game.turn() === cfg.side ? { win: false, text: 'Checkmate. The computer wins this one.' } : { win: true, text: 'Checkmate. You win!' };
    return { draw: true, text: game.isStalemate() ? 'Stalemate. The game is a draw.' : game.isThreefoldRepetition() ? 'Draw: the same position came up three times.' : game.isInsufficientMaterial() ? 'Draw: neither side has enough left to mate.' : 'Draw by the fifty-move rule.' };
  }

  function sync(animate = true, undo = null) {
    const hist = list(), last = hist.at(-1);
    view = hist.length;
    board.setPosition(game.fen(), { move: last && { from: last.from, to: last.to }, undo, animate, check: kingInCheck(game.fen(), last?.san) });
    board.setMarks();
    const ss = scoresheet(hist.map(m => ({ ...m, num: +m.before.split(' ')[5], nag: '', text: '' })), i => look(i + 1));
    moves.replaceChildren(hist.length ? ss.el : h('p', { class: 'hint' }, 'Moves will show up here.'));
    moves.sheet = ss; ss.mark(hist.length - 1);
    cfg.over = outcome();
    thinking = !cfg.over && game.turn() !== cfg.side;
    save();
    paintBar();
    if (cfg.over) { finish(); return; }
    if (game.turn() === cfg.side) yourTurn(); else reply();
  }

  // Looking back through the game without changing it.
  function look(i) {
    const hist = list();
    i = Math.max(0, Math.min(hist.length, i));
    if (i === hist.length && !cfg.over) { sync(true); return; }
    const p = hist[i - 1], undo = i === view - 1 ? hist[i] : null;
    view = i;
    board.setPosition(p ? p.after : START, { move: p && { from: p.from, to: p.to }, undo, check: p && kingInCheck(p.after, p.san) });
    board.setMarks();
    moves.sheet.mark(i - 1);
    paintBar();
  }

  function opening() { return nameOpening([START, ...list().map(m => m.after)]); }
  function where() {
    const o = opening();
    if (!o) return null;
    return h('p', { class: 'where-now' }, h('a', { href: `#/opening/${o.opening.id}${o.line ? '/' + o.line.id : ''}` }, o.opening.name), o.line ? `, ${o.line.name}` : '', o.inBook ? '' : '. Out of book now.');
  }
  const say = (head, text, ...more) => {
    note.replaceChildren(...[h('p', { class: 'move' }, head), text && h('p', { class: 'say' }, text), !asking && where(), ...more].filter(Boolean));
    showNote(note);
  };

  function yourTurn() {
    const last = list().at(-1);
    say(last ? `${last.san}. Your move.` : 'Your move', !list().length ? 'Drag a piece, or tap it and tap where it goes.' : view === cfg.head && cfg.line ? 'The opening is done. From here you are on your own.' : '');
    board.allow(game.moves({ verbose: true }));
    // Think ahead quietly, for hints and blunder warnings.
    pre = engine.search({ start: START, moves: list().map(uci), go: 'movetime 450' }).catch(() => null);
  }

  async function userMove(m) {
    const t = ++token, fen = game.fen(), known = bookMoves(fen, cfg.opening || null).some(b => !b.bad && b.from === m.from && b.to === m.to);
    const mv = game.move({ from: m.from, to: m.to, promotion: m.promotion });
    playMove(mv);
    if (cfg.coach && !known && !game.isGameOver()) {
      const hist = list();
      board.setPosition(game.fen(), { move: { from: mv.from, to: mv.to }, check: kingInCheck(game.fen(), mv.san) });
      say(`${mv.san}`, '');
      const before = await pre;
      if (t !== token || gone) return;
      if (before && before.best !== uci(mv)) {
        const after = await engine.search({ start: START, moves: hist.map(uci), go: 'movetime 350' }).catch(() => null);
        if (t !== token || gone) return;
        if (after) {
          const was = cap(before.score), now = -cap(after.score), lost = was - now;
          if (lost >= 150 && was > -800 && now < 800) { warn(mv, before, after, lost); return; }
        }
      }
    }
    sync(true);
  }

  function warn(mv, before, after, lost) {
    asking = true;
    const g = new Chess(mv.before), best = g.move({ from: before.best.slice(0, 2), to: before.best.slice(2, 4), promotion: before.best[4] }).san;
    const reply = new Chess(mv.after).move({ from: after.best.slice(0, 2), to: after.best.slice(2, 4), promotion: after.best[4] }).san;
    const cost = after.mate > 0 ? 'That walks into a forced mate' : `That gives away about ${lost >= 250 ? Math.round(lost / 100) + ' points' : 'a pawn and a half'}`;
    let shown = false;
    say(`Hold on: ${mv.san}`, `${cost}. The answer is ${reply}.`, h('div', { class: 'cta' },
      button('Take it back', { class: 'btn main', onclick: () => { asking = false; game.undo(); sync(true, mv); } }),
      button('Show a better move', { class: 'btn', onclick: e => { if (shown) return; shown = true; e.currentTarget.lastChild.textContent = `${best} was better`; } }),
      button('Keep it', { class: 'btn', onclick: () => { asking = false; sync(false); } })));
    board.setMarks({ arrows: [{ from: after.best.slice(0, 2), to: after.best.slice(2, 4), kind: 'hit' }] });
    paintBar();
  }

  async function reply() {
    const t = ++token, t0 = performance.now();
    const hist = list(), last = hist.at(-1);
    say(last ? `${last.san}. Computer to move.` : 'Computer to move', '');
    let options = bookMoves(game.fen(), cfg.opening || null).filter(b => !b.bad);
    // With no opening chosen, use the book for the first moves so that games vary.
    if (!cfg.opening && hist.length > 12) options = [];
    let mv;
    if (options.length) mv = options[Math.floor(Math.random() * options.length)];
    else {
      let r;
      try { r = await engine.search({ start: START, moves: hist.map(uci), level: LEVELS[cfg.level] }); } catch { if (t === token && !gone) fail(); return; }
      if (!r || t !== token || gone) return;
      mv = { from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] };
    }
    const wait = Math.max(0, 550 - (performance.now() - t0));
    timer = setTimeout(() => {
      if (t !== token || gone) return;
      const done = game.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
      playMove(done);
      sync(true);
    }, wait);
  }
  const fail = () => say('The computer did not load', 'Check your connection, then try again. Openings and mates still work without it.', h('div', { class: 'cta' }, button('Try again', { class: 'btn main', onclick: () => begin(get('game')) })));

  async function hint() {
    if (thinking || asking || cfg.over || game.turn() !== cfg.side) return;
    if (view !== list().length) sync(true);
    const t = token, b = cfg.opening && bookMoves(game.fen(), cfg.opening).filter(x => !x.bad);
    if (b?.length) {
      const names = [...new Map(b.map(x => [x.san, x])).values()].slice(0, 3);
      board.setMarks({ arrows: names.map(x => ({ from: x.from, to: x.to, kind: 'hint' })) });
      say(names.length > 1 ? `Book moves: ${names.map(x => x.san).join(', ')}` : `The book move is ${names[0].san}`, '');
      return;
    }
    const r = await pre;
    if (t !== token || gone || !r?.best) return;
    const m = new Chess(game.fen()).move({ from: r.best.slice(0, 2), to: r.best.slice(2, 4), promotion: r.best[4] });
    board.setMarks({ arrows: [{ from: m.from, to: m.to, kind: 'hint' }] });
    say(`Try ${m.san}`, '');
  }

  function takeBack() {
    if (asking) return;
    token++; engine.stop(); clearTimeout(timer);
    cfg.over = null;
    const last = list().at(-1);
    const floor = cfg.head;
    let steps = game.turn() === cfg.side ? 2 : 1;
    steps = Math.min(steps, list().length - floor);
    for (let i = 0; i < steps; i++) game.undo();
    sync(true, steps === 1 ? last : null);
  }

  function finish() {
    board.allow(null);
    say(cfg.over.text, 'Step back through the moves to see where it turned.', h('div', { class: 'cta' },
      button('Play again', { class: 'btn main', onclick: () => setup(cfg) }),
      button('Copy the moves', { class: 'btn', onclick: async e => {
        const b = e.currentTarget.lastChild;
        try { await navigator.clipboard.writeText(pgn()); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is blocked here'; }
      } })));
  }

  function pgn() {
    const won = cfg.over.draw ? null : cfg.over.win ? cfg.side : cfg.side === 'w' ? 'b' : 'w', bot = `Computer (${LEVELS[cfg.level].name})`;
    const d = new Date(), date = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(n => String(n).padStart(2, '0')).join('.');
    const tags = { Event: 'Book Moves', Date: date, White: cfg.side === 'w' ? 'Me' : bot, Black: cfg.side === 'b' ? 'Me' : bot, Result: won ? (won === 'w' ? '1-0' : '0-1') : '1/2-1/2' };
    const body = list().map((m, i) => (i % 2 ? '' : `${i / 2 + 1}. `) + m.san).join(' ');
    return Object.entries(tags).map(([k, v]) => `[${k} "${v}"]`).join('\n') + `\n\n${body} ${tags.Result}\n`;
  }

  function paintBar() {
    const len = list().length, over = !!cfg.over;
    transport.replaceChildren(...[
      iconButton('prev', 'Look back one move', { disabled: !view || asking, onclick: () => look(view - 1) }),
      iconButton('next', 'Look forward one move', { disabled: view >= len || asking, onclick: () => look(view + 1) }),
      !over && button('Take back', { class: 'tb', disabled: asking || len <= cfg.head || (len === 1 && cfg.side === 'b'), onclick: takeBack }, 'undo'),
      !over && button('Hint', { class: 'tb', disabled: asking || thinking, onclick: hint }, 'hint'),
      iconButton('flip', 'Turn the board around', { onclick: () => board.setFlipped(!board.flipped) }),
      over ? button('New game', { class: 'tb', onclick: () => setup(cfg) }, 'plus')
        : iconButton('flag', 'End this game', { onclick: endMenu }),
    ].filter(Boolean));
  }
  function endMenu() {
    if (asking) return;
    const started = list().length > cfg.head;
    if (!started) { set('game', null); setup(cfg); return; }
    extra.replaceChildren(h('div', { class: 'confirm' }, h('p', {}, 'End this game?'), h('div', { class: 'cta' },
      button('Resign', { class: 'btn main', onclick: () => { extra.replaceChildren(); token++; engine.stop(); clearTimeout(timer); cfg.over = { win: false, text: 'You resigned.' }; sync(false); } }),
      button('Keep playing', { class: 'btn', onclick: () => extra.replaceChildren() }))));
    extra.scrollIntoView({ block: 'nearest' });
  }

  // Start: from an opening line, from the unfinished game, or from the setup form.
  const from = params.get('from');
  const saved = get('game');
  if (from) {
    const [oid, lid] = from.split('/');
    const o = OPENINGS.find(x => x.id === oid), l = o?.lines.find(x => x.id === lid);
    if (!l) return null;
    begin({ side: params.get('side') || o.side, level: get('level'), coach: get('coach'), opening: oid, line: lid, moves: getLine(l).plies.map(uci) });
    history.replaceState(null, '', '#/play');
  } else if (OPENINGS.some(o => o.id === params.get('opening'))) {
    begin({ side: params.get('side') || 'w', level: get('level'), coach: get('coach'), opening: params.get('opening'), moves: [] });
    history.replaceState(null, '', '#/play');
  } else if (saved?.moves?.length && !saved.over) begin(saved);
  else setup();

  return {
    leave() { gone = true; token++; clearTimeout(timer); engine.stop(); board.onMove = null; },
    key_(e) {
      if (!game || asking) return;
      if (e.key === 'ArrowLeft' && view) look(view - 1); else if (e.key === 'ArrowRight' && view < list().length) look(view + 1); else if (e.key === 'f') board.setFlipped(!board.flipped); else return;
      e.preventDefault();
    },
  };
}
