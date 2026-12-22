export function initNav() {
  const burger = document.querySelector('[data-burger]'), menu = document.querySelector('[data-menu]');
  const main = document.querySelector('main'), foot = document.querySelector('footer');
  const set = (open) => {
    burger.setAttribute('aria-expanded', open);
    burger.querySelector('.b-label').textContent = open ? 'Fechar' : 'Menu';
    menu.hidden = !open; main.inert = open; foot.inert = open;
    document.documentElement.classList.toggle('locked', open);
  };
  burger.addEventListener('click', () => set(menu.hidden));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); });
  matchMedia('(min-width: 1081px)').addEventListener('change', (e) => { if (e.matches) set(false); });

  const li = document.querySelector('.has-sub'), b = li.querySelector('.sub-btn');
  const sub = (o) => { li.classList.toggle('open', o); b.setAttribute('aria-expanded', o); };
  b.addEventListener('click', () => sub(!li.classList.contains('open')));
  li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) sub(false); });
  document.addEventListener('click', (e) => { if (!li.contains(e.target)) sub(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!menu.hidden) { set(false); burger.focus(); }
    if (li.classList.contains('open')) { sub(false); b.focus(); }
  });
}
