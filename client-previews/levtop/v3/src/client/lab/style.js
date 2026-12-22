import { W, H, elevation, slopePct, talweg, grid } from '../../lib/terrain.mjs';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const ramp = (stops) => {
  const s = stops.map(([t, c]) => [t, hex(c)]);
  return (t) => {
    if (t <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) if (t <= s[i][0]) { const k = (t - s[i - 1][0]) / (s[i][0] - s[i - 1][0]); return s[i][1].map((v, j) => s[i - 1][1][j] + (v - s[i - 1][1][j]) * k); }
    return s.at(-1)[1];
  };
};
export const RELIEF = [[0, '#4a565d'], [0.18, '#76838a'], [0.4, '#a7a299'], [0.62, '#c4a88f'], [0.82, '#dcc9b2'], [1, '#f1ece3']];
export const SLOPE = [[0, '#dcd8cf'], [0.25, '#b9a493'], [0.5, '#96645a'], [0.75, '#7a2c38'], [1, '#450e19']];
export const SLOPE_MAX = 60; // %
export const CUT = '#a8434a', FILL = '#8fa7b0';
const relief = ramp(RELIEF), slope = ramp(SLOPE);
export const css = (stops) => `linear-gradient(90deg, ${stops.map(([t, c]) => `${c} ${t * 100}%`).join(', ')})`;

/** Cor (0-255) da representação escolhida no ponto dado. */
export const colorAt = (surface, x, y, z = elevation(x, y)) => {
  const { min, max } = grid();
  if (surface === 'slope') return slope(Math.min(1, slopePct(x, y) / SLOPE_MAX));
  if (surface === 'mesh') return [30, 28, 31];
  return relief((z - min) / (max - min));
};

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
export const roadY = (x) => 120 + 20 * Math.sin(x / 58 + 1.9) + x * 0.05;

let orthoCache, painter;
/** Ortofoto sintética: vegetação junto ao talvegue, solo exposto, via e curso d'água. */
function* paint() {
  const k = 3, w = W * k, h = H * k, cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d'), im = ctx.createImageData(w, h);
  for (let j = 0; j < h; j++, j % 12 || (yield)) for (let i = 0; i < w; i++) {
    const x = i / k, y = H - j / k, n = noise(x / 22, y / 22) * 0.6 + noise(x / 7, y / 7) * 0.3 + noise(x / 1.4, y / 1.4) * 0.1, f = 0.86 + noise(x / 0.7, y / 0.7) * 0.24;
    const d = Math.abs(y - talweg(x)), r = Math.abs(y - roadY(x));
    let c = n > 0.56 ? [150, 118, 88] : n > 0.44 ? [134, 132, 88] : [108, 118, 74];
    if (d < 3) c = [84, 96, 96]; else if (d < 7) c = [112, 104, 80];
    if (r < 4) c = [186, 172, 152]; else if (r < 9) c = [158, 106, 78];
    const o = (j * w + i) * 4; im.data[o] = c[0] * f; im.data[o + 1] = c[1] * f; im.data[o + 2] = c[2] * f; im.data[o + 3] = 255;
  }
  ctx.putImageData(im, 0, 0); yield;
  for (let i = 0; i < 2600; i++) {
    if (i % 200 === 199) yield;
    const x = hash(i, 1) * W, y = hash(i, 2) * H, d = Math.abs(y - talweg(x));
    if (Math.abs(y - roadY(x)) < 12 || d < 5 || hash(i, 3) > Math.exp(-d / 26) + (noise(x / 24, y / 24) > 0.62 ? 0.5 : 0.03)) continue;
    const r = (1.6 + hash(i, 4) * 2.6) * k, px = x * k, py = (H - y) * k;
    ctx.fillStyle = 'rgba(20,24,16,.4)'; ctx.beginPath(); ctx.arc(px + r * 0.45, py + r * 0.45, r, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(px - r * 0.35, py - r * 0.35, 0, px, py, r); g.addColorStop(0, '#7f8b55'); g.addColorStop(1, '#3c4a2c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill();
  }
  orthoCache = cv;
}
export function ortho() {
  painter ??= paint();
  while (!orthoCache) painter.next();
  return orthoCache;
}
/** Prepara a ortofoto aos poucos, em tempo ocioso, para que a primeira troca não trave a página. */
export function warmOrtho() {
  const idle = window.requestIdleCallback ?? ((f) => setTimeout(f, 30));
  painter ??= paint();
  const step = () => { if (!orthoCache) { painter.next(); idle(step); } };
  idle(step);
}

export const inside = (p, poly) => {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c; }
  return c;
};
