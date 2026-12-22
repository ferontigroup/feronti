// Terreno sintético da demonstração. Uma única função contínua alimenta o laboratório 3D,
// a planta 2D, as figuras dos serviços e as transições entre seções.
// Unidades: metros. Origem no canto sudoeste. Cotas relativas a um plano arbitrário (RN = 100 m).

export const W = 360; // leste, m
export const H = 240; // norte, m
export const CELL = 2; // passo da grade, m
export const NX = W / CELL + 1;
export const NY = H / CELL + 1;

const g = (x, y, cx, cy, sx, sy, a, r = 0) => {
  const c = Math.cos(r), s = Math.sin(r);
  const dx = x - cx, dy = y - cy;
  const u = (dx * c + dy * s) / sx, v = (-dx * s + dy * c) / sy;
  return a * Math.exp(-0.5 * (u * u + v * v));
};

/** Eixo do talvegue: y em função de x. */
export const talweg = (x) => 78 + 34 * Math.sin(x / 74 + 0.5) - x * 0.06;

/** Cota do terreno natural no ponto (x, y). */
export function elevation(x, y) {
  let z = 112 + 0.018 * y - 0.014 * x;
  z += g(x, y, 96, 178, 52, 34, 31, 0.35);
  z += g(x, y, 150, 206, 40, 26, 11, -0.4);
  z += g(x, y, 268, 158, 46, 38, 23, -0.5);
  z += g(x, y, 318, 40, 50, 30, 15, 0.3);
  z += g(x, y, 40, 26, 48, 26, 11, 0.1);
  const d = y - talweg(x);
  z -= 9 * Math.exp(-(d * d) / (2 * 17 * 17));
  z += 1.1 * Math.sin(x / 17 + y / 29) * Math.cos(y / 21 - x / 47);
  z += 0.45 * Math.sin(x / 7.3 - y / 11.7);
  return z;
}

/** Declividade em porcentagem, pelo gradiente numérico central. */
export function slopePct(x, y) {
  const h = 1;
  const gx = (elevation(x + h, y) - elevation(x - h, y)) / (2 * h);
  const gy = (elevation(x, y + h) - elevation(x, y - h)) / (2 * h);
  return Math.hypot(gx, gy) * 100;
}

let cache;
/** Grade regular (MDT) com extremos. */
export function grid() {
  if (cache) return cache;
  const z = new Float32Array(NX * NY);
  let min = Infinity, max = -Infinity;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const v = elevation(i * CELL, j * CELL);
    z[j * NX + i] = v;
    if (v < min) min = v;
    if (v > max) max = v;
  }
  return (cache = { z, min, max });
}

// ---------- medições ----------
export const planarDistance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

/** Perfil A-B amostrado a cada `step` m ou menos. */
export function profile(a, b, step = 1) {
  const L = planarDistance(a, b);
  const n = Math.max(2, Math.ceil(L / step));
  const pts = [];
  for (let k = 0; k <= n; k++) {
    const t = k / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
    pts.push({ d: L * t, x, y, z: elevation(x, y) });
  }
  return pts;
}

export function segment(a, b) {
  const za = elevation(a.x, a.y), zb = elevation(b.x, b.y);
  const horizontal = planarDistance(a, b);
  const p = profile(a, b, 1);
  let surface = 0, maxSlope = 0;
  for (let i = 1; i < p.length; i++) {
    const dd = p[i].d - p[i - 1].d, dz = p[i].z - p[i - 1].z;
    surface += Math.hypot(dd, dz);
    maxSlope = Math.max(maxSlope, Math.abs(dz / dd) * 100);
  }
  const dz = zb - za;
  return {
    horizontal, surface, dz, za, zb, maxSlope,
    inclined: Math.hypot(horizontal, dz),
    slopePct: horizontal ? (dz / horizontal) * 100 : 0,
    slopeDeg: horizontal ? (Math.atan(dz / horizontal) * 180) / Math.PI : 0,
    azimuth: ((Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI + 360) % 360,
    profile: p,
  };
}

export function perimeter(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) s += planarDistance(poly[i], poly[(i + 1) % poly.length]);
  return s;
}

/** Área projetada no plano horizontal (fórmula de Gauss). */
export function area(poly) {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}

/** Verdadeiro se algum par de lados não adjacentes se cruza. */
export function selfIntersects(poly) {
  const n = poly.length;
  const o = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (j === i + 1 || (i === 0 && j === n - 1)) continue;
    const a = poly[i], b = poly[(i + 1) % n], c = poly[j], d = poly[(j + 1) % n];
    if (o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0) return true;
  }
  return false;
}

