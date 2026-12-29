// Medicoes complementares ao axe: contraste real por pixel, foco, espacamento de texto, alvos, zoom.
const {chromium}=require('playwright');const {PNG}=require('pngjs');const U='https://setinspection2.feronti.com.br/';
const L=c=>{const f=c.map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
const CR=(a,b)=>{const x=L(a),y=L(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
(async()=>{const b=await chromium.launch(process.env.HTTPS_PROXY?{proxy:{server:process.env.HTTPS_PROXY}}:{});
for(const w of [390,1440]){const c=await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce',bypassCSP:true});const p=await c.newPage();await p.goto(U,{waitUntil:'networkidle'});
 const sel=['.hero .eyebrow','.hero h1','.hero h1 em','.hero-inner p','.btn.outline','.hero-note','.hero-mark','.technical .eyebrow','.tech-copy h2','.tech-copy>p','.step .index','.step b','.step p','.diagram-head span','.diagram-controls button','.diagram-label'];
 const info=await p.evaluate(ss=>ss.flatMap(s=>[...document.querySelectorAll(s)].slice(0,1).filter(e=>e.offsetWidth).map(e=>{const r=document.createRange();r.selectNodeContents(e);const rs=[...r.getClientRects()].map(q=>({x:q.x+scrollX,y:q.y+scrollY,w:q.width,h:q.height}));const cs=getComputedStyle(e);return {s,col:cs.color.match(/[\d.]+/g).slice(0,3).map(Number),px:parseFloat(cs.fontSize),fw:+cs.fontWeight,rs}})),sel);
 await p.addStyleTag({content:'main *{color:transparent!important}.eyebrow:before{background:transparent!important}.hero-mark:before{color:transparent!important}'});
 const img=PNG.sync.read(await p.screenshot({fullPage:true}));
 for(const i of info){let min=99,n=0,low=0;const big=i.px>=24||(i.px>=18.66&&i.fw>=700),need=big?3:4.5;for(const r of i.rs)for(let y=Math.max(0,r.y|0);y<r.y+r.h&&y<img.height;y+=2)for(let x=Math.max(0,r.x|0);x<r.x+r.w&&x<img.width;x+=2){const k=(y*img.width+x)*4;const v=CR(i.col,[img.data[k],img.data[k+1],img.data[k+2]]);n++;if(v<need)low++;if(v<min)min=v}
  console.log(w,i.s,'min',min.toFixed(2),'exige',need,'pixels abaixo',(100*low/n).toFixed(1)+'%',min>=need?'OK':'ABAIXO')}
 await c.close();
 const c2=await b.newContext({viewport:{width:w,height:900},reducedMotion:'reduce',bypassCSP:true});const q=await c2.newPage();await q.goto(U,{waitUntil:'networkidle'});
 let nof=[],n=0,seen=new Set(),order=[];for(;n<80;n++){await q.keyboard.press('Tab');const f=await q.evaluate(()=>{const e=document.activeElement;if(e===document.body)return null;e.dataset.k??=String(Math.random());const s=getComputedStyle(e),r=e.getBoundingClientRect(),h=document.querySelector('.header').getBoundingClientRect();return{k:e.dataset.k,t:(e.innerText||e.name||'').trim().replace(/\s+/g,' ').slice(0,30),o:s.outlineStyle!=='none'&&parseFloat(s.outlineWidth)>=2,cov:!e.closest('.header')&&!e.matches('.skip')&&r.bottom<=h.bottom}});if(!f||seen.has(f.k))break;seen.add(f.k);order.push(f.t);if(!f.o||f.cov)nof.push(f)}
 console.log(w,'foco: paradas',seen.size,'sem indicador ou cobertas',JSON.stringify(nof));if(w===1440)console.log(order.join(' > '));
 const small=await q.evaluate(()=>[...document.querySelectorAll('a,button,input,select,textarea,summary')].filter(e=>e.offsetWidth).map(e=>{const r=e.getBoundingClientRect();return[(e.innerText||e.name).trim().slice(0,30),r.width|0,r.height|0]}).filter(r=>r[1]<24||r[2]<24));console.log(w,'alvos <24px',JSON.stringify(small));
 await q.addStyleTag({content:'*{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}p{margin-bottom:2em!important}'});
 console.log(w,'espacamento de texto 1.4.12: overflow',await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth),'cortados',JSON.stringify(await q.evaluate(()=>[...document.querySelectorAll('h1,h2,h3,p,a,button,label,summary')].filter(e=>e.offsetWidth&&(e.scrollWidth>e.clientWidth+2)&&getComputedStyle(e).display!=='inline').map(e=>e.innerText.slice(0,25)))));
 await c2.close()}
const c3=await b.newContext({javaScriptEnabled:false,viewport:{width:390,height:900}});const z=await c3.newPage();await z.goto(U);console.log('sem JS: envio desabilitado',await z.locator('#brief button').isDisabled(),'aviso',await z.locator('.nojs').isVisible());
await b.close()})();
