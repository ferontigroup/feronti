// Modelos procedurais. Cada peça vira uma única geometria com cor (pintura) e densidade (radiografia).
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const P = Math.PI;
const COR = {
  casco: '#cfd6d3', aco: '#8d979a', escuro: '#3a454b', solda: '#a9b1b1', gas: '#e2a90c',
  agua: '#2f7d4f', oleo: '#2b3135', guarda: '#e2a90c', concreto: '#bdbdb4', vidro: '#7e949c', ceramica: '#7a3b2c', terra: '#a49a86',
};

class Peca {
  constructor() { this.g = []; }
  // d: densidade na radiografia; pinta: 1 quando a peça recebe a pintura final na etapa de revestimento
  add(geo, cor, d = 0.1, { p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1], pinta = 0 } = {}) {
    const m = new T.Matrix4().compose(new T.Vector3(...p), new T.Quaternion().setFromEuler(new T.Euler(...r)), new T.Vector3(...s));
    geo.applyMatrix4(m);
    const n = geo.attributes.position.count, c = new T.Color(COR[cor] || cor);
    const col = new Float32Array(n * 3), ex = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) { col.set([c.r, c.g, c.b], i * 3); ex.set([d, pinta], i * 2); }
    geo.setAttribute('color', new T.BufferAttribute(col, 3));
    geo.setAttribute('extra', new T.BufferAttribute(ex, 2));
    geo.deleteAttribute('uv');
    this.g.push(geo);
    return this;
  }
  cil(r, h, cor, d, o, seg = 40, aberto = false, r2 = r) { return this.add(new T.CylinderGeometry(r, r2, h, seg, 1, aberto), cor, d, o); }
  box(x, y, z, cor, d, o) { return this.add(new T.BoxGeometry(x, y, z), cor, d, o); }
  toro(r, t, cor, d, o, seg = 72) { return this.add(new T.TorusGeometry(r, t, 10, seg), cor, d, o); }
  tubo(pts, r, cor, d, o, raio = 0.3) {
    // tubulação com curvas de raio constante
    const v = pts.map(p => new T.Vector3(...p)), path = new T.CurvePath();
    let a = v[0];
    for (let i = 1; i < v.length - 1; i++) {
      const e = v[i].clone().add(v[i - 1].clone().sub(v[i]).setLength(raio));
      const f = v[i].clone().add(v[i + 1].clone().sub(v[i]).setLength(raio));
      path.add(new T.LineCurve3(a, e)); path.add(new T.QuadraticBezierCurve3(e, v[i], f)); a = f;
    }
    path.add(new T.LineCurve3(a, v[v.length - 1]));
    return this.add(new T.TubeGeometry(path, 26 * v.length, r, 18, false), cor, d, o);
  }
  // par de flanges com parafusos; eixo local Y
  flange(p, r, eixo = 'y', cor = 'aco', o = {}) {
    const rot = eixo === 'x' ? [0, 0, P / 2] : eixo === 'z' ? [P / 2, 0, 0] : [0, 0, 0];
    const q = new T.Quaternion().setFromEuler(new T.Euler(...rot)), c = new T.Vector3(...p);
    const at = (x, y, z) => new T.Vector3(x, y, z).applyQuaternion(q).add(c).toArray();
    for (const y of [-0.035, 0.035]) this.cil(r * 1.65, 0.05, cor, 0.16, { ...o, p: at(0, y, 0), r: rot }, 36);
    const n = r > 0.2 ? 16 : 8;
    for (let i = 0; i < n; i++) {
      const a = i / n * P * 2;
      this.cil(0.022, 0.17, 'escuro', 0.2, { p: at(Math.cos(a) * r * 1.38, 0, Math.sin(a) * r * 1.38), r: rot }, 6);
    }
    return this;
  }
  valvula(p, r, eixo = 'x', cor = 'escuro') {
    this.add(new T.SphereGeometry(r * 1.75, 24, 16), cor, 0.16, { p });
    const d = eixo === 'x' ? [1, 0, 0] : eixo === 'y' ? [0, 1, 0] : [0, 0, 1];
    for (const s of [-1, 1]) this.flange(p.map((v, i) => v + d[i] * s * r * 2.3), r, eixo);
    const up = eixo === 'y' ? [0, 0, 1] : [0, 1, 0], m = k => p.map((v, i) => v + up[i] * k);
    const rr = eixo === 'y' ? [P / 2, 0, 0] : [0, 0, 0];
    this.cil(r * 0.32, r * 3.4, 'aco', 0.24, { p: m(r * 2.6), r: rr }, 12);
    this.toro(r * 1.7, r * 0.17, 'guarda', 0.14, { p: m(r * 4.2), r: eixo === 'y' ? [0, 0, 0] : [P / 2, 0, 0] }, 36);
    for (const a of [0, P / 2]) this.cil(r * 0.1, r * 3.3, 'guarda', 0.1, { p: m(r * 4.2), r: eixo === 'y' ? [0, 0, a] : [P / 2, 0, a] }, 6);
    return this;
  }
  fim() { return mergeGeometries(this.g); }
}

