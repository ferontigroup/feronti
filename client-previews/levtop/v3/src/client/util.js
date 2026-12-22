const mq = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => mq.matches;
export const nf = (v, d = 0) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace('-', '\u2212');
export const once = (el, fn, threshold = 0.35) => {
  const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { threshold });
  io.observe(el);
};
/** Animação por tempo com easing de saída; devolve função de cancelamento. */
export const tween = (ms, step, done) => {
  if (reduced() || !ms) { step(1); done?.(); return () => {}; }
  let id, t0;
  const f = (t) => { t0 ??= t; const k = Math.min(1, (t - t0) / ms); step(1 - (1 - k) ** 3); if (k < 1) id = requestAnimationFrame(f); else done?.(); };
  id = requestAnimationFrame(f);
  return () => cancelAnimationFrame(id);
};
