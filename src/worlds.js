import * as THREE from 'three';
import { NEBULAE, STARS, CLUSTERS, SYSTEMS, HOLES, FAMOUS } from '../data/galaxy.js';
import { X_GALAXIES, X_CLUSTERS, X_COMPACT } from '../data/extra.js';
import { SNRS, MCLOUDS, BUBBLES, ASSOCS, LB_TUNNELS } from '../data/features.js';
import { X_STARS } from '../data/local.js';
import { CATALOG } from '../data/catalog.js';
CLUSTERS.push(...X_CLUSTERS, ...ASSOCS);
{ const i = STARS.findIndex(r => r[0] === 'Crab Pulsar'); if (i >= 0) { const r = STARS.splice(i, 1)[0]; X_COMPACT.push([r[0], r[1], r[2], r[3], 'psr', 'Neutron star spinning 30 times a second at the heart of the Crab Nebula.']); } }   // it is a pulsar, not a black hole
{ const m = X_GALAXIES.find(g => g[0].includes('M87')); if (m) HOLES.push(['M87*', m[1], m[2], m[3], 'hole', 0xffb060, '']); }
// catalogue positions (SIMBAD / NASA Exoplanet Archive) replace the hand-entered l, b and, where given, distance
for (const r of [...STARS, ...CLUSTERS, ...SYSTEMS, ...HOLES, ...FAMOUS]) { const q = CATALOG[r[0]]; if (q) { r[1] = q[0]; r[2] = q[1]; if (q[2]) r[3] = q[2]; } }

const V = () => new THREE.Vector3();
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _f = V();
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1);
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);

export const WORLD_INFO = [
  { name: 'Vortex-Ring Torus', desc: 'A torus T² wrapped in poloidal circulation. Thread the travelling smoke rings for boost and repairs.' },
  { name: 'Kármán Cylinder', desc: 'Inside S¹×S¹: gravity points outward, the far end is the near end. Counter-rotating tornadoes span floor to axis.' },
  { name: 'Metastable Sphere', desc: 'S² tiled by coupled double-well oscillators. Shoot an orb over its barrier to fire a shockwave.' },
  { name: 'Trefoil Tube City', desc: 'A 32 km tube tied in a trefoil knot. City blocks on the inner wall, helical vortex filaments down the bore, pipe bundles outside.' },
  { name: 'Milky Way', desc: 'Real galactic coordinates: 368 Sharpless / RCW / Gum nebulae from the galaxymap.org catalog plus star systems. Hold Shift to warp. Two wingmen and a flock of macaws fly with you.' }
];

