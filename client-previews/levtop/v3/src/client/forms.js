export function initForm() {
  const f = document.querySelector('[data-form]'); if (!f) return;
  const err = f.querySelector('[data-err]');
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(f));
    const bad = [f.nome, f.mensagem].filter((i) => !i.value.trim());
    [f.nome, f.mensagem].forEach((i) => i.toggleAttribute('aria-invalid', bad.includes(i)));
    if (bad.length) { err.textContent = `Preencha ${bad.map((i) => (i === f.nome ? 'o nome' : 'o objetivo do levantamento')).join(' e ')}.`; bad[0].focus(); return; }
    err.textContent = '';
    const body = [['Nome', d.nome], ['Empresa', d.empresa], ['Local', d.local], ['Serviço', d.servico]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`).join('\n') + `\n\n${d.mensagem}`;
    location.href = `${f.getAttribute('action')}?subject=${encodeURIComponent(d.servico || 'Novo projeto')}&body=${encodeURIComponent(body)}`;
  });
}

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function initFind() {
  const box = document.querySelector('[data-find]'); if (!box) return;
  const out = document.querySelector('[data-find-n]'), items = [...document.querySelectorAll('[data-lib] li')];
  box.hidden = false;
  box.querySelector('input').addEventListener('input', (e) => {
    const q = norm(e.target.value.trim()); let n = 0;
    items.forEach((li) => { const ok = norm(li.textContent).includes(q); li.hidden = !ok; n += ok; });
    document.querySelectorAll('[data-lib] section').forEach((s) => { s.hidden = !s.querySelector('li:not([hidden])'); });
    out.textContent = n === 1 ? '1 página encontrada' : `${n} páginas encontradas`;
  });
}
