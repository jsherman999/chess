// Piece geometry for the 3D board. One square is 1 unit; pieces stand on y = 0.
import * as T from '../vendor/three.bundle.js';
import { KNIGHT } from './knight-mesh.js';

// Profile segments: [r, y] is a straight edge, [r1, y1, r2, y2, r, y] a Bezier curve.
function profile(segs, step = 9) {
  const pts = [];
  let r0 = 0, y0 = 0;
  for (const s of segs) {
    if (s.length === 2) pts.push(new T.Vector2(s[0], s[1]));
    else for (let i = 1; i <= step; i++) {
      const t = i / step, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      pts.push(new T.Vector2(a * r0 + b * s[0] + c * s[2] + d * s[4], a * y0 + b * s[1] + c * s[3] + d * s[5]));
    }
    r0 = s.at(-2); y0 = s.at(-1);
  }
  pts[0].x = Math.max(pts[0].x, 0.0001);
  return pts;
}

// Turned foot shared by every piece: k scales the radius.
const foot = k => [
  [0.0001, 0], [0.335 * k, 0], [0.35 * k, 0.012], [0.352 * k, 0.05],
  [0.352 * k, 0.085, 0.335 * k, 0.1, 0.305 * k, 0.108], [0.3 * k, 0.118],
  [0.318 * k, 0.13, 0.318 * k, 0.158, 0.296 * k, 0.168], [0.285 * k, 0.176],
];
const collar = (r, y, h = 0.05) => [
  [r * 0.72, y - 0.012], [r * 0.93, y - 0.006], [r * 1.02, y + 0.004, r * 1.02, y + h - 0.006, r * 0.93, y + h],
  [r * 0.7, y + h + 0.008],
];

const lathe = (segs, n = 44) => new T.LatheGeometry(profile(segs), n);
const ball = (r, y, x = 0, z = 0, d = 20) => new T.SphereGeometry(r, d, Math.round(d * 0.7)).translate(x, y, z);

function merge(list) {
  const clean = list.map(g => {
    const n = g.index ? g.toNonIndexed() : g;
    for (const k of Object.keys(n.attributes)) if (!['position', 'normal', 'uv'].includes(k)) n.deleteAttribute(k);
    return n;
  });
  return T.mergeGeometries(clean, false);
}

function pawn() {
  return merge([lathe([
    ...foot(0.86), [0.2, 0.21, 0.125, 0.3, 0.105, 0.46], ...collar(0.185, 0.475, 0.045), [0.09, 0.535],
  ]), ball(0.158, 0.655, 0, 0, 32)]);
}

function rook() {
  const g = [lathe([
    ...foot(1), [0.25, 0.22, 0.19, 0.3, 0.18, 0.56], ...collar(0.245, 0.575, 0.04),
    [0.18, 0.64], [0.2, 0.68, 0.245, 0.69, 0.25, 0.715], [0.253, 0.8], [0.245, 0.808], [0.175, 0.808], [0.17, 0.8], [0.168, 0.735], [0.0001, 0.73],
  ])];
  const n = 6, gap = 0.27;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2 + gap / 2, a1 = ((i + 1) / n) * Math.PI * 2 - gap / 2;
    const s = new T.Shape();
    s.absarc(0, 0, 0.2525, a0, a1, false);
    s.absarc(0, 0, 0.172, a1, a0, true);
    const e = new T.ExtrudeGeometry(s, { depth: 0.082, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.004, bevelSegments: 2, curveSegments: 8 });
    g.push(e.rotateX(-Math.PI / 2).translate(0, 0.8, 0));
  }
  return merge(g);
}