const calota = (r, prof, lado) => {
  const g = new T.SphereGeometry(r, 64, 20, 0, P * 2, 0, P / 2);
  g.applyMatrix4(new T.Matrix4().makeScale(1, prof / r, 1));
  g.applyMatrix4(new T.Matrix4().makeRotationZ(lado > 0 ? -P / 2 : P / 2));
  return g;
};

export const VASO = { r: 0.95, l: 4.4 };          // raio e comprimento do costado (m)
export const PORO = new T.Vector3(0.72, 0.36, 0.9); // indicação na solda

export function vaso() {
  const { r, l } = VASO, a = new Peca(), Z = [0, 0, P / 2], f = { pinta: 1 };
  // costado, parede interna e tampos elípticos 2:1
  a.cil(r, l, 'casco', 0.07, { r: Z, ...f }, 96, true);
  a.cil(r - 0.045, l, 'escuro', 0.045, { r: Z }, 96, true);
  for (const s of [-1, 1]) {
    a.add(calota(r, r / 2, s), 'casco', 0.08, { p: [s * l / 2, 0, 0], ...f });
    a.add(calota(r - 0.05, r / 2 - 0.05, s), 'escuro', 0.05, { p: [s * l / 2, 0, 0] });
  }
  // cordões circunferenciais e longitudinais
  for (const x of [-l / 2, -0.76, 0.72, l / 2]) a.toro(r + 0.003, 0.021, 'solda', 0.3, { p: [x, 0, 0], r: [0, P / 2, 0], ...f }, 110);
  for (const [x, c, an] of [[-1.48, 1.42, 0.5], [-0.02, 1.46, 1.05], [1.46, 1.46, 0.6]])
    a.cil(0.02, c, 'solda', 0.3, { p: [x, Math.sin(an) * r, Math.cos(an) * r], r: Z, ...f }, 8);
  // internos: defletor de entrada, chicana perfurada, vertedouro, eliminador de névoa
  a.box(0.05, 0.7, 0.8, 'aco', 0.13, { p: [-1.72, 0.3, 0], r: [0, 0, 0.25] });
  a.cil(r - 0.06, 0.03, 'aco', 0.05, { p: [-1.05, 0, 0], r: Z }, 64);
  for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) if (i * i + j * j < 27)
    a.toro(0.05, 0.008, 'aco', 0.09, { p: [-1.05, i * 0.15, j * 0.15], r: [0, P / 2, 0] }, 14);
  a.add(new T.CylinderGeometry(r - 0.06, r - 0.06, 0.04, 48, 1, false, 0, P), 'aco', 0.1, { p: [1.22, 0, 0], r: [0, 0, -P / 2] });
  for (let i = 0; i < 9; i++) a.box(0.018, 0.34, 1.1, 'aco', 0.07, { p: [1.45 + i * 0.062, 0.6, 0], r: [0, 0, 0.35] });
  for (let i = 0; i < 6; i++) a.toro(0.2, 0.012, 'aco', 0.1, { p: [1.72, -0.75 + i * 0.02, 0], r: [P / 2, 0, 0] }, 30);
  // selas
  for (const x of [-1.45, 1.45]) {
    a.box(0.36, 0.62, 1.5, 'escuro', 0.07, { p: [x, -1.12, 0] });
    a.box(0.5, 0.06, 1.7, 'escuro', 0.1, { p: [x, -1.42, 0] });
    const arco = new T.CylinderGeometry(r + 0.028, r + 0.028, 0.44, 40, 1, true, -1.05, 2.1);
    a.add(arco, 'escuro', 0.06, { p: [x, 0, 0], r: [P, 0, P / 2] });
  }
  // bocais: boca de visita, saída de gás, entrada, dreno, instrumentos
  a.cil(0.3, 0.42, 'casco', 0.08, { p: [0.1, r + 0.12, 0], ...f }, 40, true).flange([0.1, r + 0.34, 0], 0.3, 'y', 'casco', f);
  a.toro(0.31, 0.022, 'solda', 0.3, { p: [0.1, r - 0.03, 0], r: [P / 2, 0, 0], ...f }, 48);
  for (const [x, rr] of [[1.72, 0.17], [-1.72, 0.17]]) {
    a.cil(rr, 0.5, 'casco', 0.1, { p: [x, r + 0.12, 0], ...f }, 28, true).flange([x, r + 0.4, 0], rr);
    a.toro(rr + 0.01, 0.02, 'solda', 0.3, { p: [x, r - 0.01, 0], r: [P / 2, 0, 0], ...f }, 36);
  }
  a.cil(0.13, 0.45, 'casco', 0.1, { p: [0.72, -r - 0.12, 0], ...f }, 24, true).flange([0.72, -r - 0.32, 0], 0.13);
  a.cil(0.05, 1.05, 'vidro', 0.12, { p: [-0.35, 0, r + 0.2] }, 16);
  for (const y of [-0.48, 0.48]) a.cil(0.035, 0.36, 'aco', 0.16, { p: [-0.35, y, r + 0.05], r: [P / 2, 0, 0] }, 12);
  return a.fim();
}

