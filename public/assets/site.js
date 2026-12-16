
(function(){
document.documentElement.classList.add('js');
var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- routing helpers (CSS does the routing; JS adds state + scroll) ---------- */
var routes=['inicio','retail-media','digital-experience','sobre','contato','privacidade','termos-de-uso','404'];
function current(){return document.body.dataset.page||'inicio';}
function onRoute(){
  var r=current();
  document.querySelectorAll('.nav a[data-route]').forEach(function(a){a.toggleAttribute('aria-current',a.dataset.route===r);if(a.dataset.route===r)a.setAttribute('aria-current','page')});
  var m=document.querySelector('.menu'); if(m) m.open=false;
  
  minis.forEach(function(m){m.active=m.el.closest('.view')&&getComputedStyle(m.el.closest('.view')).display!=='none'});
}

/* ---------- value noise ---------- */
function hash(x,y){var s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)}
function noise(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi;var u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);
  var a=hash(xi,yi),b=hash(xi+1,yi),c=hash(xi,yi+1),d=hash(xi+1,yi+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}

/* ---------- the field: one system, three states ---------- */
function Field(canvas,opts){
  this.c=canvas;this.x=canvas.getContext('2d');this.o=opts||{};this.mode=this.o.mode||'strategy';
  this.t=0;this.p={x:-999,y:-999,on:false};this.segs=[];this.active=true;this.visible=true;
  var self=this;
  this.resize=function(){
    var r=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
    self.w=r.width;self.h=r.height;canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);self.x.setTransform(dpr,0,0,dpr,0,0);
    var s=self.o.step||(self.w<700?18:24);self.s=s;self.segs=[];
    for(var y=s/2;y<self.h+s;y+=s)for(var x=s/2;x<self.w+s;x+=s){
      self.segs.push({bx:x,by:y,x:x,y:y,a:noise(x*.01,y*.01)*6.28,l:s*.6,ph:hash(x,y),
        tx:x,ty:y,ta:0,tl:s*.8});
    }
    if(self.o.avoid){var a=self.o.avoid.getBoundingClientRect();self.av={x0:a.left-r.left-20,y0:a.top-r.top-10,x1:a.right-r.left+24,y1:a.bottom-r.top+10};}
    self.target(true);self.frame(.016);
  };
  if(this.o.pointer){
    canvas.parentElement.addEventListener('pointermove',function(e){var r=canvas.getBoundingClientRect();self.p.x=e.clientX-r.left;self.p.y=e.clientY-r.top;self.p.on=true});
    canvas.parentElement.addEventListener('pointerleave',function(){self.p.on=false});
  }
  new ResizeObserver(function(){self.resize()}).observe(canvas);
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){self.visible=es[0].isIntersecting}).observe(canvas);
}
Field.prototype.target=function(){
  var W=this.w,H=this.h,s=this.s,m=this.mode,cy=H*(this.o.cy||.5),fx=W*(this.o.fx||.86);
  var mod=s*4;
  for(var i=0;i<this.segs.length;i++){var g=this.segs[i];
    if(m==='noise'){g.tx=g.bx;g.ty=g.by;g.ta=noise(g.bx*.006,g.by*.006)*9;g.tl=s*.55;}
    else if(m==='strategy'){g.tx=g.bx;g.ty=g.by;g.ta=0;g.tl=s*.92;}
    else if(m==='experience'){
      var cx=Math.floor(g.bx/mod),cyc=Math.floor(g.by/mod),k=Math.floor((g.bx%mod)/s)+4*Math.floor((g.by%mod)/s);
      if(k<4){g.tx=cx*mod+k*s+s/2;g.ty=cyc*mod;g.ta=0;g.tl=s*.96;}
      else if(k<8){g.tx=cx*mod;g.ty=cyc*mod+(k-4)*s+s/2;g.ta=Math.PI/2;g.tl=s*.96;}
      else {g.tx=cx*mod+mod*.5;g.ty=cyc*mod+mod*.5;g.ta=(k%2)?0:Math.PI/2;g.tl=0;}
    }
  }
};
Field.prototype.setMode=function(m){this.mode=m;this.target();};
Field.prototype.frame=function(dt){
  if(!this.w)return;
  var X=this.x,W=this.w,H=this.h,s=this.s,m=this.mode,t=(this.t+=dt),p=this.p;
  X.clearRect(0,0,W,H);
  var cy=H*(this.o.cy||.5),fx=W*(this.o.fx||.86),mask=this.o.mask;
  var k=RM?1:Math.min(1,dt*3.2);
  X.lineCap='butt';X.lineWidth=this.o.lw||1.2;
  var base=this.o.alpha||.55;
  for(var i=0;i<this.segs.length;i++){var g=this.segs[i],tx=g.tx,ty=g.ty,ta=g.ta,tl=g.tl;
    if(m==='performance'){
      var sp=this.o.speed||60, u=((g.bx+t*sp*(0.7+g.ph*.6))%(W+s*2))-s; var f=Math.min(1,Math.max(0,u/fx));
      var e=Math.pow(f,1.6); tx=u; ty=cy+(g.by-cy)*(1-.92*e); var d=(1-.92*Math.pow(Math.min(1,(u+4)/fx),1.6))-(1-.92*e);
      ta=Math.atan2((g.by-cy)*d,4); tl=s*(.5+.6*f);
      if(u>fx){tx=fx+(u-fx)*.15;ty=cy;tl=s*.3*(1-(u-fx)/(W-fx+1));}
      g.x=tx;g.y=ty;g.a=ta;g.l=tl;
    } else {
      g.x+=(tx-g.x)*k;g.y+=(ty-g.y)*k;
      var da=ta-g.a; da=Math.atan2(Math.sin(da),Math.cos(da)); g.a+=da*k; g.l+=(tl-g.l)*k;
    }
    var ax=g.a,ox=0,oy=0;
    if(p.on&&!RM&&m!=='performance'){var dx=g.x-p.x,dy=g.y-p.y,dd=Math.sqrt(dx*dx+dy*dy),R=130;
      if(dd<R){var w=1-dd/R;w=w*w;ax+=(noise(g.bx*.03+t*.6,g.by*.03)-.5)*5*w;ox=dx/dd*w*8||0;oy=dy/dd*w*8||0;}}
    if(g.l<.5)continue;
    var a=base; if(mask)a*=mask(g.x,g.y,W,H);
    var av=this.av; if(av){var mx=(av.x0+av.x1)*.5,my=(av.y0+av.y1)*.5,rx=Math.max(96,(av.x1-av.x0)*.60),ry=Math.max(96,(av.y1-av.y0)*.60);var nx=(g.x-mx)/rx,ny=(g.y-my)/ry; a*=1-.86*Math.exp(-.85*(nx*nx+ny*ny));}
    if(a<.02)continue;
    var c=Math.cos(ax)*g.l/2,sn=Math.sin(ax)*g.l/2;
    X.strokeStyle='rgba(244,241,232,'+a.toFixed(3)+')';
    X.beginPath();X.moveTo(g.x+ox-c,g.y+oy-sn);X.lineTo(g.x+ox+c,g.y+oy+sn);X.stroke();
  }
  /* brand square: the point where things resolve */
  var q=this.o.q||10,qx,qy;
  if(m==='performance'){qx=fx;qy=cy;}
  else if(m==='strategy'){qx=W*(this.o.sx||.86);qy=Math.round((cy)/s)*s - s/2;}
  else {var md=s*4;qx=Math.round(W*.78/md)*md;qy=Math.round(H*.5/md)*md;}
  this.q=this.q||{x:qx,y:qy};this.q.x+=(qx-this.q.x)*k;this.q.y+=(qy-this.q.y)*k;
  X.fillStyle='#CBFB4E';X.fillRect(this.q.x-q/2,this.q.y-q/2,q,q);
};

