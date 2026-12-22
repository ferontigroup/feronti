import { W, H, elevation, contours, range, grid, PLATFORM, MARKS } from '../../lib/terrain.mjs';
import { colorAt, ortho, CUT, FILL } from './style.js';
import { tween } from '../util.js';

/** Planta: mesma geometria e mesmas medições, desenhadas em canvas 2D. Também é a alternativa sem WebGL. */
export function createView2D(host, { onPick, onHover, onFrame }) {
  const el = document.createElement('canvas'), ctx = el.getContext('2d'); el.className = 'plan'; el.setAttribute('role', 'img'); el.setAttribute('aria-label', 'Planta do terreno. Use os marcos M1 a M8 para medir pelo teclado.'); host.prepend(el);
  const { min, max } = grid(); const iso = contours(elevation, 0, 0, W, H, 2, range(min, max, 2)); const cache = {};
  let st = null, k = 1, ox = 0, oy = 0, dpr = 1, on = true, cur = null, prog = 1, stop = () => {};
  const X = (x) => ox + x * k, Y = (y) => oy + (H - y) * k;

  const raster = (surface) => {
    if (cache[surface]) return cache[surface];
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x2 = c.getContext('2d');
    const o = surface === 'ortho' ? (x2.drawImage(ortho(), 0, 0, W, H), x2.getImageData(0, 0, W, H)) : null, im = x2.createImageData(W, H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = i + 0.5, y = H - j - 0.5, z = elevation(x, y), gx = elevation(x + 1, y) - z, gy = elevation(x, y + 1) - z;
      const sh = Math.max(0.35, (0.62 - gx * 0.62 * -1 + gy * -0.55) / Math.sqrt(1 + gx * gx + gy * gy) + 0.3);
      const q = (j * W + i) * 4; const c3 = o ? [o.data[q], o.data[q + 1], o.data[q + 2]] : surface === 'cloud' ? [20, 20, 23] : colorAt(surface, x, y, z);
      for (let n = 0; n < 3; n++) im.data[q + n] = c3[n] * (surface === 'cloud' ? 1 : Math.min(1.12, sh)); im.data[q + 3] = 255;
    }
    x2.putImageData(im, 0, 0); return (cache[surface] = c);
  };
  const poly = (p, close) => { ctx.beginPath(); p.forEach(([x, y], i) => (i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y)))); if (close) ctx.closePath(); };

  const draw = () => {
    if (!st || !on || !el.width) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, el.width, el.height); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(raster(st.surface), ox, oy, W * k, H * k);
    if (st.surface === 'mesh') { ctx.strokeStyle = 'rgba(231,217,205,.5)'; ctx.lineWidth = 0.6; ctx.beginPath(); for (let x = 0; x <= W; x += 6) { ctx.moveTo(X(x), Y(0)); ctx.lineTo(X(x), Y(H)); } for (let y = 0; y <= H; y += 6) { ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(W), Y(y)); } ctx.stroke(); }
    if (st.surface === 'cloud') { let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 16000; i++) { const x = r() * W, y = r() * H, c = colorAt('relief', x, y); ctx.fillStyle = `rgb(${c.map(Math.round)})`; ctx.fillRect(X(x), Y(y), 1.4, 1.4); } }
    if (st.contours) { ctx.strokeStyle = st.surface === 'relief' || st.surface === 'slope' ? '#2a1216' : '#fff'; for (const c of iso) { const m = c.level % 10 === 0; ctx.lineWidth = m ? 1.3 : 0.6; ctx.globalAlpha = m ? 0.9 : 0.5; poly(c.pts); ctx.stroke(); } ctx.globalAlpha = 1; }
    const A = [], P = st.points; ctx.strokeStyle = '#f7f6f3';
    if (st.tool === 'volume') {
      const r = PLATFORM; for (let y = r.y0; y < r.y1; y += 2) for (let x = r.x0; x < r.x1; x += 2) { ctx.fillStyle = elevation(x + 1, y + 1) > st.level ? CUT : FILL; ctx.fillRect(X(x), Y(y + 2), 2 * k + 0.5, 2 * k + 0.5); }
      ctx.lineWidth = 2.4; ctx.strokeRect(X(r.x0), Y(r.y1), (r.x1 - r.x0) * k, (r.y1 - r.y0) * k); A.push({ x: X((r.x0 + r.x1) / 2), y: Y(r.y1), html: `platô ${st.fmt(st.level, 1)} m`, c: 'dim' });
    } else {
      if (st.tool !== 'explore' && P.length < 2) { ctx.fillStyle = '#f7f6f3'; MARKS.forEach((m) => { ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.arc(X(m.x), Y(m.y), 2.5, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1; }
      if (st.tool === 'area' && P.length > 2) { poly(P.map((p) => [p.x, p.y]), true); ctx.fillStyle = `rgba(168,67,74,${0.55 * prog})`; ctx.fill(); }
      if (P.length > 1) { const r = st.tool === 'area' && P.length > 2 ? [...P, P[0]] : P; const len = r.reduce((s, p, i) => s + (i ? Math.hypot(p.x - r[i - 1].x, p.y - r[i - 1].y) : 0), 0) * k; ctx.setLineDash([len * prog, len]); poly(r.map((p) => [p.x, p.y])); ctx.lineWidth = 2.6; ctx.stroke(); ctx.setLineDash([]); }
      if (st.tool === 'distance' && P.length === 2) A.push({ x: X((P[0].x + P[1].x) / 2), y: Y((P[0].y + P[1].y) / 2), html: `${st.fmt(Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), 1)} m`, c: 'dim' });
      P.forEach((p, i) => { ctx.fillStyle = '#f7f6f3'; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), 5, 0, 7); ctx.fill(); A.push({ x: X(p.x), y: Y(p.y) - 6, html: st.tool === 'explore' ? st.tag || '' : st.names[i] }); });
    }
    if (cur) { ctx.fillStyle = '#651525'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(cur.x), Y(cur.y), 6, 0, 7); ctx.fill(); ctx.stroke(); }
    onFrame(A);
  };
  const ro = new ResizeObserver(() => { const w = host.clientWidth, h = host.clientHeight; dpr = Math.min(2, devicePixelRatio || 1); el.width = w * dpr; el.height = h * dpr; const wide = w > 1080; const pad = wide ? 90 : 14, col = Math.max(76, (w - 1760) / 2 + 76), L = wide ? col + 236 : 14, R = wide ? col + 290 : 14; k = Math.min((w - L - R) / W, (h - pad * 2) / H); ox = L + (w - L - R - W * k) / 2; oy = (h - H * k) / 2; draw(); }); ro.observe(host);
  const at = (e) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left - ox) / k, y = H - (e.clientY - r.top - oy) / k; return x >= 0 && x <= W && y >= 0 && y <= H ? { x, y } : null; };
  el.addEventListener('click', (e) => { const p = at(e); if (p) onPick(p); }); el.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && onHover(at(e))); el.addEventListener('pointerleave', () => onHover(null));
  return {
    kind: '2d', el, act() {}, play(_, done) { done?.(); }, stop() {},
    update(s, { animate } = {}) { st = { ...s }; stop(); prog = 1; if (animate) stop = tween(1100, (t) => { prog = t; draw(); }); else draw(); },
    cursor(p) { cur = p; draw(); }, setActive(v) { on = v; if (v) draw(); }, destroy() { stop(); ro.disconnect(); el.remove(); onFrame([]); },
  };
}
