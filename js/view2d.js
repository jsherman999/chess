import { pieceSvg } from './pieces2d.js';
import { FILES, sqXY, xySq, matchPieces } from './board.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');

// Arrow outline in board units (8 x 8), from square center to square center.
export function arrowPath([x1, y1], [x2, y2], width = 0.17) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  const s = 0.3, tip = L - 0.12, neck = tip - 0.42, w = width / 2, hw = width * 1.35;
  const p = (a, b) => `${(x1 + ux * a - uy * b).toFixed(3)} ${(y1 + uy * a + ux * b).toFixed(3)}`;
  return `M${p(s, w)}L${p(neck, w)}L${p(neck, hw)}L${p(tip, 0)}L${p(neck, -hw)}L${p(neck, -w)}L${p(s, -w)}Z`;
}

export class View2D {
  constructor(board) {
    this.board = board;
    this.el = document.createElement('div');
    this.el.className = 'b2';
    this.el.innerHTML = `<div class="b2-squares">${Array.from({ length: 64 }, (_, i) => `<i class="${(i + (i >> 3)) % 2 ? 'dk' : 'lt'}"></i>`).join('')}</div>
      <svg class="b2-under" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="b2-coords" aria-hidden="true"></div><div class="b2-pieces"></div>
      <svg class="b2-over" viewBox="0 0 8 8" aria-hidden="true"></svg>`;
    [this.squares, this.under, this.coords, this.layer, this.over] = this.el.children;
    this.sprites = new Map();
    board.host.prepend(this.el);
    this.el.addEventListener('pointerdown', e => this.down(e));
    this.el.addEventListener('pointermove', e => this.moveTo(e));
    this.el.addEventListener('pointerup', e => this.up(e));
    this.el.addEventListener('pointercancel', () => this.cancel());
  }
  destroy() { this.el.remove(); }

  // Board square to column/row as seen on screen.
  at(sq) { const [x, y] = sqXY(sq); return this.flipped ? [7 - x, y] : [x, 7 - y]; }
  mid(sq) { const [x, y] = this.at(sq); return [x + 0.5, y + 0.5]; }
  pick(e) {
    const r = this.el.getBoundingClientRect();
    const c = Math.floor((e.clientX - r.left) / r.width * 8), w = Math.floor((e.clientY - r.top) / r.height * 8);
    if (c < 0 || c > 7 || w < 0 || w > 7) return null;
    return this.flipped ? xySq(7 - c, w) : xySq(c, 7 - w);
  }

  down(e) {
    if (e.button) return;
    const sq = this.pick(e);
    if (!sq || !this.board.legal) return;
    if (this.board.canDrag(sq)) {
      e.preventDefault();
      this.el.setPointerCapture(e.pointerId);
      this.drag = { sq, id: e.pointerId, x: e.clientX, y: e.clientY, was: this.board.selected === sq, on: false, sprite: this.sprites.get(sq) };
      if (!this.drag.was) this.board.select(sq);
    } else this.board.tap(sq);
  }
  moveTo(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    d.on = true;
    const r = this.el.getBoundingClientRect(), s = r.width / 8;
    // Touch drags lift the piece above the finger so it stays visible.
    const lift = e.pointerType === 'touch' ? s * 0.75 : 0;
    d.sprite.el.classList.add('drag');
    d.sprite.el.style.transform = `translate(${e.clientX - r.left - s / 2}px, ${e.clientY - r.top - s / 2 - lift}px) scale(${e.pointerType === 'touch' ? 1.35 : 1.1})`;
    const over = this.pick(e);
    if (over !== d.over) { d.over = over; this.hover(over && this.board.legal?.get(d.sq)?.some(m => m.to === over) ? over : null); }
  }
  up(e) {
    const d = this.drag;
    if (!d || e.pointerId !== d.id) return;
    this.drag = null;
    this.hover(null);
    d.sprite.el.classList.remove('drag');
    if (!d.on) { if (d.was) this.board.select(null); return; }
    const to = this.pick(e);
    if (!to || to === d.sq || !this.board.tryMove(d.sq, to)) this.place(d.sprite, d.sq, true);
    else this.place(d.sprite, to, false);
  }
  cancel() { const d = this.drag; if (d) { this.drag = null; this.hover(null); d.sprite.el.classList.remove('drag'); this.place(d.sprite, d.sq, true); } }
  hover(sq) { this.hoverSq = sq; this.drawUnder(); }

  place(s, sq, animate) {
    const [x, y] = this.at(sq);
    s.el.style.transition = animate && !still.matches ? '' : 'none';
    s.el.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
  }

  setFlipped(f) {
    this.flipped = f;
    this.coords.innerHTML = [...Array(8).keys()].map(i => {
      const file = FILES[f ? 7 - i : i], rank = f ? i + 1 : 8 - i;
      return `<b class="f ${i % 2 ? 'on-lt' : 'on-dk'}" style="left:${i * 12.5}%">${file}</b><b class="r ${i % 2 ? 'on-dk' : 'on-lt'}" style="top:${i * 12.5}%">${rank}</b>`;
    }).join('');
    for (const [sq, s] of this.sprites) this.place(s, sq, false);
  }

  setPieces(map, move, animate) {
    const { result, gone } = matchPieces(this.sprites, map, move);
    this.sprites = new Map();
    for (const s of gone) {
      if (animate && !still.matches) { s.el.classList.add('gone'); setTimeout(() => s.el.remove(), 180); } else s.el.remove();
    }
    for (const { sq, piece, sprite } of result) {
      let s = sprite;
      if (!s) {
        s = { el: document.createElement('div'), ...piece };
        s.el.className = 'b2-pc';
        s.el.innerHTML = pieceSvg(piece.color, piece.type);
        this.layer.append(s.el);
        this.place(s, sq, false);
      } else {
        if (s.type !== piece.type) { s.type = piece.type; s.el.innerHTML = pieceSvg(piece.color, piece.type); }
        this.place(s, sq, animate);
      }
      if (move && sq === move.to) this.layer.append(s.el);
      this.sprites.set(sq, s);
    }
  }

  setOverlay(o) { this.o = o; this.drawUnder(); this.drawOver(); }
  drawUnder() {
    const o = this.o; if (!o) return;
    let h = '';
    const rect = (sq, cls) => { const [x, y] = this.at(sq); h += `<rect class="${cls}" x="${x}" y="${y}" width="1" height="1"/>`; };
    if (o.last) { rect(o.last.from, 'last'); rect(o.last.to, 'last'); }
    if (o.selected) rect(o.selected, 'sel');
    if (o.check) rect(o.check, 'chk');
    if (this.hoverSq) rect(this.hoverSq, 'hov');
    for (const c of o.cover) rect(c.sq, `cov-${c.kind}`);
    for (const t of o.targets) {
      const [x, y] = this.mid(t.to);
      h += t.capture ? `<circle class="cap" cx="${x}" cy="${y}" r=".43"/>` : `<circle class="dot" cx="${x}" cy="${y}" r=".15"/>`;
    }
    this.under.innerHTML = h;
  }
  drawOver() {
    const o = this.o;
    this.over.innerHTML = o.squares.map(sq => { const [x, y] = this.at(sq); return `<rect class="ring" x="${x + 0.045}" y="${y + 0.045}" width=".91" height=".91" rx=".1"/>`; }).join('')
      + o.arrows.map(a => `<path class="arw ${a.kind || ''}" d="${arrowPath(this.mid(a.from), this.mid(a.to))}"/>`).join('');
  }
}
