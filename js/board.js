// One board, two views. The controller owns the position, selection and marks;
// View2D and View3D only draw them and report taps and drags.
import { pieceSvg } from './pieces2d.js';
import { View2D } from './view2d.js';

export const FILES = 'abcdefgh';
export const sqXY = sq => [FILES.indexOf(sq[0]), +sq[1] - 1];
export const xySq = (x, y) => FILES[x] + (y + 1);

export function readFen(fen) {
  const map = new Map();
  fen.split(' ')[0].split('/').forEach((row, i) => {
    let x = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) x += +ch;
      else map.set(xySq(x++, 7 - i), { type: ch.toLowerCase(), color: ch < 'a' ? 'w' : 'b' });
    }
  });
  return map;
}

// Matches the pieces of the old position to the new one, so that any jump can be animated.
export function matchPieces(sprites, next, hint) {
  const free = new Map(sprites), result = [], open = [];
  const same = (a, b) => a.type === b.type && a.color === b.color;
  if (hint && free.has(hint.from) && next.has(hint.to) && free.get(hint.from).color === next.get(hint.to).color) {
    result.push({ sq: hint.to, piece: next.get(hint.to), sprite: free.get(hint.from) });
    free.delete(hint.from);
  }
  for (const [sq, piece] of next) {
    if (hint && sq === hint.to && result.length) continue;
    const s = free.get(sq);
    if (s && same(s, piece)) { result.push({ sq, piece, sprite: s }); free.delete(sq); } else open.push([sq, piece]);
  }
  for (const [sq, piece] of open) {
    let best = null, bestD = 99;
    const [x, y] = sqXY(sq);
    for (const [from, s] of free) if (same(s, piece)) {
      const [fx, fy] = sqXY(from), d = Math.hypot(fx - x, fy - y);
      if (d < bestD) { bestD = d; best = from; }
    }
    result.push({ sq, piece, sprite: best ? free.get(best) : null });
    if (best) free.delete(best);
  }
  return { result, gone: [...free.values()] };
}

export class Board {
  constructor(host, { mode = '2d', onMove, onModeError } = {}) {
    this.host = host;
    this.onMove = onMove;
    this.onModeError = onModeError;
    this.pieces = new Map();
    this.flipped = false;
    this.legal = null;          // Map from-square -> [{to, capture, promotion}] while a person may move
    this.selected = null;
    this.last = null;
    this.check = null;
    this.marks = { arrows: [], squares: [], cover: [] };
    this.view = null;
    this.setMode(mode);
  }

  async setMode(mode) {
    if (this.mode === mode) return;
    const token = (this.token = {});
    this.mode = mode;
    this.closePromotion();
    if (mode === '3d') {
      this.host.classList.add('loading3d');
      try {
        const { View3D } = await import('./view3d.js');
        if (token !== this.token) return;
        const v = new View3D(this);
        this.swap(v);
      } catch (e) {
        console.warn('3D board unavailable', e);
        if (token !== this.token) return;
        this.mode = '2d';
        if (!this.view) this.swap(new View2D(this));
        this.onModeError?.();
      } finally { this.host.classList.remove('loading3d'); }
    } else this.swap(new View2D(this));
  }

  swap(view) {
    this.view?.destroy();
    this.view = view;
    this.host.dataset.mode = this.mode;
    view.setFlipped(this.flipped);
    view.setPieces(this.pieces, null, false);
    this.paint();
  }

  // move: {from, to} of the move that led here, used for highlight and animation.
  // from: the previous square of a move being undone.
  setPosition(fen, { move = null, undo = null, animate = true, check = null } = {}) {
    this.closePromotion();
    this.pieces = readFen(fen);
    this.last = move;
    this.check = check;
    this.selected = null;
    this.legal = null;
    this.view?.setPieces(this.pieces, undo ? { from: undo.to, to: undo.from } : move, animate);
    this.paint();
  }

  setFlipped(f) { this.flipped = f; this.closePromotion(); this.view?.setFlipped(f); this.paint(); }
  setMarks(m = {}) { this.marks = { arrows: m.arrows || [], squares: m.squares || [], cover: m.cover || [] }; this.paint(); }
  allow(moves) {
    this.legal = null;
    if (moves) {
      this.legal = new Map();
      for (const m of moves) {
        const list = this.legal.get(m.from) || this.legal.set(m.from, []).get(m.from);
        if (!list.some(x => x.to === m.to)) list.push({ to: m.to, capture: !!m.captured, promotion: !!m.promotion });
      }
    }
    this.selected = null;
    this.paint();
  }

  canDrag(sq) { return !!this.legal?.has(sq); }
  select(sq) { this.selected = this.canDrag(sq) ? sq : null; this.paint(); }

  tap(sq) {
    if (!this.legal) return;
    if (this.selected && sq !== this.selected && this.tryMove(this.selected, sq)) return;
    this.select(sq === this.selected ? null : sq);
  }

  // Returns true if the move was legal and has been handed on.
  tryMove(from, to) {
    const m = this.legal?.get(from)?.find(x => x.to === to);
    if (!m) return false;
    if (m.promotion) { this.askPromotion(from, to); return true; }
    this.finish(from, to);
    return true;
  }

  finish(from, to, promotion) {
    this.legal = null; this.selected = null;
    this.paint();
    this.onMove?.({ from, to, promotion });
  }

  askPromotion(from, to) {
    const color = this.pieces.get(from).color;
    const box = document.createElement('div');
    box.className = 'promo';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', 'Promote to');
    for (const [t, name] of [['q', 'Queen'], ['n', 'Knight'], ['r', 'Rook'], ['b', 'Bishop']]) {
      const b = document.createElement('button');
      b.type = 'button'; b.innerHTML = pieceSvg(color, t); b.setAttribute('aria-label', name);
      b.onclick = () => { this.closePromotion(); this.finish(from, to, t); };
      box.append(b);
    }
    this.promo = box;
    this.host.append(box);
    box.firstChild.focus();
    this.promoAway = e => { if (!box.contains(e.target)) { this.closePromotion(); this.view.setPieces(this.pieces, null, true); this.select(null); } };
    setTimeout(() => document.addEventListener('pointerdown', this.promoAway, true));
  }
  closePromotion() {
    if (!this.promo) return;
    this.promo.remove(); this.promo = null;
    document.removeEventListener('pointerdown', this.promoAway, true);
  }

  paint() {
    this.view?.setOverlay({
      last: this.last, check: this.check, selected: this.selected,
      targets: this.selected ? this.legal?.get(this.selected) || [] : [],
      ...this.marks,
    });
  }
}
