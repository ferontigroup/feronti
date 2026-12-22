import { nf, once, tween } from './util.js';

/** Matriz com exatamente 5.000 pontos, redistribuída conforme a largura. */
function dots(cv) {
  const N = 5000, ctx = cv.getContext('2d'); let k = 0;
  const draw = () => {
    const w = cv.clientWidth, dpr = Math.min(2, devicePixelRatio || 1);
    const cols = w > 1200 ? 200 : w > 700 ? 125 : 80, rows = Math.ceil(N / cols), s = w / cols;
    cv.style.height = `${rows * s}px`; cv.width = w * dpr; cv.height = rows * s * dpr;
    ctx.scale(dpr, dpr);
    const r = Math.max(0.9, s * 0.2);
    const on = Math.round(N * k);
    for (const [from, to, c] of [[0, on, '#651525'], [on, N, '#d9d5cd']]) {
      ctx.fillStyle = c; ctx.beginPath();
      for (let i = from; i < to; i++) { const x = (i % cols + 0.5) * s, y = (Math.floor(i / cols) + 0.5) * s; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 7); }
      ctx.fill();
    }
  };
  new ResizeObserver(draw).observe(cv.parentElement);
  return (v) => { k = v; draw(); };
}

export function initNumbers() {
  document.querySelectorAll('[data-num]').forEach((el) => {
    const out = el.querySelector('[data-count]'), total = +out.dataset.count;
    const cv = el.querySelector('[data-dots]'), paint = cv && dots(cv);
    const items = [...el.querySelectorAll('.rings path, .cells rect')];
    // O gráfico e o contador usam o mesmo progresso.
    const step = (t) => {
      out.textContent = nf(Math.round(total * t)); paint?.(t);
      const n = Math.round(items.length * t); items.forEach((p, i) => p.classList.toggle('on', i < n));
    };
    paint?.(0);
    once(el, () => { el.classList.add('in'); tween(total > 1000 ? 2600 : 2000, step); }, 0.3);
  });
}