var fields=[],minis=[];
var hero=document.getElementById('field');
var mobile=matchMedia('(max-width:860px)');
var heroF=hero?new Field(hero,{avoid:document.querySelector('.hero h1'),pointer:true,mode:RM?'strategy':'noise',alpha:.62,cy:.4,fx:.8,sx:.8,q:12,
  mask:function(x,y,W,H){ if(mobile.matches)return 1; var l=Math.min(1,Math.max(0,(x/W-.42)/.36)); var v=Math.min(1,Math.max(0,1-(y/H-.62)/.2)); return (.05+.95*l*l)*(.25+.75*v); }}):null;
if(heroF)fields.push(heroF);
var flowEl=document.getElementById('flow');
var flowF=flowEl?new Field(flowEl,{mode:'performance',alpha:.7,step:16,speed:46,cy:.5,fx:.82,q:8}):null;
if(flowF)fields.push(flowF);
document.querySelectorAll('canvas[data-mini]').forEach(function(c){
  var f=new Field(c,{mode:c.dataset.mini,pointer:true,alpha:.34,cy:.5,fx:.9,sx:.9,step:26,
    mask:function(x,y,W,H){if(W<700)return .22;var l=Math.min(1,Math.max(0,(x/W-.35)/.4));return .1+.9*l;}});
  minis.push({el:c,f:f,active:false});
});

/* modes */
var legends={strategy:'Strategy. Compreender o negócio para definir a direção.',performance:'Performance. Avaliar investimentos e orientar decisões.',experience:'Experience. Transformar estratégia em experiências digitais.'};
var btns=document.querySelectorAll('.modes button'),legend=document.querySelector('.modes .legend'),chosen='strategy';
function setMode(m,commit){if(!heroF||!legend)return;heroF.setMode(m);if(commit)chosen=m;btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.mode===m)});legend.textContent=legends[m];}
btns.forEach(function(b){b.addEventListener('click',function(){setMode(b.dataset.mode,true)})});
document.querySelectorAll('.route[data-hover]').forEach(function(r){
  r.addEventListener('pointerenter',function(){if(!mobile.matches)setMode(r.dataset.hover,false)});
  r.addEventListener('pointerleave',function(){if(!mobile.matches)setMode(chosen,false)});
  r.addEventListener('focus',function(){setMode(r.dataset.hover,false)});
  r.addEventListener('blur',function(){setMode(chosen,false)});
});

