import { MARKS } from '../lib/terrain.mjs';
import { edge } from '../lib/figures.mjs';
const radio = (name, list) => list.map(([v, l], i) => `<label><input type="radio" name="${name}" value="${v}"${i === 0 ? ' checked' : ''}><span>${l}</span></label>`).join('');
export const lab = (A, { heading = 'h2', title = 'Um terreno.<br>Todas as leituras.' } = {}) => `
<section class="lab dark" id="laboratorio" data-lab data-src="${A.lab}" aria-labelledby="lab-t">
  ${edge(150)}
  <div class="wrap lab-head">
    <${heading} class="d2" id="lab-t">${title}</${heading}>
    <div><p>Gire o modelo, troque a representação e meça. Distâncias, áreas, declividades e volumes são calculados na hora, a partir da geometria do terreno.</p>
    <p class="note">Demonstração tecnológica com terreno sintético de 360 m por 240 m. Não é um levantamento real da Levtop.</p></div>
  </div>
  <div class="lab-stage" data-stage>
    <div class="lab-view" data-view>
      <img class="lab-poster" src="${A.poster}" width="1600" height="900" alt="" loading="lazy" decoding="async">
      <div class="lab-labels" data-labels aria-hidden="true"></div>
      <p class="lab-step" data-step aria-hidden="true"></p>
    </div>
    <fieldset class="lab-tools" data-tools><legend class="vh">Ferramenta</legend>${radio('tool', [['explore', 'Explorar'], ['distance', 'Distância e perfil'], ['area', 'Área e perímetro'], ['volume', 'Corte e aterro']])}</fieldset>
    <div class="lab-layers">
      <fieldset data-surface><legend>Representação</legend>${radio('surface', [['relief', 'Altimetria'], ['ortho', 'Ortofoto sintética'], ['slope', 'Declividade'], ['mesh', 'Malha 3D'], ['cloud', 'Nuvem de pontos']])}</fieldset>
      <label class="chk"><input type="checkbox" data-contours checked><span>Curvas de nível</span></label>
      <div class="lab-legend" data-legend></div>
    </div>
    <div class="lab-read" data-read></div><p class="vh" role="status" data-live></p>
    <div class="lab-cam" data-cam role="group" aria-label="Câmera">
      <button type="button" data-act="left" aria-label="Girar para a esquerda"><svg viewBox="0 0 24 24"><path d="M9 5L4 10l5 5M4 10h9a6 6 0 010 12"/></svg></button>
      <button type="button" data-act="right" aria-label="Girar para a direita"><svg viewBox="0 0 24 24"><path d="M15 5l5 5-5 5M20 10h-9a6 6 0 000 12"/></svg></button>
      <button type="button" data-act="in" aria-label="Aproximar"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>
      <button type="button" data-act="out" aria-label="Afastar"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button>
      <button type="button" class="txt" data-act="mode" aria-pressed="false">Ver em planta</button>
      <button type="button" class="txt" data-act="replay">Rever a construção</button>
    </div>
  </div>
  <div class="lab-panel wrap" data-panel>
    <div class="lab-marks" data-marks hidden><p id="mk-l">Clique no terreno ou use os marcos:</p><div role="group" aria-labelledby="mk-l">${MARKS.map((m) => `<button type="button" data-mark="${m.id}">${m.id}</button>`).join('')}<button type="button" class="txt" data-act="undo">Desfazer ponto</button><button type="button" class="txt" data-act="clear">Limpar</button></div></div>
    <div class="lab-level" data-level hidden><label for="cota">Cota do platô <output data-level-out></output></label><input id="cota" type="range" min="112" max="130" step="0.1" value="124"><button type="button" class="txt" data-act="balance">Igualar corte e aterro</button></div>
    <figure class="lab-profile" data-profile hidden><figcaption>Perfil longitudinal</figcaption><div data-profile-svg></div></figure>
  </div>
  <noscript><p class="wrap note">O laboratório interativo depende de JavaScript.</p></noscript>
</section>`;
