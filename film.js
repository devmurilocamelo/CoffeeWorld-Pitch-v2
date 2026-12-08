// CoffeeWorld Pitch v2 — Three.js 3D + Canvas2D kinetic typography
// 90s, 60fps, 1920×1080, seamless loop, deterministic
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const W = 1920, H = 1080, DUR = 90;
const PI = Math.PI, TAU = 2 * PI;

const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const ease3 = t => t < .5 ? 4*t*t*t : 1 - (-2*t+2)**3/2;
const easeOut3 = t => 1 - (1-t)**3;
const ss = t => t*t*(3-2*t);
const hash = n => { let x = Math.sin(n*127.1+311.7)*43758.5453; return x - Math.floor(x); };

const G1='#6F5220', G2='#C9A24B', G3='#F3D98B', G4='#FFF4D2';

// ═══ THREE.JS ═══
const c3d = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas: c3d, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0808);
scene.fog = new THREE.FogExp2(0x0a0808, 0.007);

const cam = new THREE.PerspectiveCamera(45, W/H, 0.1, 300);

const composer = new EffectComposer(renderer);
composer.setSize(W, H);
composer.addPass(new RenderPass(scene, cam));
composer.addPass(new UnrealBloomPass(new THREE.Vector2(W, H), 0.6, 0.4, 0.45));
composer.addPass(new OutputPass());

scene.add(new THREE.AmbientLight(0x1a1510, 0.4));
const pLight = new THREE.PointLight(0xF3D98B, 2.5, 100);
pLight.position.set(0, 10, 0);
scene.add(pLight);
const dLight = new THREE.DirectionalLight(0xC9A24B, 0.4);
dLight.position.set(10, 15, 10);
scene.add(dLight);

const gMat = () => new THREE.MeshStandardMaterial({
  color: 0xC9A24B, emissive: 0x6F5220, emissiveIntensity: 0.5,
  metalness: 0.95, roughness: 0.2
});

// ═══ PARTICLES (4000, looping orbits) ═══
const PN = 4000;
const pG = new THREE.BufferGeometry();
const pP = new Float32Array(PN*3);
const pC = new Float32Array(PN*3);
const pD = [];
for (let i = 0; i < PN; i++) {
  const r = 4 + hash(i)*45;
  const y0 = (hash(i+7e3)-.5)*30;
  const ph = hash(i+3e3)*TAU;
  const sp = 1 + Math.floor(hash(i+5e3)*4);
  pD.push({r,y0,ph,sp});
  const br = .4 + hash(i+9e3)*.6;
  pC[i*3]=br*.78; pC[i*3+1]=br*.63; pC[i*3+2]=br*.29;
}
pG.setAttribute('position', new THREE.BufferAttribute(pP, 3));
pG.setAttribute('color', new THREE.BufferAttribute(pC, 3));
scene.add(new THREE.Points(pG, new THREE.PointsMaterial({
  size: .1, vertexColors: true, transparent: true, opacity: .6,
  blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true
})));

// ═══ GOLD TORUS RINGS ═══
const rings = [];
for (let i = 0; i < 7; i++) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(1.5+i*.7, .025, 16, 128), gMat());
  m.userData.i = i; rings.push(m); scene.add(m);
}

// ═══ MORPH SHAPES (crossfade between geometric forms) ═══
const morphG = new THREE.Group(); scene.add(morphG);
const shapes = [
  new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 32), gMat()),
  new THREE.Mesh(new THREE.TorusGeometry(1.8, .6, 16, 32), gMat()),
  new THREE.Mesh(new THREE.IcosahedronGeometry(1.8, 0), gMat()),
  new THREE.Mesh(new THREE.OctahedronGeometry(2, 0), gMat()),
  new THREE.Mesh(new THREE.DodecahedronGeometry(1.5, 0), gMat()),
  new THREE.Mesh(new THREE.SphereGeometry(1.5, 32, 32), gMat()),
];
shapes.forEach(s => { s.material.transparent = true; s.material.opacity = 0; morphG.add(s); });

// ═══ FLOATING OCTAHEDRA ═══
const octs = [];
for (let i = 0; i < 15; i++) {
  const a = (i/15)*TAU, r = 18+hash(i+100)*15;
  const m = new THREE.Mesh(new THREE.OctahedronGeometry(.3+hash(i+200)*.4), gMat());
  m.position.set(r*Math.cos(a), (hash(i+300)-.5)*12, r*Math.sin(a));
  m.userData = {a, r, y0: m.position.y, sp: 1+Math.floor(hash(i+400)*3)};
  octs.push(m); scene.add(m);
}

// ═══ ART DECO LINE ARCHES ═══
for (let i = 0; i < 8; i++) {
  const pts = [];
  const angle = (i/8)*TAU, rad = 25;
  for (let j = 0; j <= 32; j++) {
    const a = -PI/2 + (j/32)*PI;
    pts.push(new THREE.Vector3(
      rad*Math.cos(angle) + 3*Math.cos(a)*Math.cos(angle+PI/2),
      3*Math.sin(a) + 2,
      rad*Math.sin(angle) + 3*Math.cos(a)*Math.sin(angle+PI/2)
    ));
  }
  const lineG = new THREE.BufferGeometry().setFromPoints(pts);
  scene.add(new THREE.Line(lineG, new THREE.LineBasicMaterial({color:0xC9A24B, transparent:true, opacity:.3})));
}

