# Book Moves

A chess trainer that runs in the browser: 45 openings and 14 mating patterns to watch, practice and play out against the computer, on a flat or a 3D board.

The list of openings and mates, with page numbers, follows the table of contents of a printed strategy book, so the app can sit next to it on the table. All explanations, lines and example positions here were written for this app.

## What it does

- **Watch**: step through a line, or let it play by itself, with arrows and a short explanation at the moves that matter.
- **Practice / Solve**: play the moves from memory. The other side answers for you. A line counts as learned once you finish it without help.
- **Play**: a full game against Stockfish, from move one or from the end of any line. Seven strengths, hints, take-backs, and an optional warning when you blunder. Pick an opening and the computer steers toward it.
- **2D and 3D boards**, three board styles, light and dark pages, phone to laptop.

Progress, settings and an unfinished game are stored only in the browser on that device.

## Putting it on GitHub Pages

There is no build step. In the repository, go to **Settings, Pages**, choose **Deploy from a branch**, then `main` and `/ (root)`, and save. The site appears at `https://<user>.github.io/<repo>/` after a minute or so.

## Running it locally

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly as a file does not work, because browsers block modules and workers there.

## Adding or changing lines

Lines live in `js/data/` as ordinary PGN with comments:

```js
{ id: 'advance', name: 'Advance Variation',
  pgn: `1. e4 c6 2. d4 d5 3. e5 Bf5 {[f5e4 d5] Again, bishop first.}` }
```

A comment belongs to the move before it. Inside the square brackets, four characters draw an arrow (`f5e4`) and two light up a square (`d5`). Mistakes are marked `$2` (?) or `$4` (??), and the computer never picks those from the book. After editing, run:

```sh
node tools/check-lines.mjs
```

It checks that every move is legal and every mate really is mate.

## Files

| Path | What is in it |
| --- | --- |
| `js/data/` | Openings and mates |
| `js/board.js` | Board logic shared by both views |
| `js/view2d.js`, `js/pieces2d.js` | Flat board and its original piece drawings |
| `js/view3d.js`, `js/pieces3d.js` | 3D board and pieces; the knight is sculpted from the flat outline |
| `js/study.js`, `js/play.js` | Lessons and games |
| `js/engine.js` | Talks to Stockfish in a web worker |
| `tools/` | Line checker, and how the 3D bundle and knight mesh were made |

## Third-party parts

| Part | Version | License |
| --- | --- | --- |
| [Stockfish.js](https://github.com/nmrugg/stockfish.js) (lite, single-threaded) | 19.0.2 | GPL-3.0, see `vendor/stockfish/COPYING.txt` |
| [chess.js](https://github.com/jhlywa/chess.js) | 1.4.0 | BSD-2-Clause |
| [three.js](https://github.com/mrdoob/three.js) | 0.188.0 | MIT |
| [Archivo](https://github.com/Omnibus-Type/Archivo) | variable | OFL-1.1 |

Stockfish is included unmodified and runs as a separate program in its own worker. Its source code is at the link above.