export function linhas() { // tubulação e acesso ligados ao vaso em operação
  const a = new Peca(), r = VASO.r;
  a.tubo([[1.72, r + 0.45, 0], [1.72, 1.95, 0], [9, 1.95, 0]], 0.16, 'gas', 0.11, {}, 0.34);
  a.valvula([3.4, 1.95, 0], 0.16);
  a.tubo([[-1.72, r + 0.45, 0], [-1.72, 1.8, 0], [-9, 1.8, 0]], 0.16, 'oleo', 0.11, {}, 0.34);
  a.valvula([-3.3, 1.8, 0], 0.16);
  a.tubo([[0.72, -r - 0.3, 0], [0.72, -1.3, 0], [0.72, -1.3, -2.6], [9, -1.3, -2.6]], 0.1, 'agua', 0.12, {}, 0.05);
  for (const x of [-4.6, 4.8]) {
    a.box(0.14, 3.2, 0.14, 'aco', 0.1, { p: [x, x > 0 ? 0.13 : -0.02, 0] });
    a.box(0.16, 0.1, 0.7, 'aco', 0.1, { p: [x, x > 0 ? 1.74 : 1.59, 0] });
  }
  // plataforma e guarda-corpo atrás do vaso
  a.box(4.4, 0.05, 0.8, 'aco', 0.04, { p: [0, 0.82, -1.5] });
  for (let i = 0; i < 6; i++) { a.cil(0.022, 1, 'guarda', 0.08, { p: [-2.15 + i * 0.86, 1.33, -1.88] }, 8); }
  for (const y of [1.36, 1.82]) a.cil(0.022, 4.3, 'guarda', 0.08, { p: [0, y, -1.88], r: [0, 0, P / 2] }, 8);
  for (const x of [-2, 2]) a.box(0.1, 2.4, 0.1, 'aco', 0.08, { p: [x, -0.4, -1.8] });
  return a.fim();
}

