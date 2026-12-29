// Testes no ar da R01. Uso: node qa-live.cjs <pasta-de-saida>  (precisa de playwright e axe-core)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const URL_='https://setinspection2.feronti.com.br/';const out=process.argv[2];fs.mkdirSync(out,{recursive:true});
const axeSrc=fs.readFileSync(process.env.AXE||require.resolve('axe-core/axe.min.js'),'utf8');
(async()=>{const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{});const rep=[];
for(const w of [320,360,390,768,1024,1440,1920]){const ctx=await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce',bypassCSP:false});const p=await ctx.newPage();
 const errs=[],bad=[],reqs=[],ext=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url())});p.on('request',r=>{reqs.push(r.method()+' '+r.url());if(!r.url().startsWith(URL_)&&!r.url().startsWith('data:'))ext.push(r.url())});
 const res=await p.goto(URL_,{waitUntil:'networkidle'});const c={};c.status200=res.status()===200;
 c.sem_overflow=await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);c.um_h1=await p.locator('h1').count()===1;
 c.imagem=await p.locator('.hero-photo').evaluate(e=>e.complete&&e.naturalWidth===1728);
 c.ancoras=await p.evaluate(()=>[...document.querySelectorAll('a[href^="#"]')].every(a=>document.getElementById(a.hash.slice(1))));
 c.meta_robots=(await p.locator('meta[name=robots]').getAttribute('content'))==='noindex,nofollow,noarchive';
 c.aviso_demo=await p.locator('.notice').isVisible()&&await p.locator('.hero-note').isVisible();
 if([390,1440].includes(w)){await p.screenshot({path:path.join(out,`hero-${w}.png`)});await p.screenshot({path:path.join(out,`pagina-${w}.png`),fullPage:true})}
 else await p.screenshot({path:path.join(out,`tela-${w}.png`)});
 await p.keyboard.press('Tab');c.skip_link=await p.evaluate(()=>document.activeElement.className==='skip');
 const m=p.locator('#menu');if(w<=800){await m.click();c.menu_abre=await m.getAttribute('aria-expanded')==='true'&&await p.locator('#nav').isVisible();if(w===390)await p.screenshot({path:path.join(out,'menu-390.png')});await p.keyboard.press('Escape');c.menu_esc=!(await p.locator('#nav').isVisible())&&await p.evaluate(()=>document.activeElement.id==='menu');await m.click();await p.locator('#nav a').first().click();c.menu_link=!(await p.locator('#nav').isVisible())&&p.url().endsWith('#solucoes')}
 else{c.nav_links=true;for(const h of ['solucoes','metodo','empresa','qualidade']){await p.locator(`#nav a[href="#${h}"]`).click();await p.waitForTimeout(150);if(!await p.locator('#'+h).evaluate(e=>{const r=e.getBoundingClientRect();return r.top<innerHeight&&r.bottom>0}))c.nav_links=false}}
 c.esquema=true;for(const [z,t] of [['superficie','Superfície'],['conexao','Conexão'],['solda','Solda']]){await p.locator(`[data-zone=${z}]`).click();if(!(await p.locator('#diagram-desc').innerText()).startsWith(t)||!await p.locator('#zone-'+z).evaluate(e=>e.classList.contains('active')))c.esquema=false}
 c.servicos=true;for(const s of await p.locator('[data-service]').all()){await s.click();if(await p.locator('#service').inputValue()!==await s.getAttribute('data-service'))c.servicos=false}
 const n=reqs.length;await p.locator('#brief button[type=submit]').click();c.form_valida=await p.locator('#result').isHidden();
 await p.fill('[name=company]','Empresa Fictícia');await p.fill('[name=place]','Guaratinguetá/SP');await p.fill('[name=message]','Teste <b>x</b>');await p.locator('#brief button[type=submit]').click();
 c.form_resumo=(await p.locator('#result').innerText()).includes('não enviado');await p.waitForTimeout(500);c.form_sem_envio=reqs.length===n&&!reqs.some(r=>!r.startsWith('GET'));c.sem_armazenamento=await p.evaluate(()=>localStorage.length+sessionStorage.length===0)&&(await ctx.cookies()).length===0;
 const d=p.locator('.faq details');c.faq=true;for(let i=0;i<await d.count();i++){await d.nth(i).locator('summary').click();if(await d.nth(i).getAttribute('open')===null)c.faq=false}
 await p.evaluate(()=>document.querySelector('.sources').open=true);
 c.sem_erros_js=!errs.length;c.sem_404=!bad.length;c.sem_terceiros=!ext.length;
 // axe em contexto que ignora a CSP, so para injetar a ferramenta
 const c2=await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce',bypassCSP:true});const q=await c2.newPage();await q.goto(URL_,{waitUntil:'networkidle'});if(w<=800)await q.click('#menu');await q.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await q.addScriptTag({content:axeSrc});
 const a=await q.evaluate(()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice']}));
 rep.push({w,checks:c,errs,bad,ext,requisicoes:[...new Set(reqs)],axe:{passes:a.passes.length,violations:a.violations.map(v=>({id:v.id,impact:v.impact,tags:v.tags.filter(t=>/wcag|best/.test(t)),help:v.help,nodes:v.nodes.map(n=>n.target.join(' ')+' | '+(n.any[0]?.message||n.failureSummary).slice(0,200))})),incomplete:a.incomplete.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target.join(' ')+' | '+((n.any[0]||{}).message||'').slice(0,160))}))}});
 await ctx.close();await c2.close()}
await b.close();fs.writeFileSync(path.join(out,'qa-live.json'),JSON.stringify(rep,null,1));
for(const r of rep){const f=Object.entries(r.checks).filter(x=>!x[1]).map(x=>x[0]);console.log(r.w,Object.keys(r.checks).length-f.length+'/'+Object.keys(r.checks).length,'falhas:',f,r.errs,r.bad,r.ext,'axe viol:',r.axe.violations.length,'pass:',r.axe.passes,'incompl:',r.axe.incomplete.map(i=>i.id+':'+i.nodes.length))}
console.log(JSON.stringify(rep.find(r=>r.w===390).axe,null,1));console.log(JSON.stringify(rep.find(r=>r.w===1440).axe.violations,null,1))})().catch(e=>{console.error(e);process.exit(1)});
