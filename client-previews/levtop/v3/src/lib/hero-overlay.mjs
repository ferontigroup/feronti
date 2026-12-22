// Camada geoespacial do hero. Coordenadas no sistema da fotografia master (1672 x 941).
import { smooth } from './figures.mjs';
const L = (d, delay, c = '') => `<path class="h ${c}" pathLength="1" style="--d:${delay}s" d="${d}"/>`;
const interp = (p, x) => { for (let i = 1; i < p.length; i++) if (x <= p[i][0]) { const [a, b] = [p[i - 1], p[i]]; return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]); } return p.at(-1)[1]; };
/** Curvas intermediárias entre a crista e a base de uma encosta. */
const drape = (ridge, base, n, d0) => {
  let s = '';
  for (let k = 1; k <= n; k++) {
    const t = k / (n + 1), pts = [];
    const x0 = ridge[0][0] - 10 * t, x1 = ridge.at(-1)[0];
    for (let x = x0; x <= x1; x += 22) { const r = interp(ridge, Math.max(x, ridge[0][0])), b = interp(base, x); pts.push([x, r + (b - r) * Math.pow(t, 0.85) + 2.2 * Math.sin(x / 31 + k * 1.3) * t]); }
    s += L(smooth(pts), (d0 + k * 0.13).toFixed(2), k % 4 === 0 ? 'mj' : '');
  }
  return s;
};
const upper = [[330, 659], [400, 652], [500, 642], [600, 627], [700, 608], [780, 592], [816, 575], [806, 564], [760, 557], [700, 548], [620, 538], [540, 528], [480, 518], [452, 508], [470, 497], [520, 487], [585, 476]];
const lower = [[716, 678], [800, 667], [900, 655], [1000, 640], [1060, 620]];
const node = (x, y, d, label, dx = 12, dy = -12) => `<g class="n" style="--d:${d}s"><path d="M${x - 11} ${y}h22M${x} ${y - 11}v22"/><circle cx="${x}" cy="${y}" r="4.5"/>${label ? `<text x="${x + dx}" y="${y + dy}">${label}</text>` : ''}</g>`;
export const heroOverlay = () => {
  let s = '';
  s += drape([[440, 394], [500, 378], [560, 368], [620, 375], [700, 395]], [[430, 432], [560, 436], [700, 428]], 6, 0.5);
  s += drape([[700, 424], [800, 402], [860, 386], [950, 380], [1040, 372], [1084, 362]], [[690, 452], [860, 482], [1000, 488], [1084, 494]], 9, 0.7);
  s += drape([[180, 520], [300, 494], [400, 499], [460, 520]], [[170, 540], [300, 560], [460, 548]], 4, 1.1);
  s += L(smooth(upper), 1.3, 'ax') + '<g class="low">' + L(smooth(lower), 1.5, 'ax');
  lower.slice(1, -1).forEach(([x, y], i) => { s += L(`M${x - 3} ${y - 15}L${x + 3} ${y + 15}`, (1.7 + i * 0.1).toFixed(2)); });
  s += '</g>';
  // visadas a partir da antena
  s += L('M1120 94L560 400', 2.0, 'sg') + L('M1120 94L816 575', 2.2, 'sg') + `<g class="low">${L('M1120 94L716 678', 2.4, 'sg')}</g>`;
  // desnível entre a crista e o eixo, distância entre dois pontos do eixo inferior
  s += `<g class="low">${L('M560 400V633', 2.7, 'dm')}${L('M552 400h16M552 633h16', 2.8, 'dm')}${node(560, 633, 2.6, 'P3', 14, 24)}</g>`;
  s += node(560, 400, 2.2, 'P1', 16, 20) + node(816, 575, 2.4, 'P2', 16, 6);
  s += `<g class="low">${L('M711 646L974 610M709 638l5 16M972 602l5 16', 2.9, 'dm')}${node(716, 678, 2.6, 'P4', -36, 6)}${node(980, 642, 2.8, 'P5', 14, 24)}<g class="n" style="--d:3.1s"><text x="842" y="620" text-anchor="middle" transform="rotate(-7.8 842 620)">distância</text></g></g>`;
  s += '<g class="n low" style="--d:3.1s"><text x="546" y="478" text-anchor="end">desnível</text></g>';
  // haste do receptor
  s += `<g class="pole">${L('M1098 94V640', 2.6, 'dm')}${L('M1090 94h16M1090 640h16', 2.8, 'dm')}</g>`;
  return s;
};