export function agua() {
  const { r, l } = VASO, R = r - 0.06, p = [];
  for (let i = 0; i <= 14; i++) { const t = i / 14 * P / 2; p.push(new T.Vector2(Math.sin(t) * R, -l / 2 - Math.cos(t) * (r / 2 - 0.06))); }
  for (let i = 14; i >= 0; i--) { const t = i / 14 * P / 2; p.push(new T.Vector2(Math.sin(t) * R, l / 2 + Math.cos(t) * (r / 2 - 0.06))); }
  const g = new T.LatheGeometry(p, 72); g.rotateZ(P / 2); return g;
}

export function poros() {
  const a = new Peca(), s = [[0, 0, .017], [.009, .038, .012], [-.007, -.034, .014], [.005, .066, .008], [-.009, .02, .009], [.008, -.06, .01], [0, -.088, .007], [-.004, .092, .006]];
  const base = Math.atan2(PORO.y, PORO.z);
  for (const [x, t, r] of s) {
    const an = base + t;
    a.add(new T.SphereGeometry(r, 14, 10), 'escuro', -0.3, { p: [PORO.x + x, Math.sin(an) * .955, Math.cos(an) * .955] });
  }
  return a.fim();
}

export function lingas() {
  const a = new Peca();
  for (const x of [-1.45, 1.45]) {
    a.toro(VASO.r + 0.05, 0.035, 'gas', 0.08, { p: [x, 0, 0], r: [0, P / 2, 0] });
    const g = new T.Vector3(0, 3.6, 0).sub(new T.Vector3(x, VASO.r, 0));
    a.cil(0.03, g.length(), 'escuro', 0.16, { p: [x / 2, (3.6 + VASO.r) / 2, 0], r: [0, 0, -Math.atan2(g.x, g.y)] }, 10);
  }
  a.toro(0.16, 0.05, 'gas', 0.2, { p: [0, 3.74, 0] }, 30).cil(0.035, 6, 'escuro', 0.2, { p: [0, 6.85, 0] }, 10);
  return a.fim();
}

export function anel() { const a = new Peca(); a.toro(VASO.r + 0.09, 0.028, 'gas', 0.2, { r: [0, P / 2, 0] }); a.cil(0.02, 0.9, 'escuro', 0.15, { p: [0, 0.2, VASO.r + 0.5], r: [P / 2 - .3, 0, 0] }, 10); return a.fim(); }