function surfaceMaterial(o) {
  const osc = []; for (let i = 0; i < 12; i++) osc.push(new THREE.Vector4(0, 1, 0, 0));
  return new THREE.ShaderMaterial({
    side: o.side ?? THREE.FrontSide,
    uniforms: {
      uTime: { value: 0 }, uMode: { value: o.mode }, uGrid: { value: new THREE.Vector2(...o.grid) },
      uColA: { value: new THREE.Color(o.colA) }, uColB: { value: new THREE.Color(o.colB) }, uBase: { value: new THREE.Color(o.base) },
      uFog: { value: new THREE.Color(o.fog) }, uFogD: { value: o.fogD }, uOsc: { value: osc }
    },
    vertexShader: `varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      void main(){ vUv=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader: `precision highp float;
      uniform float uTime; uniform int uMode; uniform vec2 uGrid; uniform vec3 uColA,uColB,uBase,uFog; uniform float uFogD; uniform vec4 uOsc[12];
      varying vec2 vUv; varying vec3 vW; varying vec3 vN;
      float grid(vec2 uv,float w){ vec2 fw=fwidth(uv); vec2 g=abs(fract(uv-.5)-.5)/fw; float l=1.-min(min(g.x,g.y)/w,1.); return l*clamp(1.-max(fw.x,fw.y)*2.,0.,1.); }
      void main(){
        vec2 uv=vUv*uGrid; vec3 col=uBase; float t=uTime;
        if(uMode==0){
          float band=.5+.5*sin(vUv.y*6.2832*18.-t*1.6+sin(vUv.x*6.2832*6.+t*.2)*2.5);
          col+=mix(uColA,uColB,band)*.16*band*band;
        } else if(uMode==1){
          float f=sin(uv.x*.35+t*.4+sin(uv.y*.2)*2.)*sin(uv.y*.3-t*.3);
          col+=mix(uColA,uColB,.5+.5*f)*.13*(.4+.6*abs(f));
        } else if(uMode==3){
          float strip=fract(vUv.y*3.); vec2 id=floor(uv), q=abs(fract(uv)-.5); float m=max(q.x,q.y);
          float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5453);
          if(strip>.5){
            if(m<.45 && min(strip-.5,1.-strip)>.012) discard;
            col=vec3(.07,.08,.095);
          } else {
            float road=smoothstep(.36,.39,m);
            vec3 block=mix(vec3(.085,.085,.09),vec3(.025,.075,.03),step(.6,h));
            col=mix(block,vec3(.02,.021,.024),road);
            float along=q.x>q.y?uv.y:uv.x;
            col+=vec3(1.,.74,.38)*road*smoothstep(.05,.0,abs(m-.44))*step(.7,fract(along*5.))*.45;
            col+=vec3(.9,.9,.8)*smoothstep(.012,.0,abs(m-.5))*step(.5,fract(along*9.))*.12;
          }
        } else {
          vec3 n=normalize(vW); float num=0.,den=0.;
          for(int i=0;i<12;i++){ float w=exp(16.*(dot(n,uOsc[i].xyz)-1.)); num+=w*uOsc[i].w; den+=w; }
          float f=num/max(den,1e-6); float ph=tanh(3.*f);
          col+=mix(uColA,uColB,.5+.5*ph)*.1;
          col+=vec3(1.,.85,.55)*exp(-f*f*70.)*.3;
          col+=mix(uColA,uColB,.5+.5*ph)*.08*sin(den*18.-t*2.);
        }
        if(uMode!=3){
        float g=grid(uv,1.6)+grid(uv*5.,1.)*.3;
        col+=mix(uColA,uColB,.5+.5*sin(t*.4+uv.x*.15+uv.y*.1))*g*(uMode==1?.45:1.);
        vec3 v=normalize(cameraPosition-vW); col+=uColB*pow(1.-abs(dot(v,normalize(vN))),3.)*.25;
        }
        float d=length(cameraPosition-vW); col=mix(col,uFog,1.-exp(-d*uFogD));
        gl_FragColor=vec4(col,1.);
      }`
  });
}

function skyMesh(a, b, c) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uStars: { value: 1 }, uTime: { value: 0 }, uA: { value: new THREE.Color(a) }, uB: { value: new THREE.Color(b) }, uC: { value: new THREE.Color(c) } },
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `precision highp float; uniform float uTime, uStars; uniform vec3 uA,uB,uC; varying vec3 vD;
      float hash(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453); }
      void main(){ vec3 d=normalize(vD); vec3 col=mix(uA,uB,d.y*.5+.5);
        float n=sin(d.x*4.+uTime*.05+sin(d.z*3.)*2.)*sin(d.y*5.-uTime*.03+sin(d.x*2.)*2.)*sin(d.z*3.+uTime*.04);
        col+=uC*smoothstep(.05,.9,n*.5+.5)*.35;
        vec3 c=floor(d*380.); float s=hash(c); col+=uStars*vec3(step(.9975,s))*(.45+.4*sin(uTime*2.+s*90.));
        gl_FragColor=vec4(col,1.); }`
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), m); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return mesh;
}

export const dotTexture = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 16; i++) { const r = i / 16; g.addColorStop(r, `rgba(255,255,255,${(0.75 * Math.exp(-r * r * 9) + 0.25 * Math.exp(-r * r * 60)) * (1 - r * r)})`); }   // gaussian core with a soft halo, like a star image on a sensor
  x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c);
})();
function pointsMat(size, opacity = 0.9) {
  return new THREE.PointsMaterial({ size, map: dotTexture, vertexColors: true, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true });
}

function base(i, o) {
  const w = {
    index: i, ...WORLD_INFO[i], group: new THREE.Group(), t: 0, sky: null, mats: [],
    image(p) { return p; }, wrap() { return 0; }, onBullet() { return false; }, tick() {},
    update(dt, t, game) { this.t = t; for (const m of this.mats) m.uniforms.uTime.value = t; if (this.sky) this.sky.material.uniforms.uTime.value = t; this.tick(dt, t, game); },
    randomPoint(out, ref, rad, lo = 60, hi) {
      hi = hi ?? this.ceiling * 0.6;
      for (let k = 0; k < 30; k++) {
        out.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)); if (out.lengthSq() > 1) continue;
        out.multiplyScalar(rad).add(ref); const a = this.alt(out); if (a > lo && a < hi) return out;
      }
      return out.copy(ref);
    },
    dispose() { this.group.traverse(o => { o.geometry?.dispose(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose()); }); },
    ...o
  };
  return w;
}

// ---------------------------------------------------------------- torus
function torusWorld() {
  const R = 2600, r = 800, A = 170, CORE = 45, GAM = 12000;
  const w = base(0, { ceiling: 1700, fogColor: 0x070418, fogDensity: 0.00016, colA: new THREE.Color(0x00e5ff), colB: new THREE.Color(0xff3df2) });
  const mat = surfaceMaterial({ mode: 0, grid: [160, 50], colA: 0x00e5ff, colB: 0xff3df2, base: 0x04050e, fog: w.fogColor, fogD: w.fogDensity });
  w.mats.push(mat);
  const geo = new THREE.TorusGeometry(R, r, 96, 320); geo.rotateX(Math.PI / 2);
  w.group.add(new THREE.Mesh(geo, mat));
  w.sky = skyMesh(0x02010a, 0x140a3a, 0x6a1fa8); w.group.add(w.sky);
  // crystal spires
  const N = 1400, cg = new THREE.ConeGeometry(7, 1, 5); cg.translate(0, 0.5, 0);
  const spires = new THREE.InstancedMesh(cg, new THREE.MeshStandardMaterial({ color: 0x223355, emissive: 0x1a6a9a, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.6 }), N);
  const o = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const ph = rnd(TAU), th = rnd(TAU);
    _a.set(Math.cos(ph), 0, Math.sin(ph)); _b.copy(_a).multiplyScalar(Math.cos(th)).addScaledVector(Y, Math.sin(th));
    o.position.copy(_a).multiplyScalar(R).addScaledVector(_b, r - 1); o.quaternion.setFromUnitVectors(Y, _b);
    const s = rnd(0.6, 1.8); o.scale.set(s, rnd(15, 60), s); o.updateMatrix(); spires.setMatrixAt(i, o.matrix);
  }
  w.group.add(spires);
  // travelling vortex rings
  const NP = 260, rings = [];
  const tg = new THREE.TorusGeometry(A, 5, 10, 72);
  for (let i = 0; i < 10; i++) {
    const g = new THREE.Group();
    const col = new THREE.Color().setHSL(0.5 + 0.35 * (i % 2) + rnd(0.05), 1, 0.6);
    g.add(new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: col })));
    const pos = new Float32Array(NP * 3), cols = new Float32Array(NP * 3), par = [];
    for (let k = 0; k < NP; k++) { par.push([rnd(TAU), rnd(TAU), rnd(18, 75), rnd(0.8, 2.2)]); const c = col.clone().offsetHSL(rnd(-0.05, 0.05), 0, rnd(-0.2, 0.2)); cols.set([c.r, c.g, c.b], k * 3); }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const pts = new THREE.Points(pg, pointsMat(9)); pts.frustumCulled = false; g.add(pts);
    w.group.add(g);
    const dir = i % 2 ? -1 : 1;
    rings.push({ g, pg, par, phi: i / 10 * TAU, theta: rnd(-0.6, Math.PI + 0.6), h: rnd(200, 520), om: dir * rnd(0.008, 0.016), c: V(), n: V(), pz: null });
  }
  const place = rg => {
    _a.set(Math.cos(rg.phi), 0, Math.sin(rg.phi)); _b.copy(_a).multiplyScalar(Math.cos(rg.theta)).addScaledVector(Y, Math.sin(rg.theta));
    rg.c.copy(_a).multiplyScalar(R).addScaledVector(_b, r + rg.h);
    rg.n.set(-Math.sin(rg.phi), 0, Math.cos(rg.phi)).multiplyScalar(Math.sign(rg.om));
    rg.g.position.copy(rg.c); rg.g.quaternion.setFromUnitVectors(Z, rg.n);
  };
  rings.forEach(place);
  w.rings = rings;
  const core = (p, out) => { const l = Math.hypot(p.x, p.z) || 1e-6; return out.set(p.x / l * R, 0, p.z / l * R); };
  w.alt = p => { core(p, _a); return p.distanceTo(_a) - r; };
  w.up = (p, out) => { core(p, _a); return out.copy(p).sub(_a).normalize(); };
  w.wind = (p, out) => {
    const l = Math.hypot(p.x, p.z) || 1e-6, cx = p.x / l, cz = p.z / l;
    _a.set(p.x - cx * R, p.y, p.z - cz * R); const rho = _a.length() || 1e-6; _a.multiplyScalar(1 / rho);
    _b.set(-cz, 0, cx);                         // toroidal tangent
    out.crossVectors(_b, _a).multiplyScalar(26 * r / Math.max(rho, r * 0.8));
    out.addScaledVector(_b, 9 * Math.sin(3 * Math.atan2(p.z, p.x) + w.t * 0.1));
    for (const rg of rings) {
      _c.copy(p).sub(rg.c); const d2 = _c.lengthSq(); if (d2 > A * A * 9) continue;
      const z = _c.dot(rg.n); _d.copy(_c).addScaledVector(rg.n, -z); const rr = _d.length() || 1e-6; _d.multiplyScalar(1 / rr); // e-hat
      _e.copy(_d).multiplyScalar(-A).add(_c);                       // from core point to p
      _f.crossVectors(rg.n, _d);                                    // ring tangent
      _f.cross(_e).multiplyScalar(GAM / (_e.lengthSq() + CORE * CORE));
      out.add(_f);
    }
    return out;
  };
  w.spawn = () => ({ pos: new THREE.Vector3(R, r + 320, 0), fwd: new THREE.Vector3(0, 0, 1) });
  w.tick = (dt, t, game) => {
    for (const rg of rings) {
      rg.phi += rg.om * dt; place(rg);
      const a = rg.pg.attributes.position.array;
      for (let k = 0; k < NP; k++) {
        const q = rg.par[k]; q[1] -= q[3] * dt * 60 / q[2];
        const rad = A + q[2] * Math.cos(q[1]);
        a[k * 3] = rad * Math.cos(q[0]); a[k * 3 + 1] = rad * Math.sin(q[0]); a[k * 3 + 2] = q[2] * Math.sin(q[1]);
      }
      rg.pg.attributes.position.needsUpdate = true;
      const pl = game.player;
      if (pl.alive) {
        _c.copy(pl.pos).sub(rg.c); const z = _c.dot(rg.n), rad = Math.sqrt(Math.max(0, _c.lengthSq() - z * z));
        if (rg.pz !== null && rg.pz * z < 0 && rad < A && Math.abs(z) < 90) game.threadRing(rg.c);
        rg.pz = z;
      } else rg.pz = null;
    }
  };
  return w;
}

// ---------------------------------------------------------------- cylinder
function cylinderWorld() {
  const RC = 1400, L = 9000, NT = 12, NP = 420;
  const w = base(1, { ceiling: RC * 0.93, fogColor: 0x021016, fogDensity: 0.00017, colA: new THREE.Color(0x35ffb0), colB: new THREE.Color(0xffa030) });
  const mat = surfaceMaterial({ mode: 1, grid: [88, 270], colA: 0x35ffb0, colB: 0xffa030, base: 0x020a0c, fog: w.fogColor, fogD: w.fogDensity, side: THREE.BackSide });
  w.mats.push(mat);
  const geo = new THREE.CylinderGeometry(RC, RC, 3 * L, 160, 60, true); geo.rotateX(Math.PI / 2);
  const shell = new THREE.Mesh(geo, mat); shell.frustumCulled = false; w.group.add(shell);
  const ag = new THREE.CylinderGeometry(14, 14, 3 * L, 12, 1, true); ag.rotateX(Math.PI / 2);
  w.group.add(new THREE.Mesh(ag, new THREE.MeshBasicMaterial({ color: 0xfff2c0, fog: false })));
  const wrapd = d => d - L * Math.round(d / L);
  const coreR = h => 45 + 0.13 * h;
  const tors = [];
  for (let i = 0; i < NT; i++) {
    const g = new THREE.Group(), sign = i % 2 ? -1 : 1;
    const pos = new Float32Array(NP * 3), cols = new Float32Array(NP * 3), par = [];
    const c0 = new THREE.Color(sign > 0 ? 0x35ffb0 : 0xffa030);
    for (let k = 0; k < NP; k++) {
      par.push([rnd(TAU), Math.pow(rnd(), 1.3) * RC, rnd(0.5, 1.7), rnd(8, 60)]);
      const c = c0.clone().offsetHSL(rnd(-0.06, 0.06), 0, rnd(-0.25, 0.15)); cols.set([c.r, c.g, c.b], k * 3);
    }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
    const pts = new THREE.Points(pg, pointsMat(11)); pts.frustumCulled = false; g.add(pts);
    const fg = new THREE.CylinderGeometry(coreR(RC) * 0.5, coreR(0) * 0.5, RC, 20, 1, true); fg.translate(0, RC / 2, 0);
    g.add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ color: c0, transparent: true, opacity: 0.07, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })));
    w.group.add(g);
    tors.push({ g, pg, par, sign, th: rnd(TAU), z: -L / 2 + (i + 0.5) * L / NT + rnd(-150, 150), oth: sign * rnd(0.01, 0.03), vz: rnd(-12, 12), e: V() });
  }
  w.alt = p => RC - Math.hypot(p.x, p.y);
  w.up = (p, out) => { const l = Math.hypot(p.x, p.y); return l < 1 ? out.set(0, 1, 0) : out.set(-p.x / l, -p.y / l, 0); };
  w.wrap = p => { const d = -L * Math.round(p.z / L); p.z += d; return d; };
  w.image = (p, ref) => { p.z = ref.z + wrapd(p.z - ref.z); return p; };
  w.wind = (p, out) => {
    const l = Math.hypot(p.x, p.y) || 1e-6;
    out.set(-p.y / l, p.x / l, 0).multiplyScalar(14 * l / RC);    // slow solid-body swirl about the axis
    for (const T of tors) {
      const dz = wrapd(p.z - T.z); if (Math.abs(dz) > 700) continue;
      const along = p.x * T.e.x + p.y * T.e.y, h = RC - along; if (h < -50) continue;
      _a.set(p.x - along * T.e.x, p.y - along * T.e.y, dz); const s = _a.length() || 1e-6, a = coreR(h);
      if (s > 700) continue;
      const v = T.sign * 6500 / s * (1 - Math.exp(-s * s / (a * a)));
      _b.set(-T.e.x, -T.e.y, 0); _c.crossVectors(_b, _a).multiplyScalar(v / s); out.add(_c);
      out.addScaledVector(_b, 45 * Math.exp(-s * s / (4 * a * a)));           // updraft
      out.addScaledVector(_a, -12 / s * Math.exp(-s * s / (16 * a * a)));     // inflow
    }
    return out;
  };
  w.spawn = () => ({ pos: new THREE.Vector3(0, -RC + 380, 0), fwd: new THREE.Vector3(0, 0, 1) });
  w.tick = (dt, t, game) => {
    for (const T of tors) {
      T.th += T.oth * dt; T.z = wrapd(T.z + T.vz * dt);
      T.e.set(Math.cos(T.th), Math.sin(T.th), 0);
      T.g.position.set(T.e.x * RC, T.e.y * RC, game.player.pos.z + wrapd(T.z - game.player.pos.z));
      _a.copy(T.e).negate(); T.g.quaternion.setFromUnitVectors(Y, _a);
      const a = T.pg.attributes.position.array;
      for (let k = 0; k < NP; k++) {
        const q = T.par[k]; const cr = coreR(q[1]), rad = cr * q[2];
        const v = 6500 / rad * (1 - Math.exp(-q[2] * q[2]));
        q[0] -= T.sign * v / rad * dt; q[1] += q[3] * dt; if (q[1] > RC) q[1] = 0;
        a[k * 3] = rad * Math.cos(q[0]); a[k * 3 + 1] = q[1]; a[k * 3 + 2] = rad * Math.sin(q[0]);
      }
      T.pg.attributes.position.needsUpdate = true;
    }
  };
  return w;
}

// ---------------------------------------------------------------- sphere
function sphereWorld() {
  const RS = 2000, K = 12, H = 340, WX = 230, VS = 420;
  const w = base(2, { ceiling: 1500, fogColor: 0x0a0312, fogDensity: 0.00016, colA: new THREE.Color(0x2fd0ff), colB: new THREE.Color(0xff3a8a) });
  const mat = surfaceMaterial({ mode: 2, grid: [72, 36], colA: 0x2fd0ff, colB: 0xff3a8a, base: 0x05030a, fog: w.fogColor, fogD: w.fogDensity });
  w.mats.push(mat);
  w.group.add(new THREE.Mesh(new THREE.SphereGeometry(RS, 128, 64), mat));
  w.sky = skyMesh(0x03010a, 0x1a0624, 0xa8401f); w.group.add(w.sky);
  const pot = x => x * x * x * x / 4 - x * x / 2;
  const railPts = []; for (let i = 0; i <= 60; i++) { const x = -1.75 + 3.5 * i / 60; railPts.push(new THREE.Vector3(x * WX, H + VS * pot(x), 0)); }
  const railGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(railPts), 80, 5, 6);
  const pylon = new THREE.CylinderGeometry(3, 10, H - VS * 0.25, 6); pylon.translate(0, (H - VS * 0.25) / 2, 0);
  const orbGeo = new THREE.SphereGeometry(30, 20, 14);
  const oscs = [];
  for (let i = 0; i < K; i++) {
    const y = 1 - 2 * (i + 0.5) / K, rr = Math.sqrt(1 - y * y), ph = i * 2.399963;
    const dir = new THREE.Vector3(Math.cos(ph) * rr, y, Math.sin(ph) * rr);
    const g = new THREE.Group(); g.position.copy(dir).multiplyScalar(RS);
    g.quaternion.setFromUnitVectors(Y, dir); g.rotateY(rnd(TAU));
    g.add(new THREE.Mesh(railGeo, new THREE.MeshBasicMaterial({ color: 0xffe2a0 })));
    for (const sx of [-1, 1]) { const p = new THREE.Mesh(pylon, new THREE.MeshStandardMaterial({ color: 0x302840, emissive: 0x402060, roughness: 0.4 })); p.position.x = sx * WX; g.add(p); }
    const orb = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: 0xffffff })); g.add(orb);
    w.group.add(g); g.updateMatrixWorld(true);
    const x0 = Math.random() < 0.5 ? -1 : 1;
    oscs.push({ g, orb, dir, x: x0, v: 0, phase: rnd(TAU), om: rnd(0.8, 1.15), kick: 0, wp: V(), ax: X.clone().applyQuaternion(g.quaternion), nb: [] });
    mat.uniforms.uOsc.value[i].set(dir.x, dir.y, dir.z, x0);
  }
  for (const o of oscs) o.nb = oscs.filter(q => q !== o).sort((a, b) => b.dir.dot(o.dir) - a.dir.dot(o.dir)).slice(0, 3);
  // coupling lattice
  const lp = []; for (const o of oscs) for (const n of o.nb) { for (let s = 0; s <= 12; s++) { const a = _a.copy(o.dir).lerp(n.dir, s / 12).normalize().multiplyScalar(RS + H); if (s > 0 && s < 12) lp.push(a.x, a.y, a.z); lp.push(a.x, a.y, a.z); } }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3));
  const lmat = new THREE.LineBasicMaterial({ color: 0x8050ff, transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
  w.group.add(new THREE.LineSegments(lg, lmat));
  // shockwaves
  const shocks = [], sg = new THREE.TorusGeometry(1, 0.012, 6, 96), LIFE = 3.2, SPD = 420;
  const sphG = new THREE.SphereGeometry(1, 32, 16);
  const fire = (o, byPlayer) => {
    const col = o.x > 0 ? 0xff3a8a : 0x2fd0ff;
    const m = new THREE.Mesh(sg, new THREE.MeshBasicMaterial({ color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.copy(o.wp); m.quaternion.setFromUnitVectors(Z, o.dir);
    const b = new THREE.Mesh(sphG, new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    b.position.copy(o.wp); w.group.add(m, b);
    shocks.push({ m, b, pos: o.wp.clone(), age: 0, byPlayer, hit: new Set() });
  };
  w.oscs = oscs;
  w.alt = p => p.length() - RS;
  w.up = (p, out) => out.copy(p).normalize();
  w.wind = (p, out) => {
    out.set(-p.z, 0, p.x).multiplyScalar(18 / RS);                 // zonal jet
    for (const s of shocks) {
      _a.copy(p).sub(s.pos); const d = _a.length() || 1e-6, dr = Math.abs(d - s.age * SPD);
      if (dr < 110) out.addScaledVector(_a, 170 * (1 - dr / 110) * (1 - s.age / LIFE) / d);
    }
    return out;
  };
  w.onBullet = b => {
    if (b.owner !== 0) return false;
    for (const o of oscs) if (b.pos.distanceToSquared(o.wp) < 45 * 45) {
      const s = Math.sign(b.vel.dot(o.ax)) || 1; o.v += 1.1 * s; o.kick = 4; return true;
    }
    return false;
  };
  w.spawn = () => ({ pos: new THREE.Vector3(0, RS + 380, 0), fwd: new THREE.Vector3(0, 0, 1) });
  w.tick = (dt, t, game) => {
    const h = Math.max(0.004, Math.min(dt, 0.033)) * 1.3;
    for (const o of oscs) {
      let cpl = 0; for (const n of o.nb) cpl += n.x - o.x;
      const acc = -0.28 * o.v + o.x - o.x * o.x * o.x + 0.27 * Math.cos(o.om * t * 1.3 + o.phase) + 0.07 * cpl + 0.9 * (Math.random() - 0.5) / Math.sqrt(h) * 0.35;
      const px = o.x; o.v += acc * h; o.x += o.v * h; o.x = Math.max(-1.74, Math.min(1.74, o.x)); o.kick = Math.max(0, o.kick - dt);
      o.orb.position.set(o.x * WX, H + VS * pot(o.x) + 30, 0);
      o.wp.copy(o.orb.position).applyMatrix4(o.g.matrixWorld);
      const ph = Math.tanh(3 * o.x);
      o.orb.material.color.copy(w.colA).lerp(w.colB, 0.5 + 0.5 * ph).lerp(_white, Math.exp(-o.x * o.x * 8));
      o.orb.scale.setScalar(1 + (o.kick > 0 ? 0.25 * Math.sin(t * 20) : 0));
      if (px * o.x < 0) { fire(o, o.kick > 0); if (o.kick > 0) game.onHop(o.wp); }
    }
    for (let i = 0; i < K; i++) mat.uniforms.uOsc.value[i].w = oscs[i].x;
    lmat.opacity = 0.25 + 0.15 * Math.sin(t * 2);
    for (let i = shocks.length - 1; i >= 0; i--) {
      const s = shocks[i]; s.age += dt; const rr = s.age * SPD, f = 1 - s.age / LIFE;
      s.m.scale.setScalar(rr); s.b.scale.setScalar(rr); s.m.material.opacity = f; s.b.material.opacity = 0.12 * f;
      if (s.byPlayer) for (const e of game.enemies) if (e.alive && !s.hit.has(e) && e.pos.distanceTo(s.pos) < rr) { s.hit.add(e); game.damageEnemy(e, 60 * f + 15, true); }
      if (s.age > LIFE) { w.group.remove(s.m, s.b); s.m.material.dispose(); s.b.material.dispose(); shocks.splice(i, 1); }
    }
  };
  return w;
}
const _white = new THREE.Color(0xffffff);

// ---------------------------------------------------------------- shared: buildings
const windowTexture = (() => {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = '#2b2f36'; x.fillRect(0, 0, 64, 128);
  for (let j = 0; j < 20; j++) for (let i = 0; i < 8; i++) {
    const lit = Math.random(); x.fillStyle = lit > 0.62 ? `hsl(${38 + Math.random() * 18},${60 + Math.random() * 30}%,${55 + Math.random() * 25}%)` : lit > 0.5 ? '#9fc4e8' : '#11161d';
    x.fillRect(i * 8 + 1.5, j * 6.4 + 1.5, 5, 3.6);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
})();
function buildingMesh(n) {
  const g = new THREE.BoxGeometry(1, 1, 1);
  const side = new THREE.MeshStandardMaterial({ map: windowTexture, emissiveMap: windowTexture, emissive: 0xffffff, emissiveIntensity: 0.4, roughness: 0.45, metalness: 0.35 });
  const roof = new THREE.MeshStandardMaterial({ color: 0x23262b, roughness: 0.9 });
  const m = new THREE.InstancedMesh(g, [side, side, roof, roof, side, side], n); m.frustumCulled = false; return m;
}
const hash2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- knotted tube city
class Trefoil extends THREE.Curve {
  constructor(s) { super(); this.s = s; this.arcLengthDivisions = 4000; }
  getPoint(t, o = new THREE.Vector3()) { const a = t * TAU; return o.set(Math.sin(a) + 2 * Math.sin(2 * a), -1.5 * Math.sin(3 * a), Math.cos(a) - 2 * Math.cos(2 * a)).multiplyScalar(this.s); }
}
function tubeWorld() {
  const S = 1000, RT = 420, M = 1200, NA = 42, NU = M / 2, RHO = 0.48 * RT, NFIL = 3, TURNS = 26, GAM = 3200, CORE = 38;
  const w = base(3, { spawnAlong: true, ceiling: RT * 0.93, bloom: [0.35, 0.8], fogColor: 0x070d18, fogDensity: 0.00011, colA: new THREE.Color(0x1c4660), colB: new THREE.Color(0x5a3c20) });
  const curve = new Trefoil(S), fr = curve.computeFrenetFrames(M, true), P = curve.getSpacedPoints(M), Tn = fr.tangents, Nn = fr.normals, Bn = fr.binormals;
  const LEN = curve.getLength(), DS = LEN / M;
  const mat = surfaceMaterial({ mode: 3, grid: [NU, NA], colA: 0x7fd8ff, colB: 0xffb060, base: 0x000000, fog: w.fogColor, fogD: w.fogDensity, side: THREE.DoubleSide });
  w.mats.push(mat);
  const shell = new THREE.Mesh(new THREE.TubeGeometry(curve, M, RT, 84, true), mat); shell.frustumCulled = false; w.group.add(shell);
  w.sky = skyMesh(0x02040a, 0x0b1a30, 0x1a3c66); w.group.add(w.sky);
  // nearest point on the centreline
  const near = { i: 0, f: 0, d: 0, c: V() };
  const nearest = p => {
    let bi = 0, bd = 1e30;
    for (let i = 0; i < M; i += 12) { const q = P[i], d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; bi = i; } }
    let ci = bi;
    for (let k = -11; k <= 11; k++) { const i = (bi + k + M) % M, q = P[i], d = (q.x - p.x) ** 2 + (q.y - p.y) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; ci = i; } }
    let best = 1e30;
    for (const i0 of [(ci - 1 + M) % M, ci]) {
      const a = P[i0], b = P[(i0 + 1) % M], ex = b.x - a.x, ey = b.y - a.y, ez = b.z - a.z;
      let t = ((p.x - a.x) * ex + (p.y - a.y) * ey + (p.z - a.z) * ez) / (ex * ex + ey * ey + ez * ez); t = t < 0 ? 0 : t > 1 ? 1 : t;
      const cx = a.x + ex * t, cy = a.y + ey * t, cz = a.z + ez * t, d = (p.x - cx) ** 2 + (p.y - cy) ** 2 + (p.z - cz) ** 2;
      if (d < best) { best = d; near.i = i0; near.f = t; near.c.set(cx, cy, cz); }
    }
    near.d = Math.sqrt(best); return near;
  };
  const radial = (i, v, out) => out.copy(Nn[i]).multiplyScalar(-Math.cos(v)).addScaledVector(Bn[i], Math.sin(v));   // matches TubeGeometry
  // city: three land strips alternate with three glazed strips around the tube
  const H = new Float32Array(NU * NA); let nb = 0;
  for (let iu = 0; iu < NU; iu++) for (let ia = 0; ia < NA; ia++) {
    const st = ((ia + 0.5) / NA * 3) % 1; if (st < 0.05 || st > 0.45) continue;
    const district = Math.sin(iu * 0.09) * Math.sin(ia * 0.6 + iu * 0.031) + 0.35 * Math.sin(iu * 0.37 + ia);
    if (district < 0.12 || iu % 7 === 0 || hash2(iu, ia) < 0.25) continue;
    const r = hash2(ia + 3.3, iu + 1.7); H[iu * NA + ia] = 18 + 60 * r + 190 * Math.pow(hash2(iu * 1.3, ia * 2.1), 5) * Math.min(1, district * 2.5); nb++;
  }
  const city = buildingMesh(nb), o = new THREE.Object3D(), col = new THREE.Color(); let k = 0;
  for (let iu = 0; iu < NU; iu++) for (let ia = 0; ia < NA; ia++) {
    const h = H[iu * NA + ia]; if (!h) continue; const i = 2 * iu + 1;
    radial(i, (ia + 0.5) / NA * TAU, _a); _b.copy(_a).negate(); _c.crossVectors(Tn[i], _b).normalize(); _d.crossVectors(_b, _c);
    o.position.copy(P[i]).addScaledVector(_a, RT - h / 2); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(_d, _b, _c));
    const arc = TAU * (RT - h) / NA; o.scale.set(DS * 2 * 0.6, h, arc * 0.6); o.updateMatrix(); city.setMatrixAt(k, o.matrix);
    const r = hash2(iu + 9, ia + 4); city.setColorAt(k++, col.setHSL(0.08 + 0.5 * (r > 0.7 ? 1 : 0) + 0.04 * r, 0.12 + 0.2 * r, 0.55 + 0.3 * hash2(ia, iu + 5)));
  }
  w.group.add(city);
  // helical vortex filaments inside, pipe bundles outside
  const helix = (rho, turns, ph, step) => { const pts = []; for (let i = 0; i < M; i += step) pts.push(radial(i, turns * TAU * i / M + ph, V()).multiplyScalar(rho).add(P[i])); return new THREE.CatmullRomCurve3(pts, true); };
  const filCol = [0x66e0ff, 0xffa040, 0xc890ff];
  for (let f = 0; f < NFIL; f++) {
    const c = helix(RHO, TURNS, f * TAU / NFIL, 2);
    w.group.add(new THREE.Mesh(new THREE.TubeGeometry(c, 2400, 5, 6, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(filCol[f]).multiplyScalar(0.7) })));
    w.group.add(new THREE.Mesh(new THREE.TubeGeometry(c, 1200, 26, 8, true), new THREE.MeshBasicMaterial({ color: filCol[f], transparent: true, opacity: 0.03, blending: THREE.AdditiveBlending, depthWrite: false })));
  }
  const pipeMat = new THREE.MeshStandardMaterial({ color: 0x8d949c, roughness: 0.35, metalness: 0.85, emissive: 0x0c1826 });
  for (let f = 0; f < 5; f++) w.group.add(new THREE.Mesh(new THREE.TubeGeometry(helix(RT + 95 + 22 * (f % 2), -(9 + 4 * f), f * 1.3, 3), 1600, 34 + 9 * (f % 3), 10, true), pipeMat));
  const ribs = new THREE.InstancedMesh(new THREE.TorusGeometry(RT + 12, 16, 8, 64), pipeMat, M / 20);
  for (let j = 0; j < M / 20; j++) { o.position.copy(P[j * 20]); o.quaternion.setFromUnitVectors(Z, Tn[j * 20]); o.scale.setScalar(1); o.updateMatrix(); ribs.setMatrixAt(j, o.matrix); }
  ribs.frustumCulled = false; w.group.add(ribs);
  // travelling vortex rings to thread
  const A = 110, rings = [], tg = new THREE.TorusGeometry(A, 4, 8, 56);
  for (let j = 0; j < 14; j++) {
    const m = new THREE.Mesh(tg, new THREE.MeshBasicMaterial({ color: filCol[j % 3] })); w.group.add(m);
    rings.push({ m, u: j / 14 * M, du: (j % 2 ? -1 : 1) * rnd(0.6, 1.6), v: rnd(TAU), rho: rnd(0, 0.35) * RT, c: V(), n: V(), pz: null });
  }
  // vortex particles orbiting the filaments near the player
  const NP = 1500, pos = new Float32Array(NP * 3), cols = new Float32Array(NP * 3), par = [];
  for (let j = 0; j < NP; j++) { const f = j % NFIL; par.push([rnd(-70, 70), f, rnd(TAU), rnd(8, 95)]); col.set(filCol[f]).offsetHSL(rnd(-0.04, 0.04), 0, rnd(-0.2, 0.1)); cols.set([col.r, col.g, col.b], j * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); pg.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  const pts = new THREE.Points(pg, pointsMat(6, 0.55)); pts.frustumCulled = false; w.group.add(pts);
  const filPos = (u, f, out) => { const i = ((Math.round(u) % M) + M) % M; return radial(i, TURNS * TAU * u / M + f * TAU / NFIL, out).multiplyScalar(RHO).add(P[i]); };

  w.alt = p => {
    const n = nearest(p); let a = RT - n.d;
    if (a < 260 && a > 0) {
      const rx = p.x - n.c.x, ry = p.y - n.c.y, rz = p.z - n.c.z, N = Nn[n.i], B = Bn[n.i];
      let vy = 0.5 - Math.atan2(rx * B.x + ry * B.y + rz * B.z, rx * N.x + ry * N.y + rz * N.z) / TAU; vy -= Math.floor(vy);
      const fa = vy * NA, fu = (n.i + n.f) / 2, ia = Math.floor(fa) % NA, iu = Math.floor(fu) % NU, h = H[iu * NA + ia];
      if (h && Math.abs(fa - Math.floor(fa) - 0.5) < 0.33 && Math.abs(fu - Math.floor(fu) - 0.5) < 0.33) a -= h;
    }
    return a;
  };
  w.up = (p, out) => { const n = nearest(p); return n.d < 1 ? out.copy(Nn[n.i]) : out.copy(n.c).sub(p).divideScalar(n.d); };
  w.wind = (p, out) => {
    const n = nearest(p), T = Tn[n.i], q = n.d / RT; out.copy(T).multiplyScalar(22 * Math.max(0, 1 - q * q));        // Poiseuille core flow
    for (let f = 0; f < NFIL; f++) {
      filPos(n.i + n.f, f, _a); _b.copy(p).sub(_a); _b.addScaledVector(T, -_b.dot(T)); const s = _b.length() || 1e-6; if (s > 400) continue;
      const v = (f % 2 ? -1 : 1) * GAM / s * (1 - Math.exp(-s * s / (CORE * CORE)));
      _c.crossVectors(T, _b).multiplyScalar(v / s); out.add(_c);
    }
    return out;
  };
  w.randomPoint = (out, ref, rad, lo = 60) => {
    const u = nearest(ref).i + rnd(-1, 1) * rad / DS, i = ((Math.round(u) % M) + M) % M;
    for (let t = 0; t < 8; t++) { radial(i, rnd(TAU), out).multiplyScalar(Math.sqrt(rnd()) * (RT - lo - 5)).add(P[i]); if (w.alt(out) > lo) return out; }
    return out.copy(P[i]);
  };
  w.spawn = () => ({ pos: radial(0, TAU / 12, V()).multiplyScalar(RT - 300).add(P[0]), fwd: Tn[0].clone() });
  w.tick = (dt, t, game) => {
    const pl = game.player, pu = nearest(pl.pos).i;
    for (const rg of rings) {
      rg.u = (rg.u + rg.du * dt + M) % M; const i = Math.floor(rg.u);
      radial(i, rg.v, rg.c).multiplyScalar(rg.rho).add(P[i]); rg.n.copy(Tn[i]); rg.m.position.copy(rg.c); rg.m.quaternion.setFromUnitVectors(Z, rg.n);
      if (pl.alive) {
        _c.copy(pl.pos).sub(rg.c); const z = _c.dot(rg.n), rad = Math.sqrt(Math.max(0, _c.lengthSq() - z * z));
        if (rg.pz !== null && rg.pz * z < 0 && rad < A && Math.abs(z) < 90) game.threadRing(rg.c);
        rg.pz = z;
      } else rg.pz = null;
    }
    for (let j = 0; j < NP; j++) {
      const q = par[j], s = q[3], v = (q[1] % 2 ? -1 : 1) * GAM / s * (1 - Math.exp(-s * s / (CORE * CORE)));
      q[2] += v / s * dt; q[0] += 0.8 * dt; if (q[0] > 70) q[0] = -70;
      const u = pu + q[0], i = ((Math.round(u) % M) + M) % M; filPos(u, q[1], _a); radial(i, q[2], _b);
      pos[j * 3] = _a.x + _b.x * s; pos[j * 3 + 1] = _a.y + _b.y * s; pos[j * 3 + 2] = _a.z + _b.z * s;
    }
    pg.attributes.position.needsUpdate = true;
  };
  return w;
}

// ---------------------------------------------------------------- Milky Way (galaxymap.org catalog coordinates)
// real imagery: all-sky panorama as seen from the Sun (ESO / S. Brunier, CC BY 4.0) and the face-on map of the Galaxy
// (NASA / JPL-Caltech / R. Hurt). Loaded before the first world is built; the galaxy falls back to the procedural model without them.
export const GAL_IMG = {};
export function preloadGalaxy() {
  return Promise.all(['pano', 'faceon'].map(k => new Promise(res => { const im = new Image(); im.onload = () => { GAL_IMG[k] = im; res(); }; im.onerror = () => res(); im.src = new URL(`../assets/milkyway_${k}.jpg`, import.meta.url).href; })));
}
function galaxyWorld() {
  const PC = 10, R0 = 8200 * PC;                 // world units per parsec; Sun–galactic-centre distance
  const w = base(4, { ceiling: 1e12, far: 4e8, bloom: [0.5, 0.6], warp: 110, fogColor: 0x000003, fogDensity: 1e-8, colA: new THREE.Color(0x8090c0), colB: new THREE.Color(0xc0b0a0) });
  const gal = (l, b, d, out) => { const L = l * Math.PI / 180, Bq = b * Math.PI / 180; return out.set(Math.cos(Bq) * Math.cos(L), Math.sin(Bq), -Math.cos(Bq) * Math.sin(L)).multiplyScalar(d * PC); };   // right-handed sky: with north up, longitude increases to the left
  w.sky = skyMesh(0x000002, 0x02030a, 0x0a0a1e); w.group.add(w.sky);
  const PM = [];                                   // every point cloud with its base opacity, so far views and the real-sky view can dim them
  const ptsOf = (pos, cols, size, opacity, atten, blending = THREE.AdditiveBlending, order = 0) => {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(cols), 3));
    const m = new THREE.Points(g, new THREE.PointsMaterial({ size, map: dotTexture, vertexColors: true, transparent: true, opacity, blending, depthWrite: false, sizeAttenuation: atten, fog: false }));
    if (atten && size > 100) m.material.onBeforeCompile = sh => {     // big sprites fade out near the camera instead of filling the screen with haze
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('#include <project_vertex>', '#include <project_vertex>\nvFade = smoothstep(size * 1.2, size * 5.0, -mvPosition.z);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFade;').replace('#include <premultiplied_alpha_fragment>', 'gl_FragColor.a *= vFade;\n#include <premultiplied_alpha_fragment>'); };
    m.frustumCulled = false; m.renderOrder = order; w.group.add(m); PM.push([m, opacity]); return m;
  };
  // Disc model. Arms are log spirals R = Rk * exp(-(beta - bk) * tan(pitch)), beta = galactocentric azimuth from the Sun toward
  // galactic rotation; reference radii / pitches approximate the maser-parallax fits of Reid et al. 2019, extrapolated beyond the fitted range.
  const ARMS = [['Scutum-Centaurus Arm', 4910, 23, 14.1, -200, 150, 1], ['Sagittarius-Carina Arm', 6040, 24, 14.0, -250, 120, 0.8], ['Perseus Arm', 8870, 40, 9.5, -260, 160, 1],
                ['Norma-Outer Arm', 12240, 18, 12.0, -100, 330, 0.8], ['Local Arm (Orion Spur)', 8260, 9, 11.4, -15, 40, 0.35]];
  const armPt = (A, beta, dr, out) => { const R = clamp(A[1] * Math.exp(-(beta - A[2]) * Math.PI / 180 * Math.tan(A[3] * Math.PI / 180)), 2800, 19000) + dr, q = beta * Math.PI / 180; return out.set(R0 - R * Math.cos(q) * PC, 0, -R * Math.sin(q) * PC); };
  const armPick = () => { let k = rnd() * 3.95; for (const A of ARMS) { if ((k -= A[6]) < 0) return A; } return ARMS[0]; };
  const BARA = 27 * Math.PI / 180, barX = -Math.cos(BARA), barZ = -Math.sin(BARA);   // long bar, near end at positive longitude
  const gauss = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) * 0.87;
  const sp = [], sc = [], c = new THREE.Color();
  // face-on map registration: Galactic Centre at the image centre, Sun 8.2 kpc below it, l = 90 deg to the left; 42.06 kpc across
  const FS = 42056, IMGN = 1024, face = GAL_IMG.faceon ? (() => {
    const cv = document.createElement('canvas'); cv.width = cv.height = IMGN; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(GAL_IMG.faceon, 0, 0, IMGN, IMGN);
    const px = x.getImageData(0, 0, IMGN, IMGN).data, lum = k => (0.3 * px[k * 4] + 0.59 * px[k * 4 + 1] + 0.11 * px[k * 4 + 2]) / 255;
    const sm = document.createElement('canvas'); sm.width = sm.height = 40; const bl = document.createElement('canvas'); bl.width = bl.height = IMGN;      // heavy blur = local background level
    sm.getContext('2d').drawImage(cv, 0, 0, 40, 40); const bx = bl.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(sm, 0, 0, IMGN, IMGN); const bp = bx.getImageData(0, 0, IMGN, IMGN).data;
    const cdf = f => { const a = new Float32Array(IMGN * IMGN); let t = 0; for (let k = 0; k < a.length; k++) { t += f(k); a[k] = t; } return a; };
    const blur = k => (0.3 * bp[k * 4] + 0.59 * bp[k * 4 + 1] + 0.11 * bp[k * 4 + 2]) / 255;
    const stars = cdf(k => Math.pow(lum(k), 1.7)), dust = cdf(k => { const b = blur(k); return b > 0.2 ? Math.max(0, b * 0.86 - lum(k)) : 0; }), gas = cdf(k => Math.pow(Math.max(0, lum(k) - blur(k) * 1.12), 1.5));
    const pick = (a, out) => { const r = Math.random() * a[a.length - 1]; let lo = 0, hi = a.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (a[m] < r) lo = m + 1; else hi = m; }
      const i = lo % IMGN, j = (lo / IMGN) | 0; out.set(R0 + (0.5 - (j + Math.random()) / IMGN) * FS * PC, 0, ((i + Math.random()) / IMGN - 0.5) * FS * PC); return lo; };
    return { px, stars, dust, gas, pick };
  })() : null;
  if (face) for (let i = 0; i < 230000; i++) {
    if (i % 20 === 0) { const r = 1500 + 38000 * Math.pow(rnd(), 2.5); _a.set(gauss(), gauss(), gauss()).normalize().multiplyScalar(r * PC); sp.push(R0 + _a.x, _a.y * 0.8, _a.z); c.setHSL(0.08, 0.5, rnd(0.15, 0.4)); sc.push(c.r, c.g, c.b); continue; }   // halo
    const k = face.pick(face.stars, _a), rg = Math.hypot(_a.x - R0, _a.z) / PC, hgt = 150 + 620 * Math.exp(-(rg * rg) / (2200 * 2200));        // thin disc, thick bulge
    c.setRGB(face.px[k * 4] / 255, face.px[k * 4 + 1] / 255, face.px[k * 4 + 2] / 255, THREE.SRGBColorSpace); const hsl = c.getHSL({}); c.setHSL(hsl.h + rnd(-0.03, 0.03), Math.min(1, hsl.s * 1.7 + 0.08), rnd(0.25, 0.8));
    sp.push(_a.x + gauss() * 30 * PC, gauss() * hgt * PC, _a.z + gauss() * 30 * PC); sc.push(c.r, c.g, c.b);
  }
  else for (let i = 0; i < 150000; i++) {
    let x, y, z; const k = Math.random();
    if (k < 0.1) { const a = gauss() * 2000, t = gauss() * 520; x = R0 + (a * barX - t * barZ) * PC; z = (a * barZ + t * barX) * PC; y = gauss() * 300 * PC; c.setHSL(0.09, 0.75, rnd(0.35, 0.7)); }
    else if (k < 0.18) { x = R0 + gauss() * 900 * PC; z = gauss() * 900 * PC; y = gauss() * 650 * PC; c.setHSL(0.11, 0.7, rnd(0.4, 0.75)); }
    else if (k < 0.7) { const A = armPick(); armPt(A, rnd(A[4], A[5]), gauss() * 330, _a); x = _a.x + gauss() * 120 * PC; z = _a.z + gauss() * 120 * PC; y = gauss() * 110 * PC; const h = rnd(); c.setHSL(h < 0.18 ? 0.95 : h < 0.8 ? 0.6 : 0.12, 0.6, rnd(0.3, 0.8)); }
    else if (k < 0.95) { const r = Math.min(-3200 * Math.log(rnd() * rnd() + 1e-9), 21000), a = rnd(TAU); x = R0 + r * Math.cos(a) * PC; z = r * Math.sin(a) * PC; y = gauss() * 300 * PC; c.setHSL(0.1, 0.45, rnd(0.2, 0.5)); }
    else { const r = 1500 + 38000 * Math.pow(rnd(), 2.5); _a.set(gauss(), gauss(), gauss()).normalize().multiplyScalar(r * PC); x = R0 + _a.x; y = _a.y * 0.8; z = _a.z; c.setHSL(0.08, 0.5, rnd(0.15, 0.4)); }
    sp.push(x, y, z); sc.push(c.r, c.g, c.b);
  }
  const starField = ptsOf(sp, sc, 2.2, 0.85, false, THREE.AdditiveBlending, -3), overlays = [];
  // ridge lines and outlines: arm spines and edges, bar, 3-kpc arms, outer arm, spurs (drawn both in 3D and on the chart)
  const ridges = [], ARMCOL = ['#ff9a5a', '#ffd24a', '#6fd0ff', '#b890ff', '#7dffb0'];
  { const along = (A, dr, b0 = A[4], b1 = A[5]) => { const o = []; for (let b = b0; b <= b1; b += 2) o.push(armPt(A, b, dr, V())); return o; };
    ARMS.forEach((A, i) => { ridges.push({ col: ARMCOL[i], op: 0.85, pts: along(A, 0) }); for (const dr of [-420, 420]) ridges.push({ col: ARMCOL[i], op: 0.25, pts: along(A, dr * (i === 4 ? 0.5 : 1)) }); });
    const ring = (rx, rz, ang, n = 120) => { const o = []; for (let i = 0; i <= n; i++) { const t = i / n * TAU, a = rx * Math.cos(t), b = rz * Math.sin(t); o.push(V().set(R0 + (a * Math.cos(ang) - b * Math.sin(ang)) * PC, 0, (a * Math.sin(ang) + b * Math.cos(ang)) * PC)); } return o; };
    const bang = Math.atan2(barZ, barX), seg = (a, b, n = 24) => { const o = []; for (let i = 0; i <= n; i++) o.push(a.clone().lerp(b, i / n)); return o; };
    ridges.push({ col: '#ffcf90', op: 0.7, pts: ring(5000, 1300, bang), name: 'Galactic Bar (outline)', desc: 'Long bar about 10 kpc end to end, tilted about 27 degrees to the Sun-centre line.' });
    ridges.push({ col: '#ff7090', op: 0.6, pts: ring(3600, 2500, bang), name: '3-kpc Arms', desc: 'Near and far 3-kpc arms: a ring of gas around the ends of the bar.' });
    ridges.push({ col: '#ff9a5a', op: 0.6, pts: along(ARMS[0], 0, -292, -200), name: 'Outer Scutum-Centaurus Arm', desc: 'Far outer continuation of the Scutum-Centaurus arm on the other side of the galaxy.' });
    ridges.push({ col: '#c0ffd8', op: 0.8, pts: seg(gal(75, 2, 1300, V()), gal(122, 6, 2100, V())), name: 'Cepheus Spur', desc: 'Bridge of young stars from the Local Arm toward the Perseus Arm.' });
    ridges.push({ col: '#fff0a0', op: 0.8, pts: seg(gal(4, -1, 1150, V()), gal(19, 0, 2300, V())), name: 'Sagittarius Spur', desc: 'High-pitch-angle splinter of the Sagittarius-Carina arm through the Lagoon, Trifid, Eagle and Omega nebulae.' });
    ridges.push({ col: '#556070', op: 0.5, pts: ring(8200, 8200, 0, 180) });                                   // solar circle
    for (const r of ridges) { const g = new THREE.BufferGeometry().setFromPoints(r.pts), ln = new THREE.Line(g, new THREE.LineBasicMaterial({ color: r.col, transparent: true, opacity: r.op * (face ? 0.4 : 1), blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); ln.frustumCulled = false; ln.renderOrder = -2; ln.userData.op = ln.material.opacity; w.group.add(ln); overlays.push(ln); }
  }
  // painted top-down map of the same model: used as a faint glowing disc in the plane and as the HUD chart
  const MAPS = 46000, mapC = document.createElement('canvas'); mapC.width = mapC.height = 1024;
  const m2c = (wx, wz) => [512 + (wx - R0) / PC / MAPS * 1024, 512 + wz / PC / MAPS * 1024];
  { const x = mapC.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 1024); x.globalCompositeOperation = 'lighter';
    const blob = (px, py, r, col, al) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.globalAlpha = al; x.fillStyle = g; x.fillRect(px - r, py - r, 2 * r, 2 * r); };
    if (face) { const q = FS / MAPS * 1024; x.globalCompositeOperation = 'source-over'; x.save(); x.translate(512, 512); x.rotate(Math.PI / 2); x.drawImage(GAL_IMG.faceon, -q / 2, -q / 2, q, q); x.restore(); x.globalCompositeOperation = 'lighter'; }
    else {
    blob(512, 512, 470, '#6a5a48', 0.5); blob(512, 512, 90, '#ffd9a0', 0.9);
    for (let i = -40; i <= 40; i++) { const [px, py] = m2c(R0 + i * 100 * barX * PC, i * 100 * barZ * PC); blob(px, py, 26, '#ffcf90', 0.1); }
    for (const A of ARMS) for (let i = 0; i < 2600 * A[6]; i++) { armPt(A, rnd(A[4], A[5]), gauss() * 380, _a); const [px, py] = m2c(_a.x, _a.z), h = rnd(); blob(px, py, rnd(5, 16), h < 0.2 ? '#ff5a8a' : h < 0.75 ? '#7fb0ff' : '#ffffff', 0.09); }
    x.globalCompositeOperation = 'source-over';
    for (const A of ARMS) for (let i = 0; i < 900 * A[6]; i++) { armPt(A, rnd(A[4], A[5]), -420 + gauss() * 120, _a); const [px, py] = m2c(_a.x, _a.z); blob(px, py, rnd(4, 9), '#000', 0.16); }
    }
    x.globalCompositeOperation = 'lighter'; for (const r of ridges) { x.globalAlpha = r.op * (face ? 0.45 : 0.8); x.strokeStyle = r.col; x.lineWidth = r.op > 0.5 ? 1.6 : 0.8; x.beginPath(); r.pts.forEach((q, i) => { const [px, py] = m2c(q.x, q.z); i ? x.lineTo(px, py) : x.moveTo(px, py); }); x.stroke(); }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; }
  const mapTex = new THREE.CanvasTexture(mapC); mapTex.colorSpace = THREE.SRGBColorSpace;
  let discMat;
  { let pg, tex = mapTex;
    if (face) { const h = FS * PC / 2; pg = new THREE.BufferGeometry();                    // image up = toward the Galactic Centre (+x), image right = l 270 (+z)
      pg.setAttribute('position', new THREE.Float32BufferAttribute([-h, 0, -h, -h, 0, h, h, 0, -h, h, 0, h], 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); pg.setIndex([0, 1, 2, 2, 1, 3]);
      tex = new THREE.Texture(GAL_IMG.faceon); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true; }
    else { pg = new THREE.PlaneGeometry(MAPS * PC, MAPS * PC); pg.rotateX(Math.PI / 2); }
    const disc = new THREE.Mesh(pg, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false }));
    discMat = disc.material; disc.position.set(R0, 0, 0); disc.frustumCulled = false; disc.renderOrder = -4; w.group.add(disc); }
  // the sky as it really looks from the Sun; fades out as you leave the solar neighbourhood, where the 3D model takes over
  let pano = null;
  if (GAL_IMG.pano) { const tex = new THREE.Texture(GAL_IMG.pano); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; tex.wrapS = THREE.RepeatWrapping; tex.needsUpdate = true;
    pano = new THREE.Mesh(new THREE.SphereGeometry(1e6, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending, fog: false, uniforms: { uMap: { value: tex }, uFade: { value: 1 } },
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `uniform sampler2D uMap; uniform float uFade; varying vec3 vD;
        void main(){ vec3 d = normalize(vD); float l = atan(-d.z, d.x), b = asin(clamp(d.y, -1.0, 1.0));
          vec3 col = texture2D(uMap, vec2(0.5 - l / 6.2831853, 0.5 + b / 3.1415927)).rgb; col = col * 1.35 * uFade;
          gl_FragColor = vec4(col, 1.0);
          #include <colorspace_fragment>
        }` }));
    pano.frustumCulled = false; pano.renderOrder = -9; w.group.add(pano); }
  // --- interstellar clouds: glowing gas (additive) and obscuring dust (normal blend, drawn over the star field) ---
  const dp = [], dc = [], hp = [], hc = [], wp = [], wc = [];
  const clump = (ctr, n, r, P, C, col) => { for (let j = 0; j < n; j++) { P.push(ctr.x + gauss() * r, ctr.y + gauss() * r * 0.5, ctr.z + gauss() * r); col(); C.push(c.r, c.g, c.b); } };
  const dustCol = () => c.setRGB(rnd(0.012, 0.03), rnd(0.008, 0.018), rnd(0.006, 0.012));
  if (face) {                                                    // gas glow and dust lanes where the map shows them
    for (let i = 0; i < 2600; i++) { const k = face.pick(face.gas, _a); _a.y = gauss() * 60 * PC; const red = face.px[k * 4] > face.px[k * 4 + 2] * 1.15;
      clump(_a, 2, 120 * PC, hp, hc, () => c.setHSL(red ? rnd(0.92, 0.99) : rnd(0.56, 0.64), 0.7, rnd(0.2, 0.4))); }
    for (let i = 0; i < 3200; i++) { face.pick(face.dust, _a); _a.y = gauss() * 35 * PC; clump(_a, 2, 110 * PC, dp, dc, dustCol); }
  }
  else for (let i = 0; i < 700; i++) {                           // gas glow along each arm, dust lane on its inner edge
    const A = armPick(), beta = rnd(A[4], A[5]);
    armPt(A, beta, gauss() * 200, _a); _a.y = gauss() * 60 * PC;
    clump(_a, 6, 220 * PC, hp, hc, () => c.setHSL(rnd() < 0.35 ? rnd(0.92, 0.99) : rnd(0.56, 0.64), 0.7, rnd(0.2, 0.4)));
    armPt(A, beta, -420 + gauss() * 90, _a); _a.y = gauss() * 35 * PC; clump(_a, 6, 160 * PC, dp, dc, dustCol);
  }
  // Great Rift: chain of dark clouds from Cygnus (l~80) through Aquila, Serpens, Ophiuchus to Sagittarius/Centaurus (l~320)
  for (let i = 0; i < 420; i++) {
    const u = rnd(), l = 82 - u * 125 + gauss() * 3, near = l > 15 && l < 45;                    // Aquila Rift is the nearest part (~200-400 pc)
    gal(l, 2.5 + gauss() * 2.5 + (near ? 3 : 0), near ? rnd(180, 600) : 300 + Math.pow(rnd(), 1.4) * 1900, _a);
    clump(_a, 16, 30 * PC, dp, dc, dustCol);
  }
  // Radcliffe Wave: ~2.7 kpc gas filament, CMa OB1 -> Orion -> Taurus -> Perseus -> Cepheus -> North America -> Cygnus X,
  // undulating above and below the plane (damped sinusoid, ~160 pc amplitude; after Alves et al. 2020, approximate)
  const rw = u => _b.set((-850 + 1110 * u) * PC, 160 * Math.exp(-1.1 * u) * Math.sin(TAU * (0.2 + u * 1.25)) * PC, -(-850 + 2330 * u) * PC);
  for (let i = 0; i < 240; i++) {
    rw(i / 239); _a.copy(_b); const kn = 0.5 + hash2(i * 0.37, 3.1); _a.x += gauss() * 14 * PC; _a.y += gauss() * 10 * PC; _a.z += gauss() * 14 * PC;      // knotty, like the chain of clouds it is
    clump(_a, Math.round(3 + 9 * kn * kn), (14 + 22 * kn) * PC, wp, wc, () => c.setHSL(rnd() < 0.25 ? rnd(0.93, 0.99) : rnd(0.5, 0.58), 0.6, rnd(0.2, 0.5)));
    if (i % 3 === 0) clump(_a, 5, 30 * PC, dp, dc, dustCol);
  }
  // the "Split": dust filament between the Local Arm and Sagittarius-Carina (after Lallement et al. 2019, approximate)
  for (let i = 0; i < 90; i++) { const u = i / 89; _a.set((250 + 500 * u) * PC, gauss() * 25 * PC, -(-900 + 2000 * u) * PC); clump(_a, 9, 40 * PC, dp, dc, dustCol); }
  const hazeM = ptsOf(hp, hc, 5200, 0.03, true, THREE.AdditiveBlending, -2).material;
  const dustM = ptsOf(dp, dc, 800, 0.6, true, THREE.NormalBlending, -1).material;
  ptsOf(wp, wc, 300, 0.1, true);
  // catalogued nebulae
  const objs = [], np = [], nc = [];
  for (const [name, l, b, d, desc] of NEBULAE) {
    const pos = gal(l, b, d, V()), cat = name.startsWith('Sh') ? 0 : name.startsWith('RCW') ? 1 : 2, rad = (12 + 26 * hash2(l, b)) * PC;
    objs.push({ name, pos, rad, desc, kind: 'nebula', l, b, d, seen: false });
    for (let j = 0; j < 190; j++) {
      const q = Math.pow(rnd(), 0.9) * rad * (1 + 0.5 * Math.sin(j * 0.7 + l)); _a.set(gauss(), gauss() * 0.7, gauss()).normalize().multiplyScalar(q).add(pos); np.push(_a.x, _a.y, _a.z);
      c.setHSL(cat === 2 ? rnd(0.0, 0.04) : rnd() < 0.2 ? rnd(0.55, 0.62) : rnd(0.94, 1.02) % 1, 0.7, rnd(0.12, 0.42) * (1.3 - 0.8 * q / rad)); nc.push(c.r, c.g, c.b);
    }
  }
  ptsOf(np, nc, 90, 0.3, true);
  { const fp = [], fc = []; for (const o of objs) { fp.push(o.pos.x, o.pos.y, o.pos.z); fc.push(1, 0.45, 0.6); } ptsOf(fp, fc, 5, 0.9, false); }   // beacons visible from afar
  const feat = (name, pos, rad, desc) => { const d = pos.length() / PC; objs.push({ name, pos: pos.clone(), rad: rad * PC, desc, kind: 'cloud', l: (Math.atan2(-pos.z, pos.x) * 180 / Math.PI + 360) % 360, b: Math.asin(pos.y / (d * PC)) * 180 / Math.PI, d, seen: false }); };
  feat('Radcliffe Wave (Orion)', rw(0.42), 60, 'Wave-shaped 2.7 kpc chain of star-forming gas. Follow it both ways.');
  feat('Radcliffe Wave (Cygnus X end)', rw(1), 60, 'Far end of the Radcliffe Wave.');
  feat('Radcliffe Wave (CMa OB1 end)', rw(0), 60, 'Near-anticentre end of the Radcliffe Wave.');
  feat('Great Rift (Aquila Rift)', gal(28, 4, 260, V()), 80, 'Dark dust clouds that split the summer Milky Way.');
  feat('Great Rift (Cygnus)', gal(78, 2, 800, V()), 80, 'Northern end of the Great Rift.');
  const ov0 = w.group.children.length;
  // very long structures (all approximate sketches from published descriptions, not survey data)
  { const GC = V().set(R0, 0, 0), unit = (l, b) => gal(l, b, 1, V()).divideScalar(PC), kpc = 1000 * PC;
    const P = { fb: [[], []], st: [[], []], hi: [[], []], sm: [[], []], th: [[], []] }, put = (k, v, h, sat, lum) => { P[k][0].push(v.x, v.y, v.z); c.setHSL(h, sat, lum); P[k][1].push(c.r, c.g, c.b); };
    // Fermi bubbles: two gamma-ray lobes ~8 kpc tall above and below the Galactic Centre
    for (const sg of [1, -1]) for (let i = 0; i < 2600; i++) { _a.set(gauss(), gauss(), gauss()).normalize(); const pinch = 0.35 + 0.65 * Math.sqrt(clamp01((_a.y + 1) / 2 + 0.05)), j = 1 + gauss() * 0.04;
      _b.set(_a.x * 2.9 * pinch * j, sg * (4.3 + _a.y * 4.2 * j), _a.z * 2.5 * pinch * j).multiplyScalar(kpc).add(GC); put('fb', _b, rnd(0.74, 0.86), 0.8, rnd(0.25, 0.5)); }
    feat('Fermi Bubble (north)', V().set(R0, 6 * kpc, 0), 2500, 'Gamma-ray lobe about 8 kpc tall, blown out of the Galactic Centre.');
    feat('Fermi Bubble (south)', V().set(R0, -6 * kpc, 0), 2500, 'Southern twin of the northern Fermi bubble.');
    // warped, flaring outer gas disc
    for (let i = 0; i < 9000; i++) { const r = rnd(13, 27), ph = rnd(TAU), q = (r - 12) / 14; _b.set(-r * Math.cos(ph), 3.2 * Math.pow(q, 1.5) * Math.sin(ph - 1.4) + gauss() * (0.25 + 0.5 * q), -r * Math.sin(ph)).multiplyScalar(kpc).add(GC); put('hi', _b, rnd(0.58, 0.64), 0.7, rnd(0.12, 0.3) * (1.2 - q)); }
    feat('Galactic Warp (outer gas disc)', V().set(R0 - 22 * kpc * Math.cos(2.97), 3.2 * 0.6 * kpc, -22 * kpc * Math.sin(2.97)), 3000, 'The outer hydrogen disc bends up on one side and down on the other.');
    // Sagittarius stream: tidal debris of the Sagittarius dwarf wrapping over the galactic poles
    { const sgr = gal(5.6, -14.2, 26000, V()), e1 = sgr.clone().sub(GC).normalize(), n = unit(274, -14); n.addScaledVector(e1, -n.dot(e1)).normalize(); const e2 = V().crossVectors(n, e1);
      for (let i = 0; i < 5200; i++) { const th = rnd(-4.4, 4.4), r = (18 + 19 * (1 - Math.cos(th * 0.8))) * kpc, sc = (0.5 + 0.5 * Math.abs(th)) * kpc; _b.copy(GC).addScaledVector(e1, r * Math.cos(th)).addScaledVector(e2, r * Math.sin(th)); _b.x += gauss() * sc; _b.y += gauss() * sc; _b.z += gauss() * sc; put('st', _b, rnd(0.05, 0.1), 0.75, rnd(0.2, 0.45) / (1 + 0.25 * Math.abs(th))); }
      feat('Sagittarius Stream', GC.clone().addScaledVector(e2, 30 * kpc), 4000, 'Stars torn from the Sagittarius dwarf galaxy, looping right around the Milky Way.'); }
    // Magellanic Stream and Leading Arm: gas trailing the Magellanic Clouds across the south galactic pole
    { const a = unit(289, -38), pole = V().set(0, -1, 0), e = unit(90, -42), la = unit(300, 28);
      for (let i = 0; i < 4200; i++) { const u = rnd(), sc = (1.2 + 2.5 * u) * kpc; if (u < 0.5) _b.copy(a).lerp(pole, u * 2); else _b.copy(pole).lerp(e, u * 2 - 1); _b.normalize().multiplyScalar((52 + 45 * u) * kpc); _b.x += gauss() * sc; _b.y += gauss() * sc; _b.z += gauss() * sc; put('st', _b, rnd(0.5, 0.56), 0.8, rnd(0.2, 0.45) * (1.1 - 0.6 * u)); }
      for (let i = 0; i < 900; i++) { const u = rnd(); _b.copy(a).lerp(la, u).normalize().multiplyScalar((52 - 25 * u) * kpc); _b.x += gauss() * kpc; _b.y += gauss() * kpc; _b.z += gauss() * kpc; put('st', _b, rnd(0.5, 0.56), 0.8, rnd(0.15, 0.3)); }
      feat('Magellanic Stream', pole.clone().multiplyScalar(75 * kpc), 5000, 'Ribbon of hydrogen gas trailing the Magellanic Clouds for more than 180 degrees of sky.'); }
    // Gould Belt: tilted ring of young stars and clouds around the Sun, ~1 kpc across
    { const ctr = gal(180, 0, 100, V()), N = unit(285, 0), v = unit(15, 0).multiplyScalar(Math.cos(0.31)); v.y = Math.sin(0.31);
      for (let i = 0; i < 1500; i++) { const th = rnd(TAU); _b.copy(ctr).addScaledVector(N, 370 * PC * Math.cos(th)).addScaledVector(v, 240 * PC * Math.sin(th)); _b.x += gauss() * 30 * PC; _b.y += gauss() * 18 * PC; _b.z += gauss() * 30 * PC; put('sm', _b, rnd(0.58, 0.66), 0.7, rnd(0.4, 0.75)); }
      feat('Gould Belt', ctr.clone().addScaledVector(v, 240 * PC), 80, 'Ring of young stars and clouds about 1 kpc across, tilted 18 degrees to the galactic plane.'); }
    // Nessie: a 'bone' of the Milky Way, a filament hundreds of parsecs long and under a parsec wide
    for (let i = 0; i < 700; i++) { gal(334.5 + 8 * rnd(), -0.45 + gauss() * 0.04, 3100 + gauss() * 4, _b); put('sm', _b, rnd(0.02, 0.07), 0.9, rnd(0.35, 0.6)); }
    feat('Nessie filament', gal(338.5, -0.45, 3100, V()), 60, 'Dark filament of dense gas, a "bone" tracing the Scutum-Centaurus arm.');
    // stellar streams and halo substructures (rough paths: control points are l, b, distance in pc from the Sun)
    { const jit = sc => { _b.x += gauss() * sc * PC; _b.y += gauss() * sc * PC; _b.z += gauss() * sc * PC; };
      const stream = (name, ctrl, n, wPc, hue, desc) => { const cv = new THREE.CatmullRomCurve3(ctrl.map(([l, b, d]) => gal(l, b, d, V()))); for (let i = 0; i < n; i++) { cv.getPoint(rnd(), _b); jit(wPc); put('th', _b, hue + rnd(-0.02, 0.02), 0.75, rnd(0.3, 0.6)); }
        const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(cv.getPoints(120)), new THREE.LineBasicMaterial({ color: c.setHSL(hue, 0.8, 0.6).clone(), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); ln.frustumCulled = false; w.group.add(ln);
        feat(name, cv.getPoint(0.5), Math.max(wPc * 3, 300), desc); };
      stream('Nyx stream', [[60, 12, 3200], [62, 30, 1200], [240, -30, 1200], [242, -12, 3200]], 1500, 420, 0.78, 'Stream of stars near the Sun moving with the disc but lagging behind it; may be debris of a merged dwarf galaxy.');
      stream('GD-1 stream', [[215, 38, 7000], [180, 52, 7700], [150, 58, 8300], [120, 52, 9500], [100, 42, 11000]], 1300, 45, 0.55, 'Very thin, cold stream about 100 degrees long, with gaps and a spur.');
      stream('Orphan-Chenab stream', [[195, 48, 45000], [225, 55, 33000], [255, 50, 24000], [272, 25, 18000], [270, -10, 17000], [268, -40, 22000], [285, -62, 33000]], 2600, 500, 0.33, 'Stream spanning over 200 degrees of sky, bent by the pull of the Large Magellanic Cloud.');
      stream('Palomar 5 tidal tails', [[352, 44, 23500], [357, 45.5, 22200], [0.85, 45.9, 21500], [5, 46.5, 20800], [10, 46, 20000]], 900, 70, 0.15, 'Two thin tails of stars pulled out of the globular cluster Palomar 5.');
      stream('ATLAS-Aliqa Uma stream', [[95.7, -82.0, 23000], [193.2, -84.1, 23000], [228.2, -75.5, 23000], [236.4, -66.5, 23000]], 700, 90, 0.5, 'Thin stream with a kink, probably perturbed by the Sagittarius dwarf.');
      stream('Jhelum stream', [[355.3, -44.6, 13000], [345.7, -53.6, 13000], [332.0, -60.2, 13000], [314.2, -64.4, 13000]], 800, 150, 0.4, 'Southern stream with a narrow and a broad component.');
      stream('Indus stream', [[347.4, -47.2, 16600], [333.3, -50.8, 16600], [317.6, -49.5, 16600]], 700, 240, 0.28, 'Broad southern stream from a disrupted dwarf galaxy.');
      stream('Phoenix stream', [[295.2, -59.7, 19000], [286.2, -65.7, 19000], [270.7, -70.4, 19000]], 500, 50, 0.9, 'Debris of the most metal-poor globular cluster known.');
      stream('Tucana III stream', [[319.5, -55.0, 25000], [315.1, -56.2, 25000], [310.2, -57.1, 25000]], 500, 60, 0.7, 'Short tidal tails on both sides of the Tucana III dwarf.');
      stream('Ophiuchus stream', [[3.8, 32.2, 9000], [4.9, 31.5, 9000], [6.2, 30.7, 9000]], 400, 15, 0.2, 'Very short, thin stream above the bulge.');
      for (let i = 0; i < 2600; i++) { const th = rnd(TAU), r = (8.2 + 5 * (1 - Math.cos(th))) * kpc; _b.set(R0 - r * Math.cos(th), r * Math.sin(th) * 0.87, -r * Math.sin(th) * 0.5); jit(900); put('th', _b, rnd(0.96, 1.0), 0.75, rnd(0.25, 0.5)); }
      feat('Helmi streams', V().set(R0 + 18.2 * kpc, 300, 300), 2500, 'Debris of a dwarf galaxy on a steeply inclined orbit that passes through the solar neighbourhood.');
      for (let i = 0; i < 5000; i++) { const a = gauss() * 9, b = gauss() * 4.5; _b.set(R0 + (a * 0.82 - b * 0.57) * kpc, gauss() * 4 * kpc, -(a * 0.57 + b * 0.82) * kpc); put('th', _b, rnd(0.1, 0.14), 0.7, rnd(0.2, 0.42)); }
      feat('Gaia-Sausage-Enceladus', V().set(R0 + 7 * kpc, 3 * kpc, -5 * kpc), 4000, 'Stars from a massive dwarf galaxy that merged about 8-11 billion years ago, on very elongated orbits through the inner halo.');
      for (let i = 0; i < 3200; i++) { const ph = rnd(-1.25, 1.25), r = (17 + gauss()) * kpc; _b.set(R0 - r * Math.cos(ph), (2 * Math.sin(3 * ph) + gauss() * 1.3) * kpc, -r * Math.sin(ph)); put('th', _b, rnd(0.6, 0.66), 0.7, rnd(0.25, 0.5)); }
      feat('Monoceros Ring', V().set(R0 - 17 * kpc, 0.4 * kpc, 100), 2500, 'Ring-like band of stars around the outer disc toward the anticentre.');
      for (const [nm, l, b, d, ds] of [['Virgo Overdensity', 290, 65, 14000, 'Large diffuse cloud of halo stars toward Virgo.'], ['Hercules-Aquila Cloud', 40, 20, 15000, 'Diffuse halo overdensity on both sides of the plane toward Hercules and Aquila.'], ['Hercules-Aquila Cloud (south)', 40, -20, 15000, 'Southern part of the Hercules-Aquila Cloud.']]) {
        for (let i = 0; i < 900; i++) { gal(l, b, d, _b); jit(2600); put('th', _b, rnd(0.44, 0.5), 0.6, rnd(0.2, 0.4)); } feat(nm, gal(l, b, d, V()), 3000, ds); }
    }
    for (const r of ridges) if (r.name) feat(r.name, r.pts[Math.floor(r.pts.length * 0.3)], 400, r.desc);
    { const ln = pts => { const l2 = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x7ff0ff, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); l2.frustumCulled = false; w.group.add(l2); };
      const a = []; for (let i = 0; i <= 120; i++) a.push(rw(i / 120).clone()); ln(a); }                             // Radcliffe Wave spine
    ptsOf(P.th[0], P.th[1], 3200, 0.07, true, THREE.AdditiveBlending, -3);
    ptsOf(P.fb[0], P.fb[1], 11000, 0.006, true, THREE.AdditiveBlending, -3); ptsOf(P.hi[0], P.hi[1], 14000, 0.03, true, THREE.AdditiveBlending, -3);
    ptsOf(P.st[0], P.st[1], 26000, 0.022, true, THREE.AdditiveBlending, -3); ptsOf(P.sm[0], P.sm[1], 110, 0.35, true);
    { const bp = [], bc = []; for (const k of ['fb', 'st', 'hi', 'th']) for (let i = 0; i < P[k][0].length; i += 3) { bp.push(P[k][0][i], P[k][0][i + 1], P[k][0][i + 2]); bc.push(P[k][1][i], P[k][1][i + 1], P[k][1][i + 2]); } ptsOf(bp, bc, 2, 0.3, false, THREE.AdditiveBlending, -3); }
  }
  feat('The Split', V().set(500 * PC, 0, -100 * PC), 80, 'Dust filament between the Local Arm and Sagittarius-Carina.');
  overlays.push(...w.group.children.slice(ov0)); for (const o of overlays) o.userData.ov = true;
  // star systems, clusters and compact objects
  const bodies = [];
  // planets: analytic terrain registered immediately (collision / landing), mesh built lazily when the player gets near
  const pending = [], PT = { earth: [0, 1, 0x60a8ff, 0.13], ocean: [7, 1, 0x70b8ff, 0.16], rocky: [-9, 0.5, 0xffb080, 0.06], lava: [-2, 0.8, 0xff5020, 0.12], ice: [-9, 0.45, 0xbfe0ff, 0.1], venus: [-9, 0.35, 0xffd890, 0.22], gas: [99, 0, 0xffe0b0, 0.1] };
  const planet = (centre, R, seed, type, name, host) => {
    const K = [], [sea, amp, atmCol, atmOp] = PT[type];
    for (let o = 0; o < 10; o++) { const f = 2.2 * Math.pow(1.55, o % 5) * (o < 5 ? 1 : 1.3); K.push([hash2(seed, o) * 2 - 1, hash2(o, seed + 3) * 2 - 1, hash2(seed + 7, o * 3) * 2 - 1, f, hash2(o, seed) * TAU, 7 / Math.pow(f / 2.2, 0.9)]); }
    const raw = d => { let h = -1.5; for (const q of K) h += q[5] * Math.sin((d.x * q[0] + d.y * q[1] + d.z * q[2]) * q[3] * 1.8 + q[4]); return h * 0.8; };
    const hgt = d => Math.max(raw(d) - sea, 0) * amp;
    const bd = { pos: centre, R, hgt, ground: type !== 'gas', name, host, type, gas: type === 'gas' }; bodies.push(bd);
    objs.push({ name, pos: centre, rad: R + 350, desc: type === 'gas' ? `Gas giant of ${host}. No surface to land on.` : `Planet of ${host}. Touch the surface gently to land.`, kind: 'planet', seen: false, ...lbd(centre) });
    pending.push({ centre, build: () => {
      const g = new THREE.IcosahedronGeometry(R, type === 'gas' ? 24 : 44), a = g.attributes.position, cl = new Float32Array(a.count * 3), tint = hash2(seed, 9);
      for (let i = 0; i < a.count; i++) {
        _a.fromBufferAttribute(a, i).normalize(); const h = raw(_a), e = h - sea, pole = Math.abs(_a.y) > 0.93;
        if (type === 'gas') { const q = 0.5 + 0.5 * Math.sin(_a.y * 13 + seed + 1.5 * Math.sin(_a.y * 31 + _a.x * 2)); c.setHSL(0.06 + tint * 0.08 + (seed % 3 === 0 ? 0.5 : 0), 0.45, 0.3 + 0.35 * q); }
        else if (type === 'earth' || type === 'ocean') { if (e < 0) c.setRGB(0.03, 0.12 + 0.006 * Math.max(e, -10), 0.3 + 0.008 * Math.max(e, -10)); else if (e > 8.5 || pole) c.setRGB(0.9, 0.92, 0.95); else if (e > 5) c.setRGB(0.36, 0.3, 0.25); else c.setRGB(0.12 + 0.03 * e, 0.3 - 0.01 * e, 0.1); }
        else if (type === 'lava') { if (e < 0) c.setRGB(1, 0.32 + 0.02 * Math.max(e, -8), 0.03); else c.setRGB(0.1 + 0.008 * e, 0.075, 0.07); }
        else if (type === 'ice') c.setRGB(0.62 + 0.012 * h, 0.76 + 0.008 * h, 0.9);
        else if (type === 'venus') c.setRGB(0.8 + 0.01 * h, 0.62 + 0.01 * h, 0.3);
        else if (tint < 0.45) c.setRGB(0.5 + 0.012 * h, 0.27 + 0.01 * h, 0.17);       // rusty rock
        else c.setRGB(0.36 + 0.012 * h, 0.35 + 0.012 * h, 0.34 + 0.012 * h);            // grey rock
        if (type !== 'gas') { const n = 0.86 + 0.28 * hash2(_a.x * 91.7 + _a.z * 13.1, _a.y * 57.3 + seed); c.multiplyScalar(n); }   // fine surface mottling
        cl.set([c.r, c.g, c.b], i * 3); _a.multiplyScalar(R + Math.max(e, 0) * amp); a.setXYZ(i, _a.x, _a.y, _a.z);
      }
      g.setAttribute('color', new THREE.BufferAttribute(cl, 3)); g.computeVertexNormals();
      if (type === 'gas') { const nn = g.attributes.normal; for (let i = 0; i < a.count; i++) { _a.fromBufferAttribute(a, i).normalize(); nn.setXYZ(i, _a.x, _a.y, _a.z); } }
      let hs = null; for (const o of objs) if (o.kind === 'star' && (!hs || o.pos.distanceToSquared(centre) < hs.pos.distanceToSquared(centre))) hs = o;
      const uSun = { value: hs.pos.clone().sub(centre).normalize() }, VS = `varying vec3 vP, vN, vV; void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`;
      const m = new THREE.Mesh(g, type === 'gas' ? new THREE.ShaderMaterial({ fog: false, uniforms: { uT, uSun, uA: { value: c.setHSL(0.06 + tint * 0.08 + (seed % 3 === 0 ? 0.5 : 0), 0.5, 0.62).clone() }, uB: { value: c.setHSL(0.04 + tint * 0.08 + (seed % 3 === 0 ? 0.52 : 0), 0.55, 0.3).clone() }, uS: { value: seed } }, vertexShader: VS,
        fragmentShader: NOISE + `uniform float uT, uS; uniform vec3 uSun, uA, uB; varying vec3 vP, vN, vV;
          void main(){ vec3 q = vP + uS; float turb = fbm(vec3(vP.x * 3.0 + uT * 0.02, vP.y * 9.0, vP.z * 3.0) + uS) - 0.5;
            float band = sin((vP.y + 0.16 * turb) * 17.0 + uS) * 0.5 + 0.5; band = mix(band, fbm(q * vec3(2.0, 14.0, 2.0)), 0.35);
            float storm = smoothstep(0.72, 0.8, fbm(q * vec3(5.0, 9.0, 5.0) + 4.0));
            vec3 colr = mix(uB, uA, band) * (0.85 + 0.5 * turb) + storm * vec3(0.25, 0.12, 0.05);
            float lit = 0.06 + 0.94 * smoothstep(-0.15, 0.7, dot(normalize(vN), uSun)); gl_FragColor = vec4(colr * lit, 1.0); }` })
        : new THREE.MeshStandardMaterial({ vertexColors: true, roughness: type === 'ice' ? 0.45 : 0.9, metalness: 0.03, emissive: type === 'lava' ? 0x551800 : 0 })); m.position.copy(centre); w.group.add(m);
      if (['earth', 'ocean', 'venus'].includes(type)) {                  // drifting cloud deck
        const cm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03 + 10 * amp, 64, 40), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, uniforms: { uT, uSun, uS: { value: seed }, uC: { value: type === 'venus' ? 0.25 : 0.52 }, uTint: { value: new THREE.Color(type === 'venus' ? 0xf0d8a0 : 0xffffff) } }, vertexShader: VS,
          fragmentShader: NOISE + `uniform float uT, uS, uC; uniform vec3 uSun, uTint; varying vec3 vP, vN, vV;
            void main(){ vec3 q = vP * 3.2 + uS + vec3(uT * 0.012, 0.0, 0.0); float d = fbm(q + 0.8 * fbm(q * 2.1)); float a = smoothstep(uC, uC + 0.2, d);
              float lit = 0.08 + 0.92 * smoothstep(-0.1, 0.6, dot(normalize(vN), uSun)); gl_FragColor = vec4(uTint * lit, a * 0.92); }` })); cm.position.copy(centre); w.group.add(cm); }
      const atm = new THREE.Mesh(new THREE.SphereGeometry(R * 1.07 + 12 * amp, 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, uniforms: { uSun, uCol: { value: new THREE.Color(atmCol) }, uOp: { value: atmOp } }, vertexShader: VS,
        fragmentShader: `uniform vec3 uSun, uCol; uniform float uOp; varying vec3 vP, vN, vV;
          void main(){ float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), rim = pow(1.0 - mu, 2.2) * smoothstep(0.0, 0.25, mu);
            float lit = 0.1 + 0.9 * smoothstep(-0.3, 0.5, dot(normalize(vN), uSun)); gl_FragColor = vec4(uCol * lit, rim * uOp * 7.0); }` })); atm.position.copy(centre); w.group.add(atm);
      if (name === 'Saturn') { const rg = new THREE.Mesh(new THREE.RingGeometry(R * 1.35, R * 2.3, 96, 4), new THREE.MeshBasicMaterial({ color: 0xd8c8a0, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })); rg.position.copy(centre); rg.rotation.x = Math.PI / 2 - 0.4; w.group.add(rg); }
    } });
    return bd;
  };
  const lbd = pos => { const d = pos.length() / PC; return { l: (Math.atan2(-pos.z, pos.x) * 180 / Math.PI + 360) % 360, b: d > 1e-6 ? Math.asin(clamp(pos.y / (d * PC), -1, 1)) * 180 / Math.PI : 0, d }; };
  // star surfaces: animated convection cells (3D cellular noise), limb darkening, lumpy outline for supergiants
  const uT = { value: 0 }, NOISE = `
    vec3 h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
    float vn(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(mix(mix(h3(i).x, h3(i + vec3(1,0,0)).x, f.x), mix(h3(i + vec3(0,1,0)).x, h3(i + vec3(1,1,0)).x, f.x), f.y),
                 mix(mix(h3(i + vec3(0,0,1)).x, h3(i + vec3(1,0,1)).x, f.x), mix(h3(i + vec3(0,1,1)).x, h3(i + vec3(1,1,1)).x, f.x), f.y), f.z); }
    vec2 cell(vec3 p, float t){ vec3 i = floor(p), f = fract(p); float a = 9.0, b = 9.0;
      for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 g = vec3(x, y, z), o = h3(i + g);
        o = 0.5 + 0.42 * sin(t + 6.2831 * o); float d = length(g + o - f); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
      return vec2(a, b); }
    float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * vn(p); p = p.yzx * 2.03 + vec3(17.1, 3.7, 9.2); a *= 0.5; } return s; }`;
  const starMat = (col, cells, contrast, speed, lump) => new THREE.ShaderMaterial({ fog: false,
    uniforms: { uT, uCol: { value: new THREE.Color(col) }, uCells: { value: cells }, uK: { value: contrast }, uSp: { value: speed }, uLump: { value: lump }, uSoft: { value: lump > 0 ? 0.6 : 0.12 } },
    vertexShader: NOISE + `uniform float uT, uSp, uLump; varying vec3 vP, vN, vV;
      void main(){ vP = normalize(position); float d = uLump * (fbm(vP * 1.3 + uT * uSp * 0.2) * 2.0 - 1.0);
        vec4 mv = modelViewMatrix * vec4(position * (1.0 + d), 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: NOISE + `uniform float uT, uSp, uCells, uK, uSoft; uniform vec3 uCol; varying vec3 vP, vN, vV;
      void main(){ float t = uT * uSp;
        vec3 wq = vec3(fbm(vP * uCells * 0.5 + t * 0.25), fbm(vP * uCells * 0.5 + 7.0 - t * 0.2), fbm(vP * uCells * 0.5 + 13.0 + t * 0.15)) - 0.5;   // slow churning warp
        vec3 q = vP * uCells + 1.6 * wq; vec2 c = cell(q, t);
        float lanes = smoothstep(0.02, 0.45, c.y - c.x), gran = lanes * (1.0 - 0.55 * c.x * c.x);                  // bright cell centres, dark sinking lanes
        vec2 c2 = cell(q * 3.3 + 5.0, t * 2.3); gran *= 0.72 + 0.28 * smoothstep(0.0, 0.4, c2.y - c2.x);          // fine granulation inside the cells
        float plume = smoothstep(0.25, 0.8, fbm(vP * uCells * 0.9 + 2.0 * wq + vec3(0.0, t * 0.3, 0.0)));          // smooth billowing plumes
        gran = mix(gran, 0.25 + 0.9 * plume, uSoft);
        float big = fbm(vP * 1.4 + t * 0.1);                                                                      // giant hot / cool patches
        float T = clamp(mix(0.8, gran, uK) * (0.55 + 0.9 * big), 0.0, 1.0);
        float spot = smoothstep(0.34, 0.26, fbm(vP * 2.3 + 31.0 - t * 0.04)); T *= 1.0 - 0.6 * spot * uK;          // dark spots
        float mu = clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), limb = 0.25 + 0.75 * pow(mu, 0.6);
        vec3 cool = uCol * vec3(0.5, 0.24, 0.14), mid = uCol, hot = uCol * vec3(1.12, 1.08, 0.96) + vec3(0.1, 0.07, 0.02);
        vec3 colr = (T < 0.55 ? mix(cool, mid, T / 0.55) : mix(mid, hot, (T - 0.55) / 0.45)) * limb * 1.05;
        colr += uCol * vec3(1.0, 0.55, 0.35) * 0.35 * pow(1.0 - mu, 4.0);                                         // warm chromosphere rim
        gl_FragColor = vec4(colr, 1.0); }` });
  const starBall = (pos, R, col, big) => {
    c.set(col); const red = c.r > 0.9 && c.b < 0.45, sg = big || (red && R >= 90);
    const m = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), starMat(col, sg ? 4.2 : red ? 8 : 18, sg ? 0.95 : 0.75, sg ? 0.2 : 0.5, sg ? 0.07 : 0)); m.position.copy(pos); w.group.add(m); bodies.push({ pos, R: R * (sg ? 1.06 : 1) });
    for (const [k, op] of [[2.9, 0.28], [8, 0.07]]) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color: c.clone().lerp(new THREE.Color(0xffffff), 0.2), transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.setScalar(R * k); gl.position.copy(pos); w.group.add(gl); }
  };
  const orbit = (pos, r, ang, y = 0) => V().set(Math.cos(ang) * r, y, Math.sin(ang) * r).add(pos);
  const gp = [], gc = [];
  [...STARS, ...HOLES].forEach(([name, l, b, d, kind, colr, extra], si) => {
    const pos = gal(l, b, d, V()); if (name === 'Sol') pos.set(0, 0, 0);
    const o = { name, pos, rad: 900, desc: '', kind, l, b, d, seen: false }; objs.push(o); c.set(colr);
    if (kind === 'star') {
      starBall(pos, name === 'Sol' ? 45 : ['Betelgeuse', 'Antares'].includes(name) ? 240 : 90, colr, ['Betelgeuse', 'Antares'].includes(name)); c.set(colr);
      for (let j = 0; j < 3; j++) { gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b); }
      if (name === 'Sol') {
        o.mark = o.sys = true; o.desc = 'Home system: Mercury, Venus, Earth, Mars, Jupiter (Europa), Saturn (Titan). Sizes and orbits not to scale.';
        planet(orbit(pos, 300, 4.4), 40, 21, 'rocky', 'Mercury', 'Sol'); planet(orbit(pos, 480, 5.6), 85, 22, 'venus', 'Venus', 'Sol'); planet(orbit(pos, 760, 0.9), 150, 1, 'earth', 'Earth', 'Sol');
        planet(orbit(pos, 1050, 2.0), 70, 2.2, 'rocky', 'Mars', 'Sol'); const ju = orbit(pos, 1700, 1.5), sa = orbit(pos, 2500, 0.2);
        planet(ju, 280, 25, 'gas', 'Jupiter', 'Sol'); planet(orbit(ju, 440, 1.0, 40), 34, 26, 'ice', 'Europa', 'Jupiter'); planet(sa, 230, 27, 'gas', 'Saturn', 'Sol'); planet(orbit(sa, 620, 4.0, 80), 48, 28, 'venus', 'Titan', 'Saturn');
      } else { o.desc = 'Bright star. No planets placed here.'; o.fam = true; }
    } else if (kind === 'hole') {
      const m = new THREE.Mesh(new THREE.SphereGeometry(60, 32, 20), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })); m.position.copy(pos); w.group.add(m); bodies.push({ pos, R: 60 });
      const ring = new THREE.Mesh(new THREE.RingGeometry(70, 340, 128, 24), new THREE.ShaderMaterial({ transparent: true, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false, fog: false, uniforms: { uT, uCol: { value: c.clone() } },
        vertexShader: `varying vec2 vQ; void main(){ vQ = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: NOISE + `uniform float uT; uniform vec3 uCol; varying vec2 vQ;
          void main(){ float r = length(vQ), a = atan(vQ.y, vQ.x), u = (r - 70.0) / 270.0, w = a + uT * 60.0 / r;      // inner gas orbits faster
            float s = vn(vec3(cos(w) * 3.0, sin(w) * 3.0, r * 0.045)) * 0.6 + vn(vec3(cos(w) * 9.0, sin(w) * 9.0, r * 0.16)) * 0.4;
            float I = smoothstep(0.0, 0.07, u) * pow(1.0 - u, 1.6) * (0.35 + 1.3 * s * s) * (1.0 + 0.55 * sin(a));     // Doppler-brightened side
            vec3 colr = mix(vec3(1.0, 0.97, 0.92), uCol, smoothstep(0.0, 0.5, u)) * I * 1.6; gl_FragColor = vec4(colr, clamp(I, 0.0, 1.0)); }` }));
      ring.position.copy(pos); ring.rotation.x = Math.PI / 2 - 0.25; w.group.add(ring); o.ring = ring; gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b);
      o.desc = extra || 'Compact object with an accretion disc. Do not touch the horizon.'; o.mark = o.hole = true;
    } else {
      const cp = [], cc = []; for (let j = 0; j < 900; j++) { _a.set(gauss(), gauss(), gauss()).multiplyScalar(260 * Math.pow(rnd(), 1.5)).add(pos); cp.push(_a.x, _a.y, _a.z); const q = c.clone().offsetHSL(rnd(-0.03, 0.03), 0, rnd(-0.25, 0.1)); cc.push(q.r, q.g, q.b); }
      ptsOf(cp, cc, 26, 0.9, true); gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b); o.desc = 'Star cluster.';
    }
  });
  // exoplanet host systems. Stars nearer than 60 pc would overlap Sol at 10 units/pc, so they are drawn further out along their true direction.
  { const near = SYSTEMS.filter(q => q[3] < 60).sort((q, r) => q[3] - r[3]);
    [...SYSTEMS.filter(q => q[3] >= 60), ...near].forEach(([name, l, b, d, colr, pls], si) => {
      const k = near.findIndex(q => q[0] === name), dd = k < 0 ? d : 110 + 16 * k, pos = gal(l, b, dd, V());
      for (let it = 0; it < 30 && objs.some(o => o.kind !== 'nebula' && o.kind !== 'cloud' && o.pos.distanceTo(pos) < 1700); it++) pos.multiplyScalar(1 + 160 / pos.length());
      objs.push({ name, pos, rad: 900, kind: 'star', l, b, d, seen: false, mark: true, sys: true, desc: `Exoplanet host${k < 0 ? '' : ' (drawn farther out than its true distance)'}: ${pls.map(q => q[0]).join(', ')}.` });
      starBall(pos, colr === 0x99ccff ? 14 : 36, colr); c.set(colr); for (let j = 0; j < 3; j++) { gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b); }
      pls.forEach(([pn, type], j) => planet(orbit(pos, 330 + 300 * j + (type === 'gas' ? 120 : 0), si * 1.7 + j * 2.4, 30 * Math.sin(si + j)), type === 'gas' ? 150 : 70 + 22 * ((si + j) % 3), 30 + si * 3 + j, type, pn, name));
    }); }
  // famous stars; those nearer than 60 pc are drawn farther out along their true direction, as for the nearby exoplanet hosts
  { const near = FAMOUS.filter(q => q[3] < 60).sort((q, r) => q[3] - r[3]);
    for (const [name, l, b, d, colr, desc] of [...FAMOUS.filter(q => q[3] >= 60), ...near]) {
      const k = near.findIndex(q => q[0] === name), pos = gal(l, b, k < 0 ? d : 120 + 14 * k, V());
      for (let it = 0; it < 40 && objs.some(o => o.kind !== 'nebula' && o.kind !== 'cloud' && o.pos.distanceTo(pos) < 1500); it++) pos.multiplyScalar(1 + 150 / pos.length());
      objs.push({ name, pos, rad: 900, kind: 'star', l, b, d, seen: false, fam: true, desc: desc + (k < 0 ? '' : ' Drawn farther out than its true distance.') });
      starBall(pos, k < 0 ? (colr === 0xff6040 ? 200 : 100) : 45, colr, colr === 0xff6040 && k < 0); c.set(colr); for (let j = 0; j < 3; j++) { gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b); }
    } }
  // clusters, OB associations, bright Orion stars and satellite galaxies
  { const cp = [], cc = [], bp = [], bc = [], fp = [], fc = [];
    for (const [name, l, b, d, type, xd] of CLUSTERS) {
      const pos = gal(l, b, d, V()), T = { open: [420, 110, 0xbfd8ff, 'Open cluster.'], glob: [1500, 260, 0xffe2a8, 'Globular cluster in the halo.'], assoc: [520, 420, 0x9fc0ff, 'OB association: loose group of hot young stars.'], mg: [46, Math.max(90, d * 4), 0xffe0b8, 'Young moving group: stars born together and still drifting through space side by side.'], ostar: [1, 1, 0xaaccff, 'Blue supergiant in Orion.'], dwarf: [9000, d * 0.045 * PC, 0xdde4ff, 'Satellite galaxy of the Milky Way.'] }[type];
      objs.push({ name, pos, rad: type === 'dwarf' ? T[1] : type === 'mg' ? 350 : 700, desc: xd ? T[3] + ' ' + xd : T[3], kind: type === 'ostar' ? 'ostar' : 'cluster', l, b, d, seen: false, mark: true }); c.set(T[2]);
      if (type === 'ostar') { for (const [k, op] of [[90, 0.9], [300, 0.12]]) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color: T[2], transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.setScalar(k); gl.position.copy(pos); w.group.add(gl); } }
      const far = type === 'dwarf';
      for (let j = 0; j < T[0]; j++) {
        const r = T[1] * (type === 'glob' ? Math.pow(rnd(), 2.2) * 1.6 : Math.pow(rnd(), 0.8)); _a.set(gauss(), gauss() * (type === 'assoc' ? 0.6 : 1), gauss()).multiplyScalar(r * 0.7).add(pos);
        const q = c.clone().offsetHSL(rnd(-0.04, 0.04), 0, rnd(-0.3, 0.1)); if (type !== 'glob' && rnd() < 0.08) q.setHSL(0.05, 0.9, 0.6);
        if (far) { fp.push(_a.x, _a.y, _a.z); fc.push(q.r, q.g, q.b); } else if (rnd() < 0.12) { bp.push(_a.x, _a.y, _a.z); fc.length; bc.push(q.r, q.g, q.b); } else { cp.push(_a.x, _a.y, _a.z); cc.push(q.r, q.g, q.b); }
      }
      gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b);
    }
    ptsOf(cp, cc, 16, 0.9, true); ptsOf(bp, bc, 3.2, 1, false); ptsOf(fp, fc, 1.8, 0.8, false); }
  // ---- extended catalogue: supernova remnants, pulsars, molecular clouds, bubbles, Local Group and nearby galaxies
  const gals = [], spinners = [], addO = (name, pos, rad, desc, kind, extra) => { const o = { name, pos, rad, desc, kind, seen: false, ...lbd(pos), ...extra }; objs.push(o); return o; };
  const exempt = m => { PM.pop(); return m; };          // not dimmed with distance from the Galactic Centre
  { const sp = [], sc = [];                              // supernova remnants: filamentary shells
    for (const [name, l, b, d, r, desc] of SNRS) { const pos = gal(l, b, d, V()), R = Math.max(r, 8) * PC, k1 = rnd(3, 7), k2 = rnd(3, 7), ph = rnd(TAU);
      addO(name, pos, Math.max(R * 1.6, 500), 'Supernova remnant. ' + desc, 'snr');
      for (let i = 0; i < 1400; i++) { _a.set(gauss(), gauss(), gauss()).normalize(); const f = Math.sin(_a.x * k1 + ph) * Math.sin(_a.y * k2 + _a.z * k1);
        if (Math.abs(f) > 0.5 && rnd() < 0.8) { i--; _a.set(gauss(), gauss(), gauss()).normalize(); }        // points bunch along filaments
        _b.copy(_a).multiplyScalar(R * (1 + gauss() * 0.05)).add(pos); c.setHSL(f > 0 ? rnd(0.97, 1.02) % 1 : rnd(0.47, 0.55), 0.85, rnd(0.4, 0.65)); sp.push(_b.x, _b.y, _b.z); sc.push(c.r, c.g, c.b); }
      gp.push(pos.x, pos.y, pos.z); gc.push(1, 0.5, 0.45); }
    ptsOf(sp, sc, 7, 0.7, true); }
  { const beamG = new THREE.ConeGeometry(4, 150, 12, 1, true); beamG.translate(0, -75, 0); const cone2 = beamG.clone().rotateX(Math.PI); // pulsars, magnetars, X-ray binaries
    for (const [name, l, b, d, type, desc] of X_COMPACT) { const pos = gal(l, b, d, V()), colr = { psr: 0xa8e8ff, mag: 0xff8cf0, xrb: 0xffc890 }[type];
      addO(name, pos, 700, { psr: 'Pulsar. ', mag: 'Magnetar. ', xrb: 'X-ray binary. ' }[type] + desc, 'psr');
      for (const [k, op] of [[50, 1], [260, 0.16]]) { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color: colr, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.setScalar(k); gl.position.copy(pos); w.group.add(gl); }
      if (type !== 'xrb') { const g = new THREE.Group(), bm = new THREE.MeshBasicMaterial({ color: colr, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
        const a = new THREE.Group(); a.add(new THREE.Mesh(beamG, bm), new THREE.Mesh(cone2, bm)); a.rotation.z = 1.0; g.add(a); g.position.copy(pos); g.rotation.x = rnd(-0.5, 0.5); w.group.add(g); spinners.push([g, type === 'mag' ? 1.2 : rnd(4, 9)]); }
      gp.push(pos.x, pos.y, pos.z); gc.push(0.6, 0.9, 1); } }
  { const mp = [], mc = [], ep = [], ec = [];           // molecular clouds: dark clumpy dust with a few embedded young stars
    for (const [name, l, b, d, r, desc] of MCLOUDS) { const pos = gal(l, b, d, V()), R = r * PC; addO(name, pos, Math.max(R * 1.3, 500), 'Molecular cloud. ' + desc, 'mcloud');
      const ax = V().set(gauss(), gauss() * 0.3, gauss()).normalize();
      for (let i = 0; i < 90; i++) { _b.set(gauss(), gauss(), gauss()).multiplyScalar(R * 0.3).addScaledVector(ax, gauss() * R * 0.6).add(pos); const g = rnd(0.02, 0.07); mp.push(_b.x, _b.y, _b.z); mc.push(g * 1.5, g * 1.1, g);
        if (i % 9 === 0) { ep.push(_b.x, _b.y, _b.z); c.setHSL(rnd(0.0, 0.08), 0.9, 0.6); ec.push(c.r, c.g, c.b); } } }
    ptsOf(mp, mc, 260, 0.4, true, THREE.NormalBlending, -1); ptsOf(ep, ec, 14, 0.8, true); }
  const ovX = w.group.children.length;
  for (const [name, l, b, d, r, desc, fill, hue] of BUBBLES) {                                           // bubbles, shells, high-velocity clouds
    const pos = gal(l, b, d, V()), R = r * PC, bp = [], bc = []; addO(name, pos, Math.max(R * (fill ? 0.8 : 1.1), 500), desc, 'bubble');
    for (let i = 0; i < (fill ? 500 : 900); i++) { _a.set(gauss(), gauss() * (name.includes('Molecular Zone') || name.includes('Stellar Disc') ? 0.15 : 1), gauss()); if (!fill) _a.normalize().multiplyScalar(1 + gauss() * 0.06); else _a.multiplyScalar(0.45);
      _b.copy(_a).multiplyScalar(R).add(pos); c.setHSL(hue + rnd(-0.03, 0.03), 0.75, rnd(0.3, 0.55)); bp.push(_b.x, _b.y, _b.z); bc.push(c.r, c.g, c.b); }
    ptsOf(bp, bc, R * (fill ? 0.5 : 0.35), fill ? 0.06 : 0.035, true, THREE.AdditiveBlending, -3); }
  { const sgr = objs.find(o => o.name === 'Sagittarius A*');                                              // S-star orbits around Sagittarius A* and the Radio Arc filaments
    if (sgr) { const lm = new THREE.LineBasicMaterial({ color: 0x9fd0ff, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      for (let k = 0; k < 9; k++) { const a = rnd(450, 1300), e = rnd(0.3, 0.9), n = V().set(gauss(), gauss(), gauss()).normalize(), u = V().crossVectors(n, Y).normalize(), v = V().crossVectors(n, u), pts = [];
        for (let i = 0; i <= 80; i++) { const th = i / 80 * TAU, rr = a * (1 - e * e) / (1 + e * Math.cos(th)); pts.push(sgr.pos.clone().addScaledVector(u, rr * Math.cos(th)).addScaledVector(v, rr * Math.sin(th))); }
        const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm); ln.frustumCulled = false; w.group.add(ln);
        const st = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color: 0xbfdcff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); st.scale.setScalar(45); st.position.copy(pts[40]); w.group.add(st); }
      const arc = gal(0.18, -0.05, 8200, V()), fm = new THREE.LineBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
      for (let k = 0; k < 14; k++) { const o2 = arc.clone().add(V().set(gauss() * 40, 0, gauss() * 40)), pts = []; for (let i = 0; i <= 12; i++) pts.push(o2.clone().add(V().set(Math.sin(i * 0.3 + k) * 6, (i / 12 - 0.5) * 400, 0))); const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), fm); ln.frustumCulled = false; w.group.add(ln); }
      addO('Radio Arc filaments', arc, 500, 'Bundle of magnetised radio filaments standing perpendicular to the galactic plane.', 'bubble'); } }
  { const ex = w.group.children.slice(ovX); overlays.push(...ex); for (const o of ex) o.userData.ov = true; }
  // ---- solar neighbourhood: the Local Bubble as an irregular cavity with its tunnels and chimney, local interstellar clouds, nearby stars
  { const tun = LB_TUNNELS.map(([name, l, b, len, wd, desc]) => ({ name, len, wd: wd * Math.PI / 180, desc, dir: gal(l, b, 0.1, V()).normalize() })), gc0 = gal(340, 0, 0.1, V()).normalize();
    const lbR = dir => { let r = (95 - 28 * dir.dot(gc0)) * (1 + 0.1 * Math.sin(dir.x * 7 + 1) * Math.sin(dir.z * 6 + dir.y * 5));        // nearer wall toward Sco-Cen, lumpy
      for (const t of tun) { const k = Math.exp(-Math.pow(Math.acos(clamp(dir.dot(t.dir), -1, 1)) / t.wd, 4)); r += Math.max(0, t.len - r) * k; } return r; };
    const sp = [], sc = [], dp = [], dc = [];
    for (let i = 0; i < 11000; i++) { _a.set(gauss(), gauss(), gauss()).normalize(); const r = lbR(_a) * PC;
      _b.copy(_a).multiplyScalar(r * (1 + gauss() * 0.025)); sp.push(_b.x, _b.y, _b.z); c.setHSL(rnd(0.62, 0.72), 0.7, rnd(0.25, 0.5)); sc.push(c.r, c.g, c.b);
      if (i % 4 === 0) { _b.copy(_a).multiplyScalar(r * rnd(1.08, 1.3)); dp.push(_b.x, _b.y, _b.z); const g = rnd(0.03, 0.08); dc.push(g * 1.5, g * 1.15, g); } }
    const s1 = ptsOf(sp, sc, 30, 0.2, true, THREE.AdditiveBlending, -3), s2 = ptsOf(dp, dc, 190, 0.22, true, THREE.NormalBlending, -4); overlays.push(s1, s2);
    { const lm = new THREE.LineBasicMaterial({ color: 0xa890ff, transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), ribs = [];        // contour ribs so the cavity's shape reads
      const sph = (th, ph) => { _a.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)); return _a.clone().multiplyScalar(lbR(_a) * PC); };
      for (let k = 1; k < 12; k++) { const pts = []; for (let i = 0; i <= 180; i++) pts.push(sph(k / 12 * Math.PI, i / 180 * TAU)); ribs.push(pts); }
      for (let k = 0; k < 16; k++) { const pts = []; for (let i = 0; i <= 120; i++) pts.push(sph(i / 120 * Math.PI, k / 16 * TAU)); ribs.push(pts); }
      for (const pts of ribs) { const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm); ln.frustumCulled = false; ln.userData.lb = true; w.group.add(ln); overlays.push(ln); } }
    for (const t of tun) { const pos = t.dir.clone().multiplyScalar(t.len * 0.7 * PC); objs.push({ name: t.name, pos, rad: 500, desc: t.desc, kind: 'bubble', seen: false, ...lbd(pos) });
      const lp = [], lc = []; for (let i = 0; i < 260; i++) { const u = rnd(0.25, 1); _b.copy(t.dir).multiplyScalar(u * t.len * PC); _b.x += gauss() * 60; _b.y += gauss() * 60; _b.z += gauss() * 60; lp.push(_b.x, _b.y, _b.z); c.setHSL(0.55, 0.8, 0.5); lc.push(c.r, c.g, c.b); }
      overlays.push(ptsOf(lp, lc, 14, 0.12, true, THREE.AdditiveBlending, -3)); }
    const wall = (name, l, b, desc) => { const pos = gal(l, b, 1, V()); pos.multiplyScalar(lbR(pos.clone().normalize())); objs.push({ name, pos, rad: 400, desc, kind: 'bubble', seen: false, ...lbd(pos) }); };
    wall('Local Bubble wall (Sco-Cen side)', 340, 5, 'Nearest part of the Local Bubble wall, where it meets the Loop I superbubble. The bubble is a cavity of hot, thin gas about 300 pc across, blown by some 15 supernovae over the last 14 million years; nearly all nearby star-forming clouds lie on its surface.');
    wall('Local Bubble wall (Taurus side)', 172, -15, 'Wall of the Local Bubble toward the Taurus clouds, which sit on its surface.');
    const fp2 = [], fc2 = [];
    for (const [name, l, b, d, r, hue, desc] of [['Local Interstellar Cloud (Local Fluff)', 30, 15, 9, 9, 0.08, 'Warm, partly ionised cloud about 10 pc across that the Sun has been crossing for tens of thousands of years. Drawn enlarged.'],
      ['G-Cloud', 315, 0, 22, 8, 0.12, 'Neighbouring cloud that holds Alpha Centauri; the Sun is heading into it. Drawn enlarged.'], ['Local Leo Cold Cloud', 221, 45, 30, 4, 0.58, 'Very cold, thin sheet of gas inside the hot Local Bubble. Drawn enlarged.']]) {
      const pos = gal(l, b, d, V()); objs.push({ name, pos, rad: 150, desc, kind: 'bubble', seen: false, ...lbd(pos) });
      for (let i = 0; i < 220; i++) { _b.set(gauss(), gauss() * 0.5, gauss()).multiplyScalar(r * PC * 0.5).add(pos); c.setHSL(hue + rnd(-0.02, 0.02), 0.6, rnd(0.3, 0.5)); fp2.push(_b.x, _b.y, _b.z); fc2.push(c.r, c.g, c.b); } }
    overlays.push(ptsOf(fp2, fc2, 28, 0.07, true, THREE.AdditiveBlending, -3)); }
  for (const [name, l, b, d, colr, desc] of X_STARS) {                     // stars nearer than 60 pc are spread over a shell beyond the Sol system, in their true directions and order
    if (objs.some(o => o.name === name || name.startsWith(o.name + ' '))) continue;
    const pos = gal(l, b, d < 60 ? 100 + d * 1.5 : d, V());
    for (let it = 0; it < 40 && objs.some(o => o.kind === 'star' && o.pos.distanceTo(pos) < 260); it++) pos.multiplyScalar(1 + 80 / pos.length());
    objs.push({ name, pos, rad: 220, kind: 'star', l, b, d, seen: false, fam: true, desc: desc + (d < 60 ? ' Drawn farther out than its true distance.' : '') });
    starBall(pos, d < 60 ? 14 : 30, colr, false); c.set(colr); gp.push(pos.x, pos.y, pos.z); gc.push(c.r, c.g, c.b); }
  // galaxies: Milky Way satellites, the Local Group and nearby groups out to the Virgo Cluster (positions real, shapes procedural)
  { const INCL = { 'Andromeda': 77, 'Triangulum': 54, 'Sombrero': 84, 'NGC 4945': 80, 'NGC 55': 82, 'NGC 253': 78, 'Cigar': 80, 'M101': 18, 'M74': 15, 'M51': 22, 'M83': 24, 'NGC 6946': 30, 'M100': 30, 'IC 342': 25, 'NGC 3109': 80 };
    X_GALAXIES.forEach(([name, l, b, d, type, rk, desc], gi) => {
      const pos = gal(l, b, d, V()), R = rk * 1000 * PC, los = pos.clone().normalize(), h = k => { const q = Math.sin(gi * 127.1 + k * 311.7) * 43758.5453; return q - Math.floor(q); };
      let inc = Math.acos(h(1)); for (const k in INCL) if (name.includes(k)) inc = INCL[k] * Math.PI / 180;
      const perp = V().set(h(2) - 0.5, h(3) - 0.5, h(4) - 0.5).cross(los).normalize(), n = los.clone().multiplyScalar(Math.cos(inc)).addScaledVector(perp, Math.sin(inc)), e1 = V().crossVectors(n, los.clone().add(perp)).normalize(), e2 = V().crossVectors(n, e1);
      const N = { S: 9000, E: 6000, I: 3500, d: 1500 }[type] * (rk > 20 ? 3 : 1), P2 = [], C2 = [], pitch = Math.tan((14 + 10 * h(5)) * Math.PI / 180), arms = h(6) < 0.7 ? 2 : 3;
      for (let i = 0; i < N; i++) {
        if (type === 'S') { const u = rnd();
          if (u < 0.16) { _b.set(0, 0, 0).addScaledVector(e1, gauss() * R * 0.09).addScaledVector(e2, gauss() * R * 0.09).addScaledVector(n, gauss() * R * 0.06); c.setHSL(rnd(0.08, 0.13), 0.7, rnd(0.45, 0.7)); }
          else { const r = Math.min(-Math.log(rnd() + 1e-6) * R * 0.27 + R * 0.05, R * 1.25), th = u < 0.45 ? rnd(TAU) : Math.floor(rnd() * arms) * TAU / arms + Math.log(r / (R * 0.06)) / pitch + gauss() * 0.28;
            _b.set(0, 0, 0).addScaledVector(e1, r * Math.cos(th)).addScaledVector(e2, r * Math.sin(th)).addScaledVector(n, gauss() * R * 0.015);
            if (u < 0.45) c.setHSL(rnd(0.09, 0.15), 0.4, rnd(0.3, 0.5)); else if (rnd() < 0.07) c.setHSL(0.93, 0.9, 0.6); else c.setHSL(rnd(0.58, 0.64), 0.6, rnd(0.45, 0.75)); } }
        else if (type === 'E') { _b.set(0, 0, 0).addScaledVector(e1, gauss() * R * 0.3).addScaledVector(e2, gauss() * R * 0.3).addScaledVector(n, gauss() * R * 0.22).multiplyScalar(Math.pow(rnd(), 1.5) * 1.6); c.setHSL(rnd(0.07, 0.12), 0.65, rnd(0.4, 0.7)); }
        else { _b.set(0, 0, 0).addScaledVector(e1, gauss() * R * 0.42).addScaledVector(e2, gauss() * R * (type === 'I' ? 0.25 : 0.36)).addScaledVector(n, gauss() * R * 0.2);
          if (type === 'I') c.setHSL(rnd() < 0.1 ? 0.93 : rnd(0.57, 0.64), 0.6, rnd(0.4, 0.7)); else c.setHSL(rnd(0.1, 0.15), 0.35, rnd(0.35, 0.6)); }
        P2.push(_b.x, _b.y, _b.z); C2.push(c.r, c.g, c.b); }
      const pts = exempt(ptsOf(P2, C2, 1.7, 0.5, false)); pts.position.copy(pos);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color: type === 'S' || type === 'I' ? 0xcfd8ff : 0xffdcb0, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.setScalar(R * (type === 'S' ? 1.1 : 1.5)); gl.position.copy(pos); w.group.add(gl);
      gals.push({ pos, R, pts, gl, o: addO(name, pos, R * 1.1, { S: 'Spiral galaxy. ', E: 'Elliptical galaxy. ', I: 'Irregular galaxy. ', d: 'Dwarf galaxy. ' }[type] + desc, 'galaxy', { big: rk >= 8 }) }); });
    const m87 = objs.find(o => o.name === 'M87*');                                                       // the M87 jet
    if (m87) { const jp = [], jc = [], dir = V().set(0.5, 0.7, -0.5).normalize(); for (let i = 0; i < 1500; i++) { const u = Math.pow(rnd(), 1.6), kn = 1 + 0.6 * Math.sin(u * 40); _b.copy(m87.pos).addScaledVector(dir, 150 + u * 9000); _b.x += gauss() * (20 + u * 260); _b.y += gauss() * (20 + u * 260); _b.z += gauss() * (20 + u * 260); jp.push(_b.x, _b.y, _b.z); c.setHSL(0.6, 0.8, 0.45 * kn * (1 - 0.6 * u)); jc.push(c.r, c.g, c.b); }
      exempt(ptsOf(jp, jc, 26, 0.3, true)); m87.desc = 'Supermassive black hole of 6.5 billion solar masses, the first ever imaged. Its jet is 1.5 kpc long.'; } }
  ptsOf(gp, gc, 6, 0.5, false);
  // faint procedural background galaxies, visible once outside the Milky Way
  const bgGal = (() => { const bp = [], bc = []; for (let i = 0; i < 2600; i++) { _a.set(gauss(), gauss(), gauss()).normalize().multiplyScalar(3e8); bp.push(_a.x, _a.y, _a.z); c.setHSL(rnd(0.05, 0.16), 0.5, rnd(0.15, 0.5)); bc.push(c.r, c.g, c.b); } return exempt(ptsOf(bp, bc, 2, 0, false)); })();
  const bulge = [[9000 * PC, 0.22], [4000 * PC, 0.3]].map(([k, op]) => { const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTexture, color: 0xffd9a8, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); gl.scale.set(k, k * 0.62, 1); gl.position.set(R0, 0, 0); gl.userData.op = op; w.group.add(gl); return gl; });
  const sunLight = new THREE.PointLight(0xfff4e0, 3, 0, 0); w.group.add(sunLight);

  let nearBody = null, target = null, list = [];
  const body = p => { let bb = null, bd = 1e30; for (const q of bodies) { const d = p.distanceTo(q.pos) - q.R; if (d < bd) { bd = d; bb = q; } } return bb; };
  w.alt = p => { const q = body(p), d = p.distanceTo(q.pos); if (d > q.R + 400) return d - q.R; return d - q.R - (q.hgt ? q.hgt(_f.copy(p).sub(q.pos).normalize()) : 0); };
  w.up = (p, out) => { const q = body(p), d = p.distanceTo(q.pos); if (q.ground && d < q.R * 3.2) { const k = clamp01((q.R * 3.2 - d) / q.R); return out.copy(p).sub(q.pos).normalize().multiplyScalar(k).addScaledVector(Y, 1 - k).normalize(); } return out.copy(Y); };
  w.wind = (p, out) => {
    out.set(0, 0, 0);
    for (const o of objs) if (o.kind === 'hole') { _a.copy(o.pos).sub(p); const d = _a.length(); if (d < 2500) { out.addScaledVector(_a, 9e4 / (d * d + 2e4) / d); _b.crossVectors(Y, _a).normalize(); out.addScaledVector(_b, 2.2e4 / (d + 150)); } }
    return out;
  };
  w.spawn = () => ({ pos: new THREE.Vector3(-700, 330, 260), fwd: new THREE.Vector3(1, -0.1, -0.2) });
  w.land = p => { const q = body(p); return q.name ? q : null; };
  w.teleport = pl => {
    if (!target) return null; const far = target.kind !== 'star' && target.kind !== 'hole';
    const off = far ? _a.copy(pl.pos).sub(target.pos).normalize().multiplyScalar(target.rad * 0.9) : _a.set(0.3, 1, 0.3).normalize().multiplyScalar(800);
    const pos = target.pos.clone().add(off); return { pos, fwd: target.pos.clone().sub(pos).normalize(), label: target.name };
  };
  const marks = objs.filter(o => (o.mark || ['cloud', 'cluster'].includes(o.kind)) && !o.sys && !o.hole), syss = objs.filter(o => o.sys), holes = objs.filter(o => o.hole), fams = objs.filter(o => o.fam), every = objs.filter(o => o.mark || o.fam || o.kind === 'cloud' || o.kind === 'cluster');
  w.select = name => (target = objs.find(o => o.name === name) ?? target);
  const galsL = objs.filter(o => o.kind === 'galaxy').sort((a, b) => a.d - b.d), remL = objs.filter(o => o.kind === 'snr' || o.kind === 'psr'), xtra = objs.filter(o => ['galaxy', 'snr', 'psr', 'mcloud', 'bubble'].includes(o.kind));
  let labelMode = 0, ovOn = true, chartZoom = 0, chartSize = 0, dNear = 0;
  w.onKey = code => {
    if (code === 'KeyL') { labelMode = (labelMode + 1) % 3; w.note = ['LABELS: ALL', 'LABELS: TARGET ONLY', 'LABELS: OFF'][labelMode]; }
    if (code === 'KeyO') { ovOn = !ovOn; for (const o of overlays) o.visible = ovOn; w.note = ovOn ? 'OVERLAYS ON: STREAMS, RIDGE LINES, BUBBLES' : 'OVERLAYS OFF'; }
    if (code === 'KeyT' && list.length) target = list[(list.indexOf(target) + 1) % list.length];
    if (code === 'KeyY') target = marks[(marks.indexOf(target) + 1) % marks.length];
    if (code === 'KeyU') target = syss[(syss.indexOf(target) + 1) % syss.length];
    if (code === 'KeyJ') target = fams[(fams.indexOf(target) + 1) % fams.length];
    if (code === 'KeyH') target = holes[(holes.indexOf(target) + 1) % holes.length];
    if (code === 'KeyK') target = galsL[(galsL.indexOf(target) + 1) % galsL.length];
    if (code === 'KeyN') target = remL[(remL.indexOf(target) + 1) % remL.length];
    if (code === 'KeyV') { chartZoom = (chartZoom + 1) % 6; w.note = 'CHART: ' + ['AUTO', '6 KPC AROUND YOU', 'MILKY WAY', 'HALO AND SATELLITES', 'LOCAL GROUP', 'OUT TO THE VIRGO CLUSTER'][chartZoom]; }
    if (code === 'KeyZ') { chartSize = (chartSize + 1) % 3; w.note = 'CHART ' + ['NORMAL', 'LARGE', 'OFF'][chartSize]; }
  };
  w.tick = (dt, t, game) => {
    const p = game.player.pos; for (let i = 0; i < pending.length; i++) if (pending[i].centre.distanceToSquared(p) < 6e8) { pending.splice(i, 1)[0].build(); break; }
    // The real sky panorama is exact near the Sun. Elsewhere inside the disc it is turned so its bulge faces the Galactic Centre from where you are:
    // the sky from any point of the thin disc is a similar band with the bulge toward the centre, which is far closer to reality than stacked points.
    const dGC = Math.hypot(p.x - R0, p.y, p.z), ss = THREE.MathUtils.smoothstep, rGC = Math.hypot(p.x - R0, p.z) / PC;
    const inDisc = (1 - ss(Math.abs(p.y) / PC, 400, 2200)) * ss(rGC, 2500, 5000) * (1 - ss(rGC, 13000, 18000));
    const near = pano ? Math.max(1 - ss(p.length() / PC, 300, 2500), inDisc) : 0;
    if (pano) { pano.position.copy(p); pano.rotation.y = Math.atan2(p.z, R0 - p.x); pano.visible = near > 0.01; pano.material.uniforms.uFade.value = near; }
    const far2 = Math.min(1, (9e4 / dGC) ** 2);
    for (const [m, base] of PM) m.material.opacity = base * far2 * (m.userData.ov ? (face ? 0.3 : 1) * (1 - 0.8 * near) : 1);     // distant swarms would otherwise pile up into white squares
    w.sky.material.uniforms.uStars.value = (1 - near) * (1 - 0.85 * clamp01((dGC - 3e5) / 5e5));
    dNear = dGC; for (const g of gals) { const dd = g.pos.distanceTo(p); dNear = Math.min(dNear, dd); const k = clamp(g.R / dd * 6, 0.05, 0.85); const ins = clamp01(dd / (g.R * 1.3)); g.pts.material.opacity = k * (0.35 + 0.65 * ins); g.gl.material.opacity = 0.3 * k * ins * ins * ins; }
    w.warp = 110 * clamp(dNear / 3e5, 1, 4000);          // warp gets faster in intergalactic space
    bgGal.position.copy(p); bgGal.material.opacity = 0.6 * clamp01((dGC - 5e4) / 3e5);
    for (const g of bulge) g.material.opacity = g.userData.op * (1 - near) * clamp(dGC / 6e4, 0.06, 1) * clamp(8e5 / dGC, 0.1, 1);
    for (const [g, sp] of spinners) g.rotation.y = t * sp;
    discMat.opacity = (face ? 0.62 : 0.32) * clamp01((Math.abs(p.y) - 1500) / (face ? 12000 : 40000)) * clamp(1.5e6 / dGC, 0.25, 1);
    starField.material.opacity = (face ? 0.22 + 0.33 * clamp01(Math.abs(p.y) / 30000) : 0.85) * clamp(4e4 / dGC, face ? 0.04 : 0.22, 1) * (1 - near);   // edge-on, the stacked points would burn out to a white line
    for (const o of overlays) if (o.isLine) o.material.opacity = (o.userData.op ??= o.material.opacity) * (o.userData.lb ? clamp01(5000 / p.length()) : 1 - Math.max(0.85 * near, 0.97 * inDisc));
    hazeM.opacity = 0.03 * (1 - 0.85 * near) * Math.max(far2, 0.15); dustM.opacity = 0.6 * (1 - 0.85 * near);   // keep the core from washing out to white in far views
    if (w.note) { game.say(w.note, 2); w.note = null; }
    for (const o of objs) { o.dist = o.pos.distanceTo(p); }
    uT.value = t;
    list = objs.filter(o => o.dist > 300).sort((a, b) => a.dist - b.dist).slice(0, 12);
    for (const o of objs) if (o.kind === 'cloud' && o.dist > 300 && !list.includes(o)) list.push(o);
    const sgr = objs.find(o => o.name === 'Sagittarius A*'); if (!list.includes(sgr)) list.push(sgr);
    if (!target || (!list.includes(target) && !every.includes(target) && !xtra.includes(target)) || (!list.includes(target) && target.dist < target.rad)) target = list.find(o => !o.seen) ?? list[0];
    for (const o of objs) if (!o.seen && o.dist < o.rad && game.running) { o.seen = true; game.score += 100; game.say(`ARRIVED: ${o.name.toUpperCase()}  +100`, 4); w.info = o; }
    let ns = null; for (const o of objs) if (o.kind === 'star' && (!ns || o.dist < ns.dist)) ns = o;
    sunLight.position.copy(ns.pos);
  };
  w.hud = (ctx, proj, W, H, pl) => {
    const p = pl.pos, d = p.length() / PC, l = (Math.atan2(-p.z, p.x) * 180 / Math.PI + 360) % 360, b = d > 1e-6 ? Math.asin(clamp(p.y / (d * PC), -1, 1)) * 180 / Math.PI : 0;
    const fmt = v => v >= 1e6 ? (v / 1e6).toFixed(2) + ' Mpc' : v >= 1000 ? (v / 1000).toFixed(v >= 1e5 ? 0 : 2) + ' kpc' : v.toFixed(v < 10 ? 1 : 0) + ' pc';
    ctx.fillStyle = '#9cf'; ctx.fillText(`GALACTIC  l ${l.toFixed(1)}°  b ${b.toFixed(1)}°  ${fmt(d)} from Sol   ·   SHIFT warp · T/Y/U/J/H/K/N select · G jump · L labels · O overlays · V/Z chart`, 24, 66);
    const boxes = [], clash = (x, y, wd) => { for (const q of boxes) if (x < q[0] + q[2] && x + wd > q[0] && Math.abs(y - q[1]) < 16) return true; boxes.push([x, y, wd]); return false; };
    for (const o of labelMode === 2 ? [] : [target, ...list.filter(q => q !== target)]) {         // target first, then nearest; overlapping labels are dropped
      if (!o) continue; const tg = o === target; if (labelMode === 1 && !tg) continue;
      const s = proj(o.pos); if (!s.front || s.x < 0 || s.x > W || s.y < 0 || s.y > H) continue;
      const txt = `${o.name}  ${fmt(o.dist / PC)}`, hide = clash(s.x - 10, s.y, ctx.measureText(txt).width + 30) && !tg;
      ctx.strokeStyle = tg ? '#ff6' : o.kind === 'nebula' ? '#f7a' : o.kind === 'cloud' ? '#7fd' : o.kind === 'cluster' ? '#fd8' : o.kind === 'planet' ? '#6f6' : o.kind === 'galaxy' ? '#fc9' : o.kind === 'snr' ? '#f86' : '#8cf'; ctx.globalAlpha = hide ? 0.35 : 1; const r = hide ? 4 : 9;
      ctx.beginPath(); ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x + r, s.y); ctx.lineTo(s.x, s.y + r); ctx.lineTo(s.x - r, s.y); ctx.closePath(); ctx.stroke(); ctx.globalAlpha = 1;
      if (!hide) { ctx.fillStyle = tg ? '#ff6' : o.seen ? '#789' : '#cde'; ctx.fillText(txt, s.x + 14, s.y); }
    }
    if (target) {
      const s = proj(target.pos);
      if (!s.front || s.x < 0 || s.x > W || s.y < 0 || s.y > H) { const q = Math.hypot(s.cx, s.cy) || 1, ax = s.cx / q, ay = -s.cy / q, R = Math.min(W, H) * 0.36; ctx.save(); ctx.translate(W / 2 + ax * R, H / 2 + ay * R); ctx.rotate(Math.atan2(ay, ax)); ctx.fillStyle = '#ff6'; ctx.beginPath(); ctx.moveTo(16, 0); ctx.lineTo(-9, 9); ctx.lineTo(-9, -9); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = '#ff6'; ctx.fillText(`TARGET  ${target.name}   ${fmt(target.dist / PC)}   (l ${target.l.toFixed(1)}°, b ${target.b.toFixed(1)}°, ${fmt(target.d)} from Sol)`, 24, 86);
      if (target.desc) { ctx.fillStyle = '#abc'; ctx.fillText(target.desc, 24, 104); }
    }
    // galaxy chart (top-down): V cycles the scale (auto by default), Z the size
    const dG = Math.hypot(p.x - R0, p.y, p.z), cz = chartZoom || (dG < 3e5 ? 2 : dG < 2e6 ? 3 : dG < 1.6e7 ? 4 : 5), S = [0, 6000, 46000, 300000, 2.4e6, 4e7][cz];
    const MS = [Math.min(420, H * 0.45), Math.min(820, H * 0.82), 0][chartSize];
    if (MS) { const mx = W - MS - 20, my = H - MS - 20, cx = cz === 1 ? p.x : R0, cy = cz === 1 ? p.z : 0, m = (wx, wz) => [mx + MS / 2 + (wx - cx) / PC / S * MS, my + MS / 2 + (wz - cy) / PC / S * MS];
      ctx.save(); ctx.beginPath(); ctx.rect(mx, my, MS, MS); ctx.clip(); ctx.fillStyle = 'rgba(0,2,8,0.82)'; ctx.fillRect(mx, my, MS, MS);
      const [gx, gy] = m(R0, 0), q = MAPS / S * MS; if (q > 3) { ctx.globalAlpha = 0.9; ctx.drawImage(mapC, gx - q / 2, gy - q / 2, q, q); ctx.globalAlpha = 1; }
      const dot = (wx, wz, col, r) => { const [a, bq] = m(wx, wz); ctx.fillStyle = col; ctx.fillRect(a - r, bq - r, 2 * r, 2 * r); return [a, bq]; };
      if (cz < 4) for (const o of every) dot(o.pos.x, o.pos.z, o.kind === 'cloud' ? '#7fd' : o.sys ? '#6f6' : o.hole ? '#f6f' : o.fam ? '#fff' : '#fd8', cz === 1 ? 1.5 : 1);
      ctx.font = '11px monospace'; const lb = [], free = (a, bq) => { for (const q of lb) if (Math.abs(q[0] - a) < 70 && Math.abs(q[1] - bq) < 11) return false; lb.push([a, bq]); return true; };
      for (const o of xtra) { const g = o.kind === 'galaxy'; if (!g && cz > 3) continue; const [a, bq] = dot(o.pos.x, o.pos.z, g ? '#fc9' : o.kind === 'snr' ? '#f86' : o.kind === 'psr' ? '#9ef' : o.kind === 'mcloud' ? '#a86' : '#7ad', g ? Math.max(1.5, Math.min(6, o.rad / PC / S * MS)) : 1);
        if (g && (cz === 3 ? o.d < 3e5 : cz === 4 ? o.big && o.d < 2.4e6 : cz === 5 && o.big && o.d > 1.5e6) && free(a, bq)) { ctx.fillStyle = '#cba'; ctx.fillText(o.name.replace(/ \(.*\)| Galaxy| Dwarf/g, ''), a + 5, bq + 3); } }
      if (cz === 1 || (cz === 2 && chartSize === 1)) { ctx.fillStyle = '#9ab'; for (const o of list.slice(0, cz === 1 ? 10 : 5)) { const [a, bq] = m(o.pos.x, o.pos.z); ctx.fillText(o.name, a + 5, bq + 3); } }
      if (cz > 3) { ctx.fillStyle = '#cdf'; ctx.fillText('Milky Way', gx + 5, gy + 3); dot(R0, 0, '#cdf', 2); } else dot(0, 0, '#ff4', 2);
      if (target) { const [a, bq] = dot(target.pos.x, target.pos.z, '#ff6', 3); ctx.strokeStyle = '#ff6'; ctx.strokeRect(a - 6, bq - 6, 12, 12); }
      const [px, py] = m(p.x, p.z); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(clamp(px, mx + 5, mx + MS - 5), clamp(py, my + 5, my + MS - 5), 5, 0, TAU); ctx.stroke();
      ctx.restore(); ctx.strokeStyle = '#356'; ctx.strokeRect(mx, my, MS, MS);
      ctx.fillStyle = '#9cf'; ctx.fillText(`CHART  ${fmt(S)} across${chartZoom ? '' : ' (auto)'}  ·  V zoom  ·  Z size`, mx, my - 6); }
    if (Math.abs(p.y) > 15000 && labelMode === 0) for (const A of ARMS) { armPt(A, A[2], 0, _a); const s2 = proj(_a); if (s2.front && s2.x > 0 && s2.x < W && s2.y > 0 && s2.y < H) { ctx.fillStyle = '#6a8'; ctx.fillText(A[0], s2.x, s2.y); } }
  };
  return w;
}

export function createWorld(i) { return [torusWorld, cylinderWorld, sphereWorld, tubeWorld, galaxyWorld][i](); }
