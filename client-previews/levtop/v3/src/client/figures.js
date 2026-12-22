import { once } from './util.js';
const cache = new Map();
const get = (u) => { if (!cache.has(u)) cache.set(u, fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.text(); })); return cache.get(u); };

const load = async (box) => {
  const u = box.dataset.fig;
  try {
    const svg = await get(u);
    if (box.dataset.fig !== u) return;
    box.classList.remove('in'); box.innerHTML = svg;
    once(box, () => box.classList.add('in'), 0.25);
  } catch { box.innerHTML = `<img src="${u}" alt="" width="800" height="600">`; }
};

export function initFigures() {
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }), { rootMargin: '300px 0px' });
  document.querySelectorAll('[data-fig]').forEach((b) => io.observe(b));

  // Home: a especialidade em foco troca a figura da coluna direita.
  const sol = document.querySelector('[data-sol]');
  if (!sol) return;
  const box = sol.querySelector('[data-sol-fig] [data-fig]'), items = [...sol.querySelectorAll('.sol-list > li')];
  const show = (li) => {
    if (li.classList.contains('on')) return;
    items.forEach((x) => x.classList.toggle('on', x === li));
    box.dataset.fig = li.querySelector('[data-fig]').dataset.fig; load(box);
  };
  items.forEach((li) => { li.addEventListener('pointerenter', () => show(li)); li.addEventListener('focusin', () => show(li)); });
}

export function initDraw() {
  document.querySelectorAll('[data-draw]').forEach((el) => once(el, () => el.classList.add('in'), 0.2));
  document.querySelectorAll('.case-f').forEach((el) => once(el, () => el.classList.add('in'), 0.1));
}