// ---------- famílias de equipamento ----------
export function coluna() {
  const a = new Peca();
  a.cil(0.72, 4.4, 'casco', 0.07, {}, 72, true).cil(0.68, 4.4, 'escuro', 0.04, {}, 72, true);
  for (const s of [-1, 1]) { const g = new T.SphereGeometry(0.72, 56, 18, 0, P * 2, 0, P / 2); a.add(g, 'casco', 0.08, { p: [0, s * 2.2, 0], s: [1, 0.5, 1], r: [s > 0 ? 0 : P, 0, 0] }); }
  for (let y = -2.2; y <= 2.21; y += 1.1) a.toro(0.723, 0.018, 'solda', 0.3, { p: [0, y, 0], r: [P / 2, 0, 0] });
  for (let i = 0; i < 9; i++) {
    const y = -1.5 + i * 0.4, s = i % 2 ? 1 : -1;
    a.cil(0.67, 0.025, 'aco', 0.06, { p: [0, y, 0] }, 56);
    a.box(0.025, 0.34, 0.9, 'aco', 0.12, { p: [s * 0.42, y - 0.14, 0] });
    for (let j = -3; j <= 3; j++) a.cil(0.04, 0.05, 'aco', 0.13, { p: [j * 0.11, y + 0.04, 0.12] }, 10).cil(0.04, 0.05, 'aco', 0.13, { p: [j * 0.11, y + 0.04, -0.2] }, 10);
  }
  a.cil(0.72, 0.9, 'escuro', 0.06, { p: [0, -2.85, 0] }, 56, true, 0.9).cil(1, 0.06, 'escuro', 0.12, { p: [0, -3.3, 0] }, 56);
  for (const [y, z] of [[1.5, 1], [-0.3, 1], [-1.7, 1]]) a.cil(0.13, 0.5, 'casco', 0.1, { p: [0.92, y, 0], r: [0, 0, P / 2] }, 24, true).flange([1.18, y, 0], 0.13, 'x');
  a.tubo([[0, 2.5, 0], [0, 3.1, 0], [-1.3, 3.1, 0], [-1.3, -3.3, 0]], 0.13, 'gas', 0.11, {}, 0.3);
  for (const y of [0.7, 2.05]) {
    a.toro(1.12, 0.02, 'guarda', 0.08, { p: [0, y + 0.5, 0], r: [P / 2, 0, 0] }).toro(0.94, 0.1, 'aco', 0.05, { p: [0, y, 0], r: [P / 2, 0, 0], s: [1.03, 1.03, .3] });
    for (let i = 0; i < 12; i++) a.cil(0.014, 0.5, 'guarda', 0.08, { p: [Math.cos(i * P / 6) * 1.12, y + 0.25, Math.sin(i * P / 6) * 1.12] }, 6);
  }
  return a.fim();
}

export function transformador() {
  const a = new Peca();
  a.box(3.1, 1.9, 1.3, 'casco', 0.07).box(3.0, 1.8, 1.2, 'escuro', 0.03).box(3.3, 0.08, 1.5, 'aco', 0.08, { p: [0, 0.99, 0] });
  for (const y of [-0.72, 0.72]) a.box(2.6, 0.26, 0.34, 'aco', 0.16, { p: [0, y, 0] });
  for (const x of [-0.95, 0, 0.95]) {
    a.box(0.28, 1.2, 0.34, 'aco', 0.16, { p: [x, 0, 0] });
    for (const [r, n] of [[0.27, 15], [0.4, 12]]) for (let i = 0; i < n; i++) a.toro(r, r > 0.3 ? 0.03 : 0.022, 'gas', 0.045, { p: [x, -0.5 + i / (n - 1), 0], r: [P / 2, 0, 0] }, 40);
    for (let i = 0; i < 7; i++) a.cil(0.17 - i * 0.008, 0.045, 'ceramica', 0.09, { p: [x, 1.18 + i * 0.13, 0.28] }, 28);
    a.cil(0.08, 1.05, 'ceramica', 0.1, { p: [x, 1.55, 0.28] }, 20).cil(0.03, 1.4, 'aco', 0.3, { p: [x, 1.6, 0.28] }, 10);
    for (let i = 0; i < 3; i++) a.cil(0.09, 0.04, 'ceramica', 0.09, { p: [x, 1.12 + i * 0.1, -0.4] }, 20);
    a.cil(0.022, 0.5, 'aco', 0.3, { p: [x, 1.2, -0.4] }, 8);
  }
  for (const s of [-1, 1]) for (let i = 0; i < 14; i++) a.box(0.03, 1.45, 0.36, 'casco', 0.028, { p: [-1.35 + i * 0.208, -0.05, s * 0.9] });
  a.cil(0.27, 1.5, 'casco', 0.07, { p: [-1, 1.95, -0.62], r: [0, 0, P / 2] }, 32).tubo([[-0.6, 1.7, -0.62], [-0.6, 1.3, -0.62], [-0.6, 1.3, -0.3], [-0.6, 0.95, -0.3]], 0.04, 'aco', 0.14, {}, 0.08);
  for (const z of [-0.45, 0.45]) a.box(3.3, 0.14, 0.14, 'escuro', 0.1, { p: [0, -1.03, z] });
  a.box(0.5, 0.8, 0.25, 'aco', 0.08, { p: [1.72, -0.2, 0.2] });
  return a.fim();
}

