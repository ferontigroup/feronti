import { criarCena, lerp, clamp, faixa } from './cena.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const raiz = document.documentElement, topo = $('#topo');

// ---------- menu, e-mail e pedido (funcionam sem WebGL) ----------
const abre = $('.abre');
const menu = v => { raiz.classList.toggle('aberto', v); abre.setAttribute('aria-expanded', v); abre.textContent = v ? 'Fechar' : 'Menu'; };
abre.addEventListener('click', () => menu(!raiz.classList.contains('aberto')));
$('#menu').addEventListener('click', e => e.target.closest('a') && menu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('aberto')) { menu(false); abre.focus(); } });

$('#email').addEventListener('click', e => {
  const end = ['contato', ['setinspection', 'net'].join('.')].join('@'), a = document.createElement('a');
  a.href = 'mailto:' + end; a.textContent = end; e.currentTarget.replaceWith(a); a.focus();
});
const f = $('#pedido');
const civil = () => f.servico.value === 'projeto ou obra civil';
const semEquip = () => civil() || f.servico.value === 'auditoria de fornecedor';
f.servico.addEventListener('change', () => { $('[data-inspecao]').hidden = semEquip(); });
f.addEventListener('submit', e => {
  e.preventDefault();
  const cid = f.cidade.value.trim();
  const t = `Olá, Set Inspection. Preciso de ${f.servico.value}${semEquip() ? '' : ' em ' + f.equipamento.value}${cid ? ', na cidade de ' + cid : ''}. Podemos conversar?`;
  open('https://wa.me/5512996166316?text=' + encodeURIComponent(t), '_blank', 'noopener');
});

// ---------- textos espelhados: a mesma frase muda de cor dentro do filme ----------
const espelhos = $$('[data-inverte]').map(el => {
  const m = document.createElement('div');
  m.className = 'espelho ' + el.className; m.setAttribute('aria-hidden', 'true');
  m.innerHTML = el.innerHTML; $$('h1,h2', m).forEach(h => { const d = document.createElement('div'); d.innerHTML = h.innerHTML; d.className = 'h-esp'; d.dataset.h = h.tagName; h.replaceWith(d); });
  el.append(m); return { el, m };
});

const ancoras = $$('[data-ancora]').map(el => ({ el, k: +el.dataset.ancora }));
const etapas = $$('.etapa').map(el => ({ el, txt: $('.etapa-txt', el), k: +el.dataset.ancora }));
const blocos = $$('.bloco,.contato');

let C;
try { C = criarCena($('#palco'), '#dfe6e4'); } catch (e) { document.body.classList.add('sem3d'); }