// ═══ PRODUCT CARDS ═══
const tl = new THREE.TextureLoader();
const cardDefs = [
  {path:'/@film/assets/coffee_beans.png', a:PI/3, r:10, w:5.5, h:4.5},
  {path:'/@film/assets/hero_banner.png', a:2*PI/3, r:10, w:5.5, h:4.5},
  {path:'/@film/assets/products_1.png', a:PI, r:10, w:5.5, h:4.5},
  {path:'/@film/assets/homepage_full.png', a:4*PI/3, r:10, w:3.5, h:6},
];
const cards = cardDefs.map(d => {
  const tex = tl.load(d.path); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(d.w, d.h),
    new THREE.MeshBasicMaterial({map:tex, transparent:true, opacity:0, side:THREE.DoubleSide})
  );
  mesh.position.set(d.r*Math.cos(d.a), 0, d.r*Math.sin(d.a));
  mesh.userData = d;
  const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(d.w+.3, d.h+.3));
  const frame = new THREE.LineSegments(edges, new THREE.LineBasicMaterial({color:0xC9A24B, transparent:true, opacity:0}));
  mesh.add(frame); mesh.userData.frame = frame;
  scene.add(mesh); return mesh;
});

// ═══ 2D KINETIC TYPOGRAPHY ═══
const ctx = document.getElementById('textCanvas').getContext('2d');

const TEXTS = [
  {t:2,  en:2,  hold:5, ex:2, text:'COFFEEWORLD',                     font:'110px Limelight',         y:420, anim:'scalePop'},
  {t:8,  en:1.5,hold:3, ex:1.5,text:'O melhor café do mundo está aqui',font:'34px "Josefin Sans"',    y:620, anim:'fadeUp'},

  {t:16, en:2,  hold:4, ex:2, text:'Dos melhores grãos',               font:'68px Limelight',          y:350, anim:'letterReveal'},
  {t:19, en:1.5,hold:3.5,ex:1.5,text:'do mundo',                       font:'68px Limelight',          y:460, anim:'letterReveal'},
  {t:24, en:1.5,hold:3, ex:1.5,text:'Selecionados com cuidado',        font:'30px "Josefin Sans"',    y:660, anim:'fadeUp'},

  {t:31, en:2,  hold:4, ex:2, text:'Preparados com',                   font:'68px Limelight',          y:350, anim:'rotateIn'},
  {t:33, en:2,  hold:4, ex:2, text:'maestria artesanal',               font:'68px Limelight',          y:460, anim:'rotateIn'},
  {t:38, en:1.5,hold:3, ex:1.5,text:'Cada xícara, uma obra de arte',   font:'30px "Josefin Sans"',    y:660, anim:'fadeUp'},

  {t:46, en:2,  hold:4, ex:2, text:'Sabores que',                      font:'68px Limelight',          y:350, anim:'wave'},
  {t:48, en:2,  hold:4, ex:2, text:'surpreendem',                      font:'68px Limelight',          y:460, anim:'wave'},
  {t:53, en:1.5,hold:3, ex:1.5,text:'Para todos os gostos',            font:'30px "Josefin Sans"',    y:660, anim:'fadeUp'},

  {t:61, en:2,  hold:4, ex:2, text:'Peça de onde',                     font:'68px Limelight',          y:350, anim:'letterReveal'},
  {t:63, en:2,  hold:4, ex:2, text:'estiver',                          font:'68px Limelight',          y:460, anim:'letterReveal'},
  {t:68, en:1.5,hold:3, ex:1.5,text:'Tecnologia e tradição',           font:'30px "Josefin Sans"',    y:660, anim:'fadeUp'},

  {t:76, en:2,  hold:4, ex:2, text:'Feito aqui.',                      font:'80px Limelight',          y:380, anim:'scalePop'},
  {t:80, en:1.5,hold:3, ex:1.5,text:'Apreciado pelo',                  font:'52px Limelight',          y:510, anim:'fadeUp'},
  {t:83, en:1.5,hold:2.5,ex:1.5,text:'mundo inteiro.',                 font:'52px Limelight',          y:600, anim:'fadeUp'},
];

function goldGrad(cx, s) {
  const g = ctx.createLinearGradient(cx-s, -40, cx+s, 40);
  g.addColorStop(0, G1); g.addColorStop(.3, G3); g.addColorStop(.5, G4);
  g.addColorStop(.7, G3); g.addColorStop(1, G2); return g;
}

