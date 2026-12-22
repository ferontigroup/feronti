// Figuras técnicas em SVG geradas no build a partir do terreno sintético ou de geometria construtiva.
// Classes: ln (traço animável), th (traço fino), ac (destaque), fl (preenchimento), pt (ponto).
import { elevation as z, contours, range, W, H, profile, talweg } from './terrain.mjs';

const n = (v) => Math.round(v * 10) / 10;
export const pathOf = (pts, close) => {
  let d = '', px, py;
  pts.forEach(([x, y], k) => { x = n(x); y = n(y); if (k && x === px && y === py) return; d += (k ? 'L' : 'M') + x + ' ' + y; px = x; py = y; });
  return d + (close ? 'Z' : '');
};
/** Curva suave (Catmull-Rom) por pontos. */
export const smooth = (p, close) => {
  let d = `M${n(p[0][0])} ${n(p[0][1])}`;
  const at = (i) => close ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < (close ? p.length : p.length - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2);
    d += `C${n(b[0] + (c[0] - a[0]) / 6)} ${n(b[1] + (c[1] - a[1]) / 6)} ${n(c[0] - (e[0] - b[0]) / 6)} ${n(c[1] - (e[1] - b[1]) / 6)} ${n(c[0])} ${n(c[1])}`;
  }
  return d;
};
const ln = (d, c = '', x = '') => `<path class="ln ${c}" pathLength="1" d="${d}" ${x}/>`;
const th = (d, c = '') => `<path class="th ${c}" d="${d}"/>`;
const pt = (x, y, r = 4, c = '') => `<circle class="pt ${c}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;
const tx = (x, y, s, a = 'start', c = '') => `<text class="${c}" x="${n(x)}" y="${n(y)}" text-anchor="${a}">${s}</text>`;
const VW = 800, VH = 600;
const svg = (body, title, vb = `0 0 ${VW} ${VH}`) => `<svg class="fig" viewBox="${vb}" role="img" aria-label="${title}">${body}</svg>`;

/** Janela do terreno mapeada na figura. */
const plan = (x0, y0, x1) => { const k = VW / (x1 - x0); return { k, x0, y0, y1: y0 + VH / k, x1, X: (x) => (x - x0) * k, Y: (y) => VH - (y - y0) * k }; };
const isolines = (v, step, major, f = z, cls = '') => {
  const st = (v.x1 - v.x0) / 90; const lv = range(90, 160, step);
  return contours(f, v.x0, v.y0, v.x1, v.y0 + Math.ceil((v.y1 - v.y0) / st) * st, st, lv).map((c) => {
    const p = c.pts.filter((_, i) => i % 2 === 0 || i === c.pts.length - 1).map(([x, y]) => [v.X(x), v.Y(y)]);
    if (p.length < 4) return '';
    return Math.abs(c.level / major - Math.round(c.level / major)) < 1e-6 ? ln(pathOf(p), `mj ${cls}`) : th(pathOf(p), cls);
  }).join('');
};
const cross = (x, y, s = 7) => `M${n(x - s)} ${n(y)}H${n(x + s)}M${n(x)} ${n(y - s)}V${n(y + s)}`;

const F = {
  plani() {
    const v = plan(20, 90, 190);
    let s = isolines(v, 1, 5);
    const poly = [[62, 118], [148, 112], [168, 160], [140, 204], [74, 196], [48, 156]].map(([x, y]) => [v.X(x), v.Y(y)]);
    s += ln(pathOf(poly, 1), 'ac hv');
    poly.forEach(([x, y], i) => { s += pt(x, y, 6, 'ac') + tx(x + (i > 3 || !i ? -12 : 12), y - 12, 'V' + (i + 1), i > 3 || !i ? 'end' : 'start', 'ac'); });
    for (let y = 126; y < 200; y += 14) for (let x = 66; x < 160; x += 15) {
      const jx = x + 4 * Math.sin(x * 9 + y), jy = y + 3 * Math.cos(y * 7 + x);
      s += `<path class="sp" d="${cross(v.X(jx), v.Y(jy), 4)}"/>`;
    }
    [[92, 178], [128, 150], [80, 140]].forEach(([x, y]) => { s += tx(v.X(x) + 9, v.Y(y) - 8, z(x, y).toFixed(1).replace('.', ','), 'start', 'cota'); });
    return svg(s, 'Planta com curvas de nível, pontos cotados e perímetro de levantamento');
  },
  locacao() {
    const v = plan(230, 40, 330); let s = isolines(v, 0.5, 2.5, z, 'soft');
    const gx = [190, 330, 470, 610], gy = [150, 270, 390, 480];
    gx.forEach((x, i) => { s += ln(`M${x} 70V540`, 'ax') + `<circle class="bub" cx="${x}" cy="48" r="20"/>` + tx(x, 55, String(i + 1), 'middle', 'ink'); });
    gy.forEach((y, i) => { s += ln(`M110 ${y}H690`, 'ax') + `<circle class="bub" cx="88" cy="${y}" r="20"/>` + tx(88, y + 7, 'ABCD'[i], 'middle', 'ink'); });
    s += ln('M190 150H610V480H330V390H190Z', 'ac hv');
    gx.forEach((x) => gy.forEach((y) => { if (x === 190 && y === 480) return; s += `<rect class="stk" x="${x - 9}" y="${y - 9}" width="18" height="18"/>` + pt(x, y, 3.5, 'ac'); }));
    s += ln('M720 560L610 480', 'sight') + ln('M720 560L470 270', 'sight') + `<path class="tri" d="M720 540L738 572H702Z"/>`;
    return svg(s, 'Malha de eixos de uma edificação locada sobre o terreno, com visadas a partir de um ponto de apoio');
  },
  corredor() {
    const v = plan(10, 40, 350); let s = `<g clip-path="url(#cc)"><clipPath id="cc"><rect width="800" height="330"/></clipPath><g transform="translate(0,-170)">` + isolines(v, 2, 10);
    const ax = (x) => 118 + 26 * Math.sin(x / 60 - 0.6);
    const P = []; for (let x = 14; x <= 346; x += 4) P.push([x, ax(x)]);
    const off = (o) => pathOf(P.map(([x, y]) => [v.X(x), v.Y(y) + o]));
    s += `<path class="fl band" d="${off(-20)}L${pathOf([...P].reverse().map(([x, y]) => [v.X(x), v.Y(y) + 20])).slice(1)}Z"/>` + ln(off(0), 'ac hv');
    for (let k = 0; k <= 8; k++) { const x = 20 + k * 40, y = ax(x); s += ln(`M${n(v.X(x))} ${n(v.Y(y) - 26)}v52`, 'tick') + tx(v.X(x) + 6, v.Y(y) - 30, 'E' + k, 'start', 'cota'); }
    s += '</g></g>';
    const prof = P.map(([x, y]) => [v.X(x), 575 - (z(x, y) - 98) * 4.2]);
    s += `<path class="fl prof" d="${pathOf(prof)}L${n(prof.at(-1)[0])} 590L${n(prof[0][0])} 590Z"/>` + ln(pathOf(prof), 'hv');
    const a = prof[0], b = prof.at(-1); s += ln(`M${n(a[0])} 505L${n(b[0])} 520`, 'ac hv dash');
    for (let k = 0; k <= 8; k++) s += th(`M${n(v.X(20 + k * 40))} 375V590`, 'soft');
    return svg(s, 'Corredor em planta com estacas e o perfil longitudinal correspondente');
  },
  agrimensura() {
    const v = plan(0, 0, 200); let s = isolines(v, 2, 10, z, 'soft');
    const O = [[96, 92], [408, 58], [704, 148], [668, 446], [402, 540], [130, 470]];
    s += `<path class="fl lot" d="M408 58L704 148L668 446L402 540L372 300Z"/>`;
    s += ln(pathOf(O, 1), 'ac hv') + ln('M408 58L372 300L402 540', 'ac dash hv') + ln('M372 300L686 297', 'ink dash');
    O.forEach(([x, y], i) => { const l = x < 380; s += pt(x, y, 6, 'ac') + tx(x + (l ? -14 : 14), y + (y < 250 ? -10 : 24), 'P' + (i + 1), l ? 'end' : 'start', 'ac'); });
    s += pt(372, 300, 5) + pt(686, 297, 5);
    s += tx(236, 300, 'Gleba A', 'middle', 'big') + tx(536, 200, 'Gleba B1', 'middle', 'big') + tx(536, 400, 'Gleba B2', 'middle', 'big');
    return svg(s, 'Planta de imóvel dividido em três glebas com vértices numerados');
  },
  loteamento() {
    const v = plan(200, 20, 340); let s = isolines(v, 1, 5, z, 'soft');
    const bx = [[70, 60, 5], [70, 236, 5], [70, 412, 4]];
    const arc = (x, y, w, h) => `M${x + 14} ${y}H${x + w - 14}Q${x + w} ${y} ${x + w} ${y + 14}V${y + h - 14}Q${x + w} ${y + h} ${x + w - 14} ${y + h}H${x + 14}Q${x} ${y + h} ${x} ${y + h - 14}V${y + 14}Q${x} ${y} ${x + 14} ${y}Z`;
    bx.forEach(([x, y], r) => [0, 1].forEach((c) => {
      const X = x + c * 345, w = 315, h = 130;
      if (r === 2 && c === 1) { s += `<path class="fl green" d="${arc(X, y, w, h)}"/>` + ln(arc(X, y, w, h), 'ink') + tx(X + w / 2, y + h / 2 + 6, 'Área verde', 'middle', 'big'); return; }
      s += `<path class="fl paper" d="${arc(X, y, w, h)}"/>` + ln(arc(X, y, w, h), 'ac hv') + th(`M${X} ${y + h / 2}H${X + w}`, 'ink');
      for (let i = 1; i < 7; i++) s += th(`M${X + i * w / 7} ${y}V${y + h}`, 'ink');
      if (r === 1 && c === 0) s += `<path class="fl lot" d="M${X + w / 7 * 3} ${y}h${w / 7}v${h / 2}h-${w / 7}Z"/>`;
    }));
    return svg(s, 'Planta de loteamento com quadras, lotes, vias e área verde sobre curvas de nível');
  },
  georref() {
    const v = plan(150, 60, 300); let s = isolines(v, 2, 10, z, 'soft');
    for (let y = 60; y < 600; y += 120) for (let x = 80; x < 800; x += 160) s += `<path class="ut" d="${cross(x, y, 11)}"/>`;
    [80, 240, 400, 560, 720].forEach((x, i) => { s += tx(x + 8, 592, `E${i + 1}`, 'start', 'cota'); });
    [60, 180, 300, 420].forEach((y, i) => { s += tx(10, y - 8, `N${4 - i}`, 'start', 'cota'); });
    const P = [[172, 132], [390, 92], [640, 170], [606, 330], [676, 470], [396, 516], [208, 430], [236, 286]];
    s += `<path class="fl lot" d="${pathOf(P, 1)}"/>` + ln(pathOf(P, 1), 'ac hv');
    P.forEach(([x, y]) => { s += `<circle class="ring" cx="${x}" cy="${y}" r="12"/>` + pt(x, y, 4, 'ac'); });
    s += `<path class="tri" d="M744 40L758 88L744 78L730 88Z"/>` + tx(744, 32, 'N', 'middle', 'ink');
    return svg(s, 'Imóvel com vértices georreferenciados sobre malha de coordenadas');
  },
  geodesia() {
    let s = '';
    const cx = 400, cy = 980, R = 760;
    for (let k = 0; k < 6; k++) { const r = R - k * 74; s += ln(`M${n(cx - r * 0.72)} ${n(cy - r * 0.694)}A${r} ${r} 0 0 1 ${n(cx + r * 0.72)} ${n(cy - r * 0.694)}`, k ? 'soft' : 'ink'); }
    for (let a = -44; a <= 44; a += 11) { const t = a * Math.PI / 180; s += th(`M${n(cx + R * Math.sin(t))} ${n(cy - R * Math.cos(t))}L${n(cx + (R - 370) * Math.sin(t))} ${n(cy - (R - 370) * Math.cos(t))}`, 'soft'); }
    const at = (a, d) => { const t = a * Math.PI / 180; return [cx + (R - d) * Math.sin(t), cy - (R - d) * Math.cos(t)]; };
    const N = [at(-30, 60), at(-12, 150), at(-14, 20), at(6, 60), at(10, 200), at(26, 90), at(30, 10), at(-26, 220)];
    [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [3, 5], [4, 5], [3, 6], [5, 6], [0, 7], [1, 7], [4, 7]].forEach(([a, b]) => { s += ln(pathOf([N[a], N[b]]), 'ac'); });
    [[150, 70], [400, 34], [650, 70]].forEach(([x, y]) => { s += `<rect class="stk" x="${x - 8}" y="${y - 8}" width="16" height="16" transform="rotate(45 ${x} ${y})"/>` + th(`M${x - 34} ${y}h20M${x + 14} ${y}h20`, 'ink') + ln(pathOf([[x, y + 14], N[3]]), 'sight'); });
    N.forEach(([x, y], i) => { s += `<path class="tri" d="M${n(x)} ${n(y - 11)}L${n(x + 10)} ${n(y + 7)}H${n(x - 10)}Z"/>`; });
    return svg(s, 'Rede geodésica de triângulos sobre a superfície curva, com sinais de satélites');
  },
  aereo() {
    let s = '';
    const pr = (x, y, h) => [400 + (x - 180) * 1.9 + (y - 120) * 1.05, 470 + (x - 180) * 0.34 - (y - 120) * 1.0 - (h - 118) * 2.6];
    const f = (x, y) => z(60 + x * 0.72, 60 + y * 0.72);
    for (let y = 220; y >= 20; y -= 10) { const p = []; for (let x = 40; x <= 320; x += 7) p.push(pr(x, y, f(x, y))); s += ln(pathOf(p), y % 50 ? 'soft2' : 'ink'); }
    for (let x = 40; x <= 320; x += 14) { const p = []; for (let y = 20; y <= 220; y += 8) p.push(pr(x, y, f(x, y))); s += th(pathOf(p), 'soft2'); }
    const fly = [[40, 60], [320, 60], [320, 120], [40, 120], [40, 180], [320, 180]].map(([x, y]) => pr(x, y, 205));
    s += ln(pathOf(fly), 'ac hv');
    [[96, 120], [180, 120], [264, 120]].forEach(([x, y], i) => {
      const c = pr(x, y, 205); const q = [[x - 38, y - 30], [x + 38, y - 30], [x + 38, y + 30], [x - 38, y + 30]].map(([a, b]) => pr(a, b, f(a, b)));
      s += `<path class="fl lot" d="${pathOf(q, 1)}"/>` + ln(pathOf(q, 1), 'ac'); q.forEach((k) => { s += th(pathOf([c, k]), 'sight'); }); s += pt(c[0], c[1], 6, 'ac');
    });
    return svg(s, 'Faixas de voo sobre a malha do terreno, com a área coberta por três fotografias');
  },
  batimetria() {
    let s = '';
    const depth = (x, y) => { const c = 160 + 38 * Math.sin(x / 130 + 0.4); const w = 96 + 22 * Math.sin(x / 90); const d = (y - c) / w; return d * d * 10 + 1.4 * Math.sin(x / 60) * Math.exp(-d * d); };
    const L = range(1, 10, 1);
    contours(depth, 0, 0, 800, 330, 10, L).forEach((c) => { s += c.level === 10 ? ln(pathOf(c.pts), 'ink hv') : ln(pathOf(c.pts), c.level <= 3 ? 'ac' : 'soft2'); });
    const X = 430; s += ln(`M${X} 20V320`, 'ink dash') + tx(X + 10, 36, 'Seção A', 'start', 'ink');
    const zig = []; for (let x = 30; x <= 780; x += 50) zig.push([x, 160 + 38 * Math.sin(x / 130 + 0.4) + ((x / 50) % 2 < 1 ? -62 : 62)]);
    s += ln(pathOf(zig), 'sight');
    const sec = []; for (let y = 10; y <= 320; y += 5) sec.push([60 + (y - 10) * 2.2, 580 - Math.min(depth(X, y), 14) * 13]);
    const wl = 580 - 10 * 13; const wet = sec.filter((p) => p[1] >= wl - 1); wet.unshift([wet[0][0] - 4, wl]); wet.push([wet.at(-1)[0] + 4, wl]);
    s += `<path class="fl water" d="M${pathOf(wet).slice(1)}Z"/>` + ln(pathOf(sec), 'ac hv') + ln(`M${n(wet[0][0])} ${wl}H${n(wet.at(-1)[0])}`, 'ink');
    const m = wet.reduce((a, b) => (b[1] > a[1] ? b : a)); s += th(`M${n(m[0])} ${wl}V${n(m[1])}`, 'sight') + `<path class="stk" d="M${n(m[0] - 26)} ${wl - 10}h52l-10 14h-32Z"/>` + tx(m[0] + 36, wl - 12, 'Nível d’água', 'start', 'ink');
    return svg(s, 'Curvas batimétricas de um rio e a seção transversal correspondente');
  },
  industrial() {
    let s = '';
    const A = [[120, 520], [560, 90]], B = [[430, 560], [735, 120]];
    const at = (r, t) => [r[0][0] + (r[1][0] - r[0][0]) * t, r[0][1] + (r[1][1] - r[0][1]) * t];
    for (let k = 0; k <= 7; k++) { const t = k / 7; const a = at(A, t), b = at(B, t); s += ln(pathOf([a, b]), k === 3 ? 'ac hv' : 'soft2'); [a, b].forEach((p) => { s += th(`M${n(p[0])} ${n(p[1])}v${n(66 - t * 42)}`, 'ink'); s += pt(p[0], p[1], 4.5, k === 3 ? 'ac' : ''); }); }
    for (const r of [A, B]) { s += ln(pathOf(r), 'ink hv'); const o = r.map(([x, y]) => [x + 9, y + 3]); s += ln(pathOf(o), 'ink'); }
    const a = at(A, 3 / 7), b = at(B, 3 / 7);
    s += `<path class="fl lot" d="M${pathOf([at(A, .36), at(B, .36), at(B, .5), at(A, .5)]).slice(1)}Z"/>`;
    s += tx((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 16, 'Vão', 'middle', 'ac') + tx(A[1][0] - 14, A[1][1] - 10, 'Trilho A', 'end', 'ink') + tx(B[1][0] - 10, B[1][1] - 16, 'Trilho B', 'middle', 'ink');
    s += `<path class="tri" d="M278 556L296 590H260Z"/>`; [[A, 1], [B, 2 / 7], [B, 6 / 7]].forEach(([r, t]) => { s += ln(pathOf([[278, 556], at(r, t)]), 'sight'); });
    return svg(s, 'Trilhos de uma ponte rolante medidos por visadas, com o vão destacado');
  },
  alinhamento() {
    let s = '';
    const sh = (x, y, w, h) => ln(`M${x} ${y - h / 2}h${w}v${h}h-${w}Z`, 'ink hv');
    s += ln('M40 230H760', 'ac dash hv') + tx(44, 214, 'Eixo de projeto', 'start', 'ac');
    s += sh(110, 230, 170, 130) + sh(280, 230, 70, 44) + sh(350, 230, 26, 96);
    s += `<g transform="rotate(2.4 390 236)">` + sh(384, 238, 26, 96) + sh(410, 238, 80, 44) + sh(490, 238, 200, 150) + ln('M380 238H770', 'sight') + '</g>';
    for (let x = 130; x < 270; x += 20) s += th(`M${x} 165v130`, 'soft2');
    s += ln('M755 230V252', 'ac hv') + tx(748, 282, 'Desvio', 'end', 'ac');
    s += ln('M70 340H730', 'ink hv') + ln('M70 350H730', 'ink');
    const P = [[90, 470], [200, 463], [310, 474], [420, 486], [530, 480], [640, 468], [730, 472]];
    s += th('M70 470H740', 'ink') + ln(smooth(P), 'ac hv'); P.forEach(([x, y]) => { s += pt(x, y, 5, 'ac') + th(`M${x} 352V${y}`, 'sight'); });
    s += `<path class="fl lot" d="${smooth(P)}L730 470L90 470Z"/>` + tx(70, 536, 'Nivelamento da base', 'start', 'ink');
    return svg(s, 'Eixo de dois equipamentos acoplados com desvio angular e nivelamento da base');
  },
};
export const figure = (k) => F[k]();

/** Borda de seção: perfil real do terreno sintético na linha y. */
export const edge = (y, flip = false) => {
  const p = profile({ x: 0, y }, { x: W, y }, 3); const lo = Math.min(...p.map((q) => q.z)), hi = Math.max(...p.map((q) => q.z));
  const pts = p.map((q) => [(q.d / W) * 1440, 84 - ((q.z - lo) / (hi - lo)) * 78]);
  return `<svg class="edge" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="${pathOf(flip ? pts.map(([a, b]) => [1440 - a, b]).reverse() : pts)}L1440 90L0 90Z"/></svg>`;
};

/** Campo de curvas para fundos escuros. */
export const field = (id = '') => {
  const s = contours(z, 0, 0, W, H, 3, range(100, 150, 2)).map((c) => { const p = c.pts.map(([x, y]) => [x * 4, (H - y) * 4]); return ln(pathOf(p), c.level % 10 ? '' : 'mj'); }).join('');
  return `<svg class="field ${id}" viewBox="0 0 1440 960" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${s}</svg>`;
};