/* RM tabs */
var dl=[['Diagnóstico.','Diagnóstico priorizado da operação, com o que corrigir primeiro.'],['Planejamento.','Plano de mídia e distribuição de investimento.'],['Governança.','Rotina de indicadores e acompanhamento.']];
var tabs=[].slice.call(document.querySelectorAll('.tabs button')),word=document.querySelector('.word'),wdesc=document.querySelector('.wdesc'),panel=document.getElementById('dp');
function selTab(i,focus){tabs.forEach(function(b,j){b.setAttribute('aria-selected',i===j);b.tabIndex=i===j?0:-1});if(focus)tabs[i].focus();panel.setAttribute('aria-labelledby','t'+i);
  word.classList.add('swap');setTimeout(function(){word.firstChild.textContent=dl[i][0];wdesc.textContent=dl[i][1];word.classList.remove('swap')},RM?0:220);
  flowF.o.speed=[46,70,30][i];}
tabs.forEach(function(b,i){b.addEventListener('click',function(){selTab(i)});b.addEventListener('keydown',function(e){var n=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(n){e.preventDefault();selTab((i+n+3)%3,true)}})});

/* ---------- live telemetry of this page ---------- */
var M={lcp:null,cls:0,inp:null};
try{new PerformanceObserver(function(l){var e=l.getEntries();M.lcp=e[e.length-1].startTime;render()}).observe({type:'largest-contentful-paint',buffered:true})}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(!e.hadRecentInput)M.cls+=e.value});render()}).observe({type:'layout-shift',buffered:true})}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(e.interactionId){var d=e.duration;if(M.inp===null||d>M.inp)M.inp=d}});render()}).observe({type:'event',buffered:true,durationThreshold:16})}catch(e){}
function weight(){var n=performance.getEntriesByType('navigation')[0];var b=n?(n.transferSize||n.encodedBodySize||0):0;var res=performance.getEntriesByType('resource');res.forEach(function(r){b+=r.transferSize||0});
  if(!b){b=new Blob([document.documentElement.outerHTML]).size}return {b:b,n:1+res.length};}
function fmt(v,d){return v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d})}
function render(){
  var w=weight();
  var rows=[
    ['Maior elemento visível (LCP)',M.lcp===null?'—':fmt(M.lcp/1000,2),'s',null,'Última leitura local'],
    ['Deslocamentos de layout',fmt(M.cls,3),'',null,'Soma local aproximada'],
    ['Duração de interação',M.inp===null?'—':fmt(M.inp,0),'ms',null,M.inp===null?'Interaja com a página para medir':'Maior duração observada'],
    ['Peso estimado da página',fmt(w.b/1024,0),'KB',null,'Estimativa local']
  ];
  document.querySelectorAll('[data-metrics]').forEach(function(el){
    el.innerHTML=rows.map(function(r){return '<div class="metric"><dt>'+r[0]+'</dt><dd>'+r[1]+(r[1]!=='—'&&r[2]?'<small>'+r[2]+'</small>':'')+'</dd><span class="ref'+(r[3]?' ok':'')+'">'+(r[3]?'Dentro da faixa boa. ':'')+r[4]+'</span></div>'}).join('');
  });
}
render();addEventListener('load',function(){setTimeout(render,300)});

/* ---------- loop ---------- */
var last=performance.now();
function loop(now){var dt=Math.min(.05,(now-last)/1000);last=now;
  if(!document.hidden){
    if(current()==='inicio'||current()===null){if(heroF&&heroF.visible)heroF.frame(dt);if(flowF&&flowF.visible)flowF.frame(dt);}
    minis.forEach(function(m){if(m.active&&m.f.visible)m.f.frame(dt)});
  }
  if(!RM)requestAnimationFrame(loop);
}
addEventListener('hashchange',onRoute);
requestAnimationFrame(function(){
  onRoute();
  document.body.classList.add('ready');
  fields.concat(minis.map(function(m){return m.f})).forEach(function(f){f.resize()});
  if(RM){ /* render one static, ordered frame per canvas */
    if(heroF)heroF.frame(1);if(flowF)flowF.frame(1);minis.forEach(function(m){m.f.frame(1)});
    addEventListener('hashchange',function(){minis.forEach(function(m){m.f.resize();m.f.frame(1)})});
    btns.forEach(function(b){b.addEventListener('click',function(){if(heroF)heroF.frame(1)})});
    return;
  }
  var touched=false;btns.forEach(function(b){b.addEventListener('click',function(){touched=true})});
  setTimeout(function(){if(!touched)setMode('strategy',true)},700);
  setTimeout(function(){if(!touched)setMode('performance',true)},2600);
  requestAnimationFrame(loop);
});
})();