function drawText(t) {
  ctx.clearRect(0, 0, W, H);
  for (const e of TEXTS) {
    const end = e.t + e.en + e.hold + e.ex;
    if (t < e.t || t > end) continue;
    const entering = t < e.t + e.en;
    const exiting = t > e.t + e.en + e.hold;
    const exitP = seg(t, e.t + e.en + e.hold, end);
    ctx.font = e.font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const chars = [...e.text];
    const cw = chars.map(c => ctx.measureText(c).width);
    const tw = cw.reduce((a,b)=>a+b, 0);
    let cx = W/2 - tw/2;
    for (let i = 0; i < chars.length; i++) {
      const delay = i * .035;
      let a = 1, dx = 0, dy = 0, rot = 0, sc = 1;
      if (entering) {
        const p = ease3(clamp01(seg(t, e.t+delay, e.t+e.en)));
        switch(e.anim) {
          case 'scalePop':
            a=p; sc = p<.7 ? lerp(0,1.15,p/.7) : lerp(1.15,1,(p-.7)/.3); dy=(1-p)*30; break;
          case 'fadeUp':
            a=p; dy=(1-p)*50; break;
          case 'letterReveal':
            a=p; dx=(1-p)*-60; rot=(1-p)*.3; break;
          case 'rotateIn':
            a=p; rot=(1-p)*PI/4; sc=lerp(.3,1,p); break;
          case 'wave':
            a=p; dy=Math.sin(p*PI)*-20+(1-p)*40; break;
        }
      }
      if (exiting) { const p = ease3(exitP); a*=(1-p); dy+=p*40; }
      if (a > .01) {
        ctx.save(); ctx.globalAlpha = a;
        ctx.translate(cx+cw[i]/2+dx, e.y+dy); ctx.rotate(rot); ctx.scale(sc,sc);
        ctx.fillStyle = goldGrad(0, cw[i]*2);
        ctx.fillText(chars[i], 0, 0);
        ctx.strokeStyle = 'rgba(10,8,8,0.6)'; ctx.lineWidth = 2;
        ctx.strokeText(chars[i], 0, 0);
        ctx.restore();
      }
      cx += cw[i];
    }
  }
  // vignette
  const vg = ctx.createRadialGradient(W/2,H/2,W*.28, W/2,H/2,W*.72);
  vg.addColorStop(0,'rgba(10,8,8,0)'); vg.addColorStop(1,'rgba(10,8,8,0.45)');
  ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
}

// ═══ CAMERA (closed orbit, seamless loop) ═══
function updateCam(t) {
  const a = (t/DUR)*TAU, r = 15;
  cam.position.set(r*Math.cos(a), 4+2*Math.sin(a*2), r*Math.sin(a));
  cam.lookAt(0, 0, 0);
}

// ═══ SCENE UPDATE ═══
function update(t) {
  const lt = (t/DUR)*TAU;

  // particles
  for (let i=0; i<PN; i++) {
    const {r,y0,ph,sp}=pD[i], a=ph+lt*sp;
    pP[i*3]=r*Math.cos(a); pP[i*3+1]=y0+1.5*Math.sin(a*2+ph); pP[i*3+2]=r*Math.sin(a);
  }
  pG.attributes.position.needsUpdate = true;

  // rings
  for (const rn of rings) {
    const i=rn.userData.i;
    rn.rotation.set(lt*(i%2?1:-1)+i*.5, lt*.5+i*.3, lt*(i%3?.3:-.3));
    rn.position.y = Math.sin(lt*2+i)*2;
  }

  // morph shapes
  const secDur = DUR/6, secIdx = Math.floor(t/secDur)%6, secP = (t%secDur)/secDur;
  for (let i=0; i<shapes.length; i++) {
    if (i===secIdx) shapes[i].material.opacity = secP<.8 ? 1 : 1-ease3((secP-.8)/.2);
    else if (i===(secIdx+1)%6) shapes[i].material.opacity = secP>.8 ? ease3((secP-.8)/.2) : 0;
    else shapes[i].material.opacity = 0;
    shapes[i].rotation.set(lt, lt*.7, lt*.3);
  }

  // octahedra
  for (const o of octs) {
    const {a:ba,r,y0,sp}=o.userData, a=ba+lt*sp;
    o.position.set(r*Math.cos(a), y0+Math.sin(a*3)*2, r*Math.sin(a));
    o.rotation.set(lt*2, lt*3, 0);
  }

  // cards fade by camera proximity
  const camA = (t/DUR)*TAU;
  for (const c of cards) {
    let diff = camA - c.userData.a;
    diff = ((diff%TAU)+TAU)%TAU; if(diff>PI) diff-=TAU;
    const vis = ss(1-clamp01(Math.abs(diff)/(PI/3)));
    c.material.opacity = vis;
    c.userData.frame.material.opacity = vis;
    c.lookAt(cam.position);
    c.position.y = Math.sin(lt+c.userData.a)*.5;
  }

  pLight.position.set(cam.position.x*.3, 10, cam.position.z*.3);
}

// ═══ RENDER ═══
window.DUR = DUR;
window.render = function(t) {
  updateCam(t);
  update(t);
  try { composer.render(); } catch(e) { renderer.render(scene, cam); }
  drawText(t);
};

document.fonts.ready.then(() => { window.READY = true; });