export function turbinaFixa() {
  const a = new Peca(), Z = [0, 0, P / 2];
  const perfil = [[.45, -1.9], [.62, -1.75], [.7, -1.2], [.95, -.2], [1.22, .8], [1.36, 1.35], [1.3, 1.6], [.6, 1.72]].map(p => new T.Vector2(...p));
  a.add(new T.LatheGeometry(perfil, 72), 'casco', 0.07, { r: [0, 0, -P / 2] });
  a.add(new T.LatheGeometry(perfil.map(v => new T.Vector2(v.x - .06, v.y * .97)), 72), 'escuro', 0.04, { r: [0, 0, -P / 2] });
  for (const z of [-1, 1]) { const g = new T.BoxGeometry(3.3, .1, .16); a.add(g, 'casco', 0.1, { p: [-.1, 0, z * 1.02], r: [0, -z * .2, 0] }); for (let i = 0; i < 11; i++) a.cil(.03, .2, 'escuro', .2, { p: [-1.6 + i * .3, 0, z * (.76 + i * .062)] }, 6); }
  a.cil(.3, .7, 'gas', .1, { p: [-1.25, .9, 0] }, 32, true).flange([-1.25, 1.28, 0], .3).cil(.62, .8, 'casco', .07, { p: [1.05, -1.4, 0] }, 40, true);
  for (const x of [-2.3, 2.15]) a.box(.42, .7, .75, 'escuro', .08, { p: [x, -.12, 0] });
  for (const x of [-2.3, 0, 2.15]) a.box(.5, 1.1, 1.5, 'escuro', .04, { p: [x, -1.3, 0] });
  a.box(5.6, .14, 1.9, 'aco', .06, { p: [0, -1.88, 0] });
  return a.fim();
}
export function turbinaRotor() {
  const a = new Peca();
  a.cil(.13, 5.4, 'aco', .16, { r: [0, 0, P / 2] }, 24);
  for (let i = 0; i < 9; i++) {
    const x = -1.4 + i * .34, R = .48 + i * .082, n = 30;
    a.cil(R * .55, .11, 'aco', .1, { p: [x, 0, 0], r: [0, 0, P / 2] }, 36);
    for (let k = 0; k < n; k++) { const t = k / n * P * 2, rr = R * .77; a.box(.1, R * .46, .012, 'aco', .13, { p: [x, Math.cos(t) * rr, Math.sin(t) * rr], r: [t, .5, 0] }); }
  }
  a.cil(.3, .1, 'aco', .16, { p: [2.62, 0, 0], r: [0, 0, P / 2] }, 28);
  return a.fim();
}