/**
 * Corte e aterro de um platô retangular horizontal, com faces verticais (sem taludes).
 * Integração por prismas de `h` × `h` m, cota no centro de cada prisma.
 */
export function earthwork(r, level, h = 1) {
  let cut = 0, fill = 0, cutArea = 0, fillArea = 0, sum = 0, n = 0;
  for (let y = r.y0 + h / 2; y < r.y1; y += h) for (let x = r.x0 + h / 2; x < r.x1; x += h) {
    const z = elevation(x, y), d = z - level;
    sum += z; n++;
    if (d > 0) { cut += d; cutArea++; } else { fill -= d; fillArea++; }
  }
  const a = h * h;
  return { cut: cut * a, fill: fill * a, cutArea: cutArea * a, fillArea: fillArea * a, area: n * a, balance: sum / n };
}

// ---------- curvas de nível ----------
/** Isolinhas por marching squares com interpolação linear, encadeadas em polilinhas. */
export function contours(f, x0, y0, x1, y1, step, levels) {
  const nx = Math.round((x1 - x0) / step), ny = Math.round((y1 - y0) / step);
  const v = new Float64Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v[j * (nx + 1) + i] = f(x0 + i * step, y0 + j * step);
  const at = (i, j) => v[j * (nx + 1) + i];
  const out = [];
  for (const L of levels) {
    const adj = new Map();
    const pos = new Map();
    const link = (a, b) => {
      if (!adj.has(a)) adj.set(a, []);
      if (!adj.has(b)) adj.set(b, []);
      adj.get(a).push(b); adj.get(b).push(a);
    };
    const hEdge = (i, j) => {
      const k = `h${i},${j}`;
      if (!pos.has(k)) { const a = at(i, j), b = at(i + 1, j); pos.set(k, [x0 + (i + (L - a) / (b - a)) * step, y0 + j * step]); }
      return k;
    };
    const vEdge = (i, j) => {
      const k = `v${i},${j}`;
      if (!pos.has(k)) { const a = at(i, j), b = at(i, j + 1); pos.set(k, [x0 + i * step, y0 + (j + (L - a) / (b - a)) * step]); }
      return k;
    };
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const a = at(i, j) > L, b = at(i + 1, j) > L, c = at(i + 1, j + 1) > L, d = at(i, j + 1) > L;
      const e = [];
      if (a !== b) e.push(hEdge(i, j));
      if (b !== c) e.push(vEdge(i + 1, j));
      if (c !== d) e.push(hEdge(i, j + 1));
      if (d !== a) e.push(vEdge(i, j));
      if (e.length === 2) link(e[0], e[1]);
      else if (e.length === 4) {
        const m = (at(i, j) + at(i + 1, j) + at(i + 1, j + 1) + at(i, j + 1)) / 4 > L;
        if (m === a) { link(e[0], e[1]); link(e[2], e[3]); } else { link(e[3], e[0]); link(e[1], e[2]); }
      }
    }
    const used = new Set();
    const walk = (s) => {
      const line = [s]; used.add(s);
      for (let cur = s; ;) {
        const nxt = adj.get(cur).find((k) => !used.has(k));
        if (!nxt) { if (line.length > 2 && adj.get(cur).includes(s)) line.push(s); break; }
        used.add(nxt); line.push(nxt); cur = nxt;
      }
      return line.map((k) => pos.get(k));
    };
    const lines = [];
    for (const [k, n] of adj) if (n.length === 1 && !used.has(k)) lines.push(walk(k));
    for (const k of adj.keys()) if (!used.has(k)) lines.push(walk(k));
    for (const p of lines) if (p.length > 3) out.push({ level: L, pts: p });
  }
  return out;
}

export const range = (a, b, s) => { const r = []; for (let v = Math.ceil(a / s) * s; v <= b; v += s) r.push(v); return r; };

// ---------- geometria pré-definida do laboratório ----------
export const MARKS = [
  { id: 'M1', x: 40, y: 150 }, { id: 'M2', x: 98, y: 182 }, { id: 'M3', x: 176, y: 188 }, { id: 'M4', x: 262, y: 160 },
  { id: 'M5', x: 322, y: 118 }, { id: 'M6', x: 246, y: 74 }, { id: 'M7', x: 164, y: 96 }, { id: 'M8', x: 78, y: 62 },
];
export const PLATFORM = { x0: 186, x1: 266, y0: 96, y1: 156 };
