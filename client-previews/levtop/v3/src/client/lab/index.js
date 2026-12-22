import { W, H, MARKS, PLATFORM, grid, elevation, slopePct, segment, area, perimeter, selfIntersects, earthwork } from '../../lib/terrain.mjs';
import { RELIEF, SLOPE, SLOPE_MAX, CUT, FILL, css, warmOrtho } from './style.js';
import { createView2D } from './view2d.js';
import { nf, reduced, tween } from '../util.js';

const STEPS = ['Pontos medidos', 'Malha triangulada', 'Superfície do terreno', 'Curvas de nível'];
const webgl = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } };
const weak = () => (navigator.deviceMemory && navigator.deviceMemory <= 1) || navigator.connection?.saveData;

export async function mount(root) {
  const $ = (s) => root.querySelector(s);
  const host = $('[data-view]'), labels = $('[data-labels]'), read = $('[data-read]'), live = $('[data-live]'), step = $('[data-step]'), legend = $('[data-legend]');
  const { min, max } = grid(), full = area([{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }]);
  const natural = earthwork(PLATFORM, 0).balance;
  const mark = (id) => { const m = MARKS.find((q) => q.id === id); return { x: m.x, y: m.y, id }; };
  const st = { tool: 'explore', surface: 'relief', contours: true, points: [], level: 124, fmt: nf, names: [], tag: '' };
  const saved = { explore: [], distance: [mark('M2'), mark('M4')], area: ['M2', 'M3', 'M7', 'M8', 'M1'].map(mark), volume: [] };
  let view, liveT, stopCount = () => {}, hover = null;

  const rows = (r) => `<dl>${r.map(([k, v, u, c]) => `<div${c ? ` class="${c}"` : ''}><dt>${k}</dt><dd><span data-v="${v}">${typeof v === 'number' ? '' : v}</span>${u ? ` <small>${u}</small>` : ''}</dd></div>`).join('')}</dl>`;
  /** Escreve a leitura; com `count`, os valores sobem junto com o traçado. */
  const write = (title, r, note = '', count = false) => {
    stopCount();
    read.innerHTML = `<h3>${title}</h3>${rows(r.map(([k, v, u, d, c]) => [k, v, u, c]))}${note ? `<p>${note}</p>` : ''}`;
    const els = [...read.querySelectorAll('[data-v]')];
    const put = (t) => els.forEach((e, i) => { const [, v, , d = 1] = r[i]; if (typeof v === 'number') e.textContent = nf(v * t, d); });
    if (count) stopCount = tween(1100, put); else put(1);
    clearTimeout(liveT); liveT = setTimeout(() => { live.textContent = `${title}. ${r.map(([k, v, u, d = 1]) => `${k}: ${typeof v === 'number' ? nf(v, d) : v} ${u || ''}`).join('. ')}. ${note}`; }, 700);
  };

  const profileSvg = (s) => {
    const p = s.profile, small = innerWidth < 620, w = small ? 560 : 1200, h = small ? 260 : 250, L = 58, R = 12, T = 14, B = 30, lo = Math.floor(Math.min(...p.map((q) => q.z)) / 5) * 5, hi = Math.ceil(Math.max(...p.map((q) => q.z)) / 5) * 5;
    const X = (d) => L + (d / s.horizontal) * (w - L - R), Y = (z) => T + ((hi - z) / (hi - lo)) * (h - T - B); const ln = p.map((q, i) => `${i ? 'L' : 'M'}${X(q.d).toFixed(1)} ${Y(q.z).toFixed(1)}`).join('');
    let g = ''; const dz = hi - lo > 30 ? 10 : 5; for (let z = lo; z <= hi; z += dz) g += `<path class="g" d="M${L} ${Y(z)}H${w - R}"/><text x="${L - 8}" y="${Y(z) + 5}" text-anchor="end">${z}</text>`;
    const stp = small ? Math.max(10, Math.round(s.horizontal / 40) * 10) : s.horizontal > 200 ? 50 : s.horizontal > 80 ? 20 : 10; for (let d = 0; d <= s.horizontal; d += stp) g += `<text x="${X(d)}" y="${h - 8}" text-anchor="${d ? 'middle' : 'start'}">${d} m</text>`;
    const ex = ((h - T - B) / (hi - lo)) / ((w - L - R) / s.horizontal);
    $('[data-profile] figcaption').textContent = `Perfil longitudinal ${st.names[0]} a ${st.names[1]}. Cotas em metros, escala vertical ${nf(ex, 1)} vezes a horizontal.`;
    $('[data-profile-svg]').innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Perfil de elevação entre os pontos medidos">${g}<path class="a" d="${ln}L${X(s.horizontal)} ${h - B}L${L} ${h - B}Z"/><path class="l" pathLength="1" d="${ln}"/><path class="s" d="M${X(0)} ${Y(s.za)}L${X(s.horizontal)} ${Y(s.zb)}"/><path class="c" d="M0 ${T}V${h - B}" hidden/></svg>`;
    const svg = $('[data-profile-svg] svg'), c = svg.querySelector('.c');
    svg.onpointermove = (e) => { const r = svg.getBoundingClientRect(), t = Math.max(0, Math.min(1, (((e.clientX - r.left) / r.width) * w - L) / (w - L - R))), q = p[Math.round(t * (p.length - 1))]; c.removeAttribute('hidden'); c.setAttribute('transform', `translate(${X(q.d)} 0)`); view.cursor(q); };
    svg.onpointerleave = () => { c.setAttribute('hidden', ''); view.cursor(null); };
  };

  const names = () => { st.names = st.points.map((p, i) => p.id || (st.tool === 'distance' ? 'AB'[i] : `V${i + 1}`)); };
  const summary = (anim) => {
    names(); const P = st.points; $('[data-profile]').hidden = true;
    if (st.tool === 'explore') {
      const p = P[0]; st.tag = p ? `${nf(elevation(p.x, p.y), 1)} m` : '';
      if (p) return write('Ponto selecionado', [['Cota', elevation(p.x, p.y), 'm', 2], ['Declividade local', slopePct(p.x, p.y), '%', 1], ['Leste', p.x, 'm', 1], ['Norte', p.y, 'm', 1]], 'Origem no canto sudoeste do modelo.');
      return write('Modelo digital de terreno', [['Extensão', `${W} × ${H}`, 'm'], ['Área', full / 1e4, 'ha', 2], ['Cota mínima', min, 'm', 1], ['Cota máxima', max, 'm', 1], ['Amplitude', max - min, 'm', 1]], 'Clique no terreno para ler a cota de um ponto.', anim);
    }
    if (st.tool === 'distance') {
      if (P.length < 2) return write('Distância e perfil', [['Pontos marcados', P.length, 'de 2', 0]], P.length ? 'Marque o segundo ponto.' : 'Marque o primeiro ponto.');
      const s = segment(...P); if (s.horizontal < 1) return write('Distância e perfil', [['Pontos marcados', 2, 'de 2', 0]], 'Os pontos coincidem. Marque outro.');
      $('[data-profile]').hidden = false; profileSvg(s);
      return write(`Trecho ${st.names.join(' a ')}`, [['Distância horizontal', s.horizontal, 'm', 2], ['Distância inclinada', s.inclined, 'm', 2], ['Sobre o terreno', s.surface, 'm', 2], ['Desnível', s.dz, 'm', 2], ['Declividade média', s.slopePct, '%', 2], ['Ângulo vertical', s.slopeDeg, 'graus', 2], ['Declividade máxima', s.maxSlope, '%', 1]], '', anim);
    }
    if (st.tool === 'area') {
      if (P.length < 3) return write('Área e perímetro', [['Vértices', P.length, '', 0]], 'Marque ao menos três vértices.');
      const bad = selfIntersects(P); if (bad) return write('Área e perímetro', [['Vértices', P.length, '', 0]], 'O contorno se cruza. Desfaça o último ponto para calcular a área.');
      const a = area(P); return write('Polígono medido', [['Área projetada', a, 'm²', 0], ['Em hectares', a / 1e4, 'ha', 4], ['Perímetro', perimeter(P), 'm', 2], ['Vértices', P.length, '', 0]], 'Área no plano horizontal, pela fórmula de Gauss.', anim);
    }
    const e = earthwork(PLATFORM, st.level), bal = e.cut - e.fill;
    $('[data-level-out]').textContent = `${nf(st.level, 1)} m`;
    return write('Platô de 80 m por 60 m', [['Corte', e.cut, 'm³', 0, 'cut'], ['Aterro', e.fill, 'm³', 0, 'fill'], [bal >= 0 ? 'Sobra de material' : 'Falta de material', Math.abs(bal), 'm³', 0], ['Área em corte', e.cutArea, 'm²', 0], ['Área em aterro', e.fillArea, 'm²', 0]], 'Prismas de 1 m por 1 m. Faces verticais, sem taludes nem empolamento.', anim);
  };

  const paintLegend = () => {
    const bar = (g, a, b, t) => `<p>${t}</p><i style="background:${g}"></i><span>${a}</span><span>${b}</span>`;
    legend.innerHTML = st.tool === 'volume' ? `<p>Movimentação de terra</p><b style="--c:${CUT}">Corte</b><b style="--c:${FILL}">Aterro</b>`
      : st.surface === 'slope' ? bar(css(SLOPE), '0%', `${SLOPE_MAX}% ou mais`, 'Declividade')
      : st.surface === 'ortho' ? '<p>Ortofoto sintética</p><span>Textura gerada por cálculo, sem fotografia real.</span>'
      : st.surface === 'mesh' ? '<p>Malha triangulada</p><span>Lados de 6 m.</span>'
      : bar(css(RELIEF), `${nf(min, 0)} m`, `${nf(max, 0)} m`, 'Cota');
    if (st.contours && st.tool !== 'volume') legend.innerHTML += '<p class="eq">Curvas a cada 2 m, mestras a cada 10 m.</p>';
  };
  const render = (anim = false) => { summary(anim); paintLegend(); view.update(st, { animate: anim && !reduced() }); $('[data-marks]').hidden = !['distance', 'area'].includes(st.tool); $('[data-level]').hidden = st.tool !== 'volume'; };

  const pick = (p) => {
    view.stop(); step.textContent = '';
    if (st.tool === 'volume') return;
    if (st.tool === 'explore') st.points = [p];
    else if (st.tool === 'distance') st.points = st.points.length === 1 ? [...st.points, p] : [p];
    else { if (st.auto) st.points = []; st.auto = false; if (st.points.length >= 12) return; st.points = [...st.points, p]; }
    render(st.points.length > 1);
  };
  const frame = (a) => {
    while (labels.children.length < a.length) labels.append(document.createElement('span'));
    [...labels.children].forEach((e, i) => { const l = a[i]; e.hidden = !l || !l.html; if (!l) return; if (e.textContent !== l.html) e.textContent = l.html; e.className = l.c || ''; e.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px) translate(-50%,-100%)`; });
  };
  const onHover = (p) => { if (st.tool === 'explore' && !st.points.length) { if (p) { hover = p; read.dataset.h = ''; write('Sob o cursor', [['Cota', elevation(p.x, p.y), 'm', 2], ['Declividade local', slopePct(p.x, p.y), '%', 1], ['Leste', p.x, 'm', 1], ['Norte', p.y, 'm', 1]], 'Clique para fixar o ponto.'); clearTimeout(liveT); } else if (hover) { hover = null; summary(); } } };
  const cb = { onPick: pick, onHover, onFrame: frame };

  const use = async (kind) => {
    view?.destroy(); view = null;
    if (kind === '3d') { try { const { createView3D } = await import('./view3d.js'); view = createView3D(host, cb); } catch (e) { console.warn('Modelo 3D indisponível, usando a planta.', e); } }
    view ??= createView2D(host, cb);
    root.classList.add('ready'); root.classList.toggle('is2d', view.kind === '2d');
    const b = $('[data-act="mode"]'); b.setAttribute('aria-pressed', view.kind === '2d'); b.hidden = $('[data-act="replay"]').hidden = !webgl();
  };
  await use(webgl() && !weak() ? '3d' : '2d');
  setTimeout(warmOrtho, 1500);
  render();

  root.querySelectorAll('input[name="tool"]').forEach((i) => i.addEventListener('change', () => { saved[st.tool] = st.points; st.tool = i.value; st.points = saved[st.tool]; st.auto = st.tool === 'area'; if (st.tool === 'volume' && ['cloud', 'mesh'].includes(st.surface)) { st.surface = 'relief'; $('input[value="relief"]').checked = true; } $('[data-surface]').disabled = false; step.textContent = ''; render(true); }));
  root.querySelectorAll('input[name="surface"]').forEach((i) => i.addEventListener('change', () => { st.surface = i.value; if (st.tool === 'volume' && ['cloud', 'mesh'].includes(st.surface)) { st.tool = 'explore'; st.points = []; $('input[value="explore"]').checked = true; } render(); }));
  $('[data-contours]').addEventListener('change', (e) => { st.contours = e.target.checked; render(); });
  root.querySelectorAll('[data-mark]').forEach((b) => b.addEventListener('click', () => pick(mark(b.dataset.mark))));
  const lv = $('#cota'); lv.addEventListener('input', () => { st.level = +lv.value; render(); });
  let swapping = false;
  root.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-act]')?.dataset.act; if (!a) return;
    if (a === 'mode') {
      if (swapping) return;
      // Responde ao toque antes do trabalho pesado de montar a outra vista.
      swapping = true; const to = view.kind === '3d' ? '2d' : '3d'; $('[data-act="mode"]').setAttribute('aria-pressed', to === '2d');
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
      await use(to); swapping = false; render();
    } else if (a === 'replay') start();
    else if (a === 'undo') { st.auto = false; st.points = st.points.slice(0, -1); render(); } else if (a === 'clear') { st.auto = false; st.points = []; render(); }
    else if (a === 'balance') { const from = st.level, to = Math.round(natural * 100) / 100; tween(700, (t) => { st.level = from + (to - from) * t; lv.value = st.level; render(); }); } else view.act(a);
  });
  const start = async () => {
    if (view.kind !== '3d') { await use('3d'); if (view.kind !== '3d') return render(); }
    Object.assign(st, { tool: 'explore', surface: 'relief', contours: true, points: [] }); $('input[value="explore"]').checked = $('input[value="relief"]').checked = $('[data-contours]').checked = true; render();
    view.play((n) => { step.textContent = n < 0 ? '' : STEPS[n]; });
  };
  let seen = false;
  new IntersectionObserver(([e]) => { view.setActive(e.isIntersecting); }).observe(host);
  new IntersectionObserver(([e], o) => { if (e.isIntersecting && !seen) { seen = true; o.disconnect(); if (view.kind === '3d' && st.tool === 'explore' && !st.points.length) start(); } }, { threshold: 0.4 }).observe(host);
}
