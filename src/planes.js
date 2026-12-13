import * as THREE from 'three';

// Units: metres, m/s, rad/s. Local frame: +Z nose, +Y up, +X left wing.
export const PLANES = {
  me262: {
    short: 'Me 262', name: 'Messerschmitt Me 262 A-1a "Schwalbe"',
    blurb: 'Twin-jet. Fastest gun platform, slow spool-up, wide turns.', stats: '870 km/h · 4x30mm MK 108',
    maxSpeed: 242, stall: 64, accel: 0.13, spool: 0.28, pitch: 1.0, roll: 2.3, yaw: 0.45, hp: 140, turnDrag: 1.5,
    gun: { rate: 11, dmg: 32, speed: 640, spread: 0.007, ports: [[-0.45, 0.25], [0.45, 0.25], [-0.3, -0.1], [0.3, -0.1]], color: 0xffc060 },
    look: { len: 10.6, fusR: 0.78, span: 12.6, root: 2.7, tip: 1.2, sweep: 2.5, wingZ: 1.5, wingY: -0.35, tailSpan: 4.0, finH: 1.9, tailY: 0.9,
            body: 0x5d6f62, wing: 0x4c5c52, accent: 0xe8c840, nacelles: 2.55, jetNose: true, camo: 'splinter', camo2: 0x3d4a3c, under: 0x9fb4bc, mark: 'cross', dihedral: 0.1, thick: 0.11, tri: 1, canopy: [-0.1, 0.19, 0.5, 0.56] }
  },
  spitfire: {
    short: 'Spitfire', name: 'Supermarine Spitfire Mk IX',
    blurb: 'Superb turn rate, balanced guns.', stats: '650 km/h · 2x20mm + 4x.303',
    maxSpeed: 181, stall: 40, accel: 0.32, spool: 1.5, pitch: 1.55, roll: 2.6, yaw: 0.6, hp: 100, turnDrag: 0.8,
    gun: { rate: 20, dmg: 11, speed: 840, spread: 0.008, ports: [[-2.2, -0.2], [2.2, -0.2], [-2.8, -0.2], [2.8, -0.2]], color: 0xffee88 },
    look: { len: 9.5, fusR: 0.62, span: 11.2, root: 2.5, tip: 0.9, sweep: 0.5, wingZ: 1.6, wingY: -0.4, tailSpan: 3.2, finH: 1.5, tailY: 0.25,
            body: 0x6d7650, wing: 0x596443, accent: 0xd8d8d8, prop: true, camo: 'raf', camo2: 0x5a6068, under: 0xb9c2c4, mark: 'raf', dihedral: 0.1, thick: 0.12, ellip: true, blades: 4, stacks: true, canopy: [-0.12, 0.12, 0.42, 0.5] }
  },
  p51: {
    short: 'P-51D', name: 'North American P-51D Mustang',
    blurb: 'Fast, long-legged energy fighter.', stats: '700 km/h · 6x.50 cal',
    maxSpeed: 196, stall: 45, accel: 0.30, spool: 1.5, pitch: 1.35, roll: 2.9, yaw: 0.55, hp: 110, turnDrag: 0.9,
    gun: { rate: 26, dmg: 8, speed: 880, spread: 0.007, ports: [[-2.1, -0.2], [2.1, -0.2], [-2.5, -0.2], [2.5, -0.2], [-2.9, -0.2], [2.9, -0.2]], color: 0xfff0a0 },
    look: { len: 9.8, fusR: 0.66, span: 11.3, root: 2.6, tip: 1.3, sweep: 0.3, wingZ: 1.5, wingY: -0.45, tailSpan: 4.0, finH: 1.6, tailY: 0.3,
            body: 0xc4ccd4, wing: 0xb4bcc6, accent: 0xd03030, prop: true, metal: true, camo: 'metal', under: 0xc4ccd4, mark: 'usaf', dihedral: 0.09, thick: 0.13, blades: 4, stacks: true, scoop: true, canopy: [-0.16, 0.1, 0.42, 0.62] }
  },
  zero: {
    short: 'A6M Zero', name: 'Mitsubishi A6M5 Zero',
    blurb: 'Turns inside anything. Fragile.', stats: '565 km/h · 2x20mm + 2x7.7mm',
    maxSpeed: 157, stall: 33, accel: 0.34, spool: 1.6, pitch: 1.85, roll: 2.4, yaw: 0.7, hp: 70, turnDrag: 0.6,
    gun: { rate: 16, dmg: 12, speed: 760, spread: 0.009, ports: [[-2.0, -0.2], [2.0, -0.2], [-0.25, 0.5], [0.25, 0.5]], color: 0xffd0a0 },
    look: { len: 9.1, fusR: 0.64, span: 11.0, root: 2.4, tip: 1.1, sweep: 0.35, wingZ: 1.7, wingY: -0.45, tailSpan: 3.6, finH: 1.4, tailY: 0.25,
            body: 0xd9d9c6, wing: 0xcfcfbc, accent: 0x202020, prop: true, camo: 'plain', under: 0xcfcfbc, mark: 'hinomaru', dihedral: 0.1, thick: 0.12, roundTip: 0.2, blades: 3, radial: true, canopy: [-0.14, 0.14, 0.42, 0.52] }
  },
  komet: {
    short: 'Me 163', name: 'Messerschmitt Me 163 B Komet',
    blurb: 'Rocket interceptor. Absurd speed and climb, tiny airframe.', stats: '960 km/h · 2x30mm MK 108',
    maxSpeed: 267, stall: 58, accel: 0.5, spool: 2.5, pitch: 1.25, roll: 3.0, yaw: 0.4, hp: 75, turnDrag: 1.2,
    gun: { rate: 9, dmg: 32, speed: 640, spread: 0.007, ports: [[-1.2, -0.1], [1.2, -0.1]], color: 0xffc060 },
    look: { len: 5.9, fusR: 0.85, span: 9.3, root: 2.9, tip: 1.1, sweep: 2.5, wingZ: 1.2, wingY: 0, tailSpan: 0, finH: 1.9, tailY: 0.3,
            body: 0xb23232, wing: 0x8f2a2a, accent: 0xe8c840, rocket: true, jetNose: true, camo: 'plain', under: 0x9fb4bc, mark: 'cross', dihedral: 0.02, thick: 0.13, canopy: [-0.02, 0.3, 0.52, 0.5] }
  }
};
export const PLANE_IDS = Object.keys(PLANES);

