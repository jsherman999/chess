// Turns annotated movetext into a list of plies the app can step through.
import { Chess } from '../vendor/chess.js';

const NAGS = { $1: '!', $2: '?', $3: '!!', $4: '??', $5: '!?', $6: '?!' };

function parseComment(raw) {
  const m = raw.match(/^\s*\[([^\]]*)\]\s*/);
  const arrows = [], squares = [];
  if (m) for (const t of m[1].split(/\s+/)) {
    if (t.length === 4) arrows.push({ from: t.slice(0, 2), to: t.slice(2) });
    else if (t.length === 2) squares.push(t);
  }
  return { text: (m ? raw.slice(m[0].length) : raw).trim(), arrows, squares };
}

export function parseLine(pgn, startFen) {
  const game = startFen ? new Chess(startFen) : new Chess();
  const start = game.fen();
  const plies = [];
  const re = /\{([^}]*)\}|(\$\d)|(\d+\.(?:\.\.)?)|([^\s{}]+)/g;
  let m;
  while ((m = re.exec(pgn))) {
    const last = plies[plies.length - 1];
    if (m[1] !== undefined) Object.assign(last, parseComment(m[1]));
    else if (m[2]) last.nag = NAGS[m[2]] || '';
    else if (m[4]) {
      const before = game.fen();
      let mv;
      try { mv = game.move(m[4]); } catch { throw new Error(`Illegal move ${m[4]} after ${plies.map(p => p.san).join(' ')}`); }
      plies.push({
        san: mv.san, from: mv.from, to: mv.to, promotion: mv.promotion, color: mv.color,
        captured: mv.captured, before, fen: game.fen(), num: +before.split(' ')[5],
        nag: '', text: '', arrows: [], squares: [],
      });
    }
  }
  return { start, plies };
}

const cache = new WeakMap();
export function getLine(line) {
  if (!cache.has(line)) cache.set(line, parseLine(line.pgn, line.fen));
  return cache.get(line);
}

// Positions compare equal when pieces, side to move, castling and en passant match.
export const posKey = fen => fen.split(' ').slice(0, 4).join(' ');
