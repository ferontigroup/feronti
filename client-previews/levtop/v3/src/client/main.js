import { initNav } from './nav.js';
import { initFigures, initDraw } from './figures.js';
import { initNumbers } from './numbers.js';
import { initWipe } from './wipe.js';
import { initForm, initFind } from './forms.js';

initNav();
initFigures();
initDraw();
initNumbers();
initWipe();
initForm();
initFind();

// O laboratório (three.js) só é baixado quando a seção se aproxima da tela.
for (const el of document.querySelectorAll('[data-lab]')) {
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const { mount } = await import('./lab/index.js');
    mount(el);
  }, { rootMargin: '250px 0px' });
  io.observe(el);
}
