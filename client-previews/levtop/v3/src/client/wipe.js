import { once, reduced, tween } from './util.js';

// Transição da fotografia aérea para a malha. Coordenadas no sistema da foto master (1672 x 941).
const PW = 1672, PH = 941, HORIZON = 556;
const CROP = { d: [0, 0, PW, PH, 0.72], m: [640, 100, 673, 841, 0.5] };

/** Projeta (u, profundidade) do plano do solo na foto, com ondulação suave semelhante à paisagem. */
const project = (u, depth) => {
  const relief = 34 * Math.sin(u * 1.15 + depth * 0.7) + 22 * Math.sin(u * 0.47 - depth * 1.1 + 1) + 12 * Math.sin(u * 2.3 + depth * 1.9);
  return [1120 + (u * 460) / depth, HORIZON + (400 - relief) / depth];
};

export function initWipe() {
  document.querySelectorAll('[data-wipe]').forEach((el) => {
    const cv = el.querySelector('canvas'), input = el.querySelector('input'), line = el.querySelector('.wipe-line'), img = el.querySelector('img');
    const ctx = cv.getContext('2d'); let buffer, stop = () => {}, touched = false, W = 0, H = 0;

    const build = () => {
      W = el.clientWidth; H = el.clientHeight; const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = W * dpr; cv.height = H * dpr;
      const [cx, cy, cw, ch, fx] = innerWidth <= 760 ? CROP.m : CROP.d;
      const s = Math.max(W / cw, H / ch), ox = (W - cw * s) * fx - cx * s, oy = (H - ch * s) * 0.6 - cy * s;
      buffer = document.createElement('canvas'); buffer.width = cv.width; buffer.height = cv.height;
      const b = buffer.getContext('2d'); b.scale(dpr, dpr);
      const v = b.createLinearGradient(0, oy + 420 * s, 0, oy + 600 * s); v.addColorStop(0, 'rgba(20,20,23,.42)'); v.addColorStop(1, 'rgba(20,20,23,.76)');
      b.fillStyle = v; b.fillRect(0, 0, W, H);
      const g = b.createLinearGradient(0, oy + 380 * s, 0, oy + PH * s); g.addColorStop(0, 'rgba(69,14,25,0)'); g.addColorStop(1, 'rgba(101,21,37,.7)');
      b.fillStyle = g; b.fillRect(0, 0, W, H);
      const P = (u, d) => { const [x, y] = project(u, d); return [ox + x * s, oy + y * s]; };
      // Linhas transversais (profundidade constante) e longitudinais (convergem no horizonte).
      const depths = Array.from({ length: 48 }, (_, j) => 0.86 * 1.078 ** j), fade = (d) => Math.max(0.1, 0.8 / d ** 0.55);
      const path = (pts, a, w) => { b.strokeStyle = `rgba(247,246,243,${a})`; b.lineWidth = w; b.beginPath(); pts.forEach(([x, y], i) => (i ? b.lineTo(x, y) : b.moveTo(x, y))); b.stroke(); };
      b.lineJoin = 'round';
      depths.forEach((d, j) => { const r = []; for (let i = 0; i <= 150; i++) r.push(P((i / 75 - 1) * 2.7 * d, d)); path(r, fade(d) * (j % 4 ? 0.7 : 1.1), j % 4 ? 0.7 : 1.3); });
      const STEP = 0.13;
      for (let n = -230; n <= 230; n++) {
        const u = n * STEP;
        for (let j = 0; j < depths.length - 1; j++) {
          const d = depths[j], e = depths[j + 1]; if (Math.abs(u) > 2.8 * d || (d > 5 && n % 2) || (d > 10 && n % 4)) continue;
          path([P(u, d), P(u, e)], fade(d) * 0.75, n % 4 ? 0.7 : 1.1); if (d < 5) path([P(u, d), P(u + STEP, e)], fade(d) * 0.32, 0.6);
          if (d < 4 && n % 2 === 0 && j % 2 === 0) { const [x, y] = P(u, d); b.fillStyle = '#f7f6f3'; b.beginPath(); b.arc(x, y, 2.1 / d ** 0.6, 0, 7); b.fill(); }
        }
      }
      paint();
    };
    const paint = () => {
      if (!buffer) return;
      const x = Math.round((W * input.value) / 100), k = cv.width / W;
      ctx.clearRect(0, 0, cv.width, cv.height);
      if (x < W) ctx.drawImage(buffer, x * k, 0, cv.width - x * k, cv.height, x * k, 0, cv.width - x * k, cv.height);
      line.style.transform = `translateX(${x}px)`;
    };
    const go = (v) => { input.value = v; paint(); };
    const grab = () => { touched = true; stop(); };
    input.addEventListener('input', () => { grab(); paint(); });
    // Arraste direto na linha, sem capturar a rolagem vertical.
    el.addEventListener('pointerdown', (e) => {
      if (e.target === input) return grab();
      if (Math.abs(e.clientX - el.getBoundingClientRect().left - (W * input.value) / 100) > 60) return;
      grab(); el.setPointerCapture(e.pointerId);
      const mv = (m) => go(Math.max(0, Math.min(100, ((m.clientX - el.getBoundingClientRect().left) / W) * 100)));
      el.addEventListener('pointermove', mv);
      const end = () => el.removeEventListener('pointermove', mv);
      el.addEventListener('pointerup', end, { once: true }); el.addEventListener('pointercancel', end, { once: true });
    });
    const ready = new IntersectionObserver(([e]) => { if (e.isIntersecting) { ready.disconnect(); new ResizeObserver(build).observe(el); } }, { rootMargin: '300px 0px' });
    ready.observe(el);
    once(el, () => { if (touched) return; if (reduced()) return go(50); stop = tween(2600, (t) => go(100 - 56 * t)); }, 0.5);
    void img;
  });
}
