// Checks that every line in the app is legal and that its markup makes sense.
import { OPENINGS } from '../js/data/openings.js';
import { MATES } from '../js/data/mates.js';
import { parseLine } from '../js/lines.js';
import { Chess } from '../vendor/chess.js';

let bad = 0, lines = 0;
const fail = (where, msg) => { bad++; console.log(`${where}: ${msg}`); };
const sq = /^[a-h][1-8]$/;

for (const [kind, list] of [['opening', OPENINGS], ['mate', MATES]]) {
  const ids = new Set();
  for (const item of list) {
    if (ids.has(item.id)) fail(item.id, 'duplicate id');
    ids.add(item.id);
    for (const line of item.lines) {
      lines++;
      const where = `${item.id}/${line.id}`;
      try {
        const { plies } = parseLine(line.pgn, line.fen);
        for (const p of plies) {
          const g = new Chess(p.fen);
          for (const a of p.arrows) if (!sq.test(a.from) || !sq.test(a.to)) fail(where, `bad arrow at ${p.san}`);
          for (const a of p.arrows) if (sq.test(a.from) && !g.get(a.from)) console.log(`  note ${where}: ${p.num}${p.color === 'w' ? '.' : '...'} ${p.san} arrow from empty ${a.from}${a.to}`);
          for (const s of p.squares) if (!sq.test(s)) fail(where, `bad square at ${p.san}`);
        }
        const end = new Chess(plies.at(-1).fen);
        if (kind === 'mate' && !end.isCheckmate()) fail(where, 'does not end in checkmate');
      } catch (e) { fail(where, e.message); }
    }
  }
}
console.log(`${OPENINGS.length} openings, ${MATES.length} mates, ${lines} lines, ${bad} problems`);
process.exit(bad ? 1 : 0);
