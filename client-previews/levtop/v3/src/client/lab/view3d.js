import {
  WebGLRenderer, Scene, PerspectiveCamera, BufferGeometry, BufferAttribute, Float32BufferAttribute, Mesh, MeshLambertMaterial, MeshBasicMaterial, LineSegments, LineBasicMaterial,
  Points, ShaderMaterial, DirectionalLight, HemisphereLight, CanvasTexture, SRGBColorSpace, Color, Vector2, Vector3, DoubleSide, SphereGeometry, Group,
} from 'three';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import { W, H, CELL, NX, NY, grid, elevation, profile, contours, range, PLATFORM } from '../../lib/terrain.mjs';
import { colorAt, ortho, inside, CUT, FILL } from './style.js';
import { reduced, tween } from '../util.js';

const ZC = 118, BASE = 92;
const X = (x) => x - W / 2, Y = (z) => z - ZC, Z = (y) => H / 2 - y;
const V = (x, y, z) => new Vector3(X(x), Y(z), Z(y));
const ACC = '#f7f6f3';

export function createView3D(host, { onPick, onHover, onFrame }) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  const el = renderer.domElement; el.tabIndex = 0; el.setAttribute('role', 'application');
  el.setAttribute('aria-label', 'Modelo tridimensional do terreno. Use as setas para girar e as teclas mais e menos para aproximar ou afastar.');
  host.prepend(el);

  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 10, 3000);
  const sun = new DirectionalLight('#fff4e6', 3.1); sun.position.set(-220, 190, -130); scene.add(sun, new HemisphereLight('#dfe6ea', '#6b5a58', 1.7));

  // ---------- superfície ----------
  const { z: G, min, max } = grid();
  const pos = new Float32Array(NX * NY * 3), col = new Float32Array(NX * NY * 3), uv = new Float32Array(NX * NY * 2), idx = new Uint32Array((NX - 1) * (NY - 1) * 6);
  for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) { pos.set([X(i * CELL), Y(G[k]), Z(j * CELL)], k * 3); uv.set([i / (NX - 1), j / (NY - 1)], k * 2); }
  for (let j = 0, o = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) { const a = j * NX + i, b = a + 1, c = a + NX, d = c + 1; idx.set([a, b, d, a, d, c], o); o += 6; }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(pos, 3)); geo.setAttribute('color', new BufferAttribute(col, 3)); geo.setAttribute('uv', new BufferAttribute(uv, 2)); geo.setIndex(new BufferAttribute(idx, 1)); geo.computeVertexNormals();
  const mat = new MeshLambertMaterial({ vertexColors: true, transparent: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, side: DoubleSide });
  const surf = new Mesh(geo, mat); scene.add(surf);

  // Laterais do bloco: revelam o perfil nas quatro bordas.
  const sk = [], si = [];
  const side = (n, f) => { for (let i = 0; i < n; i++) { const [x, y] = f(i), o = sk.length / 3; sk.push(X(x), Y(elevation(x, y)), Z(y), X(x), Y(BASE), Z(y)); if (i) si.push(o - 2, o - 1, o, o, o - 1, o + 1); } };
  side(NX, (i) => [i * CELL, 0]); side(NY, (i) => [W, i * CELL]); side(NX, (i) => [W - i * CELL, H]); side(NY, (i) => [0, H - i * CELL]);
  const skg = new BufferGeometry(); skg.setAttribute('position', new Float32BufferAttribute(sk, 3)); skg.setIndex(si); skg.computeVertexNormals();
  const skm = new MeshLambertMaterial({ color: '#54323a', transparent: true, side: DoubleSide }); const skirt = new Mesh(skg, skm); scene.add(skirt);

  // ---------- malha ----------
  const wp = []; const S = 3;
  for (let j = 0; j < NY; j += S) for (let i = 0; i < NX; i += S) {
    const p = (a, b) => [X(a * CELL), Y(G[b * NX + a]) + 0.12, Z(b * CELL)];
    if (i + S < NX) wp.push(...p(i, j), ...p(i + S, j));
    if (j + S < NY) wp.push(...p(i, j), ...p(i, j + S));
    if (i + S < NX && j + S < NY) wp.push(...p(i, j), ...p(i + S, j + S));
  }
  const wg = new BufferGeometry(); wg.setAttribute('position', new Float32BufferAttribute(wp, 3));
  const wire = new LineSegments(wg, new LineBasicMaterial({ color: '#e7d9cd', transparent: true, opacity: 0 })); scene.add(wire);

  // ---------- nuvem de pontos ----------
  const NP = 52000, cp = new Float32Array(NP * 3), cc = new Float32Array(NP * 3), cr = new Float32Array(NP), tmp = new Color();
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < NP; i++) {
    const x = rnd() * W, y = rnd() * H, z = elevation(x, y); cp.set([X(x), Y(z), Z(y)], i * 3); cr[i] = rnd();
    const c = colorAt('relief', x, y, z), l = 0.75 + rnd() * 0.45; cc.set(c.map((v) => (v / 255) * l), i * 3);
  }
  const cg = new BufferGeometry(); cg.setAttribute('position', new BufferAttribute(cp, 3)); cg.setAttribute('color', new BufferAttribute(cc, 3)); cg.setAttribute('r', new BufferAttribute(cr, 1));
  const cm = new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { t: { value: 1 }, o: { value: 0 }, s: { value: 2 } },
    vertexShader: 'attribute vec3 color;attribute float r;uniform float t,s;varying vec3 c;varying float a;void main(){float k=smoothstep(r*.65,r*.65+.35,t);vec3 p=position;p.y=mix(130.+r*50.,p.y,k);c=color;a=k;vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=s*(620./-m.z);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform float o;varying vec3 c;varying float a;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(c,o*a);}',
  });
  const cloud = new Points(cg, cm); cloud.frustumCulled = false; scene.add(cloud);

  const inP = (x, y) => x >= PLATFORM.x0 && x <= PLATFORM.x1 && y >= PLATFORM.y0 && y <= PLATFORM.y1;
  // ---------- curvas de nível, ordenadas por cota ----------
  const lines = contours(elevation, 0, 0, W, H, 2, range(min, max, 2)); const thin = [], thick = [], innerIso = [];
  for (const c of lines) { const o = c.level % 10 === 0 ? thick : thin; for (let i = 1; i < c.pts.length; i++) (inP(...c.pts[i - 1]) || inP(...c.pts[i]) ? innerIso : o).push(X(c.pts[i - 1][0]), Y(c.level) + 0.22, Z(c.pts[i - 1][1]), X(c.pts[i][0]), Y(c.level) + 0.22, Z(c.pts[i][1])); }
  const tg = new BufferGeometry(); tg.setAttribute('position', new Float32BufferAttribute(thin, 3));
  const isoThin = new LineSegments(tg, new LineBasicMaterial({ transparent: true, opacity: 0.55 }));
  const isoThick = new LineSegments2(new LineSegmentsGeometry().setPositions(thick), new LineMaterial({ linewidth: 1.8, transparent: true, opacity: 0.95 }));
  const ig = new BufferGeometry(); ig.setAttribute('position', new Float32BufferAttribute(innerIso, 3)); const isoIn = new LineSegments(ig, isoThin.material); // trecho sob o platô
  scene.add(isoThin, isoThick, isoIn);
  const isoColor = (c) => { isoThin.material.color.set(c); isoThick.material.color.set(c); };
  const isoProgress = (t) => { tg.setDrawRange(0, Math.floor((thin.length / 6) * t) * 2); ig.setDrawRange(0, Math.floor((innerIso.length / 6) * t) * 2); isoThick.geometry.instanceCount = Math.floor((thick.length / 6) * t); };

  // ---------- medições ----------
  const meas = new Group(); scene.add(meas); const ball = new SphereGeometry(1, 20, 14);
  const fat = (segs, color, width, dashed) => { const m = new LineSegments2(new LineSegmentsGeometry().setPositions(segs), new LineMaterial({ color, linewidth: width, transparent: true, dashed: !!dashed, dashSize: 3, gapSize: 2.4 })); if (dashed) m.computeLineDistances(); m.renderOrder = 3; return m; };
  const chain = (v) => { const a = []; for (let i = 1; i < v.length; i++) a.push(...v[i - 1].toArray(), ...v[i].toArray()); return a; };
  const drapeLine = (a, b) => profile(a, b, 1.5).map((p) => V(p.x, p.y, p.z + 0.5));
  const dot = (p, r = 2) => { const m = new Mesh(ball, new MeshBasicMaterial({ color: ACC, depthTest: false })); m.position.copy(V(p.x, p.y, elevation(p.x, p.y))); m.userData.r = r; m.renderOrder = 5; return m; };
  const clear = (g) => { for (const c of [...g.children]) { g.remove(c); if (c.geometry !== ball) c.geometry.dispose(); c.material.dispose(); } };
  const cells = (test, colorOf, lift, opacity) => {
    const p = [], c = []; const h = CELL;
    for (let y = 0; y < H; y += h) for (let x = 0; x < W; x += h) {
      if (!test(x + h / 2, y + h / 2)) continue;
      const q = [[x, y], [x + h, y], [x + h, y + h], [x, y + h]].map(([a, b]) => [X(a), lift(a, b), Z(b)]);
      p.push(...q[0], ...q[1], ...q[2], ...q[0], ...q[2], ...q[3]); tmp.set(colorOf(x + h / 2, y + h / 2)); for (let i = 0; i < 6; i++) c.push(tmp.r, tmp.g, tmp.b);
    }
    const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('color', new Float32BufferAttribute(c, 3));
    const m = new Mesh(g, new MeshBasicMaterial({ vertexColors: true, transparent: true, opacity, side: DoubleSide, depthWrite: false })); m.renderOrder = 2; return m;
  };

  let anchors = [], cursor = null, stopMeas = () => {};
  const marker = dot({ x: 0, y: 0 }, 1.6); marker.visible = false; scene.add(marker);

  // ---------- estado ----------
  let st = null, level = null, target = null;
  const paintSurface = (surface) => {
    const map = surface === 'ortho';
    for (let j = 0, k = 0; j < NY; j++) for (let i = 0; i < NX; i++, k++) {
      if (map) { col.set([1, 1, 1], k * 3); continue; }
      const c = colorAt(surface, i * CELL, j * CELL, G[k]); tmp.setRGB(c[0] / 255, c[1] / 255, c[2] / 255, SRGBColorSpace); col.set([tmp.r, tmp.g, tmp.b], k * 3);
    }
    if (map && !mat.userData.tex) { const t = new CanvasTexture(ortho()); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; mat.userData.tex = t; }
    mat.map = map ? mat.userData.tex : null; mat.needsUpdate = true; geo.attributes.color.needsUpdate = true;
  };
  const setPlatform = (lv) => {
    for (let j = PLATFORM.y0 / CELL; j <= PLATFORM.y1 / CELL; j++) for (let i = PLATFORM.x0 / CELL; i <= PLATFORM.x1 / CELL; i++) { const k = j * NX + i; pos[k * 3 + 1] = lv === null ? Y(G[k]) : Y(lv); }
    geo.attributes.position.needsUpdate = true; geo.computeVertexNormals();
  };

  const show = (s) => {
    const c = s.surface === 'cloud', m = s.surface === 'mesh';
    surf.visible = skirt.visible = !c; cm.uniforms.o.value = c ? 1 : 0; cloud.visible = c; mat.opacity = 1; skm.opacity = 1; skm.color.set(m ? '#2b1a1e' : '#54323a');
    wire.material.opacity = m ? 0.62 : 0; wire.visible = m;
    isoThin.visible = isoThick.visible = s.contours; isoIn.visible = s.contours && s.tool !== 'volume'; isoColor(m || c || s.surface === 'ortho' ? '#ffffff' : '#2a1216');
    isoThin.material.opacity = m || c ? 0.3 : 0.5;
  };

  const measure = (s, animate) => {
    stopMeas(); clear(meas); anchors = [];
    const P = s.points;
    if (s.tool === 'volume') {
      const r = PLATFORM, c = [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]];
      meas.add(cells(inP, (x, y) => (elevation(x, y) > s.level ? CUT : FILL), () => Y(s.level) + 0.3, 0.9));
      meas.add(cells((x, y) => inP(x, y) && elevation(x, y) > s.level, () => '#f7f6f3', (x, y) => Y(elevation(x, y)), 0.2));
      const top = c.map(([x, y]) => V(x, y, s.level + 0.4)); meas.add(fat(chain([...top, top[0]]), ACC, 2.4));
      const nat = c.map(([x, y], i) => ({ x, y, n: { x: c[(i + 1) % 4][0], y: c[(i + 1) % 4][1] } })); for (const a of nat) meas.add(fat(chain(drapeLine(a, a.n)), ACC, 1.2, true));
      const mid = V((r.x0 + r.x1) / 2, r.y1, s.level); anchors.push({ v: mid, html: `platô ${s.fmt(s.level, 1)} m`, c: 'dim' });
      return;
    }
    P.forEach((p, i) => { meas.add(dot(p)); anchors.push({ v: V(p.x, p.y, elevation(p.x, p.y) + 2), html: s.tool === 'explore' ? s.tag || '' : s.names[i] }); });
    const grow = []; const add = (m) => { grow.push([m, m.geometry.instanceCount]); meas.add(m); };
    if (s.tool === 'distance' && P.length === 2) {
      const [a, b] = P, lift = Math.max(elevation(a.x, a.y), elevation(b.x, b.y), ...profile(a, b, 3).map((p) => p.z)) + 9;
      add(fat(chain(drapeLine(a, b)), ACC, 3));
      const n = 40, seg = []; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n; seg.push(...V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, lift).toArray(), ...V(a.x + (b.x - a.x) * u, a.y + (b.y - a.y) * u, lift).toArray()); }
      add(fat(seg, ACC, 1.2));
      for (const p of P) add(fat(chain([V(p.x, p.y, elevation(p.x, p.y)), V(p.x, p.y, lift + 2)]), ACC, 1.2));
      anchors.push({ v: V((a.x + b.x) / 2, (a.y + b.y) / 2, lift), html: `${s.fmt(Math.hypot(b.x - a.x, b.y - a.y), 1)} m`, c: 'dim' });
    }
    if (s.tool === 'area' && P.length > 1) {
      const ring = P.length > 2 ? [...P, P[0]] : P; let v = []; for (let i = 1; i < ring.length; i++) v = v.concat(chain(drapeLine(ring[i - 1], ring[i])));
      add(fat(v, ACC, 3));
      if (P.length > 2) { const f = cells((x, y) => inside({ x, y }, P), () => '#a8434a', (x, y) => Y(elevation(x, y)) + 0.35, animate ? 0 : 0.6); meas.add(f); f.userData.full = f.geometry.attributes.position.count; f.userData.fill = true; }
    }
    if (animate) stopMeas = tween(1100, (t) => { for (const [m, n] of grow) m.geometry.instanceCount = Math.ceil(n * Math.min(1, t * 1.4)); const f = meas.children.find((c) => c.userData.fill); if (f) { f.material.opacity = 0.6; f.geometry.setDrawRange(0, Math.floor((f.userData.full * Math.max(0, t * 1.5 - 0.5)) / 6) * 6); } dirty(); });
  };

  // ---------- câmera ----------
  const home = () => { const p = cam.aspect < 1; return { az: -0.62, el: 0.56, r: p ? 880 : cam.aspect < 1.5 ? 740 : cam.aspect < 2 ? 735 : 690, tx: 0, ty: p ? 0 : -6 }; };
  let cur = null, goal = null, raf = 0, on = true, playing = false, need = true;
  const place = () => { const c = Math.cos(cur.el); cam.position.set(cur.tx + cur.r * c * Math.sin(cur.az), cur.ty + cur.r * Math.sin(cur.el), cur.r * c * Math.cos(cur.az)); cam.lookAt(cur.tx, cur.ty, 0); };
  const clampG = () => { goal.el = Math.max(0.14, Math.min(1.5, goal.el)); goal.r = Math.max(280, Math.min(1000, goal.r)); };
  const v3 = new Vector3();
  const tick = () => {
    raf = 0; if (!on) return;
    let moving = playing;
    for (const k of ['az', 'el', 'r', 'tx', 'ty']) { const d = goal[k] - cur[k]; if (Math.abs(d) > (k === 'r' ? 0.3 : 0.0006)) { cur[k] += d * (reduced() ? 1 : 0.13); moving = true; } }
    if (moving || need) {
      need = false; place();
      for (const m of [...meas.children, marker]) if (m.userData.r) m.scale.setScalar((m.userData.r * cam.position.distanceTo(m.position)) / 560);
      renderer.render(scene, cam);
      const w = el.clientWidth, h = el.clientHeight;
      onFrame(anchors.map((a) => { v3.copy(a.v).project(cam); return { x: ((v3.x + 1) / 2) * w, y: ((1 - v3.y) / 2) * h, html: a.html, c: a.c }; }));
    }
    if (moving) raf = requestAnimationFrame(tick);
  };
  const dirty = () => { need = true; if (!raf && on) raf = requestAnimationFrame(tick); };
  const resize = () => {
    const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return;
    const first = !cur, portrait = cam.aspect < 1; renderer.setSize(w, h, false); cam.aspect = w / h;
    // Em telas largas o modelo é deslocado para liberar a coluna de leitura.
    if (w > 1080) cam.setViewOffset(w, h, w * 0.02, 0, w, h); else cam.clearViewOffset();
    // Largura livre entre as duas colunas; o modelo na posição inicial ocupa cerca de 1,1 vez a altura.
    cam.zoom = w > 1080 ? Math.min(0.93, (w * 0.9135 - 522) / (h * 1.1)) : 1;
    cam.updateProjectionMatrix(); cm.uniforms.s.value = 1.5 * renderer.getPixelRatio();
    if (first || portrait !== cam.aspect < 1) { goal = home(); cur = { ...goal }; }
    dirty();
  };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  // ---------- interação ----------
  const ray = (e) => {
    const r = el.getBoundingClientRect(); const n = new Vector2(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
    const o = cam.position, d = new Vector3(n.x, n.y, 0.5).unproject(cam).sub(o).normalize();
    const f = (t) => { const x = o.x + d.x * t + W / 2, y = H / 2 - (o.z + d.z * t); return { x, y, dz: o.y + d.y * t - Y(elevation(x, y)), ok: x >= 0 && x <= W && y >= 0 && y <= H }; };
    let prev = 0; for (let t = 60; t < 1600; t += 2) { const q = f(t); if (q.ok && q.dz <= 0) { let a = prev, b = t; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (f(m).dz > 0) a = m; else b = m; } const p = f(b); return p.ok && Math.abs(p.dz) < 1 ? { x: p.x, y: p.y } : null; } prev = t; }
    return null;
  };
  let down = null;
  el.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, px: e.clientX, py: e.clientY, mv: false }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', (e) => {
    if (down) {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) down.mv = true;
      if (down.mv && goal) { goal.az -= (e.clientX - down.px) * 0.0055; if (e.pointerType !== 'touch') goal.el += (e.clientY - down.py) * 0.004; clampG(); el.classList.add('drag'); dirty(); }
      down.px = e.clientX; down.py = e.clientY; return;
    }
    if (e.pointerType === 'mouse') onHover(ray(e));
  });
  const up = (e) => { el.classList.remove('drag'); if (down && !down.mv && e.type === 'pointerup') { const p = ray(e); if (p) onPick(p); } down = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('pointerleave', () => onHover(null));
  const act = (a) => {
    if (!goal) return;
    if (a === 'left') goal.az -= 0.35; if (a === 'right') goal.az += 0.35; if (a === 'in') goal.r *= 0.84; if (a === 'out') goal.r /= 0.84; if (a === 'up') goal.el += 0.12; if (a === 'down') goal.el -= 0.12;
    clampG(); dirty();
  };
  el.addEventListener('keydown', (e) => { const a = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', '+': 'in', '=': 'in', '-': 'out' }[e.key]; if (a) { e.preventDefault(); act(a); } });

  // ---------- construção do modelo ----------
  let stopPlay = () => {};
  const play = (caption, done) => {
    stopPlay(); if (reduced()) { done?.(); return; }
    playing = true; const s = { surface: 'relief', contours: true };
    paintSurface('relief'); surf.visible = skirt.visible = wire.visible = cloud.visible = isoThin.visible = isoThick.visible = isoIn.visible = true; isoColor('#2a1216');
    cur.az = goal.az - 0.5; const ph = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))); let c = -1; const T = 6400; let t0, id;
    const f = (now) => {
      t0 ??= now; const t = Math.min(1, (now - t0) / T);
      cm.uniforms.t.value = ph(t, 0, 0.38) * 1.02; cm.uniforms.o.value = 1 - ph(t, 0.6, 0.74);
      wire.material.opacity = 0.6 * ph(t, 0.36, 0.5) * (1 - ph(t, 0.68, 0.84)); mat.opacity = skm.opacity = ph(t, 0.52, 0.72); surf.visible = skirt.visible = t > 0.52;
      isoProgress(ph(t, 0.72, 1)); const n = t < 0.36 ? 0 : t < 0.54 ? 1 : t < 0.72 ? 2 : 3; if (n !== c) caption((c = n));
      if (t < 1) id = requestAnimationFrame(f); else { playing = false; isoProgress(1); cm.uniforms.t.value = 1; show(s); caption(-1); done?.(); }
      dirty();
    };
    id = requestAnimationFrame(f);
    stopPlay = () => { cancelAnimationFrame(id); playing = false; isoProgress(1); cm.uniforms.t.value = 1; caption(-1); stopPlay = () => {}; };
  };

  let stopLv = () => {};
  return {
    kind: '3d', el, act, play, stop: () => stopPlay(),
    update(s, { animate = false } = {}) {
      stopPlay();
      if (!st || st.surface !== s.surface) paintSurface(s.surface);
      show(s); st = { ...s };
      const lv = s.tool === 'volume' ? s.level : null;
      if (lv !== target) {
        stopLv(); target = lv;
        const enter = level === null && lv !== null;
        if (enter && !reduced()) { stopLv = tween(900, (t) => { for (let j = PLATFORM.y0 / CELL; j <= PLATFORM.y1 / CELL; j++) for (let i = PLATFORM.x0 / CELL; i <= PLATFORM.x1 / CELL; i++) { const k = j * NX + i; pos[k * 3 + 1] = Y(G[k] + (lv - G[k]) * t); } geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); dirty(); }); } else setPlatform(lv);
        level = lv;
      }
      measure(s, animate); dirty();
    },
    cursor(p) { marker.visible = !!p; if (p) marker.position.copy(V(p.x, p.y, elevation(p.x, p.y))); dirty(); },
    setActive(v) { on = v; if (v) dirty(); },
    destroy() { on = false; stopPlay(); ro.disconnect(); renderer.dispose(); el.remove(); onFrame([]); },
  };
}
