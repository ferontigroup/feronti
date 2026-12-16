
/* FERONTI AI CORE — Consent v1.0.0 — candidate, not a legal certification.
 * Register optional integrations BEFORE mounting. No auto-loading tags outside this module.
 * start() must return synchronously; stop() must disable further collection and clear
 * service-owned storage where possible. Never register an adapter without verified stop.
 */
(function(g){'use strict';
  const categories=['analytics','marketing'];
  const labels={analytics:'Análise de navegação',marketing:'Marketing'};
  function mount(config){
    const demo=config.demo===true, version=String(config.version||'1'), lifetime=180*86400000;
    const services=(config.services||[]).slice();
    if(services.some(s=>!s.id||!categories.includes(s.category)||typeof s.start!=='function'||typeof s.stop!=='function'||!s.label||!s.purpose||!s.provider||!s.duration)||new Set(services.map(s=>s.id)).size!==services.length)throw new Error('Inventário de integrações inválido');
    if(demo&&services.length)throw new Error('Não combinar simulação e integrações reais');
    const enabled=demo?categories.slice():categories.filter(c=>services.some(s=>s.category===c));
    const inventory=JSON.stringify(services.map(s=>[s.id,s.category,s.label,s.purpose,s.provider,s.duration]).sort((a,b)=>a[0].localeCompare(b[0])));
    const key=(config.storageKey||'feronti_consent_v1')+(demo?'_demo':'');
    const denied=()=>({analytics:false,marketing:false});
    let choice=denied(), saved=false, storageOK=true, active=new Set(), returnFocus=null;
    function read(){try{let v=JSON.parse(localStorage.getItem(key)||'null');if(v&&v.version===version&&v.inventory===inventory&&Number.isFinite(v.at)&&v.at<=Date.now()&&Date.now()-v.at<lifetime&&categories.every(c=>typeof v.choice?.[c]==='boolean')){choice=Object.fromEntries(categories.map(c=>[c,enabled.includes(c)&&v.choice[c]]));saved=true}}catch(e){storageOK=false}}
    function sync(){for(const s of services){if(choice[s.category]&&storageOK&&saved){if(!active.has(s.id)){try{s.start();active.add(s.id)}catch(e){try{s.stop()}catch(_){};choice[s.category]=false;console.error('Falha de integração',s.id)}}}else if(active.has(s.id)){try{s.stop()}catch(e){console.error('Falha de revogação',s.id);location.reload();return}active.delete(s.id)}}}
    const banner=document.getElementById('fc-banner'), dialog=document.getElementById('fc-dialog'), details=document.getElementById('fc-categories'), status=document.getElementById('fc-status');
    const bannerMessage=document.getElementById('fc-message'), mode=document.getElementById('fc-mode');
    const prefs=document.getElementById('fc-preferences');
    function draw(){
      mode.textContent=demo?'Demonstração — nenhuma integração de análise ou marketing é acionada.':enabled.length?'Escolha quais categorias opcionais autoriza.':'Nenhuma integração opcional está cadastrada nesta versão do site.';
      bannerMessage.textContent=demo?'Modo demonstrativo: teste como a escolha de cookies funciona. Nenhum dado de marketing ou análise é enviado por este componente.':'Você pode autorizar tecnologias opcionais para as finalidades descritas nas preferências. As integrações que dependem de consentimento só são ativadas após sua escolha.';
      details.replaceChildren();
      const necessary=document.createElement('p');necessary.className='fc-necessary';necessary.textContent='Necessários — sempre ativos quando indispensáveis ao funcionamento. A preferência é armazenada neste navegador quando possível.';details.append(necessary);
      for(const c of categories){let block=document.createElement('div');block.className='fc-category';let label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.name=c;input.checked=choice[c]===true;input.disabled=!enabled.includes(c);label.append(input,document.createTextNode(' '+labels[c]));block.append(label);let p=document.createElement('p');p.textContent=demo?'Categoria fictícia para teste, sem serviço conectado.':enabled.includes(c)?'Permitir os serviços listados abaixo.':'Nenhum serviço cadastrado nesta categoria.';block.append(p);for(const s of services.filter(s=>s.category===c)){let item=document.createElement('p');item.className='fc-service';item.textContent=`${s.label} — ${s.purpose}. Fornecedor: ${s.provider}. Duração: ${s.duration}.`;block.append(item)}details.append(block)}
      status.textContent=!storageOK?'Não foi possível guardar a escolha. Integrações opcionais permanecem bloqueadas.':saved?'Preferências registradas neste navegador.':'Nenhuma preferência registrada.';
      banner.hidden=enabled.length===0||saved;
      document.querySelectorAll('[data-fc="accept"]').forEach(b=>b.hidden=enabled.length===0);
    }
    function close(){if(dialog.open)dialog.close();if(returnFocus&&returnFocus.isConnected&&!returnFocus.closest('[hidden]'))returnFocus.focus();else if(prefs)prefs.focus({preventScroll:true});returnFocus=null}
    function save(next){choice=Object.fromEntries(categories.map(c=>[c,enabled.includes(c)&&next[c]===true]));try{localStorage.setItem(key,JSON.stringify({version,inventory,at:Date.now(),choice}));storageOK=true;saved=true}catch(e){storageOK=false;saved=false;choice=denied()}sync();draw();close();if(!storageOK)banner.hidden=true}
    function open(e){returnFocus=e?.currentTarget||document.activeElement;draw();if(!dialog.open)dialog.showModal()}
    read();sync();draw();prefs.hidden=false;
    document.querySelectorAll('[data-fc]').forEach(b=>b.addEventListener('click',e=>{let action=b.dataset.fc;if(action==='open')open(e);if(action==='accept')save({analytics:true,marketing:true});if(action==='reject')save(denied());if(action==='save')save(Object.fromEntries(categories.map(c=>[c,!!details.querySelector('input[name="'+c+'"]').checked])));if(action==='close')close()}));
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
    dialog.querySelector('a[data-policy]')?.addEventListener('click',close);
    g.addEventListener('storage',e=>{if(e.key===key||e.key===null){choice=denied();saved=false;read();sync();draw()}});
    // Exposes read-only state for diagnostics; not a tracker or consent audit server.
    return Object.freeze({getState:()=>({demo,choice:{...choice},saved,storageOK,active:[...active]}),open});
  }
  g.FerontiConsent=Object.freeze({mount});
})(window);

window.ferontiPrivacy=FerontiConsent.mount({version:'2026-12-11-v1',services:[],demo:new URLSearchParams(location.search).get('cookies')==='demo'});
