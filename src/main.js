import * as THREE from 'three';
import { EffectComposer } from '../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from '../vendor/jsm/postprocessing/ShaderPass.js';
import { PLANES, PLANE_IDS, buildPlane } from './planes.js';
import { buildParrot } from './company.js';
import { WORLD_INFO, createWorld, dotTexture, preloadGalaxy } from './worlds.js';
await preloadGalaxy();

const V = () => new THREE.Vector3();
const _o0 = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const _v = V(), _w = V(), _u = V(), _m4 = V(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4();

// ------------------------------------------------------------ renderer
const params = new URLSearchParams(location.search);
const glCanvas = document.getElementById('gl'), hudCanvas = document.getElementById('hud'), ctx = hudCanvas.getContext('2d');
const renderer = new THREE.WebGLRenderer({ canvas: glCanvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(70, 1, 1, 60000);
scene.add(new THREE.HemisphereLight(0xbfe8ff, 0x402060, 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(0.4, 1, 0.3); scene.add(sun);
const key = new THREE.DirectionalLight(0xfff2dc, 1.7); scene.add(key, key.target);   // key light that stays above the aircraft and on the camera's side
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
// cap HDR peaks (hundreds of additive sprites stacked on a few pixels) so bloom does not smear them into big squares
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: 'uniform sampler2D tDiffuse; varying vec2 vUv; void main(){ gl_FragColor = min(texture2D(tDiffuse, vUv), vec4(2.5)); }' }));
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.75, 0.6, 0.35); composer.addPass(bloom);
composer.addPass(new OutputPass());
// lens pass: slight chromatic aberration toward the corners, vignette and film grain
const lens = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uT: { value: 0 } }, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uT) * 43758.5453); }
    void main(){ vec2 d = vUv - .5; float r2 = dot(d, d); vec2 o = d * r2 * .012;
      vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      c *= 1. - .55 * smoothstep(.12, .75, r2); c += (h(gl_FragCoord.xy) - .5) * .028 * (1. - .6 * dot(c, vec3(.33)));
      gl_FragColor = vec4(c, 1.); }` });
composer.addPass(lens);
let useBloom = params.get('bloom') !== '0';
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  hudCanvas.width = w; hudCanvas.height = h;
}
addEventListener('resize', resize); resize();

// ------------------------------------------------------------ state
const game = {
  world: null, player: null, enemies: [], bullets: [], score: 0, kills: 0, wave: 0, waveTimer: 2, running: false,
  planeId: PLANE_IDS.includes(params.get('plane')) ? params.get('plane') : 'me262', worldIdx: clamp(parseInt(params.get('world') ?? '3') || 0, 0, WORLD_INFO.length - 1),
  msg: '', msgT: 0, cam: 0, t: 0, shake: 0,
  say(s, d = 2.5) { this.msg = s; this.msgT = d; },
  threadRing(c) { const p = this.player; p.boost = 60; p.hp = Math.min(p.spec.hp, p.hp + 15); this.score += 100; this.say('RING THREADED  +100  ·  BOOST'); burst(c, 60, 0x66ffff, 160, 1.2); sfx(660, 0.25, 'sine', 0.15); },
  onHop(c) { this.say('BARRIER CROSSED — SHOCKWAVE'); burst(c, 50, 0xffe0a0, 200, 1); sfx(90, 0.6, 'sawtooth', 0.25); },
  damageEnemy(e, d, shock) { hitPlane(e, d, shock); }
};
window.game = game; game.teleport = () => teleport(); game.look = (x, y, z, tx, ty, tz) => { const p = game.player; p.pos.set(x, y, z); _u.set(tx - x, ty - y, tz - z).normalize(); game.world.up(p.pos, _v); if (Math.abs(_u.dot(_v)) > 0.95) _v.set(1, 0, 0); orient(p, _u.clone(), _v.clone()); camera.position.copy(p.pos).addScaledVector(_u, -60); };
const keys = new Set(); let mouseFire = false;
// gamepad: left stick pitch / roll, right stick yaw / throttle, RT or A fire, LT warp, B camera, X next target, Y jump, LB / RB cycle landmarks / famous stars
const pad = { p: 0, r: 0, y: 0, thr: 0, fire: false, warp: false, prev: [] };
function pollPad() {
  const g = [...(navigator.getGamepads?.() ?? [])].find(q => q && q.connected); pad.p = pad.r = pad.y = pad.thr = 0; pad.fire = pad.warp = false; if (!g) return;
  const ax = i => { const v = g.axes[i] ?? 0; return Math.abs(v) < 0.12 ? 0 : (v - Math.sign(v) * 0.12) / 0.88; }, bt = i => g.buttons[i]?.pressed ?? false;
  pad.r = ax(0); pad.p = ax(1); pad.y = ax(2); pad.thr = -ax(3); pad.fire = bt(7) || bt(0); pad.warp = bt(6);
  const edge = (i, code) => { if (bt(i) && !pad.prev[i]) { dispatchEvent(new KeyboardEvent('keydown', { code })); dispatchEvent(new KeyboardEvent('keyup', { code })); } pad.prev[i] = bt(i); };
  edge(1, 'KeyC'); edge(2, 'KeyT'); edge(3, 'KeyG'); edge(4, 'KeyY'); edge(5, 'KeyJ'); edge(9, game.running ? 'KeyM' : 'Enter');
}

// ------------------------------------------------------------ audio
let ac = null, engOsc = null, engGain = null;
function initAudio() {
  if (ac) return; try {
    ac = new AudioContext(); engOsc = ac.createOscillator(); engGain = ac.createGain(); engOsc.type = 'sawtooth'; engGain.gain.value = 0;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500; engOsc.connect(f).connect(engGain).connect(ac.destination); engOsc.start();
  } catch (e) { ac = null; }
}
function sfx(freq, dur, type = 'square', vol = 0.06) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(freq, ac.currentTime);
  o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * 0.3), ac.currentTime + dur); g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + dur);
}

// ------------------------------------------------------------ pools: bullets, fx, flow
const MAXB = 700;
const bulletMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.9, 22), new THREE.MeshBasicMaterial({ color: 0xffffff }), MAXB);
bulletMesh.frustumCulled = false; bulletMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(bulletMesh);
const dummy = new THREE.Object3D(), _col = new THREE.Color();

const MAXFX = 2500, fx = { n: 0, pos: new Float32Array(MAXFX * 3), col: new Float32Array(MAXFX * 3), vel: new Float32Array(MAXFX * 3), life: new Float32Array(MAXFX), max: new Float32Array(MAXFX), base: new Float32Array(MAXFX * 3) };
const fxGeo = new THREE.BufferGeometry(); fxGeo.setAttribute('position', new THREE.BufferAttribute(fx.pos, 3)); fxGeo.setAttribute('color', new THREE.BufferAttribute(fx.col, 3));
const fxPts = new THREE.Points(fxGeo, new THREE.PointsMaterial({ size: 22, map: dotTexture, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
fxPts.frustumCulled = false; scene.add(fxPts);
let fxHead = 0;
function spark(p, v, color, life) {
  const i = fxHead; fxHead = (fxHead + 1) % MAXFX; _col.set(color);
  fx.pos.set([p.x, p.y, p.z], i * 3); fx.vel.set([v.x, v.y, v.z], i * 3); fx.base.set([_col.r, _col.g, _col.b], i * 3); fx.life[i] = fx.max[i] = life;
}
function burst(p, n, color, speed, life) {
  for (let i = 0; i < n; i++) { _u.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(speed * rnd(0.2, 1)); spark(p, _u, color, life * rnd(0.5, 1)); }
}
function updateFx(dt) {
  for (let i = 0; i < MAXFX; i++) {
    if (fx.life[i] <= 0) { fx.col[i * 3] = fx.col[i * 3 + 1] = fx.col[i * 3 + 2] = 0; continue; }
    fx.life[i] -= dt; const f = Math.max(0, fx.life[i] / fx.max[i]), d = Math.exp(-1.5 * dt);
    for (let k = 0; k < 3; k++) { fx.vel[i * 3 + k] *= d; fx.pos[i * 3 + k] += fx.vel[i * 3 + k] * dt; fx.col[i * 3 + k] = fx.base[i * 3 + k] * f; }
  }
  fxGeo.attributes.position.needsUpdate = true; fxGeo.attributes.color.needsUpdate = true;
}

const NF = 5000, FLOW_R = 1100, flow = { pos: new Float32Array(NF * 3), col: new Float32Array(NF * 3), life: new Float32Array(NF) };
const flowGeo = new THREE.BufferGeometry(); flowGeo.setAttribute('position', new THREE.BufferAttribute(flow.pos, 3)); flowGeo.setAttribute('color', new THREE.BufferAttribute(flow.col, 3));
const flowPts = new THREE.Points(flowGeo, new THREE.PointsMaterial({ size: 9, map: dotTexture, vertexColors: true, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
flowPts.frustumCulled = false; scene.add(flowPts);
function updateFlow(dt) {
  const w = game.world, ref = game.player.pos;
  for (let i = 0; i < NF; i++) {
    _v.fromArray(flow.pos, i * 3); flow.life[i] -= dt;
    if (flow.life[i] <= 0 || _v.distanceToSquared(ref) > FLOW_R * FLOW_R || w.alt(_v) < 2) { w.randomPoint(_v, ref, FLOW_R * 0.95, 4, 1e9); flow.life[i] = rnd(3, 9); }
    w.wind(_v, _w); const sp = _w.length(); _v.addScaledVector(_w, dt * 1.6); _v.toArray(flow.pos, i * 3);
    _col.copy(w.colA).lerp(w.colB, clamp(sp / 70, 0, 1)).multiplyScalar(0.25 + clamp(sp / 60, 0, 1.2));
    flow.col[i * 3] = _col.r; flow.col[i * 3 + 1] = _col.g; flow.col[i * 3 + 2] = _col.b;
  }
  flowGeo.attributes.position.needsUpdate = true; flowGeo.attributes.color.needsUpdate = true;
}

// ------------------------------------------------------------ aircraft
function makeCraft(id, hostile) {
  const spec = PLANES[id], mesh = buildPlane(id, hostile); scene.add(mesh);
  return { id, spec, mesh, hostile, pos: V(), quat: new THREE.Quaternion(), vel: V(), speed: spec.maxSpeed * 0.7, hp: spec.hp, alive: true,
    thr: 0.8, thrEff: 0.8, boost: 0, fireCd: 0, port: 0, ctl: { p: 0, r: 0, y: 0 }, ai: { evade: 0, dir: V(), jink: rnd(10), flank: [0, 1, -1][Math.floor(rnd(3))] }, dead: 0, smoke: 0 };
}
function orient(c, fwd, up) {
  _u.crossVectors(up, fwd).normalize(); const u2 = _w.crossVectors(fwd, _u).normalize();
  _m.makeBasis(_u, u2, fwd); c.quat.setFromRotationMatrix(_m);
}
function removeCraft(c) { scene.remove(c.mesh); c.mesh.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }

function spawnPlayer() {
  if (game.player) removeCraft(game.player);
  const p = game.player = makeCraft(game.planeId, false), s = game.world.spawn();
  p.pos.copy(s.pos); game.world.up(p.pos, _v); orient(p, s.fwd.clone().normalize(), _v.clone());
  camera.position.copy(p.pos).addScaledVector(s.fwd, -60).addScaledVector(_v, 15); camera.up.copy(_v);
  for (let i = 0; i < NF; i++) flow.life[i] = 0;
}
// ------------------------------------------------------------ friendly company: two wingmen and a flock of parrots
const SLOTS = [[-40, 2, 14], [40, 2, 14]], NPARROT = 12;
const slotPos = (off, out) => out.set(off[0], off[1], off[2]).applyQuaternion(game.player.quat).add(game.player.pos);
function spawnCompany() {
  for (const f of game.friends ?? []) removeCraft(f); for (const b of game.parrots ?? []) { scene.remove(b.mesh); b.mesh.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); }
  const ids = PLANE_IDS.filter(i => i !== game.planeId);
  game.friends = SLOTS.map((off, k) => { const f = makeCraft(ids[k % ids.length], false); f.friend = true; f.slot = off; f.callsign = ['RED 2', 'RED 3'][k]; return f; });
  game.parrots = []; for (let k = 0; k < NPARROT; k++) { const mesh = buildParrot(k); mesh.scale.setScalar(rnd(2.8, 3.8)); scene.add(mesh);
    game.parrots.push({ mesh, pos: V(), vel: V(), off: [rnd(9, 34) * (k % 2 ? 1 : -1), rnd(-5, 13), rnd(8, 62)], ph: rnd(10), rate: rnd(9, 13) }); }
  regroup(); for (const f of game.friends) syncMesh(f, 0.016); for (const b of game.parrots) b.mesh.position.copy(b.pos);
}
function regroup() {
  const p = game.player;
  for (const f of game.friends) { slotPos(f.slot, f.pos); f.quat.copy(p.quat); f.speed = p.speed; f.alive = true; f.mesh.visible = true; }
  for (const b of game.parrots) { slotPos(b.off, b.pos); b.vel.copy(p.vel); b.mesh.quaternion.copy(p.quat); }
}
function updateFriend(f, dt) {
  const w = game.world, pl = game.player; slotPos(f.slot, _m4);
  if (f.pos.distanceToSquared(_m4) > 2500 * 2500 || pl.landed) { f.pos.copy(_m4); f.quat.copy(pl.quat); f.speed = pl.speed; if (pl.landed) { f.pos.addScaledVector(w.up(pl.pos, _u), 60); } }
  const fwd = V().copy(Z).applyQuaternion(f.quat), up = w.up(f.pos, V()), alt = w.alt(f.pos), des = V();
  let tgt = null, best = 1400 * 1400; for (const e of game.enemies) { const d = e.pos.distanceToSquared(pl.pos); if (e.alive && d < best && e.pos.distanceToSquared(f.pos) > 150 * 150) { best = d; tgt = e; } }
  let want = pl.speed, dist = 0;
  if (tgt) { dist = tgt.pos.distanceTo(f.pos); des.copy(tgt.pos).addScaledVector(tgt.vel, dist / f.spec.gun.speed).sub(f.pos).normalize(); want = f.spec.maxSpeed * 0.95; }
  else { const pf = _u.copy(Z).applyQuaternion(pl.quat), d = _m4.sub(f.pos), ahead = d.dot(pf);                    // hold the formation slot: steer at a point ahead of it, match speed
    des.copy(d).addScaledVector(pf, 260).normalize(); want = clamp(pl.speed + ahead * 0.6, pl.speed * 0.6, Math.max(pl.speed * 1.5, f.spec.maxSpeed)); }
  if (alt < 160) des.addScaledVector(up, (160 - alt) / 50); des.normalize();
  const ang = Math.acos(clamp(fwd.dot(des), -1, 1)), turn = V();
  if (ang > 1e-3) { turn.crossVectors(fwd, des).normalize(); fwd.applyAxisAngle(turn, Math.min(ang, 1.6 * dt)).normalize(); }
  const side = V().crossVectors(turn, fwd), upT = tgt || ang > 0.12 ? V().copy(up).addScaledVector(side, clamp(ang * 2.5, 0, 1.6)) : V().copy(Y).applyQuaternion(pl.quat);
  orient(f, fwd, V().copy(Y).applyQuaternion(f.quat).lerp(upT.normalize(), Math.min(1, dt * 3)).normalize());
  f.speed += (want - f.speed) * Math.min(1, dt * 2.5); f.thrEff = clamp(f.speed / f.spec.maxSpeed, 0.3, 1);
  f.vel.copy(fwd).multiplyScalar(f.speed); f.pos.addScaledVector(f.vel, dt);
  if (w.alt(f.pos) < 2) { slotPos(f.slot, f.pos); f.quat.copy(pl.quat); }
  if (tgt && dist < 750 && fwd.dot(_u.copy(tgt.pos).sub(f.pos).normalize()) > 0.992) { f.firing = true; fire(f, dt); } else f.fireCd = Math.max(0, f.fireCd - dt);
}
function updateParrots(dt) {
  const pl = game.player, t = game.t;
  for (const b of game.parrots) {
    const o = b.off; _m4.set(o[0] + 5 * Math.sin(t * 0.7 + b.ph), o[1] + 3 * Math.sin(t * 1.1 + b.ph * 2), o[2] + 8 * Math.sin(t * 0.45 + b.ph * 3)).applyQuaternion(pl.quat).add(pl.pos);
    if (b.pos.distanceToSquared(_m4) > 900 * 900) { b.pos.copy(_m4); b.vel.copy(pl.vel); }
    b.vel.addScaledVector(_u.copy(_m4).sub(b.pos), 6 * dt).addScaledVector(_w.copy(pl.vel).sub(b.vel), 4 * dt); b.pos.addScaledVector(b.vel, dt);
    if (game.world.alt(b.pos) < 3) { b.pos.addScaledVector(game.world.up(b.pos, _u), 4); }
    b.mesh.position.copy(b.pos);
    _u.copy(b.vel).normalize(); _w.copy(Y).applyQuaternion(pl.quat).addScaledVector(_m4.copy(_m4).sub(b.pos).normalize(), 0.25).normalize();
    _m.lookAt(_o0, _m4.copy(_u).negate(), _w); _q.setFromRotationMatrix(_m); b.mesh.quaternion.slerp(_q, Math.min(1, dt * 6));
    b.mesh.userData.flap(t + b.ph, b.rate);
  }
}
function teleport() {
  const p = game.player, w = game.world; if (!p?.alive || !game.running) return;
  const s = w.teleport?.(p) ?? w.spawn(); burst(p.pos, 40, 0x88ccff, 120, 0.8);
  p.pos.copy(s.pos); w.up(p.pos, _v); orient(p, s.fwd.clone().normalize(), _v.clone()); p.warpF = 1;
  camera.position.copy(p.pos).addScaledVector(s.fwd, -60).addScaledVector(_v, 15); camera.up.copy(_v);
  for (const e of game.enemies) if (e.alive && e.pos.distanceTo(p.pos) > 9000) e.alive = false;
  regroup();
  game.say(s.label ? `JUMPED TO ${s.label.toUpperCase()}` : 'TELEPORTED', 3); burst(p.pos, 40, 0x88ccff, 120, 0.8); sfx(880, 0.3, 'sine', 0.12);
}
function spawnEnemy() {
  const ids = PLANE_IDS.filter(i => i !== game.planeId), id = ids[Math.floor(rnd(ids.length))], e = makeCraft(id, true), w = game.world, pl = game.player;
  if (w.spawnAlong) w.randomPoint(_v, pl.pos, 1900, 150); else
  for (let k = 0; k < 40; k++) { _v.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize().multiplyScalar(rnd(1300, 2100)).add(pl.pos); const a = w.alt(_v); if (a > 150 && a < w.ceiling * 0.55) break; }
  if (w.alt(_v) < 100) w.randomPoint(_v, pl.pos, 900, 150);
  e.pos.copy(_v); w.up(e.pos, _w); const up = _w.clone();
  const f = V().copy(pl.pos).sub(e.pos); f.addScaledVector(up, -f.dot(up)).normalize(); if (f.lengthSq() < 0.5) f.set(1, 0, 0).cross(up).normalize();
  orient(e, f, up); e.speed = e.spec.maxSpeed * 0.7; game.enemies.push(e);
}
const pmrem = new THREE.PMREMGenerator(renderer); let envRT = null;
function setEnv(w) {                       // image-based lighting from the world's own sky
  if (!w.sky) return; const es = new THREE.Scene(); es.add(w.sky); w.sky.position.set(0, 0, 0);
  const rt = pmrem.fromScene(es, 0, 1, 50000); w.group.add(w.sky); envRT?.dispose(); envRT = rt; scene.environment = rt.texture;
}
function setWorld(i) {
  if (game.world) { scene.remove(game.world.group); game.world.dispose(); }
  for (const e of game.enemies) removeCraft(e); game.enemies.length = 0; game.bullets.length = 0;
  game.worldIdx = i; const w = game.world = createWorld(i); scene.add(w.group);
  scene.fog = new THREE.FogExp2(w.fogColor, w.fogDensity); camera.far = w.far ?? 60000; bloom.strength = w.bloom?.[0] ?? 0.75; bloom.threshold = w.bloom?.[1] ?? 0.35; camera.updateProjectionMatrix(); setEnv(w); scene.background = new THREE.Color(w.fogColor);
  fx.life.fill(0); spawnPlayer(); spawnCompany(); game.wave = 0; game.waveTimer = 3; game.say(w.name.toUpperCase(), 4);
}

function fire(c, dt) {
  const g = c.spec.gun; c.fireCd -= dt; if (c.fireCd > 0) return;
  c.fireCd = 1 / g.rate; if (game.bullets.length >= MAXB) return;
  const port = g.ports[c.port++ % g.ports.length];
  const fwd = _v.copy(Z).applyQuaternion(c.quat), b = { pos: V(), vel: V(), life: 1.6, owner: c.hostile ? 1 : 0, dmg: g.dmg * (c.hostile ? 0.4 : 1), color: c.hostile ? 0xff4040 : g.color };
  b.pos.set(port[0] * 1.6, port[1] * 1.6, 9).applyQuaternion(c.quat).add(c.pos);
  b.vel.copy(fwd).add(_w.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(g.spread * (c.hostile ? 2.5 : 1))).normalize().multiplyScalar(g.speed).addScaledVector(fwd, c.speed);
  game.bullets.push(b);
  if (c === game.player) sfx(g.dmg > 20 ? 150 : 320, 0.07, 'square', 0.035);
}
function explode(c) {
  burst(c.pos, 90, 0xffa040, 140, 1.6); burst(c.pos, 50, 0xffffff, 60, 0.6); burst(c.pos, 40, 0xff3020, 220, 1.1);
  sfx(70, 0.8, 'sawtooth', 0.2); c.alive = false; c.mesh.visible = false;
}
function hitPlane(c, dmg, quiet) {
  if (!c.alive || c.landed) return; if (!c.hostile) { dmg *= 0.3; c.hitT = 0; } c.hp -= dmg; if (!quiet) burst(c.pos, 5, 0xffe080, 60, 0.3);
  if (c === game.player) game.shake = Math.min(1, game.shake + 0.3);
  if (c.hp <= 0) {
    explode(c);
    if (c.hostile) { game.kills++; game.score += 250; game.say(`${c.spec.short.toUpperCase()} DESTROYED  +250`); }
    else { game.say('SHOT DOWN', 3); c.dead = 3; }
  }
}

function integrate(c, dt, pitch, roll, yaw) {
  const s = c.spec, w = game.world;
  w.up(c.pos, _v); const wup = _v.clone();
  const fwd = V().copy(Z).applyQuaternion(c.quat), left = V().copy(X).applyQuaternion(c.quat);
  // control authority: weak near the stall, best around corner speed, stiffening again close to top speed
  const eff = clamp(c.speed / (s.stall * 1.9), 0.25, 1) * (1 - 0.3 * clamp((c.speed - 0.8 * s.maxSpeed) / (0.4 * s.maxSpeed), 0, 1));
  c.quat.multiply(_q.setFromAxisAngle(X, -pitch * s.pitch * eff * dt));
  c.quat.multiply(_q.setFromAxisAngle(Z, roll * s.roll * eff * dt));
  const bank = left.dot(wup);
  c.quat.multiply(_q.setFromAxisAngle(Y, -(yaw * s.yaw + bank * 0.4) * eff * dt));
  if (c.speed < s.stall) {                                   // stall: nose falls toward local "down"
    _u.crossVectors(fwd, wup); if (_u.lengthSq() > 1e-4) c.quat.premultiply(_q.setFromAxisAngle(_u.normalize(), 0.9 * dt * (1 - c.speed / s.stall) + 0.2 * dt));
  }
  c.quat.normalize(); fwd.copy(Z).applyQuaternion(c.quat);
  c.thrEff += clamp(c.thr - c.thrEff, -s.spool * dt, s.spool * dt);
  const target = THREE.MathUtils.lerp(s.stall * 0.6, s.maxSpeed, c.thrEff);
  c.speed += ((target - c.speed) * s.accel - 16 * fwd.dot(wup) - Math.abs(pitch) * s.turnDrag * c.speed * 0.045 + c.boost) * dt;
  c.boost = Math.max(0, c.boost - 30 * dt);
  c.speed = clamp(c.speed, 15, s.maxSpeed * 1.35);
  c.vel.copy(fwd).multiplyScalar(c.speed);
  if (c.speed < s.stall) c.vel.addScaledVector(wup, -(s.stall - c.speed) * 1.2);
  c.warpF = (c.warpF ?? 1) + ((!c.hostile && w.warp && (keys.has('ShiftLeft') || keys.has('ShiftRight') || pad.warp) ? w.warp : 1) - (c.warpF ?? 1)) * Math.min(1, dt * 1.5);
  if (c.warpF > 1.01) c.vel.multiplyScalar(c.warpF);
  w.wind(c.pos, _w); c.windSpeed = _w.length(); c.vel.add(_w);
  const alt0 = w.alt(c.pos); if (alt0 > w.ceiling) c.vel.addScaledVector(wup, -(alt0 - w.ceiling) * 0.8);
  c.pos.addScaledVector(c.vel, dt);
  w.up(c.pos, _v); c.quat.premultiply(_q.setFromUnitVectors(wup, _v)).normalize();   // parallel transport along the manifold
  c.alt = w.alt(c.pos);
  if (c.alt < 2) {
    if (c.hostile) hitPlane(c, 1e4, true);
    else if (w.land?.(c.pos)?.ground) {                        // touch down on a planet
      const L = w.land(c.pos); w.up(c.pos, _v); c.pos.addScaledVector(_v, 3 - c.alt);
      const f = _u.copy(Z).applyQuaternion(c.quat).addScaledVector(_v, -_u.dot(_v)); if (f.lengthSq() < 1e-4) f.crossVectors(_v, X); orient(c, f.normalize().clone(), _v.clone());
      c.landed = { t: 0, name: L.name }; c.speed = 0; c.vel.set(0, 0, 0); c.hp = s.hp; c.alt = 3; c.thr = Math.min(c.thr, 0.3);
      if (!L.visited) { L.visited = true; game.score += 500; game.say(`LANDED ON ${L.name.toUpperCase()}  +500  ·  R or S to lift off`, 6); } else game.say(`LANDED ON ${L.name.toUpperCase()}  ·  R or S to lift off`, 6);
      sfx(220, 0.4, 'sine', 0.12);
    }
    else {                                                     // player skips off the surface instead of dying
      if (w.land?.(c.pos)?.gas && (c.bounceT ?? 9) > 1) game.say(`${w.land(c.pos).name.toUpperCase()} IS A GAS GIANT — NO SURFACE`, 2.5);
      w.up(c.pos, _v); c.pos.addScaledVector(_v, 8 - c.alt);
      const f = _u.copy(Z).applyQuaternion(c.quat), into = f.dot(_v);
      if (into < 0.25) { _w.copy(f).addScaledVector(_v, 0.25 - into).normalize(); c.quat.premultiply(_q.setFromUnitVectors(f, _w)).normalize(); }
      c.speed = Math.max(c.speed * 0.8, s.stall * 1.3); c.alt = w.alt(c.pos);
      if ((c.bounceT ?? 9) > 1) { c.bounceT = 0; hitPlane(c, s.hp * 0.4, true); if (c.alive) game.say('SCRAPED THE SURFACE', 1.5); }
    }
  }
  if (!c.hostile) { c.bounceT = (c.bounceT ?? 9) + dt; c.hitT = (c.hitT ?? 9) + dt; if (c.hitT > 3) c.hp = Math.min(s.hp, c.hp + s.hp * 0.06 * dt); }
}

function updatePlayer(dt) {
  const p = game.player;
  if (!p.alive) { p.dead -= dt; if (p.dead <= 0) { game.score = Math.max(0, game.score - 200); spawnPlayer(); } return; }
  const k = c => keys.has(c); pollPad();
  if (p.landed) {                                              // parked on a planet: hull repaired, lift off on R / S or after 12 s
    p.landed.t += dt; p.fireCd = 0;
    if (p.landed.t > 0.6 && (k('KeyR') || k('KeyS') || k('ArrowDown') || pad.p > 0.5 || pad.thr > 0.5 || p.landed.t > 12)) {
      game.world.up(p.pos, _v); const f = _u.copy(Z).applyQuaternion(p.quat).addScaledVector(_v, 0.7).normalize();
      p.pos.addScaledVector(_v, 14); orient(p, f.clone(), _v.clone()); p.speed = p.spec.stall * 1.8; p.thr = Math.max(p.thr, 0.8); p.thrEff = Math.max(p.thrEff, 0.8); p.boost = 40; p.bounceT = 0;
      game.say(`LIFT-OFF FROM ${p.landed.name.toUpperCase()}`, 2.5); p.landed = null;
    }
    return;
  }
  const pi = clamp((k('KeyS') || k('ArrowDown') ? 1 : 0) - (k('KeyW') || k('ArrowUp') ? 1 : 0) + pad.p, -1, 1);
  const ri = clamp((k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0) + pad.r, -1, 1);
  const yi = clamp((k('KeyE') ? 1 : 0) - (k('KeyQ') ? 1 : 0) + pad.y, -1, 1);
  const a = Math.min(1, dt * 7); p.ctl.p += (pi - p.ctl.p) * a; p.ctl.r += (ri - p.ctl.r) * a; p.ctl.y += (yi - p.ctl.y) * a;
  p.thr = clamp(p.thr + ((k('KeyR') ? 1 : 0) - (k('KeyF') ? 1 : 0) + pad.thr) * dt * 0.7, 0, 1);
  integrate(p, dt, p.ctl.p, p.ctl.r, p.ctl.y);
  const dz = game.world.wrap(p.pos); if (dz) camera.position.z += dz;
  if (k('Space') || mouseFire || pad.fire) fire(p, dt); else p.fireCd = Math.max(0, p.fireCd - dt);
  if (p.hp < p.spec.hp * 0.4 && Math.random() < 0.5) spark(p.pos, _u.set(rnd(-5, 5), rnd(-5, 5), rnd(-5, 5)), 0x554433, 1.2);
}

function updateEnemy(e, dt) {
  const w = game.world, pl = game.player;
  w.image(e.pos, pl.pos);
  const fwd = V().copy(Z).applyQuaternion(e.quat), up = w.up(e.pos, V()), alt = w.alt(e.pos);
  const to = V().copy(pl.pos).sub(e.pos), dist = to.length(); to.multiplyScalar(1 / (dist || 1));
  const des = V(), ai = e.ai; ai.evade -= dt; ai.brk = (ai.brk ?? 0) - dt;
  if (pl.alive && ai.evade <= 0) {
    const lead = dist / e.spec.gun.speed; des.copy(pl.pos).addScaledVector(pl.vel, lead).sub(e.pos).normalize();
    const pf = _m4.copy(Z).applyQuaternion(pl.quat);
    if (dist < 650 && pf.dot(to) < -0.96 && fwd.dot(to) < 0.3 && (ai.brk ?? 0) <= 0) {           // player is on our tail: break hard across their nose
      ai.evade = rnd(1.2, 2.2); ai.brk = rnd(3, 6); _u.crossVectors(pf, up).normalize().multiplyScalar(Math.random() < 0.5 ? 1 : -1); ai.dir.copy(_u).addScaledVector(up, rnd(-0.2, 0.7)).addScaledVector(fwd, 0.3).normalize(); }
    if (dist > 500 && ai.flank) des.addScaledVector(_u.crossVectors(to, up).normalize(), ai.flank * 0.35).normalize();   // wingmen come in from the side
    if (dist < 170) { ai.evade = rnd(2, 4); ai.dir.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).addScaledVector(up, 0.6).addScaledVector(to, -0.8).normalize(); }
    des.addScaledVector(up, 0.12 * Math.sin(game.t * 0.7 + ai.jink));
  } else {
    if (ai.evade <= 0) { ai.evade = rnd(2, 5); ai.dir.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).normalize(); }
    des.copy(ai.dir); des.addScaledVector(up, -des.dot(up) * 0.7);
  }
  if (alt < 220) des.addScaledVector(up, (220 - alt) / 70);
  if (alt > w.ceiling * 0.7) des.addScaledVector(up, -(alt - w.ceiling * 0.7) / 150);
  des.normalize();
  const ang = Math.acos(clamp(fwd.dot(des), -1, 1)), maxA = e.spec.pitch * Math.min(0.9, 0.5 + 0.05 * game.wave) * dt;
  let turn = V();
  if (ang > 1e-3) { turn.crossVectors(fwd, des).normalize(); fwd.applyAxisAngle(turn, Math.min(ang, maxA)).normalize(); }
  // bank into the turn
  const side = V().crossVectors(turn, fwd), upT = V().copy(up).addScaledVector(side, clamp(ang * 2.5, 0, 1.6));
  const curUp = V().copy(Y).applyQuaternion(e.quat).lerp(upT.normalize(), Math.min(1, dt * 3)).normalize();
  orient(e, fwd, curUp);
  e.speed += (e.spec.maxSpeed * (dist > 1100 ? 1.05 : 0.82) - e.speed) * dt * 0.5;
  e.vel.copy(fwd).multiplyScalar(e.speed); w.wind(e.pos, _w); e.vel.add(_w); e.pos.addScaledVector(e.vel, dt);
  if (w.alt(e.pos) < 2) { explode(e); game.kills++; game.score += 150; game.say(`${e.spec.short.toUpperCase()} FLEW INTO THE MANIFOLD  +150`); return; }
  if (pl.alive && ai.evade <= 0 && dist < 800 && fwd.dot(to) > 0.994) fire(e, dt); else e.fireCd = Math.max(0, e.fireCd - dt);
  if (e.hp < e.spec.hp * 0.5 && Math.random() < 0.6) spark(e.pos, _u.set(rnd(-5, 5), rnd(-5, 5), rnd(-5, 5)), 0x665544, 1.4);
}

function updateBullets(dt) {
  const w = game.world, pl = game.player, B = game.bullets;
  for (let i = B.length - 1; i >= 0; i--) {
    const b = B[i]; b.life -= dt; w.image(b.pos, pl.pos); b.pos.addScaledVector(b.vel, dt);
    let dead = b.life <= 0;
    if (!dead && w.alt(b.pos) < 0) { burst(b.pos, 3, 0xffd080, 40, 0.3); dead = true; }
    if (!dead && w.onBullet(b)) { burst(b.pos, 8, 0xffffff, 80, 0.4); dead = true; }
    if (!dead) {
      if (b.owner === 0) { for (const e of game.enemies) if (e.alive && e.pos.distanceToSquared(b.pos) < 17 * 17) { hitPlane(e, b.dmg); game.score += 5; game.hitT = 0.18; dead = true; break; } }
      else if (pl.alive && pl.pos.distanceToSquared(b.pos) < 11 * 11) { hitPlane(pl, b.dmg); dead = true; }
    }
    if (dead) { B[i] = B[B.length - 1]; B.pop(); }
  }
  for (let i = 0; i < B.length; i++) {
    const b = B[i]; dummy.position.copy(b.pos); dummy.lookAt(_v.copy(b.pos).add(b.vel)); dummy.updateMatrix();
    bulletMesh.setMatrixAt(i, dummy.matrix); bulletMesh.setColorAt(i, _col.set(b.color));
  }
  bulletMesh.count = B.length; bulletMesh.instanceMatrix.needsUpdate = true; if (bulletMesh.instanceColor) bulletMesh.instanceColor.needsUpdate = true;
}

function syncMesh(c, dt) {
  c.mesh.position.copy(c.pos); c.mesh.quaternion.copy(c.quat);
  if (c.mesh.userData.prop) c.mesh.userData.prop.rotation.z += dt * 40;
  for (const f of c.mesh.userData.flames) f.scale.set(1, 1, 0.25 + c.thrEff * (0.8 + 0.3 * Math.random()) + c.boost * 0.03);
  const jets = c.mesh.userData.jets;                     // hot exhaust trail behind each turbojet
  if (jets && c.alive && dt > 0) for (const j of jets) { _u.copy(j).applyQuaternion(c.quat).add(c.pos); _m4.copy(c.vel).multiplyScalar(0.25); spark(_u, _m4, c.thrEff > 0.6 ? 0x16131a : 0x0d0d10, 0.5); }
}

function updateCamera(dt) {
  const p = game.player; if (!p.alive) return;
  const fwd = _v.copy(Z).applyQuaternion(p.quat), up = _w.copy(Y).applyQuaternion(p.quat);
  if (game.cam === 0) {
    _u.copy(p.pos).addScaledVector(fwd, -30 - p.speed * 0.04).addScaledVector(up, 8);
    camera.position.lerp(_u, 1 - Math.exp(-9 * dt)); camera.up.lerp(up, 1 - Math.exp(-5 * dt)).normalize();
    camera.lookAt(_u.copy(p.pos).addScaledVector(fwd, 90).addScaledVector(up, 4));
  } else if (game.cam === 2) {            // showcase orbit around the aircraft
    const a = game.orbitA ?? game.t * 0.3, rt = _u.crossVectors(up, fwd), r = game.orbitR ?? 30;
    camera.position.copy(p.pos).addScaledVector(fwd, Math.cos(a) * r).addScaledVector(rt, Math.sin(a) * r).addScaledVector(up, game.orbitH ?? 7); camera.up.copy(up); camera.lookAt(p.pos);
  } else {
    camera.position.copy(p.pos).addScaledVector(up, 2.4).addScaledVector(fwd, 1); camera.up.copy(up); camera.lookAt(_u.copy(camera.position).add(fwd));
  }
  game.world.up(p.pos, _u); key.target.position.copy(p.pos); key.position.copy(camera.position).sub(p.pos).normalize().multiplyScalar(0.7).add(_u).addScaledVector(up, 0.5).add(p.pos);
  game.shake = Math.max(0, game.shake - dt * 2);
  const sh = game.shake * 1.5 + clamp((p.windSpeed - 30) / 150, 0, 0.6);
  if (sh > 0) camera.position.add(_u.set(rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)).multiplyScalar(sh));
  const fov = 68 + 16 * clamp(p.speed / 270, 0, 1.2) + p.boost * 0.15 + 22 * clamp(((p.warpF ?? 1) - 1) / 40, 0, 1);
  if (Math.abs(fov - camera.fov) > 0.05) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 4); camera.updateProjectionMatrix(); }
  p.mesh.visible = game.cam !== 1;
  if (game.world.sky) game.world.sky.position.copy(camera.position);
}

// ------------------------------------------------------------ HUD
function drawHud() {
  const W = hudCanvas.width, H = hudCanvas.height, p = game.player, w = game.world; ctx.clearRect(0, 0, W, H);
  if (!game.running) return;
  ctx.font = '13px ui-monospace,Menlo,monospace'; ctx.textBaseline = 'middle'; ctx.lineWidth = 1.5;
  const proj = v => { _u.copy(v).applyMatrix4(camera.matrixWorldInverse); const front = _u.z < 0; const cx = _u.x, cy = _u.y; _u.applyMatrix4(camera.projectionMatrix); return { x: (_u.x * 0.5 + 0.5) * W, y: (-_u.y * 0.5 + 0.5) * H, front, cx, cy }; };
  if (p.alive) {
    const fwd = _v.copy(Z).applyQuaternion(p.quat), a = proj(_w.copy(p.pos).addScaledVector(fwd, 700));
    if (a.front) { ctx.strokeStyle = '#7ff'; ctx.beginPath(); ctx.arc(a.x, a.y, 13, 0, 7); ctx.moveTo(a.x - 22, a.y); ctx.lineTo(a.x - 6, a.y); ctx.moveTo(a.x + 6, a.y); ctx.lineTo(a.x + 22, a.y); ctx.moveTo(a.x, a.y - 22); ctx.lineTo(a.x, a.y - 6); ctx.stroke(); }
  }
  game.hitT = (game.hitT ?? 0) - 1 / 60;
  if (game.hitT > 0) { ctx.strokeStyle = '#fff'; ctx.beginPath(); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { ctx.moveTo(W / 2 + a * 8, H / 2 + b * 8); ctx.lineTo(W / 2 + a * 18, H / 2 + b * 18); } ctx.stroke(); }
  { let ne = null, nd = 1500; for (const e of game.enemies) if (e.alive) { const d = e.pos.distanceTo(p.pos); if (d < nd) { nd = d; ne = e; } }
    if (ne && p.alive) { const tt = nd / p.spec.gun.speed, a = proj(_w.copy(ne.pos).addScaledVector(ne.vel, tt).addScaledVector(p.vel, -tt));    // where to aim so the shells meet the target
      if (a.front) { ctx.strokeStyle = '#fa3'; ctx.beginPath(); ctx.arc(a.x, a.y, 6, 0, 7); ctx.moveTo(a.x - 11, a.y); ctx.lineTo(a.x + 11, a.y); ctx.moveTo(a.x, a.y - 11); ctx.lineTo(a.x, a.y + 11); ctx.stroke(); } } }
  for (const e of game.enemies) {
    if (!e.alive) continue; const s = proj(e.pos), d = e.pos.distanceTo(p.pos);
    if (s.front && s.x > 0 && s.x < W && s.y > 0 && s.y < H) {
      const r = clamp(9000 / d, 10, 46); ctx.strokeStyle = d < 800 ? '#ff5' : '#f55'; ctx.strokeRect(s.x - r, s.y - r, 2 * r, 2 * r);
      ctx.fillStyle = '#f99'; ctx.fillText(`${e.spec.short} ${Math.round(d)}m`, s.x + r + 5, s.y - r + 5);
      ctx.fillStyle = '#f55'; ctx.fillRect(s.x - r, s.y + r + 4, 2 * r * clamp(e.hp / e.spec.hp, 0, 1), 3);
    } else {
      const l = Math.hypot(s.cx, s.cy) || 1, ax = s.cx / l, ay = -s.cy / l, R = Math.min(W, H) * 0.42, x = W / 2 + ax * R, y = H / 2 + ay * R;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(ay, ax)); ctx.fillStyle = '#f55'; ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, 8); ctx.lineTo(-8, -8); ctx.fill(); ctx.restore();
    }
  }
  // gauges
  const bar = (x, y, f, c, label) => { ctx.fillStyle = '#0a1a2a'; ctx.fillRect(x, y, 160, 9); ctx.fillStyle = c; ctx.fillRect(x, y, 160 * clamp(f, 0, 1), 9); ctx.fillStyle = '#bef'; ctx.fillText(label, x + 170, y + 5); };
  const x0 = 24, y0 = H - 118;
  ctx.fillStyle = '#7ff'; ctx.font = 'bold 15px ui-monospace,Menlo,monospace'; ctx.fillText(p.spec.name, x0, y0 - 18); ctx.font = '13px ui-monospace,Menlo,monospace';
  ctx.fillStyle = '#bef'; ctx.fillText(`SPD ${String(Math.round(p.speed * 3.6)).padStart(4)} km/h    ALT ${p.alt > 99999 ? '   —' : String(Math.round(p.alt ?? 0)).padStart(4) + ' m'}    WIND ${Math.round(p.windSpeed ?? 0)} m/s`, x0, y0 + 6);
  bar(x0, y0 + 26, p.thr, '#4cf', `THR ${Math.round(p.thr * 100)}%  (thrust ${Math.round(p.thrEff * 100)}%)`);
  bar(x0, y0 + 44, p.hp / p.spec.hp, p.hp < p.spec.hp * 0.35 ? '#f44' : '#5f8', `HULL ${Math.max(0, Math.round(p.hp))}`);
  if (p.alive && p.speed < p.spec.stall * 1.15) { ctx.fillStyle = '#fa3'; ctx.fillText('STALL', x0, y0 + 70); }
  if (p.alive && p.alt > w.ceiling) { ctx.fillStyle = '#fa3'; ctx.fillText('LEAVING THE MANIFOLD — DESCEND', x0 + 70, y0 + 70); }
  ctx.fillStyle = '#f9c'; ctx.fillText(`${w.name.toUpperCase()}   WAVE ${game.wave}   HOSTILES ${game.enemies.filter(e => e.alive).length}`, 24, 26);
  ctx.fillStyle = '#fff'; ctx.fillText(`SCORE ${game.score}   KILLS ${game.kills}   ${fps.toFixed(0)} fps`, 24, 46);
  w.hud?.(ctx, proj, W, H, p);
  // radar
  const rx = W - 100, ry = 100, rr = 76; ctx.strokeStyle = '#3a8'; ctx.fillStyle = 'rgba(0,20,20,.5)'; ctx.beginPath(); ctx.arc(rx, ry, rr, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(rx, ry, rr / 2, 0, 7); ctx.stroke(); ctx.fillStyle = '#7ff'; ctx.fillRect(rx - 2, ry - 4, 4, 8);
  _q.copy(p.quat).invert();
  for (const e of game.enemies) { if (!e.alive) continue; _u.copy(e.pos).sub(p.pos).applyQuaternion(_q); const l = Math.hypot(_u.x, _u.z), f = Math.min(1, l / 3000) * rr / (l || 1); ctx.fillStyle = _u.y > 0 ? '#f77' : '#c33'; ctx.fillRect(rx - _u.x * f - 3, ry - _u.z * f - 3, 6, 6); }
  if (game.msgT > 0) { ctx.globalAlpha = Math.min(1, game.msgT); ctx.font = 'bold 22px ui-monospace,Menlo,monospace'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.shadowColor = '#f0f'; ctx.shadowBlur = 18; ctx.fillText(game.msg, W / 2, H * 0.22); ctx.shadowBlur = 0; ctx.textAlign = 'left'; ctx.globalAlpha = 1; }
}

// ------------------------------------------------------------ loop
let last = performance.now(), fps = 60, slow = 0;
function simTick(dt) {
    game.t += dt; game.msgT -= dt;
    updatePlayer(dt);
    for (const e of game.enemies) if (e.alive) updateEnemy(e, dt);
    for (const f of game.friends) updateFriend(f, dt); updateParrots(dt);
    for (let i = game.enemies.length - 1; i >= 0; i--) if (!game.enemies[i].alive) { removeCraft(game.enemies[i]); game.enemies.splice(i, 1); }
    if (!game.enemies.length) { game.waveTimer -= dt; if (game.waveTimer <= 0 && game.player.alive) { game.wave++; const n = Math.min(2 + game.wave, 8); for (let i = 0; i < n; i++) spawnEnemy(); game.waveTimer = 4; game.say(`WAVE ${game.wave} — ${n} HOSTILES INBOUND`); } }
    if (game.world.warp) for (const e of game.enemies) if (e.alive && e.pos.distanceTo(game.player.pos) > 9000) e.alive = false;
    game.world.update(dt, game.t, game);
    updateBullets(dt); updateFx(dt); updateFlow(dt);
    syncMesh(game.player, dt); for (const e of game.enemies) syncMesh(e, dt); for (const f of game.friends) syncMesh(f, dt);
}
game.simulate = (secs, onStep) => { for (let t = 0; t < secs; t += 1 / 60) { simTick(1 / 60); onStep?.(); } for (let i = 0; i < 30; i++) updateCamera(0.1); };
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; fps += (1 / Math.max(dt, 1e-3) - fps) * 0.05;
  if (game.running && game.world) {
    simTick(dt);
    updateCamera(dt);
    if (ac) { const p = game.player; engOsc.frequency.value = (p.spec.look.prop ? 55 : 95) + p.thrEff * 60 + p.speed * 0.25; engGain.gain.value = p.alive ? 0.035 : 0; }
    if (useBloom && fps < 22) { if ((slow += dt) > 4) { useBloom = false; game.say('BLOOM DISABLED FOR PERFORMANCE (B TO TOGGLE)'); } } else slow = 0;
  } else if (game.world) {       // menu: slow orbit
    game.t += dt; game.world.update(dt, game.t, game); updateFlow(dt);
    const p = game.player; game.world.up(p.pos, _v); _w.copy(Z).applyQuaternion(p.quat); _u.crossVectors(_v, _w);
    const a = game.t * 0.25; camera.position.copy(p.pos).addScaledVector(_w, Math.cos(a) * 55).addScaledVector(_u, Math.sin(a) * 55).addScaledVector(_v, 14);
    camera.up.copy(_v); camera.lookAt(p.pos); syncMesh(p, dt); p.mesh.visible = true; if (game.world.sky) game.world.sky.position.copy(camera.position);
  }
  lens.uniforms.uT.value = (performance.now() % 1000) / 37; if (useBloom) composer.render(); else renderer.render(scene, camera);
  drawHud();
}

// ------------------------------------------------------------ menu + input
const menu = document.getElementById('menu');
function buildMenu() {
  const pd = document.getElementById('planes'), wd = document.getElementById('worlds'); pd.innerHTML = wd.innerHTML = '';
  for (const id of PLANE_IDS) { const s = PLANES[id], d = document.createElement('div'); d.className = 'card' + (id === game.planeId ? ' sel' : '');
    d.innerHTML = `<b>${s.short}</b><span>${s.blurb}</span><i>${s.stats}</i>`; d.onclick = () => { game.planeId = id; spawnPlayer(); buildMenu(); }; pd.appendChild(d); }
  WORLD_INFO.forEach((s, i) => { const d = document.createElement('div'); d.className = 'card' + (i === game.worldIdx ? ' sel' : ''); d.style.width = '300px';
    d.innerHTML = `<b>${i + 1} · ${s.name}</b><span>${s.desc}</span>`; d.onclick = () => { setWorld(i); buildMenu(); }; wd.appendChild(d); });
}
function start() { initAudio(); menu.classList.add('hidden'); game.running = true; game.say(game.world.name.toUpperCase(), 3); }
function openMenu() { game.running = false; buildMenu(); menu.classList.remove('hidden'); if (engGain) engGain.gain.value = 0; }
document.getElementById('start').onclick = start;
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (e.repeat) return; keys.add(e.code);
  if (!game.running) { if (e.code === 'Enter') start(); return; }
  if (e.code === 'KeyC') game.cam = (game.cam + 1) % 3;
  if (e.code === 'KeyB') { useBloom = !useBloom; slow = -1e9; }
  if (e.code === 'KeyM' || e.code === 'Escape') openMenu();
  if (e.code === 'KeyP') { game.planeId = PLANE_IDS[(PLANE_IDS.indexOf(game.planeId) + 1) % PLANE_IDS.length]; spawnPlayer(); game.say(PLANES[game.planeId].name.toUpperCase()); }
  if (/^Digit[1-5]$/.test(e.code)) setWorld(+e.code.slice(5) - 1);
  game.world.onKey?.(e.code);
  if (e.code === 'KeyG') teleport();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => { keys.clear(); mouseFire = false; });
hudCanvas.style.pointerEvents = 'none';
glCanvas.addEventListener('mousedown', () => { mouseFire = true; }); addEventListener('mouseup', () => { mouseFire = false; });

setWorld(game.worldIdx); buildMenu();
if (params.get('autostart')) start();
requestAnimationFrame(frame);
