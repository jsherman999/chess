// The flat piece set: original drawings, built from half-profiles mirrored about x = 50.
// Every path takes its colors from CSS variables, so board themes can restyle the set.

const r1 = n => Math.round(n * 10) / 10;

// Half-profile: list of [dx, y] or [c1x, c1y, c2x, c2y, dx, y], from top center to bottom center.
function mirror(half) {
  const right = half.map(p => p.map((v, i) => (i % 2 ? v : 50 + v)));
  const left = half.map(p => p.map((v, i) => (i % 2 ? v : 50 - v)));
  let d = `M${r1(right[0][0])} ${r1(right[0][1])}`;
  for (const p of right.slice(1)) d += p.length === 2 ? `L${p.map(r1).join(' ')}` : `C${p.map(r1).join(' ')}`;
  for (let i = left.length - 1; i > 0; i--) {
    const prev = left[i - 1], end = prev.slice(-2), p = left[i];
    d += p.length === 2 ? `L${end.map(r1).join(' ')}` : `C${[p[2], p[3], p[0], p[1], ...end].map(r1).join(' ')}`;
  }
  return d + 'Z';
}

const foot = w => [[w - 5, 75], [w - 5, 79], [w - 1, 79, w, 81, w, 84], [w, 90], [0, 90]];

const PAWN = [[0, 21], [8, 21, 14, 27, 14, 35], [14, 40, 11.5, 44, 8.5, 46.5], [15, 47.5], [15, 52.5], [8.5, 53.5], [9.5, 63, 13, 69, 19, 75], ...foot(25)];
const ROOK = [[0, 20], [6, 20], [6, 26.5], [12.5, 26.5], [12.5, 20], [23, 20], [23, 33], [21, 38, 17.5, 40, 16.5, 41], [16.5, 41], [17.2, 56, 18.5, 66, 21.5, 75], ...foot(29)];
const BISHOP = [[0, 18], [7, 24, 15.5, 32, 15.5, 42], [15.5, 48, 12.5, 52, 9, 55], [16.5, 56.5], [16.5, 61.5], [9.5, 62.5], [10.5, 68, 14, 72, 20, 75], ...foot(28)];
const QUEEN = [[0, 21], [5.8, 42], [13.5, 22.5], [17.5, 44], [31, 28.5], [24.5, 51, 20, 57, 17.5, 60], [21, 61.5], [21, 66.5], [16.5, 67.5], [17.5, 71, 20, 73.5, 23, 75], ...foot(31)];
const KING = [[0, 27.5], [4, 27.5, 7, 30, 8, 33], [13, 27, 29, 27, 29, 40], [29, 50, 20, 56, 17.5, 60], [21, 61.5], [21, 66.5], [16.5, 67.5], [17.5, 71, 20, 73.5, 23, 75], ...foot(31)];

// Knight, facing left. The 3D knight is sculpted from this same outline.
export const KNIGHT_PATH = 'M29.5 75 C28.5 64 37 59 42.5 52.5 C44.8 49.8 45 47.6 44.4 45.6 C40.5 49.4 35.6 50.4 31.6 51.8 C29.4 52.6 28.6 56.2 25.4 56.6 C21.6 57 17.4 53.6 16.6 49.8 C16 46.8 18.6 43.6 20.6 40.6 C23.8 35.8 25.4 31.4 29.4 27.4 C31.8 25 35 23.4 37.4 21.8 L38.6 12.8 L45.6 19.2 C62 19.6 74.6 32.6 76.2 51.6 C76.8 59.4 76 67.4 74.4 75 Z';
const KNIGHT_FOOT = [[0, 75], ...foot(28)];

const line = (d, w = '') => `<path class="pl${w}" d="${d}"/>`;
const dot = (x, y, r) => `<circle class="pb" cx="${x}" cy="${y}" r="${r}"/>`;
const footLine = w => line(`M${50 - w + 5} 79H${50 + w - 5}`);
// Fill, then a shaded right side clipped to the outline, then the outline itself.
let clips = 0;
const solid = (d, shadeFrom) => {
  const id = `pclip${clips++}`;
  const shadow = typeof shadeFrom === 'string' ? `<path d="${shadeFrom}"/>` : `<rect x="${shadeFrom}" y="0" width="100" height="100"/>`;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><path class="pf" d="${d}"/><g class="ps" clip-path="url(#${id})">${shadow}</g><path class="po" d="${d}"/>`;
};

const SHAPES = {
  p: solid(mirror(PAWN), 55) + line('M41.5 46.8H58.5M41.5 53.2H58.5') + footLine(25),
  r: solid(mirror(ROOK), 58) + line('M27.5 33H72.5M33.5 41H66.5') + footLine(29),
  b: dot(50, 13.5, 4.6) + solid(mirror(BISHOP), 55) + line('M41 55.3H59M40.5 62.3H59.5') + footLine(28) + line('M58.5 26.5L50.5 38', ' pk'),
  n: solid(KNIGHT_PATH, 'M46 19C61 29 67.5 47 62 75H90V19Z') + solid(mirror(KNIGHT_FOOT), 59) + footLine(28)
    + line('M52.5 27.5C61 32 66.5 41 67.5 53', ' pk') + line('M25.6 51.4C28.6 51 31.2 49.2 33.2 46.4', ' pk') + '<circle class="pe" cx="38.2" cy="31.4" r="2.5"/><circle class="pe" cx="21.8" cy="47" r="1.4"/>',
  q: dot(36.5, 18.5, 4.2) + dot(63.5, 18.5, 4.2) + dot(19, 24.5, 4.2) + dot(81, 24.5, 4.2) + dot(50, 15.5, 4.6) + solid(mirror(QUEEN), 58) + line('M31.5 60.5H68.5M33 67.3H67') + footLine(31),
  k: line('M50 8.5V27M43 15H57', ' px') + solid(mirror(KING), 59) + line('M50 34V56M32.5 60.5H67.5M33 67.3H67') + footLine(31),
};

export function installSprites(root = document.body) {
  if (document.getElementById('piece-sprites')) return;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.id = 'piece-sprites';
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  svg.innerHTML = Object.entries(SHAPES).map(([t, s]) => `<symbol id="pc-${t}" viewBox="3 3 94 94">${s}</symbol>`).join('');
  root.prepend(svg);
}

export const pieceSvg = (color, type) => `<svg class="pc pc-${color}" viewBox="0 0 100 100" aria-hidden="true"><use href="#pc-${type}"/></svg>`;
