// Every position in the opening lines, so the app can recognize and play book moves.
import { OPENINGS } from './data/openings.js';
import { getLine, posKey } from './lines.js';

let index;
export function book() {
  if (index) return index;
  index = new Map();
  for (const o of OPENINGS) for (const line of o.lines) {
    const { plies } = getLine(line);
    for (let i = 0; i < plies.length; i++) {
      const p = plies[i], k = posKey(p.before);
      if (!index.has(k)) index.set(k, []);
      index.get(k).push({ san: p.san, from: p.from, to: p.to, promotion: p.promotion, bad: /^\?/.test(p.nag), opening: o, line, ply: i });
    }
    const end = posKey(plies.at(-1).fen);     // last position: known, but no move to offer
    if (!index.has(end)) index.set(end, []);
    index.get(end).push({ san: null, opening: o, line, ply: plies.length });
  }
  return index;
}

export const bookMoves = (fen, opening) => (book().get(posKey(fen)) || []).filter(m => m.san && (!opening || m.opening.id === opening));

// Names the opening from the moves played: the defining moves decide, then the closest line.
let stems;
export function nameOpening(fens) {
  if (!stems) {
    stems = new Map();
    for (const o of OPENINGS) {
      const { plies } = getLine(o.stemLine ??= { pgn: o.stem });
      stems.set(posKey(plies.at(-1).fen), { opening: o });
    }
  }
  let found = null, last = null;
  fens.forEach((f, i) => {
    const k = posKey(f), s = stems.get(k), entries = book().get(k);
    if (s) found = s.opening;
    if (entries) {
      last = { i, entries };
      const openings = new Set(entries.map(m => m.opening));
      if (openings.size === 1 && i > 2) found = entries[0].opening;
    }
  });
  if (!found) return null;
  const names = new Set(last?.entries.filter(m => m.opening === found).map(m => m.line));
  return { opening: found, line: names.size === 1 ? [...names][0] : null, inBook: last?.i === fens.length - 1 };
}
