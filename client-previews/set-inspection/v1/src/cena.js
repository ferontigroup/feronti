// Palco WebGL: a cena é desenhada duas vezes, como objeto pintado e como radiografia,
// e um filme retangular decide qual das duas aparece em cada ponto da tela.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as M from './models.js';

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = t => { t = clamp(t); return t * t * (3 - 2 * t); };
export const faixa = (t, a, b) => suave((t - a) / (b - a));

export function criarCena(canvas, papel) {
  const R = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  R.autoClear = false;
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const solida = new T.Scene(), raio = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80);
  const pm = new T.PMREMGenerator(R);
  solida.environment = pm.fromScene(new RoomEnvironment(), .03).texture; solida.environmentIntensity = .62;
  const sol = new T.DirectionalLight('#fff6e6', 2.5); sol.position.set(-5, 9, 6); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); sol.shadow.radius = 7; sol.shadow.bias = -.0004; sol.shadow.normalBias = .03;
  Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, far: 26 });
  const contra = new T.DirectionalLight('#a9cbe0', 1.1); contra.position.set(6, 3, -6);
  solida.add(sol, contra);
  const chao = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .26, color: '#10222c' }));
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; solida.add(chao);

  const uPint = { value: 9 }, uNivel = { value: -9 };
  const matSol = new T.MeshStandardMaterial({ vertexColors: true, roughness: .46, metalness: .12, side: T.DoubleSide });
  matSol.onBeforeCompile = s => {
    s.uniforms.uPint = uPint;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 extra; varying float vP; varying float vX;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=extra.y; vX=position.x;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uPint; varying float vP; varying float vX;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif(vP>.5){ float k=smoothstep(uPint-.015,uPint+.015,vX); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.33,.105,.065),k); }');
  };
  const vsRaio = `attribute vec2 extra; varying float vD; varying vec3 vN; varying vec3 vV; varying float vY;
    void main(){ vec4 w=modelMatrix*vec4(position,1.); vec4 p=viewMatrix*w; vD=extra.x; vN=normalMatrix*normal; vV=-p.xyz; vY=w.y; gl_Position=projectionMatrix*p; }`;
  const base = { transparent: true, depthTest: false, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor };
  // percurso do feixe numa parede fina cresce com 1/|n·v|: é o que clareia as bordas numa radiografia real
  const matRaio = new T.ShaderMaterial({ ...base, vertexShader: vsRaio,
    fragmentShader: `varying float vD; varying vec3 vN; varying vec3 vV; void main(){ float c=abs(dot(normalize(vN),normalize(vV))); float k=vD<0.?1.:min(1./max(c,.12),6.); gl_FragColor=vec4(vD*k,0.,0.,1.); }` });
  const matAgua = new T.ShaderMaterial({ ...base, uniforms: { uNivel }, vertexShader: vsRaio,
    fragmentShader: `uniform float uNivel; varying float vY; void main(){ if(vY>uNivel) discard; gl_FragColor=vec4(0.,.26+.5*smoothstep(uNivel-.03,uNivel,vY),0.,1.); }` });

  const grupos = {};
  function grupo(nome, pecas) {
    const g = { s: new T.Group(), r: new T.Group(), partes: {} };
    for (const [k, geo, op = {}] of pecas) {
      const s = new T.Mesh(geo, matSol), r = new T.Mesh(geo, matRaio);
      s.castShadow = s.receiveShadow = true; s.visible = !op.soRaio;
      g.s.add(s); g.r.add(r); g.partes[k] = [s, r];
    }
    solida.add(g.s); raio.add(g.r); grupos[nome] = g; return g;
  }
  const fabrica = {
    vaso: () => grupo('vaso', [['vaso', M.vaso()], ['linhas', M.linhas()], ['poros', M.poros(), { soRaio: true }], ['lingas', M.lingas()], ['anel', M.anel()]]),
    estacionarios: () => grupo('estacionarios', [['c', M.coluna()]]),
    eletricos: () => grupo('eletricos', [['c', M.transformador()]]),
    rotativos: () => grupo('rotativos', [['c', M.turbinaFixa()], ['rotor', M.turbinaRotor()]]),
    submarinos: () => grupo('submarinos', [['c', M.arvore()]]),
    tubulacao: () => grupo('tubulacao', [['c', M.tubulacao()]]),
    obra: () => grupo('obra', [['c', M.edificio()], ['t', M.terreno()]]),
  };
  const pisos = { vaso: -1.46, estacionarios: -3.33, eletricos: -1.1, rotativos: -1.95, submarinos: -2.9, tubulacao: -2.2, obra: -2.12 };
  const agua = new T.Mesh(M.agua(), matAgua);
  const ga = fabrica.vaso(); ga.r.add(agua);

  const op = { type: T.HalfFloatType, samples: 4 };
  const rtS = new T.WebGLRenderTarget(4, 4, op), rtR = new T.WebGLRenderTarget(4, 4, { ...op, depthBuffer: false, samples: 0 });
  const uni = { tS: { value: rtS.texture }, tR: { value: rtR.texture }, uRes: { value: new T.Vector2() }, uF: { value: new T.Vector4() }, uPapel: { value: new T.Color(papel) }, uT: { value: 0 }, uExp: { value: 1 }, uEsc: { value: 1 }, uVeu: { value: new T.Vector2() } };
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: uni, depthTest: false, depthWrite: false,
    vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `uniform sampler2D tS,tR; uniform vec2 uRes; uniform vec4 uF; uniform vec3 uPapel; uniform float uT,uExp,uEsc; uniform vec2 uVeu;
    float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c)); }
    vec3 tom(vec3 c){ vec3 x=max(c,vec3(0.)); vec3 k=1.-exp(-(x-.72)/.28); return mix(x,.72+.28*k,step(.72,x)); }
    void main(){
      vec2 uv=gl_FragCoord.xy/uRes, px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
      vec4 s=texture2D(tS,uv);
      vec3 fora=srgb(tom(s.rgb))*1.; float a=clamp(s.a,0.,1.);
      vec3 cs=a>0.001?srgb(tom(s.rgb/a)):vec3(0.);
      fora=mix(srgb(uPapel),cs,a);
      vec2 d=abs(px-uF.xy)-uF.zw; float r=5.*uEsc; float sd=length(max(d+r,0.))+min(max(d.x,d.y)+r,0.)-r;
      float on=step(1.,min(uF.z,uF.w)); float m=(1.-smoothstep(-.7,.7,sd))*on;
      vec3 cor=fora*(1.-.2*exp(-max(sd,0.)/(26.*uEsc))*step(0.,sd)*on*min(1.,uF.z/(60.*uEsc)));
      if(m>0.){
        vec4 x=texture2D(tR,uv);
        float veu=mix(1.,.03+.97*smoothstep(.26,.5,uv.x),uVeu.x)*mix(1.,.015+.985*smoothstep(.4,.6,uv.y),uVeu.y)*mix(1.,.03+.97*smoothstep(.05,.13,1.-uv.y),max(uVeu.x,uVeu.y)); x*=veu;
        float dens=1.-exp(-max(x.r,0.)*1.65*uExp);
        vec3 base=mix(vec3(.012,.07,.125),vec3(.02,.115,.195),uv.y);
        vec3 f=mix(base,vec3(.27,.57,.76),smoothstep(0.,.55,dens)); f=mix(f,vec3(.93,.98,1.),smoothstep(.45,.98,dens));
        float ag=1.-exp(-x.g*1.1); f=mix(f,f*vec3(.35,.72,.95)+vec3(.0,.13,.24),ag);
        float g=h(floor(px/uEsc)+floor(uT*9.)*7.13)-.5; f+=g*.05;
        f+=.12*smoothstep(-1.6*uEsc,-.2,sd);
        cor=mix(cor,f,m);
      }
      gl_FragColor=vec4(cor,1.);
    }` }));
  const cenaQ = new T.Scene(); cenaQ.add(quad); quad.frustumCulled = false;
  const camQ = new T.Camera();

  let W = 1, H = 1, dpr = 1, escala = 1, atual = 'vaso';
  const api = {
    grupos, cam, T, M, info: R.info,
    reduzir() { if (escala < .55) return false; escala *= .82; return true; },
    tamanho(w, h) {
      W = w; H = h; dpr = Math.min(devicePixelRatio || 1, w < 800 ? 1.75 : 1.6);
      if (w * h * dpr * dpr > 5.2e6) dpr = Math.sqrt(5.2e6 / (w * h));
      dpr *= escala; R.setPixelRatio(dpr); R.setSize(w, h, false);
      const x = Math.floor(w * dpr), y = Math.floor(h * dpr);
      rtS.setSize(x, y); rtR.setSize(x, y); uni.uRes.value.set(x, y); uni.uEsc.value = dpr;
    },
    preparar(nome) { if (!grupos[nome]) { fabrica[nome](); grupos[nome].s.visible = grupos[nome].r.visible = false; } },
    mostrar(nome) {
      api.preparar(nome); atual = nome;
      for (const k in grupos) grupos[k].s.visible = grupos[k].r.visible = k === nome;
      chao.position.y = pisos[nome];
    },
    // e: pos, alvo, desvio [x,y] em fração da tela, giro, filme [cx,cy,meiaLargura,meiaAltura] em px
    desenhar(e, t) {
      const g = grupos[atual];
      cam.aspect = W / H; cam.fov = e.fov || 30;
      cam.position.set(...e.pos); cam.lookAt(...e.alvo);
      cam.setViewOffset(W, H, -e.desvio[0] * W, -e.desvio[1] * H, W, H);
      cam.updateMatrixWorld();
      for (const c of [g.s, g.r]) { c.rotation.y = e.giro || 0; c.position.y = e.sobe || 0; }
      if (atual === 'vaso') {
        const p = g.partes, vis = (k, v) => { p[k][0].visible = p[k][1].visible = v; };
        for (const o of p.linhas) o.position.set(0, (e.linhas || 0) * 1.2, -(e.linhas || 0) * 14);
        vis('linhas', (e.linhas || 0) < .98);
        vis('lingas', (e.lingas || 0) > .01); for (const o of p.lingas) o.position.y = (1 - (e.lingas || 0)) * 5;
        vis('anel', (e.anel ?? -9) > -2.6 && (e.anel ?? -9) < 2.3); for (const o of p.anel) o.position.x = e.anel || 0;
        uPint.value = e.pintura ?? 9;
        uNivel.value = (e.nivel ?? -9) + (e.sobe || 0); agua.visible = (e.nivel ?? -9) > -.89;
      }
      if (atual === 'rotativos') for (const o of g.partes.rotor) o.rotation.x = t * 1.6;
      uni.uF.value.set(e.filme[0] * dpr, e.filme[1] * dpr, e.filme[2] * dpr, e.filme[3] * dpr);
      uni.uT.value = t; uni.uVeu.value.set(...(e.veu || [0, 0])); uni.uExp.value = e.expo ?? 1;
      const cheio = e.filme[0] - e.filme[2] <= 0 && e.filme[0] + e.filme[2] >= W && e.filme[1] - e.filme[3] <= 0 && e.filme[1] + e.filme[3] >= H;
      if (!cheio) { R.setRenderTarget(rtS); R.setClearColor(0, 0); R.clear(); R.render(solida, cam); }
      R.setRenderTarget(rtR); R.setClearColor(0, 0); R.clear();
      if (e.filme[2] > 0) R.render(raio, cam);
      R.setRenderTarget(null); R.render(cenaQ, camQ);
    },
    projetar(v, girar = true) {
      const p = new T.Vector3(...(v.isVector3 ? v.toArray() : v));
      if (girar) grupos[atual].s.updateMatrixWorld(), p.applyMatrix4(grupos[atual].s.matrixWorld);
      p.project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H];
    },
  };
  api.mostrar('vaso');
  return api;
}
export { lerp, clamp, suave };