export function arvore() {
  const a = new Peca();
  for (const x of [-1.25, 1.25]) for (const z of [-1.05, 1.05]) a.cil(.08, 4, 'gas', .1, { p: [x, -.2, z] }, 16);
  for (const y of [-2.1, -.5, 1.7]) {
    for (const z of [-1.05, 1.05]) a.cil(.06, 2.5, 'gas', .1, { p: [0, y, z], r: [0, 0, P / 2] }, 14);
    for (const x of [-1.25, 1.25]) a.cil(.06, 2.1, 'gas', .1, { p: [x, y, 0], r: [P / 2, 0, 0] }, 14);
  }
  a.box(.8, 1.5, .8, 'casco', .1, { p: [0, .2, 0] }).cil(.13, 4.4, 'escuro', .22, { p: [0, -.3, 0] }, 24, true);
  a.cil(.48, .9, 'aco', .1, { p: [0, -1.1, 0] }, 40).cil(.62, .3, 'aco', .14, { p: [0, -1.7, 0] }, 40).cil(.42, 1.6, 'escuro', .08, { p: [0, -2.6, 0] }, 40, true);
  a.cil(.42, .36, 'aco', .14, { p: [0, 1.15, 0] }, 36).cil(.3, .6, 'casco', .1, { p: [0, 1.6, 0] }, 36);
  for (const [y, s] of [[.55, 1], [-.1, 1], [.55, -1], [-.1, -1]]) {
    a.cil(.1, .5, 'aco', .2, { p: [s * .6, y, 0], r: [0, 0, P / 2] }, 20).cil(.22, .5, 'gas', .1, { p: [s * .98, y, 0], r: [0, 0, P / 2] }, 28);
    for (let i = 0; i < 7; i++) a.toro(.13, .014, 'aco', .16, { p: [s * (.8 + i * .06), y, 0], r: [0, P / 2, 0] }, 24);
  }
  for (const y of [.5, -.2]) a.cil(.2, .5, 'gas', .1, { p: [0, y, .66], r: [P / 2, 0, 0] }, 28).cil(.06, 1, 'aco', .26, { p: [0, y, .5], r: [P / 2, 0, 0] }, 12);
  a.box(.6, .8, .4, 'casco', .09, { p: [-.75, 1, -.72] });
  a.tubo([[0, .2, -.4], [0, .2, -1.5], [1.9, .2, -1.5], [1.9, -2.6, -1.5], [6, -2.6, -1.5]], .14, 'oleo', .13, {}, .4);
  const u = new T.CatmullRomCurve3([[-.75, 1.4, -.72], [-1.6, 2.2, -.8], [-2.4, .8, -.6], [-2.8, -1.6, 0], [-4, -2.7, .5], [-7, -2.75, .7]].map(p => new T.Vector3(...p)));
  a.add(new T.TubeGeometry(u, 90, .1, 14), 'escuro', .08);
  a.add(new T.TubeGeometry(u, 90, .035, 8), 'aco', .2);
  return a.fim();
}

export function tubulacao() {
  const a = new Peca();
  a.tubo([[-6, -1, 0], [-1.6, -1, 0], [-1.6, 1.3, 0], [1.4, 1.3, 0], [1.4, 1.3, 1.6], [1.4, -1.2, 1.6], [6, -1.2, 1.6]], .34, 'casco', .07, {}, .62);
  a.tubo([[-6, -1, 0], [-1.6, -1, 0], [-1.6, 1.3, 0], [1.4, 1.3, 0], [1.4, 1.3, 1.6], [1.4, -1.2, 1.6], [6, -1.2, 1.6]], .29, 'escuro', .045, {}, .62);
  for (const [p, r] of [[[-2.22, -1, 0], [0, P / 2, 0]], [[-1.6, -.38, 0], [P / 2, 0, 0]], [[-1.6, .68, 0], [P / 2, 0, 0]], [[-.98, 1.3, 0], [0, P / 2, 0]], [[.78, 1.3, 0], [0, P / 2, 0]], [[1.4, .68, 1.6], [P / 2, 0, 0]], [[1.4, -.58, 1.6], [P / 2, 0, 0]], [[2.02, -1.2, 1.6], [0, P / 2, 0]], [[-3.6, -1, 0], [0, P / 2, 0]]])
    a.toro(.342, .022, 'solda', .32, { p, r }, 60);
  a.valvula([-.1, 1.3, 0], .3, 'x', 'gas');
  a.cil(.2, .8, 'casco', .1, { p: [-2.9, -.5, 0] }, 28, true).flange([-2.9, -.08, 0], .2).toro(.21, .02, 'solda', .32, { p: [-2.9, -.68, 0], r: [P / 2, 0, 0] });
  a.flange([3.2, -1.2, 1.6], .34, 'x');
  for (const [x, y, z] of [[-3.1, -1.75, 0], [2.6, -1.88, 1.6]]) a.box(.5, .8, .5, 'escuro', .06, { p: [x, y, z] }).box(.9, .06, .9, 'aco', .1, { p: [x, y - .42, z] });
  return a.fim();
}