if (C) {
  const { VASO, PORO } = C.M;
  let W = 0, H = 0, vert = false, alto = 0;
  // posição de rolagem em que cada cena está no ponto central
  let pontos = [];
  function medir() {
    W = innerWidth; H = $('#palco').clientHeight || innerHeight; vert = W / H < .85;
    C.tamanho(W, H);
    const y0 = scrollY; alto = innerHeight;
    pontos = ancoras.map(({ el, k }) => { const b = el.getBoundingClientRect(), t = b.top + y0, h = b.height;
      return { k, ini: k === 0 ? 0 : t + (h - alto) * (k >= 6 ? 0 : .3), fim: k === 0 ? alto * .12 : t + (h - alto) * (k >= 6 ? 1 : .7) }; });
  }
  function tempo(y) {
    for (let i = 0; i < pontos.length; i++) {
      const p = pontos[i], q = pontos[i + 1];
      if (y <= p.fim || !q) return p.k;
      if (y < q.ini) return p.k + (y - p.fim) / (q.ini - p.fim) * (q.k - p.k);
    }
    return 0;
  }

  // quadros da câmera; [paisagem, retrato]
  const Q = [
    { pos: [-4.4, 2.1, 11.3], alvo: [0, .3, 0], d: [.1, -.1], v: { pos: [-6.9, 3.5, 17], d: [0, -.12] } },
    { pos: [0, .5, 13], alvo: [0, 0, 0], d: [.19, 0], v: { pos: [0, .6, 25], d: [0, -.19] } },
    { pos: [1.05, .7, 3.5], alvo: [PORO.x, PORO.y - .04, .7], d: [.2, 0], v: { pos: [1.0, .8, 4.6], d: [0, -.2] } },
    { pos: [-3.6, 1.1, 12], alvo: [0, -.05, 0], d: [.19, 0], v: { pos: [-6.6, 2, 24], d: [0, -.2] } },
    { pos: [3.4, 1.9, 9.6], alvo: [.1, 0, 0], d: [.2, 0], v: { pos: [7.4, 3.6, 23], d: [0, -.19] } },
    { pos: [-6.6, .9, 15.5], alvo: [0, 1.5, 0], d: [.17, .03], v: { pos: [-9.6, 1, 22.5], d: [0, -.16] } },
  ];
  const quadro = i => { const q = Q[i]; return vert ? { ...q, ...q.v } : q; };
  const EQ = {
    estacionarios: { alvo: [0, -.1, 0], dist: 15.5, alt: 1.6, t: $('#p-equip').textContent },
    rotativos: { alvo: [0, -.3, 0], dist: 12.6, alt: 2.4, t: 'Turbinas a gás e a vapor, bombas, compressores e motores.' },
    eletricos: { alvo: [0, .35, 0], dist: 10.4, alt: 1.9, t: 'Transformadores, painéis de manobra, motores, geradores, sensores, instrumentação e sistemas de controle.' },
    submarinos: { alvo: [0, -.35, 0], dist: 13, alt: 2, t: 'Árvores de natal, umbilicais, controles submarinos, sistemas de perfuração, carretéis e linhas de fluxo.' },
    tubulacao: { alvo: [0, -.1, .8], dist: 13, alt: 2.4, t: 'Fabricação e revestimento de tubos, montagem em planta, ensaios não destrutivos e testes.' },
  };

  // ---------- equipamentos ----------
  let eq = 'estacionarios', proximo = null, expo = 1, giro = .5, vel = 0;
  const abas = $$('.abas button');
  function escolher(b) {
    abas.forEach(x => { x.setAttribute('aria-selected', x === b); x.tabIndex = x === b ? 0 : -1; });
    proximo = b.dataset.eq; $('#p-equip').textContent = EQ[proximo].t; $('#p-equip').setAttribute('aria-labelledby', b.id);
    if (calmo) { eq = proximo; proximo = null; }
  }
  abas.forEach((b, i) => {
    b.addEventListener('click', () => escolher(b));
    b.addEventListener('keydown', e => { const n = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); const x = abas[(i + n + abas.length) % abas.length]; x.focus(); escolher(x); } });
  });
  const gz = $('#girar'); let pega = null;
  gz.addEventListener('pointerdown', e => { pega = e.clientX; gz.setPointerCapture(e.pointerId); });
  gz.addEventListener('pointermove', e => { if (pega !== null) { vel = (e.clientX - pega) * .006; giro += vel; pega = e.clientX; } });
  for (const n of ['pointerup', 'pointercancel']) gz.addEventListener(n, () => { pega = null; });

  // ---------- filme que segue o cursor ----------
  const alvoF = { x: 0, y: 0, ativo: -9 }, F = { x: 0, y: 0 };
  const segue = e => { alvoF.x = e.clientX; alvoF.y = e.clientY; alvoF.ativo = performance.now(); };
  addEventListener('pointermove', segue, { passive: true }); addEventListener('pointerdown', segue, { passive: true });
  // no toque, o arrasto horizontal move o filme e o vertical continua rolando a página
  $$('.hero,.obra').forEach(s => { s.style.touchAction = 'pan-y'; });

  // ---------- cotas ----------
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.id = 'cotas';
  svg.innerHTML = '<g class="cot"><line/><line/><line/><text>4 400 mm</text></g><g class="cot"><line/><line/><line/><text>Ø 1 900 mm</text></g><g class="ind"><circle/><line/><text>Porosidade agrupada</text></g><g class="niv"><line/><text>Nível da água</text></g><g class="hol"><circle/><line/><text>Falha no revestimento</text></g>';
  $('#notas').append(svg);
  const [g1, g2, gi, gn, gh] = [...svg.children];
  const L = (l, a, b) => { l.setAttribute('x1', a[0]); l.setAttribute('y1', a[1]); l.setAttribute('x2', b[0]); l.setAttribute('y2', b[1]); };
  const tx = (t, x, y) => { t.setAttribute('x', x); t.setAttribute('y', y); };
  function cota(g, a, b, k, ap, lado) {
    g.style.opacity = ap; if (ap < .01) return;
    const A = C.projetar(a), B = C.projetar(b), M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], l = g.children;
    const P = q => [lerp(M[0], q[0], k), lerp(M[1], q[1], k)], a2 = P(A), b2 = P(B), n = lado ? [9, 0] : [0, 9];
    L(l[0], a2, b2); L(l[1], [a2[0] - n[0], a2[1] - n[1]], [a2[0] + n[0], a2[1] + n[1]]); L(l[2], [b2[0] - n[0], b2[1] - n[1]], [b2[0] + n[0], b2[1] + n[1]]);
    if (lado) { l[3].setAttribute('transform', `rotate(-90 ${M[0]} ${M[1]})`); } tx(l[3], M[0], M[1] + 6);
  }
  // círculo sobre a indicação; no retrato o rótulo fica centralizado abaixo, para caber na tela
  function chamada(g, p, r, ap, baixo) {
    g.style.opacity = ap; if (ap < .01) return;
    const [c, l, t] = g.children, q = C.projetar(p), s = Math.SQRT1_2 * r, dy = baixo ? 1 : -1;
    c.setAttribute('cx', q[0]); c.setAttribute('cy', q[1]); c.setAttribute('r', r);
    t.style.textAnchor = vert ? 'middle' : 'start';
    if (vert) { L(l, [q[0], q[1] + r], [q[0], q[1] + r + 24]); tx(t, clamp(q[0], 100, W - 100), q[1] + r + 42); }
    else { L(l, [q[0] + s, q[1] + s * dy], [q[0] + s + 60, q[1] + (s + 60) * dy]); tx(t, q[0] + s + 68, q[1] + (s + 60) * dy + 5); }
  }

  const mista = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  let ult = 0, relogio = 0, T0 = null, lento = 0;
  medir();
  F.x = alvoF.x = W * .7; F.y = alvoF.y = H * .4;
  const obs = new ResizeObserver(() => medir()); obs.observe(document.body);
  addEventListener('resize', medir);

  // visível: só desenha quando alguma parte do palco aparece
  function palcoVisivel() { let cob = 0; for (const b of blocos) { const r = b.getBoundingClientRect(); if (r.top <= 0 && r.bottom >= alto) return false; } return true; }

  function passo(agora) {
    requestAnimationFrame(passo);
    if (document.hidden) return;
    const dt = Math.min(.05, (agora - ult) / 1000 || 0); ult = agora; relogio += dt;
    // aparelho lento: reduz a resolução do palco aos poucos (desligado em navegador automatizado)
    lento = lerp(lento, dt, .04); if (lento > .027 && relogio > 2 && !navigator.webdriver && C.reduzir()) { lento = 0; medir(); }
    const y = scrollY, alvoT = tempo(y);
    T0 = T0 === null || calmo ? alvoT : Math.abs(alvoT - T0) > 1.6 ? alvoT : T0 + (alvoT - T0) * (1 - Math.exp(-dt * 7));
    const t = T0;

    // cabeçalho
    let sob = null; for (const b of blocos) { const r = b.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) sob = b; }
    const escuroB = sob && (sob.classList.contains('contato') || sob.classList.contains('obra-lista'));
    topo.style.background = sob && !raiz.classList.contains('aberto') ? getComputedStyle(sob).backgroundColor : '';
    const filmeCheio = t > 1.62 && t < 3.42;
    topo.classList.toggle('claro', !!escuroB || (!sob && filmeCheio));
    if (!palcoVisivel()) { svg.style.opacity = 0; return; }
    svg.style.opacity = 1;

    // etapas: o texto aparece quando a cena está pronta
    for (const s of etapas) { const d = Math.abs(t - s.k), o = 1 - faixa(d, .16, .34); s.txt.style.opacity = o; s.txt.style.visibility = o < .02 ? 'hidden' : 'visible'; }

    let e, inverte = false;
    const inat = agora - alvoF.ativo > 2600;
    const respira = (cx, cy, ax, ay) => { if (inat && !calmo) { alvoF.x = W * (cx + Math.sin(relogio * .42) * ax); alvoF.y = H * (cy + Math.sin(relogio * .61 + 1) * ay); } else if (inat) { alvoF.x = W * cx; alvoF.y = H * cy; } };
    const persegue = () => { const k = calmo ? 1 : 1 - Math.exp(-dt * 9); F.x += (alvoF.x - F.x) * k; F.y += (alvoF.y - F.y) * k; };

    if (t < 5.5) {
      C.mostrar('vaso');
      const i = Math.min(4, Math.floor(t)), k = faixa(t - i, 0, 1), a = quadro(i), b = quadro(i + 1);
      e = { pos: mista(a.pos, b.pos, k), alvo: mista(a.alvo, b.alvo, k), desvio: mista(a.d, b.d, k) };
      e.linhas = faixa(t, .1, .8);
      // pintura: pronta em operação, fundo anticorrosivo na fabricação, acabamento na etapa 4
      const lim = VASO.l / 2 + .55, pv = faixa(t, 3.55, 4.12);
      e.pintura = t < .75 ? lerp(lim, -lim, faixa(t, .3, .72)) : lerp(-lim, lim, pv);
      e.anel = t > 3.5 && t < 4.6 ? lerp(-lim, lim, pv) : -9;
      e.nivel = t < 2.3 ? -.95 : t > 3.6 ? -.95 : lerp(-.92, .72, faixa(t, 2.45, 3.02));
      e.lingas = faixa(t, 4.4, 4.75); e.sobe = faixa(t, 4.7, 5.05) * 1.35;
      if (!calmo) e.giro = faixa(t, 4.75, 5) * Math.sin(relogio * .5) * .09;
      const vu = faixa(t, 1.3, 1.7) * (1 - faixa(t, 2.35, 2.7)); e.veu = vert ? [0, vu] : [vu, 0];
      // filme: segue o cursor, cobre a tela na solda e recolhe no revestimento
      respira(vert ? .5 : .62, vert ? .34 : .4, vert ? .16 : .17, vert ? .05 : .08); persegue();
      const hw = vert ? W * .29 : Math.min(W * .15, 270), hh = vert ? H * .145 : H * .225;
      const some = 1 - faixa(t, .12, .5);
      let x = F.x, yy = Math.max(F.y, 84 + hh), w = hw * some, h = hh * Math.min(1, some * 1.4);
      if (t > .9) {
        const p = C.projetar(PORO), ent = faixa(t, 1.18, 1.62), sai = faixa(t, 3.4, 3.72);
        const cres = ent * (1 - sai);
        x = lerp(p[0], W / 2, cres); yy = lerp(vert ? H * .3 : H / 2, H / 2, cres);
        w = lerp(0, W / 2 + 12, cres); h = lerp(vert ? H * .2 : H * .5 + 12, H / 2 + 12, Math.min(1, cres * 1.5));
        if (cres === 0) w = 0;
      }
      e.filme = [x, yy, w, h]; inverte = t < .6;
    } else if (t < 6.6) {
      if (proximo) { expo -= dt * 5; if (expo <= 0) { expo = 0; eq = proximo; proximo = null; } } else expo = Math.min(1, expo + dt * 1.5);
      C.mostrar(eq); const q = EQ[eq];
      if (pega === null) { vel *= Math.exp(-dt * 2.5); giro += vel + (calmo ? 0 : dt * .16); }
      const d = q.dist * (vert ? 1.62 : W / H < 1.35 ? 1.3 : 1.06);
      e = { pos: [0, q.alt, d], alvo: q.alvo, desvio: vert ? [0, -.2] : [.215, 0], giro, expo: expo * expo };
      e.filme = vert ? [W / 2, H * .295, W * .36, H * .2] : [W * .715, H / 2 + 20, Math.min(W * .2, H * .46), H * .37];
    } else {
      C.mostrar('obra');
      e = { pos: vert ? [-9.6, 5, 19.5] : [-7.4, 3.4, 12.2], alvo: [0, -.1, 0], desvio: vert ? [0, -.14] : [.18, -.03], giro: calmo ? .2 : Math.sin(relogio * .12) * .3 };
      respira(vert ? .5 : .67, vert ? .36 : .45, .15, vert ? .06 : .13); persegue();
      const hw = vert ? W * .27 : Math.min(W * .15, 270), hh = vert ? H * .15 : H * .26;
      e.filme = [F.x, Math.max(F.y, 84 + hh), hw, hh]; inverte = true;
    }
    C.desenhar(e, relogio);

    // texto dentro do filme
    for (const { el, m } of espelhos) {
      const b = el.getBoundingClientRect(), cob = topo.offsetHeight - b.top;
      el.style.maskImage = cob > 0 ? `linear-gradient(transparent ${cob}px, #000 ${cob + 40}px)` : '';
      if (!inverte || b.bottom < 0 || b.top > alto) { m.style.clipPath = 'inset(0 100% 0 0)'; continue; }
      const [x, yy, w, h] = e.filme;
      m.style.clipPath = `inset(${Math.max(-40, yy - h - b.top)}px ${Math.max(-40, b.right - x - w)}px ${Math.max(-40, b.bottom - yy - h)}px ${Math.max(-40, x - w - b.left)}px round 5px)`;
      if (x + w < b.left || x - w > b.right || yy + h < b.top || yy - h > b.bottom) m.style.clipPath = 'inset(0 100% 0 0)';
    }
    // cotas e indicações
    const v = t < 5.5, c1 = v ? faixa(t, .74, .98) * (1 - faixa(t, 1.12, 1.3)) : 0;
    cota(g1, [-VASO.l / 2, -1.75, 0], [VASO.l / 2, -1.75, 0], c1, c1); cota(g2, [VASO.l / 2 + .95, -VASO.r, 0], [VASO.l / 2 + .95, VASO.r, 0], c1, vert ? 0 : c1, true);
    const ci = v ? faixa(t, 1.74, 1.94) * (1 - faixa(t, 2.12, 2.3)) : 0; chamada(gi, PORO, (vert ? 44 : 78) * lerp(1.7, 1, ci), ci, true);
    const cn = v ? faixa(t, 2.55, 2.8) * (1 - faixa(t, 3.18, 3.36)) : 0; gn.style.opacity = cn;
    if (cn > .01) { const a = C.projetar([VASO.l / 2 - .1, e.nivel, VASO.r * .6]), x2 = Math.min(W - 136, a[0] + 70); L(gn.children[0], a, vert ? [a[0], C.projetar([0, -1.75, 0])[1]] : [x2, a[1]]); tx(gn.children[1], vert ? W - 118 : x2 + 8, vert ? C.projetar([0, -1.9, 0])[1] : a[1] + 6); }
    const cf = v ? faixa(t, 3.86, 4) * (1 - faixa(t, 4.16, 4.34)) : 0; chamada(gh, [.18, .34, .89], 20, cf);
  }
  requestAnimationFrame(passo);
  // prepara os demais modelos sem travar a abertura
  const fila = ['estacionarios', 'rotativos', 'eletricos', 'submarinos', 'tubulacao', 'obra'];
  const ocioso = window.requestIdleCallback || (cb => setTimeout(cb, 120));
  const prox = () => { const n = fila.shift(); if (n) { C.preparar(n); ocioso(prox); } };
  setTimeout(() => ocioso(prox), 900);
}
