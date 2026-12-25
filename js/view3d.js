import * as T from '../vendor/three.bundle.js';
import { pieceGeometries } from './pieces3d.js';
import { FILES, sqXY, xySq, matchPieces } from './board.js';
import { arrowPath } from './view2d.js';
import { getTheme } from './themes.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const ease = t => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const RIM = 0.55;                       // board border, in squares
const seat = aspect => (aspect < 1.2 ? 0.56 : 0.7);   // default tilt from vertical, radians

function grain(ctx, x, y, w, h, base, streak, seed) {
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = base; ctx.fillRect(x, y, w, h);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  if (streak) for (let i = 0; i < 34; i++) {
    const px = x + rnd() * w, lean = (rnd() - 0.5) * w * 0.14, bow = (rnd() - 0.5) * w * 0.12;
    ctx.strokeStyle = streak; ctx.globalAlpha = 0.05 + rnd() * 0.16; ctx.lineWidth = w * (0.004 + rnd() * 0.022);
    ctx.beginPath(); ctx.moveTo(px, y); ctx.bezierCurveTo(px + bow, y + h * 0.33, px - bow, y + h * 0.66, px + lean, y + h); ctx.stroke();
  }
  ctx.restore();
}

export class View3D {
  constructor(board) {
    this.board = board;
    this.el = document.createElement('div');
    this.el.className = 'b3';
    this.canvas = document.createElement('canvas');
    this.canvas.setAttribute('aria-label', '3D chessboard. Drag the background to turn it.');
    this.el.append(this.canvas);
    const r = this.renderer = new T.WebGLRenderer({ canvas: this.canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = T.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFShadowMap;

    this.scene = new T.Scene();
    const pm = new T.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new T.RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.38;
    pm.dispose();
    const sun = this.sun = new T.DirectionalLight(0xfff0d8, 2.35);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.015;
    Object.assign(sun.shadow.camera, { left: -6.4, right: 6.4, top: 6.4, bottom: -6.4, near: 2, far: 24 });
    this.scene.add(sun, sun.target);
    this.scene.add(new T.HemisphereLight(0xdfeaff, 0x4a3c30, 0.3));

    this.camera = new T.PerspectiveCamera(30, 1, 0.5, 80);
    this.controls = new T.OrbitControls(this.camera, this.canvas);
    Object.assign(this.controls, { enablePan: false, enableDamping: !still.matches, dampingFactor: 0.09, minPolarAngle: 0.02, maxPolarAngle: 1.42, rotateSpeed: 0.75 });
    this.controls.addEventListener('change', () => { this.keepFramed(); this.kick(); });

    this.buildBoard();
    this.sprites = new Map();
    this.tweens = [];
    this.root = new T.Group();
    this.scene.add(this.root);

    board.host.prepend(this.el);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.el);
    this.ray = new T.Raycaster();
    const c = this.canvas;
    c.addEventListener('pointerdown', this.down = e => this.onDown(e), true);
    c.addEventListener('pointermove', e => this.onMoveTo(e));
    c.addEventListener('pointerup', e => this.onUp(e));
    c.addEventListener('pointercancel', () => this.cancel());
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
    c.addEventListener('webglcontextrestored', () => { this.lost = false; this.drawTop(); this.setOverlay(this.o); });
    this.onTheme = () => this.applyTheme();
    addEventListener('themechange', this.onTheme);
    this.applyTheme();
    this.resize();
    this.home(false);
  }

  destroy() {
    this.dead = true;
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    removeEventListener('themechange', this.onTheme);
    this.controls.dispose();
    this.scene.traverse(o => { if (o.isMesh && !o.userData.shared) o.geometry.dispose(); });
    for (const m of [this.white, this.black, this.topMat, this.sideMat, this.markMat, this.arrowMat]) { m.map?.dispose(); m.dispose(); }
    this.scene.environment.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.el.remove();
  }

  buildBoard() {
    const W = 8 + RIM * 2;
    this.topCanvas = Object.assign(document.createElement('canvas'), { width: 2048, height: 2048 });
    this.markCanvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
    const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    this.topMat = new T.MeshPhysicalMaterial({ map: tex(this.topCanvas), roughness: 0.5, clearcoat: 0.25, clearcoatRoughness: 0.4 });
    this.sideMat = new T.MeshPhysicalMaterial({ roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.35 });
    this.markMat = new T.MeshBasicMaterial({ map: tex(this.markCanvas), transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 });
    const box = new T.Mesh(new T.RoundedBoxGeometry(W + 0.12, 0.36, W + 0.12, 4, 0.06), this.sideMat);
    box.position.y = -0.183; box.receiveShadow = true; box.castShadow = true;
    const top = new T.Mesh(new T.PlaneGeometry(W, W).rotateX(-Math.PI / 2), this.topMat);
    top.position.y = 0; top.receiveShadow = true;
    const marks = new T.Mesh(new T.PlaneGeometry(8, 8).rotateX(-Math.PI / 2), this.markMat);
    marks.position.y = 0.004;
    // Arrows sit on their own sheet that ignores depth, so pieces never hide them.
    this.arrowCanvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 });
    this.arrowMat = new T.MeshBasicMaterial({ map: tex(this.arrowCanvas), transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0.82 });
    const arrows = this.arrowSheet = new T.Mesh(marks.geometry.clone(), this.arrowMat);
    arrows.position.y = 0.01; arrows.renderOrder = 5;
    const table = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new T.ShadowMaterial({ opacity: 0.32, color: 0x050b16 }));
    table.position.y = -0.363; table.receiveShadow = true;
    this.scene.add(box, top, marks, arrows, table);
    this.white = new T.MeshPhysicalMaterial();
    this.black = new T.MeshPhysicalMaterial();
  }

  applyTheme() {
    const t = getTheme().three;
    Object.assign(this.white, { roughness: t.gloss, clearcoat: 0.55, clearcoatRoughness: 0.28 });
    Object.assign(this.black, { roughness: t.gloss - 0.04, clearcoat: 0.6, clearcoatRoughness: 0.24 });
    this.white.color.set(t.white); this.black.color.set(t.black); this.sideMat.color.set(t.side);
    this.drawTop();
    if (this.o) this.setOverlay(this.o);
    this.kick();
  }

  drawTop() {
    const t = getTheme().three, c = this.topCanvas, x = c.getContext('2d'), N = c.width, W = 8 + RIM * 2, u = N / W;
    grain(x, 0, 0, N, N, t.rim, t.rimGrain, 5);
    for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
      const dark = (f + r) % 2 === 0;
      grain(x, (f + RIM) * u, (7 - r + RIM) * u, u + 1, u + 1, dark ? t.dark : t.light, dark ? t.darkGrain : t.lightGrain, f * 8 + r + 1);
    }
    x.strokeStyle = t.inlay; x.lineWidth = u * 0.035; x.strokeRect((RIM - 0.06) * u, (RIM - 0.06) * u, 8.12 * u, 8.12 * u);
    x.fillStyle = t.coord; x.font = `600 ${u * 0.24}px Archivo, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    const put = (s, px, py, a) => { x.save(); x.translate(px * u, py * u); x.rotate(a); x.fillText(s, 0, 0); x.restore(); };
    for (let i = 0; i < 8; i++) {
      put(FILES[i], i + RIM + 0.5, W - RIM * 0.45, 0); put(FILES[i], i + RIM + 0.5, RIM * 0.45, Math.PI);
      put(String(8 - i), RIM * 0.45, i + RIM + 0.5, 0); put(String(8 - i), W - RIM * 0.45, i + RIM + 0.5, Math.PI);
    }
    this.topMat.map.needsUpdate = true;
  }

  pos(sq) { const [x, y] = sqXY(sq); return [x - 3.5, 3.5 - y]; }

  // Corners of the board with room for tall pieces, used to frame the camera.
  bounds(cam) {
    const E = 4 + RIM + 0.1, v = new T.Vector3();
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    for (const x of [-E, E]) for (const z of [-E, E]) for (const h of [0, 1]) {
      v.set(h ? x * 0.84 : x, h ? 1.3 : -0.36, h ? z * 0.84 : z).project(cam);
      x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
    }
    return { x0, x1, y0, y1 };
  }

  // Distance at which the whole board fits the viewport at the current angle.
  fit() {
    const dir = new T.Vector3().subVectors(this.camera.position, this.controls.target).normalize();
    const probe = this.camera.clone(); probe.clearViewOffset();
    const room = 1 - this.headroom() / (this.el.clientHeight || 1);
    let lo = 6, hi = 60;
    for (let i = 0; i < 22; i++) {
      const d = (lo + hi) / 2;
      probe.position.copy(this.controls.target).addScaledVector(dir, d); probe.lookAt(this.controls.target); probe.updateMatrixWorld();
      const b = this.bounds(probe);
      if (Math.max(Math.abs(b.x0), Math.abs(b.x1)) < 0.985 && b.y1 - b.y0 < 1.95 * room) hi = d; else lo = d;
    }
    return hi;
  }

  // Seen from straight above, a square board would sit under the view button; leave it a strip.
  headroom() { return this.camera.aspect < 1.25 && this.controls.getPolarAngle() < 0.2 ? 46 : 0; }

  // Turning the board changes how much room it needs, so the distance follows the angle.
  // Pinching or scrolling changes the zoom instead.
  keepFramed() {
    if (this.busy) return;
    const p = this.camera.position, dir = p.clone().normalize(), fit = this.fit();
    if (this.lastDir && dir.angleTo(this.lastDir) > 1e-4) p.setLength(fit * this.zoom);
    else { this.zoom = Math.min(1.12, Math.max(0.45, p.length() / fit)); p.setLength(fit * this.zoom); }
    this.lastDir = dir;
  }

  // Shift the picture so the board is centered top to bottom at any angle.
  recenter() {
    const c = this.camera, w = this.el.clientWidth, h = this.el.clientHeight;
    c.clearViewOffset(); c.updateMatrixWorld();
    const b = this.bounds(c), off = -(b.y0 + b.y1) / 2 * h / 2 - this.headroom() / 2;
    c.setViewOffset(w, h, 0, off, w, h);
  }

  home(animate = true, tilt = seat(this.camera.aspect)) {
    const c = this.controls, az = this.flipped ? Math.PI : 0;
    const from = this.camera.position.clone();
    const to = new T.Vector3().setFromSpherical(new T.Spherical(20, Math.max(tilt, 0.02), az));
    const place = v => { this.camera.position.copy(v); this.camera.lookAt(c.target); };
    place(to);
    this.busy = true;
    c.update();
    const d = this.fit();
    to.setLength(d); c.minDistance = 4; c.maxDistance = 70;
    const settle = () => { this.lastDir = to.clone().normalize(); this.zoom = 1; this.busy = false; c.update(); };
    if (animate && !still.matches && from.length() > 1) {
      const a = new T.Spherical().setFromVector3(from), b = new T.Spherical().setFromVector3(to);
      let dt = b.theta - a.theta; dt = Math.atan2(Math.sin(dt), Math.cos(dt)); if (Math.abs(dt) > 3.1) dt = Math.PI;
      const s = new T.Spherical();
      this.tween(520, k => { s.set(a.radius + (b.radius - a.radius) * k, a.phi + (b.phi - a.phi) * k, a.theta + dt * k); place(new T.Vector3().setFromSpherical(s)); }, settle);
      place(from);
    } else { place(to); settle(); }
    this.above = tilt < 0.1;
    this.moved = false;
    this.kick();
  }

  resize() {
    const w = this.el.clientWidth, h = this.el.clientHeight;
    if (!w || !h) return;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (!this.moved) this.home(false, this.above ? 0.02 : undefined); else this.kick();
  }

  setFlipped(f) { const was = this.flipped; this.flipped = f; this.sun.position.set(f ? 4 : -4, 9, f ? -4.5 : 4.5); if (was !== f) this.home(was !== undefined, this.above ? 0.02 : undefined); }

  // Animation: draw only while something is changing.
  tween(ms, step, done) { this.tweens.push({ t0: performance.now(), ms, step, done }); this.kick(); }
  kick() { if (!this.raf && !this.dead) this.raf = requestAnimationFrame(t => this.frame(t)); }
  frame(now) {
    this.raf = 0;
    if (this.dead || this.lost) return;
    const run = this.tweens; this.tweens = [];
    for (const w of run) {
      const k = Math.min(1, Math.max(0, (now - w.t0) / w.ms));
      w.step(ease(k));
      if (k < 1) this.tweens.push(w); else w.done?.();
    }
    if (!this.tweens.length && this.controls.enableDamping) this.controls.update();
    this.recenter();
    this.renderer.render(this.scene, this.camera);
    if (this.tweens.length) this.kick();
  }

  setPieces(map, move, animate) {
    animate = animate && !still.matches;
    const G = pieceGeometries();
    const { result, gone } = matchPieces(this.sprites, map, move);
    this.sprites = new Map();
    for (const s of gone) {
      if (animate) this.tween(200, k => s.mesh.scale.setScalar(Math.max(0.001, 1 - k)), () => this.root.remove(s.mesh));
      else this.root.remove(s.mesh);
    }
    for (const { sq, piece, sprite } of result) {
      const [x, z] = this.pos(sq);
      let s = sprite;
      if (!s) {
        const mesh = new T.Mesh(G[piece.type], piece.color === 'w' ? this.white : this.black);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.shared = true;
        // Knights turn partly toward the enemy but keep their profile readable.
        if (piece.type === 'n') mesh.rotation.y = piece.color === 'w' ? -0.62 : 0.62;
        if (piece.type === 'b') mesh.rotation.y = piece.color === 'w' ? -0.5 : Math.PI - 0.5;
        mesh.position.set(x, 0, z);
        this.root.add(mesh);
        s = { mesh, ...piece };
      } else {
        if (s.type !== piece.type) { s.type = piece.type; s.mesh.geometry = G[piece.type]; }
        const p = s.mesh.position, x0 = p.x, y0 = p.y, z0 = p.z, dist = Math.hypot(x - x0, z - z0);
        if (animate && (dist > 0.01 || y0 > 0.01)) {
          const hop = piece.type === 'n' ? 1.05 : Math.min(0.32, dist * 0.12);
          this.tween(260 + Math.min(dist, 7) * 26, k => p.set(x0 + (x - x0) * k, y0 * (1 - k) + Math.sin(Math.PI * k) * hop, z0 + (z - z0) * k), () => p.set(x, 0, z));
        } else p.set(x, 0, z);
      }
      s.mesh.userData.sq = sq;
      this.sprites.set(sq, s);
    }
    this.kick();
  }

  setOverlay(o) {
    this.o = o;
    const t = getTheme().marks, c = this.markCanvas, x = c.getContext('2d'), u = c.width / 8;
    x.clearRect(0, 0, c.width, c.height);
    const at = sq => { const [f, r] = sqXY(sq); return [f, 7 - r]; };
    const fill = (sq, col) => { const [f, r] = at(sq); x.fillStyle = col; x.fillRect(f * u, r * u, u, u); };
    if (o.last) { fill(o.last.from, t.last); fill(o.last.to, t.last); }
    if (o.selected) fill(o.selected, t.select);
    if (o.check) fill(o.check, t.check);
    for (const v of o.cover) fill(v.sq, v.kind === 'hit' ? t.hit : t.blocked);
    for (const m of o.targets) {
      const [f, r] = at(m.to);
      x.beginPath(); x.arc((f + 0.5) * u, (r + 0.5) * u, (m.capture ? 0.42 : 0.15) * u, 0, 7);
      if (m.capture) { x.strokeStyle = t.target; x.lineWidth = 0.09 * u; x.stroke(); } else { x.fillStyle = t.target; x.fill(); }
    }
    for (const sq of o.squares) { const [f, r] = at(sq); x.strokeStyle = t.arrow; x.lineWidth = 0.08 * u; x.strokeRect((f + 0.06) * u, (r + 0.06) * u, 0.88 * u, 0.88 * u); }
    const ac = this.arrowCanvas, ax = ac.getContext('2d');
    ax.clearRect(0, 0, ac.width, ac.height);
    this.arrowSheet.visible = o.arrows.length > 0;
    ax.save(); ax.scale(u, u);
    for (const a of o.arrows) {
      const p = new Path2D(arrowPath(at(a.from).map(v => v + 0.5), at(a.to).map(v => v + 0.5), 0.2));
      ax.fillStyle = a.kind === 'hint' ? t.hint : a.kind === 'hit' ? t.hitArrow : t.arrow; ax.fill(p);
    }
    ax.restore();
    this.arrowMat.map.needsUpdate = true;
    this.markMat.map.needsUpdate = true;
    this.kick();
  }

  // Pointer handling: own pieces drag, everything else turns the board.
  aim(e) {
    const r = this.canvas.getBoundingClientRect();
    this.ray.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), this.camera);
  }
  floor(y = 0) { const p = new T.Vector3(); return this.ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), -y), p) && p; }
  floorSq(y = 0) { const p = this.floor(y); if (!p) return null; const f = Math.floor(p.x + 4), r = 7 - Math.floor(p.z + 4); return f < 0 || f > 7 || r < 0 || r > 7 ? null : xySq(f, r); }
  hitSq(e) { this.aim(e); const h = this.ray.intersectObjects(this.root.children, false)[0]; return h ? h.object.userData.sq : this.floorSq(); }

  onDown(e) {
    if (e.button || !e.isPrimary) { this.cancel(); return; }
    const b = this.board, piece = this.hitSq(e), ground = this.floorSq();
    // A tap aimed at the square a tall piece leans over should still find a legal target.
    const targets = b.selected ? b.legal?.get(b.selected) : null;
    const sq = targets?.some(m => m.to === piece) ? piece : targets?.some(m => m.to === ground) ? ground : b.canDrag(piece) ? piece : b.canDrag(ground) ? ground : piece;
    this.press = { sq, x: e.clientX, y: e.clientY, id: e.pointerId };
    if (b.canDrag(sq)) {
      this.controls.enabled = false;
      this.canvas.setPointerCapture(e.pointerId);
      this.drag = { sq, was: b.selected === sq, on: false, sprite: this.sprites.get(sq) };
      if (!this.drag.was) b.select(sq);
    }
  }
  onMoveTo(e) {
    const p = this.press, d = this.drag;
    if (!p || e.pointerId !== p.id) return;
    if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) p.far = true;
    if (!p.far) return;
    if (!d) { this.moved = true; return; }
    d.on = true;
    this.aim(e);
    const g = this.floor(0.35);
    if (g) { d.sprite.mesh.position.set(Math.max(-4.6, Math.min(4.6, g.x)), 0.35, Math.max(-4.6, Math.min(4.6, g.z))); this.kick(); }
  }
  onUp(e) {
    const p = this.press, d = this.drag;
    this.press = this.drag = null;
    this.controls.enabled = true;
    if (!p || e.pointerId !== p.id) return;
    if (!d) { if (!p.far && p.sq) this.board.tap(p.sq); return; }
    if (!d.on) { if (d.was) this.board.select(null); return; }
    this.aim(e);
    const to = this.floorSq(0.35);
    if (!to || to === d.sq || !this.board.tryMove(d.sq, to)) this.setPieces(this.board.pieces, null, true);
  }
  cancel() { if (this.drag?.on) this.setPieces(this.board.pieces, null, true); this.press = this.drag = null; this.controls.enabled = true; }
}