function bishop() {
  const body = lathe([
    ...foot(0.95), [0.21, 0.23, 0.125, 0.34, 0.112, 0.64], ...collar(0.2, 0.655, 0.036), ...collar(0.165, 0.708, 0.03), [0.1, 0.752],
  ]);
  // The mitre is finely sampled so the slot can be pressed into it.
  const mitre = new T.LatheGeometry(profile([[0.1, 0.745], [0.2, 0.8, 0.2, 0.92, 0.11, 1.03], [0.075, 1.075, 0.045, 1.1, 0.0001, 1.112]], 46), 88);
  const p = mitre.attributes.position, n = new T.Vector3(0.62, 0.785, 0).normalize(), d = n.x * 0.09 + n.y * 0.965;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const off = Math.abs(n.x * x + n.y * y - d);
    if (off < 0.026 && x > -0.035) {
      const k = 1 - 0.42 * Math.min(1, (0.026 - off) / 0.008) * Math.min(1, (x + 0.035) / 0.04);
      p.setX(i, x > 0 ? x * k : x); p.setZ(i, z * (0.35 + 0.65 * k));
    }
  }
  mitre.computeVertexNormals();
  return merge([body, mitre, ball(0.042, 1.14)]);
}

function queen() {
  const g = [lathe([
    ...foot(1.06), [0.24, 0.25, 0.14, 0.4, 0.125, 0.83], ...collar(0.225, 0.845, 0.038), ...collar(0.185, 0.902, 0.03),
    [0.118, 0.95], [0.13, 1.06, 0.19, 1.13, 0.232, 1.215], [0.232, 1.232], [0.205, 1.236], [0.175, 1.205], [0.165, 1.225, 0.1, 1.29, 0.0001, 1.3],
  ])];
  const n = 9;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    g.push(ball(0.036, 1.236, Math.cos(a) * 0.212, Math.sin(a) * 0.212, 14));
  }
  g.push(ball(0.056, 1.335));
  return merge(g);
}

function king() {
  const s = new T.Shape(), a = 0.03, b = 0.088, c = 0.05;
  s.moveTo(-a * 1.25, 0); s.lineTo(a * 1.25, 0); s.lineTo(a * 0.8, 0.066); s.lineTo(b, c + 0.004); s.lineTo(b, c + 0.07);
  s.lineTo(a * 0.8, 0.112); s.lineTo(a * 1.35, 0.185); s.lineTo(-a * 1.35, 0.185); s.lineTo(-a * 0.8, 0.112);
  s.lineTo(-b, c + 0.07); s.lineTo(-b, c + 0.004); s.lineTo(-a * 0.8, 0.066); s.lineTo(-a * 1.25, 0);
  const cross = new T.ExtrudeGeometry(s, { depth: 0.036, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, steps: 1 }).translate(0, 1.44, -0.018);
  return merge([lathe([
    ...foot(1.1), [0.25, 0.26, 0.15, 0.42, 0.135, 0.93], ...collar(0.235, 0.945, 0.038), ...collar(0.195, 1.002, 0.03),
    [0.125, 1.05], [0.14, 1.16, 0.2, 1.26, 0.215, 1.335], [0.212, 1.352], [0.19, 1.362], [0.17, 1.39, 0.09, 1.425, 0.05, 1.432], [0.045, 1.45], [0.0001, 1.455],
  ]), cross]);
}

function knight() {
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer;
  const q = new Int16Array(bytes(KNIGHT.pos)), pos = new Float32Array(q.length);
  for (let i = 0; i < q.length; i++) pos[i] = q[i] * KNIGHT.scale;
  const head = new T.BufferGeometry();
  head.setAttribute('position', new T.BufferAttribute(pos, 3));
  head.setIndex(new T.BufferAttribute(new Uint16Array(bytes(KNIGHT.idx)), 1));
  head.computeVertexNormals();
  const uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0; i < pos.length / 3; i++) { uv[i * 2] = pos[i * 3] + pos[i * 3 + 2] * 0.5; uv[i * 2 + 1] = pos[i * 3 + 1]; }
  head.setAttribute('uv', new T.BufferAttribute(uv, 2));
  head.translate(0.035, 0.2, 0);
  const base = lathe([...foot(1), [0.286, 0.195], [0.27, 0.215], [0.0001, 0.222]]);
  return merge([base, head]);
}

let cache;
export function pieceGeometries() {
  return cache ??= { p: pawn(), r: rook(), n: knight(), b: bishop(), q: queen(), k: king() };
}