// ---------- construção ----------
export function edificio() {
  const a = new Peca(), nx = 4, nz = 3, ny = 4, dx = 1.25, dz = 1.2, h = .95;
  const X = i => (i - (nx - 1) / 2) * dx, Z = i => (i - (nz - 1) / 2) * dz, Y = k => -1.75 + k * h;
  const barra = (x, y, z, l, eixo) => a.cil(.011, l, 'escuro', .17, { p: [x, y, z], r: eixo === 'x' ? [0, 0, P / 2] : eixo === 'z' ? [P / 2, 0, 0] : [0, 0, 0] }, 5);
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const andares = i === nx - 1 ? ny - 1 : ny, alt = andares * h + (i === nx - 1 ? .45 : 0);
    a.box(.2, alt, .2, 'concreto', .035, { p: [X(i), Y(0) + alt / 2, Z(j)] });
    a.box(.7, .22, .7, 'concreto', .04, { p: [X(i), Y(0) - .2, Z(j)] });
    const lb = alt + (i === nx - 1 ? .5 : .1);
    for (const u of [-.065, .065]) for (const v of [-.065, .065]) barra(X(i) + u, Y(0) + lb / 2 - .1, Z(j) + v, lb, 'y');
    for (let y = 0; y < alt; y += .13) for (const [p, r] of [[[0, 0, .068], 'x'], [[0, 0, -.068], 'x'], [[.068, 0, 0], 'z'], [[-.068, 0, 0], 'z']]) barra(X(i) + p[0], Y(0) + y, Z(j) + p[2], .14, r);
  }
  for (let k = 1; k <= ny; k++) {
    const n = k === ny ? nx - 1 : nx, larg = (n - 1) * dx + .5, cx = X(0) + (n - 1) * dx / 2;
    a.box(larg, .1, (nz - 1) * dz + .5, 'concreto', .03, { p: [cx, Y(k), 0] });
    for (let z = -1.35; z <= 1.36; z += .3) barra(cx, Y(k) - .02, z, larg - .05, 'x');
    for (let x = -larg / 2 + .08; x < larg / 2; x += .3) barra(cx + x, Y(k) + .015, 0, (nz - 1) * dz + .45, 'z');
    for (let j = 0; j < nz; j++) { a.box(larg - .3, .2, .15, 'concreto', .03, { p: [cx, Y(k) - .14, Z(j)] }); for (const v of [-.2, -.1]) barra(cx, Y(k) + v, Z(j), larg - .3, 'x'); }
  }
  // escada
  for (let k = 0; k < ny - 1; k++) for (let s = 0; s < 8; s++) a.box(.13, .06, .55, 'concreto', .05, { p: [X(1) + .15 + s * .12, Y(k) + .08 + s * .112, -.6] });
  return a.fim();
}
export function terreno() {
  // curvas de nível em patamares: terraplenagem em torno do platô da obra
  const a = new Peca();
  for (let k = 0; k < 5; k++) {
    const pts = [], R = 3.5 + k * .55, N = 120;
    for (let i = 0; i <= N; i++) { const t = i / N * P * 2, q = R + Math.sin(t * 2 + .6) * .28 * (1 + k * .16) + Math.sin(t * 3 + 1) * .2 * (1 + k * .12); pts.push(new T.Vector3(Math.cos(t) * q * 1.12, -2.1 - k * .13, Math.sin(t) * q * .86)); }
    a.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 180, k % 4 ? .012 : .026, 6, true), 'terra', .09);
  }
  a.cil(3.2, .05, 'terra', .01, { p: [0, -2.1, 0], s: [1.15, 1, .88] }, 72);
  return a.fim();
}