// ---- procedural skins: paint, camouflage, panel lines, rivets, weathering and national markings drawn on canvases
const hex = c => '#' + c.toString(16).padStart(6, '0');
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const MARKS = {
  cross(x, r) { for (const [k, col] of [[1, '#f4f4f0'], [0.78, '#141414']]) { x.fillStyle = col; x.fillRect(-r * k, -r * 0.3 * k - (k < 1 ? 0 : 0), 2 * r * k, r * 0.6 * (k < 1 ? 0.62 : 1)); x.fillRect(-r * 0.3 * (k < 1 ? 0.62 : 1), -r * k, r * 0.6 * (k < 1 ? 0.62 : 1), 2 * r * k); }
    x.fillStyle = '#141414'; x.fillRect(-r * 0.78, -r * 0.186, r * 1.56, r * 0.372); },
  raf(x, r, ring) { for (const [k, col] of [[ring ? 1.18 : 0, '#d8b020'], [1, '#1c2a5c'], [0.62, '#ecebe4'], [0.3, '#b01c20']]) if (k) { x.fillStyle = col; x.beginPath(); x.arc(0, 0, r * k, 0, 7); x.fill(); } },
  usaf(x, r) { x.fillStyle = '#1c2a5c'; x.fillRect(-r * 2.1, -r * 0.42, r * 4.2, r * 0.84); x.fillStyle = '#f0f0ec'; x.fillRect(-r * 2, -r * 0.32, r * 4, r * 0.64);
    x.fillStyle = '#1c2a5c'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.fillStyle = '#f0f0ec'; x.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.38 : r * 0.97; x.lineTo(Math.cos(a) * q, Math.sin(a) * q); } x.fill(); },
  hinomaru(x, r) { x.fillStyle = '#f0efe8'; x.beginPath(); x.arc(0, 0, r * 1.1, 0, 7); x.fill(); x.fillStyle = '#b4161c'; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }
};
const skinCache = {};
function makeSkins(id) {
  if (skinCache[id]) return skinCache[id];
  const L = PLANES[id].look, S = 1024, R = rng(id.length * 7919 + L.span * 131);
  const cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return [c, c.getContext('2d')]; };
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  // layout: wing canvas is a plan view (u across the span, v tail to nose); fuselage canvas is a side view (u tail to nose, v belly to spine)
  const paint = (wingView, baseCol) => {
    const [c, x] = cv(), [bc, bx] = cv(), [rc, rx] = cv();
    x.fillStyle = hex(baseCol); x.fillRect(0, 0, S, S); bx.fillStyle = '#808080'; bx.fillRect(0, 0, S, S); rx.fillStyle = L.metal ? '#707070' : '#d8d8d8'; rx.fillRect(0, 0, S, S);
    if (baseCol !== L.under) {
      if (L.camo === 'splinter') { x.fillStyle = hex(L.camo2); for (let i = 0; i < 9; i++) { x.beginPath(); const cx = R() * S, cy = R() * S; for (let k = 0; k < 5; k++) { const a = k * 1.26 + R(), q = 90 + R() * 190; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * 1.4); } x.fill(); }
        for (let i = 0; i < 500; i++) { x.fillStyle = R() < 0.5 ? hex(L.camo2) : hex(baseCol); x.globalAlpha = 0.35; x.beginPath(); x.arc(R() * S, R() * S, 4 + R() * 14, 0, 7); x.fill(); } x.globalAlpha = 1; }
      if (L.camo === 'raf') { x.fillStyle = hex(L.camo2); x.filter = 'blur(3px)'; for (let i = 0; i < 7; i++) { x.beginPath(); const cx = R() * S, cy = R() * S; for (let k = 0; k <= 14; k++) { const a = k / 14 * 6.283, q = 120 + 80 * Math.sin(a * 3 + i) + R() * 30; x.lineTo(cx + Math.cos(a) * q * 1.5, cy + Math.sin(a) * q); } x.fill(); } x.filter = 'none'; }
      if (L.camo === 'metal') for (let i = 0; i < 260; i++) { const g = 150 + R() * 90 | 0; x.fillStyle = `rgba(${g},${g + 4},${g + 10},0.28)`; x.fillRect((R() * 16 | 0) * 64, (R() * 16 | 0) * 64, 64 * (1 + (R() * 2 | 0)), 64); }
    }
    // weathering: streaks along the airflow, grime, chips, faded paint
    for (let i = 0; i < 1400; i++) { const px = R() * S, py = R() * S, len = 30 + R() * 160, d = R() < 0.6; x.strokeStyle = d ? 'rgba(20,18,14,0.07)' : 'rgba(235,235,225,0.05)'; x.lineWidth = 1 + R() * 3; x.beginPath(); x.moveTo(px, py); if (wingView) x.lineTo(px + R() * 4, py + len); else x.lineTo(px - len, py + R() * 4); x.stroke(); }
    for (let i = 0; i < 5000; i++) { const g = R() * 255 | 0; x.fillStyle = `rgba(${g},${g},${g},0.05)`; x.fillRect(R() * S, R() * S, 2 + R() * 5, 2 + R() * 5); rx.fillStyle = `rgba(${g},${g},${g},0.25)`; rx.fillRect(R() * S, R() * S, 3 + R() * 14, 3 + R() * 14); }
    if (!L.metal) for (let i = 0; i < 500; i++) { x.fillStyle = 'rgba(190,195,200,0.5)'; const px = R() * S, py = R() * S; x.fillRect(px, py, 1 + R() * 3, 1 + R() * 2); rx.fillStyle = '#404040'; rx.fillRect(px, py, 3, 2); }
    // panel lines and rivet rows (colour, bump and roughness)
    const line = (x0, y0, x1, y1) => { for (const [q, st, lw] of [[x, 'rgba(8,8,8,0.38)', 1.1], [bx, '#484848', 1.6], [rx, '#f0f0f0', 1.6]]) { q.strokeStyle = st; q.lineWidth = lw; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }
      x.strokeStyle = 'rgba(0,0,0,0.06)'; x.lineWidth = 6; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); x.stroke(); };
    const rivets = (x0, y0, x1, y1) => { const n = Math.hypot(x1 - x0, y1 - y0) / 7 | 0; for (let i = 0; i <= n; i++) { const px = x0 + (x1 - x0) * i / n, py = y0 + (y1 - y0) * i / n; x.fillStyle = 'rgba(10,10,10,0.2)'; x.fillRect(px - 0.6, py - 0.6, 1.2, 1.2); bx.fillStyle = '#606060'; bx.fillRect(px - 1, py - 1, 2, 2); } };
    const nA = wingView ? 15 : 13, nB = wingView ? 7 : 5;
    for (let i = 1; i < nA; i++) { const q = i / nA * S + (R() - 0.5) * 6; if (wingView) { line(q, 0, q, S); rivets(q + 5, 0, q + 5, S); } else { line(q, 0, q, S); rivets(q + 5, 0, q + 5, S); } }
    for (let i = 1; i < nB; i++) { const q = i / nB * S + (R() - 0.5) * 8; line(0, q, S, q); rivets(0, q + 5, S, q + 5); }
    for (let i = 0; i < 26; i++) { const px = R() * S, py = R() * S, w = 20 + R() * 40, h = 14 + R() * 26; line(px, py, px + w, py); line(px + w, py, px + w, py + h); line(px + w, py + h, px, py + h); line(px, py + h, px, py); }   // access hatches
    return [c, x, bc, rc];
  };
  const SPAN = L.span * 1.04, mW = (ctx, px, pz, fn) => { ctx.save(); ctx.translate((px / SPAN + 0.5) * S, (0.5 - pz / L.len) * S); ctx.scale(S / SPAN, S / L.len); fn(ctx); ctx.restore(); };
  const circ = Math.PI * L.fusR * 1.1, mF = (ctx, pz, v, fn) => { ctx.save(); ctx.translate((pz / L.len + 0.5) * S, v * S); ctx.scale(S / L.len, S / circ); fn(ctx); ctx.restore(); };
  const [wc, wx, wb, wr] = paint(true, L.wing), [fc, fx, fb, fr] = paint(false, L.body), [uc, ux, ub, ur] = paint(true, L.under);
  const mz = L.wingZ - L.sweep * 0.66 - (L.root + L.tip) * 0.25, mr = Math.min(0.75, (L.root + L.tip) * 0.2), mk = MARKS[L.mark];
  for (const [ctx, top] of [[wx, 1], [ux, 0]]) for (const sx of [-1, 1]) { if (L.mark === 'usaf' && sx * (top ? 1 : -1) < 0) continue; mW(ctx, sx * L.span * 0.33, mz, q => { if (L.mark === 'usaf') q.rotate(Math.PI / 2 * 0); mk(q, L.mark === 'usaf' ? mr * 0.8 : mr); }); }
  for (const sx of [-1, 1]) for (let k = 0; k < 5 && (id === 'p51' || id === 'spitfire'); k++) for (const ctx of [wx, ux]) mW(ctx, sx * (L.span * 0.16 + k * 0.38), mz + 0.1, q => { q.fillStyle = k % 2 ? '#141414' : '#eeeeea'; q.fillRect(-0.19, -L.root, 0.38, 2 * L.root); });   // invasion stripes
  const fz = -L.len * (L.nacelles || L.rocket ? 0.2 : 0.17);
  mF(fx, fz, 0.52, q => mk(q, L.fusR * (L.mark === 'usaf' ? 0.42 : 0.6), true));
  if (id === 'me262') { mF(fx, fz - 1.3, 0.5, q => { q.fillStyle = '#d8b020'; q.fillRect(-0.3, -3, 0.6, 6); }); mF(fx, fz + 1.5, 0.5, q => { q.fillStyle = '#f0f0ec'; q.font = 'bold 1px sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.scale(1, 1); q.fillText('8', 0, 0); }); }
  if (id === 'spitfire') mF(fx, fz - 1.4, 0.5, q => { q.fillStyle = '#b8c8b0'; q.fillRect(-0.22, -3, 0.44, 6); });
  if (id === 'p51') { for (let i = 0; i < 6; i++) for (let j = 0; j < 12; j++) mF(fx, L.len * 0.34 + i * 0.28, j / 12 + 0.04, q => { q.fillStyle = (i + j) % 2 ? '#d8b020' : '#141414'; q.fillRect(-0.14, -0.14, 0.28, 0.28); });
    mF(fx, L.len * 0.2, 0.9, q => { q.fillStyle = '#2c3424'; q.fillRect(-2.2, -0.5, 4.4, 1); }); }
  if (L.radial) mF(fx, L.len * 0.42, 0.5, q => { q.fillStyle = '#121214'; q.fillRect(-0.85, -3, 2, 6); });
  if (id === 'komet') mF(fx, L.len * 0.36, 0.5, q => { q.fillStyle = hex(L.accent); q.fillRect(0, -3, 2, 6); });
  // exhaust and gun soot
  if (L.stacks) for (const v of [0.42]) mF(fx, L.len * 0.18, v, q => { const g = q.createLinearGradient(1.6, 0, -2.4, 0); g.addColorStop(0, 'rgba(15,12,10,0.75)'); g.addColorStop(1, 'rgba(15,12,10,0)'); q.fillStyle = g; q.fillRect(-2.4, -0.28, 4, 0.56); });
  if (L.nacelles) for (const sx of [-1, 1]) mW(ux, sx * L.nacelles, L.wingZ - 3.6, q => { const g = q.createLinearGradient(0, -1, 0, 1.6); g.addColorStop(0, 'rgba(15,12,10,0.7)'); g.addColorStop(1, 'rgba(15,12,10,0)'); q.fillStyle = g; q.fillRect(-0.45, -1, 0.9, 2.6); });
  const mat = (c, b, r, o = {}) => new THREE.MeshStandardMaterial({ map: tex(c, true), bumpMap: tex(b), bumpScale: 0.6, roughnessMap: tex(r), roughness: L.metal ? 0.6 : 0.85, metalness: L.metal ? 0.7 : 0.15, envMapIntensity: L.metal ? 1.3 : 0.8, side: THREE.DoubleSide, ...o });
  return skinCache[id] = { wing: mat(wc, wb, wr), body: mat(fc, fb, fr), under: mat(uc, ub, ur) };
}

// ---- lofted geometry
// fuselage: rings of a superellipse; st = [z, halfWidth, top, bottom, exponent, tri] (tri widens the belly, as on the Me 262)
function loftBody(st, len, seg = 32, vSplit = 0.6) {
  const pos = [], uv = [], top = [], bot = [];
  for (const [z, w, yt, yb, n = 2.2, tri = 0] of st) for (let j = 0; j <= seg; j++) {
    const a = j / seg * Math.PI * 2, cx = Math.sin(a), cy = Math.cos(a), e = 2 / n, yc = (yt + yb) / 2;
    pos.push(w * Math.sign(cx) * Math.pow(Math.abs(cx), e) * (1 - tri * 0.3 * cy), cy >= 0 ? yc + (yt - yc) * Math.pow(cy, e) : yc - (yc - yb) * Math.pow(-cy, e), z);
    uv.push(z / len + 0.5, 1 - (a <= Math.PI ? a : 2 * Math.PI - a) / Math.PI);
  }
  for (let i = 0; i < st.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1, v = Math.abs((j + 0.5) / seg * 2 - 1); (v < 1 - vSplit ? bot : top).push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...top, ...bot]); g.addGroup(0, top.length, 0); g.addGroup(top.length, bot.length, 1); g.computeVertexNormals();
  const nm = g.attributes.normal; for (let i = 0; i < st.length; i++) { const a = i * (seg + 1), b = a + seg; const x = nm.getX(a) + nm.getX(b), y = nm.getY(a) + nm.getY(b), z = nm.getZ(a) + nm.getZ(b), l = Math.hypot(x, y, z) || 1; nm.setXYZ(a, x / l, y / l, z / l); nm.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
// one wing half with a NACA-style section, taper or elliptical planform, sweep, dihedral and a rounded tip
function loftWing(side, o, uvSpan, len) {
  const N = 18, M = 28, pos = [], uv = [], top = [], bot = [], s = o.span;
  for (let i = 0; i <= N; i++) {
    const eta = 1 - Math.pow(1 - i / N, 1.7), rt = o.roundTip ?? 0.06; let c = o.ellip ? o.root * Math.sqrt(Math.max(0.0009, 1 - eta * eta)) : o.root + (o.tip - o.root) * eta;
    if (!o.ellip && eta > 1 - rt) c *= Math.sqrt(Math.max(0.004, 1 - Math.pow((eta - (1 - rt)) / rt, 2)));
    const zLE = o.ellip ? o.z - (o.root - c) * 0.32 : o.z - o.sweep * eta - (o.root + (o.tip - o.root) * eta - c) * 0.5, x = side * (o.x0 + eta * s), y = o.y + o.dihedral * eta * s, t = o.thick * (1 - 0.3 * eta);
    for (let k = 0; k <= M; k++) { const th = k / M * Math.PI * 2, xc = (1 + Math.cos(th)) / 2, up = k <= M / 2 ? 1 : -1;
      const yt = 5 * t * (0.2969 * Math.sqrt(xc) - 0.126 * xc - 0.3516 * xc * xc + 0.2843 * xc ** 3 - 0.1036 * xc ** 4) * c;
      pos.push(x, y + up * yt * (up > 0 ? 1.15 : 0.85) + 0.06 * xc * (1 - xc) * c, zLE - xc * c); uv.push(x / uvSpan + 0.5, (zLE - xc * c) / len + 0.5); }
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < M; k++) { const a = i * (M + 1) + k, b = a + M + 1; (k < M / 2 ? top : bot).push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex([...top, ...bot]); g.addGroup(0, top.length, 0); g.addGroup(top.length, bot.length, 1); g.computeVertexNormals(); return g;
}

export function buildPlane(id, hostile = false) {
  const L = PLANES[id].look, g = new THREE.Group(), inner = new THREE.Group();
  inner.scale.setScalar(1.6); g.add(inner);
  let sk = makeSkins(id); if (hostile) { sk = { ...sk }; for (const k in sk) { sk[k] = sk[k].clone(); sk[k].emissive.set(0x8a1414); sk[k].emissiveIntensity = 0.55; } }
  const std = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.3, ...extra });
  const accent = std(L.accent), dark = std(0x0b0b0d, { roughness: 0.85 }), steel = std(0x9a9fa6, { roughness: 0.3, metalness: 1 }), rubber = std(0x18181a, { roughness: 0.95, metalness: 0 });
  const h = L.len / 2, R = L.fusR, add = (geo, m, par = inner) => { const me = new THREE.Mesh(geo, m); par.add(me); return me; };
  // fuselage stations as fractions of length: [f, width, top, bottom, exponent, tri]
  const tu = L.tailY * 0.5, FS = L.rocket
    ? [[-0.5, 0.2, 0.18, -0.18], [-0.42, 0.45, 0.48, -0.42], [-0.25, 0.8, 0.85, -0.8], [-0.02, 0.98, 1.02, -1], [0.16, 1, 1, -1], [0.32, 0.8, 0.74, -0.84], [0.43, 0.5, 0.4, -0.56], [0.485, 0.2, 0.12, -0.26], [0.5, 0.02, -0.06, -0.1]]
    : L.jetNose
      ? [[-0.5, 0.03, 0.3, 0.2, 2, 0], [-0.44, 0.16, 0.5, 0.02, 2, 0.1], [-0.3, 0.42, 0.72, -0.36, 2.2, 0.5], [-0.12, 0.74, 0.9, -0.74, 2.5, 0.9], [0.06, 1, 0.98, -0.98, 2.6, 1], [0.2, 0.96, 0.94, -0.98, 2.6, 1], [0.32, 0.74, 0.7, -0.84, 2.4, 0.7], [0.42, 0.44, 0.36, -0.6, 2.2, 0.3], [0.475, 0.2, 0.1, -0.36, 2, 0.1], [0.5, 0.02, -0.12, -0.18, 2, 0]]
      : L.radial
        ? [[-0.5, 0.03, 0.16, 0.06], [-0.43, 0.18, 0.4, -0.12], [-0.25, 0.5, 0.72, -0.5], [-0.05, 0.84, 1.02, -0.9], [0.14, 1, 1.1, -1], [0.3, 1.04, 1.06, -1.04, 2.1], [0.42, 1.06, 1.06, -1.06, 2], [0.455, 0.98, 0.98, -0.98, 2], [0.47, 0.55, 0.55, -0.55, 2]]
        : [[-0.5, 0.03, 0.16, 0.06], [-0.43, 0.16, 0.38, -0.1], [-0.25, 0.46, 0.7, -0.46], [-0.05, 0.8, 1.02, -0.86], [0.12, 1, 1.12, -1], [0.28, 0.96, 1.02, -1.02], [0.4, 0.78, 0.8, -0.86], [0.45, 0.56, 0.56, -0.6], [0.47, 0.4, 0.4, -0.42]];
  const st = FS.map(([f, w, yt, yb, n = 2.3, tri = 0]) => { const up = tu * Math.max(0, -f * 2) ** 2; return [f * L.len, w * R, yt * R + up, yb * R + up, n, tri * (L.tri ?? 0)]; });
  add(loftBody(st, L.len, 32, L.jetNose || L.metal ? 0.72 : 0.66), [sk.body, sk.under]);
  // wings, tailplane and fin share one lofted aerofoil builder
  const uvSpan = L.span * 1.04, W = { span: L.span / 2 - R * 0.5, x0: R * 0.5, root: L.root, tip: L.tip, sweep: L.sweep, z: L.wingZ, y: L.wingY, dihedral: L.dihedral, thick: L.thick, ellip: L.ellip, roundTip: L.roundTip };
  for (const sx of [-1, 1]) add(loftWing(sx, W, uvSpan, L.len), [sk.wing, sk.under]);
  const tz = -h + 1.55, ty = L.tailY + tu * 0.6;
  if (L.tailSpan) for (const sx of [-1, 1]) add(loftWing(sx, { span: L.tailSpan / 2, x0: 0.05, root: 1.25, tip: 0.6, sweep: 0.45, z: tz, y: ty, dihedral: 0, thick: 0.09, ellip: L.ellip, roundTip: 0.25 }, uvSpan, L.len), [sk.wing, sk.under]);
  { const fg = loftWing(1, { span: L.finH, x0: 0, root: L.rocket ? 2.2 : 1.9, tip: 0.75, sweep: L.rocket ? 1.5 : 1.15, z: -h + (L.rocket ? 2.3 : 1.95), y: 0, dihedral: 0, thick: 0.09, roundTip: 0.3 }, uvSpan, L.len); fg.rotateZ(Math.PI / 2); fg.translate(0, R * 0.2 + tu, 0); add(fg, [sk.wing, sk.wing]);
    const rud = add(new THREE.BoxGeometry(0.035, L.finH * 0.5, 0.5), accent); rud.position.set(0, R * 0.2 + tu + L.finH * 0.62, -h + 0.25); }
  // cockpit: tub, seat, pilot, glass and frames
  const [c0, c1, cw, chh] = L.canopy, cz0 = c0 * L.len, cz1 = c1 * L.len, cl = cz1 - cz0, cyb = R * (L.rocket ? 0.78 : 0.86);
  const cst = []; for (let i = 0; i <= 12; i++) { const t = i / 12, sh = Math.pow(Math.sin(Math.PI * Math.pow(t, L.metal ? 0.75 : 1.25)), 0.55); cst.push([cz0 + cl * t, Math.max(0.02, cw * R * Math.pow(Math.sin(Math.PI * t), 0.45)), cyb + chh * sh, cyb - 0.25, 2, 0]); }
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x9fc4d8, roughness: 0.04, metalness: 0, transparent: true, opacity: 0.32, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2, side: THREE.DoubleSide, depthWrite: false });
  const can = add(loftBody(cst, L.len, 20, 2), glass); can.renderOrder = 2;
  const frameM = hostile ? sk.body : std(L.metal ? 0x8c949c : L.body, { roughness: 0.6 });
  for (const t of L.metal ? [0.3] : [0.24, 0.5, 0.74]) { const k = Math.round(t * 12), [z, w, yt, yb] = cst[k]; add(loftBody([[z - 0.035, w * 1.02, yt + 0.015, yb, 2, 0], [z + 0.035, w * 1.02, yt + 0.015, yb, 2, 0]], L.len, 20, 2), frameM); }
  const seat = add(new THREE.BoxGeometry(cw * R * 0.9, 0.75, 0.12), dark); seat.position.set(0, cyb + 0.05, cz0 + cl * 0.34);
  const pil = add(new THREE.SphereGeometry(0.17, 14, 10), std(0x4a3a28, { roughness: 0.8 })); pil.position.set(0, cyb + chh * 0.55, cz0 + cl * 0.46);
  const gog = add(new THREE.BoxGeometry(0.24, 0.07, 0.1), std(0x202428, { roughness: 0.2, metalness: 0.6 })); gog.position.set(0, cyb + chh * 0.58, cz0 + cl * 0.46 + 0.13);
  const tor = add(new THREE.CapsuleGeometry(0.2, 0.3, 4, 10), std(0x55503c, { roughness: 0.9 })); tor.position.set(0, cyb + chh * 0.1, cz0 + cl * 0.45);
  const dash = add(new THREE.BoxGeometry(cw * R * 1.2, 0.3, 0.08), dark); dash.position.set(0, cyb + 0.12, cz0 + cl * 0.72);
  // navigation lights, pitot, aerial
  for (const [sx, col] of [[1, 0xff2020], [-1, 0x20ff50]]) { const nl = add(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: col })); nl.position.set(sx * (L.span / 2 - 0.06), L.wingY + L.dihedral * W.span, L.wingZ - L.sweep - L.tip * 0.3); }
  { const pg = new THREE.CylinderGeometry(0.018, 0.018, 0.9, 6); pg.rotateX(Math.PI / 2); const pt = add(pg, steel); pt.position.set(L.span / 2 - 0.5, L.wingY + L.dihedral * W.span * 0.9, L.wingZ - L.sweep * 0.9 + 0.4); }
  if (!L.jetNose) { const mast = add(new THREE.BoxGeometry(0.03, 0.55, 0.12), frameM); mast.position.set(0, R * 1.05 + 0.25, cz0 - 0.5); }
  g.userData.flames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: L.rocket ? 0xfff0c0 : 0xff9a3c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const flame = (x, y, z, r) => {
    for (const [m0, k, len] of [[flameMat, 1, 11], [coreMat, 0.5, 6]]) {
      const c = new THREE.ConeGeometry(r * k, r * len, 16, 1, true); c.rotateX(-Math.PI / 2); c.translate(0, 0, -r * len / 2);
      const m = new THREE.Mesh(c, m0); m.position.set(x, y, z); inner.add(m); g.userData.flames.push(m);
    }
  };
  const hot = new THREE.MeshBasicMaterial({ color: 0xffb060 });
  if (L.nacelles) {
    // Jumo 004 axial-flow turbojets faired into the underside of the wings
    g.userData.jets = [];
    for (const sx of [-1, 1]) {
      const ny = L.wingY + L.dihedral * (L.nacelles - R * 0.5) - 0.42, n = new THREE.Group(); n.position.set(sx * L.nacelles, ny, L.wingZ - 0.75); inner.add(n);
      const ns = [[-2.75, 0.3, 0.3, -0.3], [-2.4, 0.42, 0.42, -0.42], [-1.5, 0.56, 0.58, -0.56], [-0.2, 0.65, 0.68, -0.66], [1.3, 0.64, 0.66, -0.66], [2.2, 0.56, 0.56, -0.58], [2.5, 0.47, 0.47, -0.49], [2.56, 0.42, 0.42, -0.44]];
      add(loftBody(ns, L.len, 24, 0.5), [sk.body, sk.under], n);
      const lip = add(new THREE.TorusGeometry(0.44, 0.045, 10, 28), steel, n); lip.position.z = 2.55;
      const mouth = add(new THREE.CircleGeometry(0.43, 24), dark, n); mouth.position.z = 2.3;
      const cg = new THREE.ConeGeometry(0.2, 0.7, 16); cg.rotateX(Math.PI / 2); const cone = add(cg, steel, n); cone.position.z = 2.45;
      for (let k = 0; k < 9; k++) { const v = add(new THREE.BoxGeometry(0.02, 0.4, 0.05), steel, n); v.position.z = 2.32; v.rotation.z = k / 9 * Math.PI; }
      const nz = new THREE.CylinderGeometry(0.27, 0.33, 0.45, 20, 1, true); nz.rotateX(Math.PI / 2); const noz = add(nz, std(0x4a4038, { roughness: 0.45, metalness: 0.9, side: THREE.DoubleSide }), n); noz.position.z = -2.9;
      const on = new THREE.ConeGeometry(0.16, 0.6, 14); on.rotateX(-Math.PI / 2); const onion = add(on, std(0x3a302a, { roughness: 0.5, metalness: 0.9 }), n); onion.position.z = -3.0;
      const glow = add(new THREE.RingGeometry(0.15, 0.27, 20), hot, n); glow.rotation.y = Math.PI; glow.position.z = -2.95;
      flame(sx * L.nacelles, ny, L.wingZ - 3.85, 0.3);
      g.userData.jets.push(new THREE.Vector3(sx * L.nacelles * 1.6, ny * 1.6, (L.wingZ - 4.3) * 1.6));
    }
    for (const [gx, gy] of [[-0.3, 0.02], [0.3, 0.02], [-0.2, -0.22], [0.2, -0.22]]) { const gp = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10); gp.rotateX(Math.PI / 2); const m = add(gp, dark); m.position.set(gx, gy - 0.05, h * 0.86); }
  }
  if (L.rocket) { const nz = new THREE.CylinderGeometry(0.2, 0.3, 0.5, 18, 1, true); nz.rotateX(Math.PI / 2); const noz = add(nz, std(0x4a4038, { roughness: 0.45, metalness: 0.9, side: THREE.DoubleSide })); noz.position.z = -h - 0.1; flame(0, 0, -h - 0.2, 0.34);
    const sg = new THREE.ConeGeometry(0.1, 0.3, 10); sg.rotateX(Math.PI / 2); const gen = add(sg, accent); gen.position.set(0, -0.08 * R, h + 0.1);                       // nose generator propeller hub
    const skid = add(new THREE.BoxGeometry(0.22, 0.1, 2.2), steel); skid.position.set(0, -R * 1.02, 0.6); }
  if (L.prop) {
    const hubZ = 0.47 * L.len, sr = (L.radial ? 0.5 : 0.4) * R;
    const sp = new THREE.LatheGeometry([[0, 0.78], [sr * 0.35, 0.62], [sr * 0.7, 0.36], [sr * 0.92, 0.12], [sr, -0.05]].map(q => new THREE.Vector2(q[0], q[1])), 24); sp.rotateX(Math.PI / 2);
    const prop = new THREE.Group(); prop.position.z = hubZ; add(sp, id === 'p51' ? steel : accent, prop);
    const bs = new THREE.Shape(); bs.moveTo(-0.05, 0.1); bs.bezierCurveTo(-0.2, 0.6, -0.17, 1.2, -0.05, 1.62); bs.quadraticCurveTo(0.02, 1.7, 0.07, 1.6); bs.bezierCurveTo(0.14, 1.1, 0.13, 0.5, 0.05, 0.1); bs.closePath();
    const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 1 }); bg.translate(0, 0, -0.02);
    const nb = L.blades ?? 3, bm = std(0x101012, { roughness: 0.5, metalness: 0.4 });
    for (let i = 0; i < nb; i++) { const hold = new THREE.Group(); hold.rotation.z = i / nb * Math.PI * 2; const b = add(bg, bm, hold); b.rotation.y = 0.5; b.position.z = 0.22;
      const tip = add(new THREE.BoxGeometry(0.13, 0.12, 0.05), std(0xd8b020), hold); tip.position.set(0, 1.58, 0.22); tip.rotation.y = 0.5; prop.add(hold); }
    const dc = document.createElement('canvas'); dc.width = dc.height = 256; const dx = dc.getContext('2d'), gr = dx.createRadialGradient(128, 128, 10, 128, 128, 128);
    gr.addColorStop(0, 'rgba(30,30,30,0.3)'); gr.addColorStop(0.5, 'rgba(70,70,70,0.1)'); gr.addColorStop(0.9, 'rgba(120,120,110,0.07)'); gr.addColorStop(0.95, 'rgba(230,190,40,0.12)'); gr.addColorStop(1, 'rgba(230,190,40,0)'); dx.fillStyle = gr; dx.fillRect(0, 0, 256, 256);
    const disc = add(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(dc), transparent: true, side: THREE.DoubleSide, depthWrite: false }), prop); disc.position.z = 0.22;
    inner.add(prop); g.userData.prop = prop;
    if (L.stacks) for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) { const e = add(new THREE.BoxGeometry(0.07, 0.07, 0.2), std(0x3a2c22, { roughness: 0.7, metalness: 0.7 })); e.position.set(sx * R * 0.86, R * 0.22, L.len * 0.4 - k * 0.27); e.rotation.y = sx * 0.4; }
    if (L.scoop) add(loftBody([[-1.9, 0.12, -R * 0.75, -R * 0.9], [-1.2, 0.3, -R * 0.8, -R * 1.45], [0.2, 0.34, -R * 0.8, -R * 1.5], [0.75, 0.3, -R * 0.85, -R * 1.45], [0.8, 0.02, -R * 1.1, -R * 1.2]], L.len, 16, 2), sk.under);
    if (L.radial) { const cw2 = new THREE.CylinderGeometry(R * 0.5, R * 0.5, 0.1, 18); cw2.rotateX(Math.PI / 2); const eng = add(cw2, steel); eng.position.z = hubZ - 0.02; }
    const tw = add(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 12), rubber); tw.rotation.z = Math.PI / 2; tw.position.set(0, -R * 0.2 + tu * 0.5 - 0.25, -h + 0.9);
  }
  return g;
}
