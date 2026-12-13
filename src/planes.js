import * as THREE from 'three';

// Units: metres, m/s, rad/s. Local frame: +Z nose, +Y up, +X left wing.
export const PLANES = {
  me262: {
    short: 'Me 262', name: 'Messerschmitt Me 262 A-1a "Schwalbe"',
    blurb: 'Twin-jet. Fastest gun platform, slow spool-up, wide turns.', stats: '870 km/h · 4x30mm MK 108',
    maxSpeed: 242, stall: 64, accel: 0.13, spool: 0.28, pitch: 1.0, roll: 2.3, yaw: 0.45, hp: 140, turnDrag: 1.5,
    gun: { rate: 11, dmg: 32, speed: 640, spread: 0.007, ports: [[-0.45, 0.25], [0.45, 0.25], [-0.3, -0.1], [0.3, -0.1]], color: 0xffc060 },
    look: { len: 10.6, fusR: 0.78, span: 12.6, root: 2.7, tip: 1.2, sweep: 2.5, wingZ: 1.5, wingY: -0.35, tailSpan: 4.0, finH: 1.9, tailY: 0.9,
            body: 0x5d6f62, wing: 0x4c5c52, accent: 0xe8c840, nacelles: 2.55, jetNose: true }
  },
  spitfire: {
    short: 'Spitfire', name: 'Supermarine Spitfire Mk IX',
    blurb: 'Superb turn rate, balanced guns.', stats: '650 km/h · 2x20mm + 4x.303',
    maxSpeed: 181, stall: 40, accel: 0.32, spool: 1.5, pitch: 1.55, roll: 2.6, yaw: 0.6, hp: 100, turnDrag: 0.8,
    gun: { rate: 20, dmg: 11, speed: 840, spread: 0.008, ports: [[-2.2, -0.2], [2.2, -0.2], [-2.8, -0.2], [2.8, -0.2]], color: 0xffee88 },
    look: { len: 9.5, fusR: 0.62, span: 11.2, root: 2.5, tip: 0.9, sweep: 0.5, wingZ: 1.6, wingY: -0.4, tailSpan: 3.2, finH: 1.5, tailY: 0.25,
            body: 0x6d7650, wing: 0x596443, accent: 0xd8d8d8, prop: true }
  },
  p51: {
    short: 'P-51D', name: 'North American P-51D Mustang',
    blurb: 'Fast, long-legged energy fighter.', stats: '700 km/h · 6x.50 cal',
    maxSpeed: 196, stall: 45, accel: 0.30, spool: 1.5, pitch: 1.35, roll: 2.9, yaw: 0.55, hp: 110, turnDrag: 0.9,
    gun: { rate: 26, dmg: 8, speed: 880, spread: 0.007, ports: [[-2.1, -0.2], [2.1, -0.2], [-2.5, -0.2], [2.5, -0.2], [-2.9, -0.2], [2.9, -0.2]], color: 0xfff0a0 },
    look: { len: 9.8, fusR: 0.66, span: 11.3, root: 2.6, tip: 1.3, sweep: 0.3, wingZ: 1.5, wingY: -0.45, tailSpan: 4.0, finH: 1.6, tailY: 0.3,
            body: 0xc4ccd4, wing: 0xb4bcc6, accent: 0xd03030, prop: true, metal: true }
  },
  zero: {
    short: 'A6M Zero', name: 'Mitsubishi A6M5 Zero',
    blurb: 'Turns inside anything. Fragile.', stats: '565 km/h · 2x20mm + 2x7.7mm',
    maxSpeed: 157, stall: 33, accel: 0.34, spool: 1.6, pitch: 1.85, roll: 2.4, yaw: 0.7, hp: 70, turnDrag: 0.6,
    gun: { rate: 16, dmg: 12, speed: 760, spread: 0.009, ports: [[-2.0, -0.2], [2.0, -0.2], [-0.25, 0.5], [0.25, 0.5]], color: 0xffd0a0 },
    look: { len: 9.1, fusR: 0.64, span: 11.0, root: 2.4, tip: 1.1, sweep: 0.35, wingZ: 1.7, wingY: -0.45, tailSpan: 3.6, finH: 1.4, tailY: 0.25,
            body: 0xd9d9c6, wing: 0xcfcfbc, accent: 0x202020, prop: true, roundel: 0xc81e1e }
  },
  komet: {
    short: 'Me 163', name: 'Messerschmitt Me 163 B Komet',
    blurb: 'Rocket interceptor. Absurd speed and climb, tiny airframe.', stats: '960 km/h · 2x30mm MK 108',
    maxSpeed: 267, stall: 58, accel: 0.5, spool: 2.5, pitch: 1.25, roll: 3.0, yaw: 0.4, hp: 75, turnDrag: 1.2,
    gun: { rate: 9, dmg: 32, speed: 640, spread: 0.007, ports: [[-1.2, -0.1], [1.2, -0.1]], color: 0xffc060 },
    look: { len: 5.9, fusR: 0.85, span: 9.3, root: 2.9, tip: 1.1, sweep: 2.5, wingZ: 1.2, wingY: 0, tailSpan: 0, finH: 1.9, tailY: 0.3,
            body: 0xb23232, wing: 0x8f2a2a, accent: 0xe8c840, rocket: true, jetNose: true }
  }
};
export const PLANE_IDS = Object.keys(PLANES);

function planform(span, root, tip, sweep, zr) {
  const s = span / 2, zt = zr - sweep, sh = new THREE.Shape();
  sh.moveTo(-s, zt); sh.lineTo(0, zr); sh.lineTo(s, zt); sh.lineTo(s, zt - tip); sh.lineTo(0, zr - root); sh.lineTo(-s, zt - tip); sh.closePath();
  return sh;
}
function slab(shape, t, y) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: t, bevelEnabled: false });
  g.rotateX(Math.PI / 2); g.translate(0, y + t / 2, 0);
  return g;
}

export function buildPlane(id, hostile = false) {
  const L = PLANES[id].look, g = new THREE.Group(), inner = new THREE.Group();
  inner.scale.setScalar(1.6); g.add(inner);
  const std = (c, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: L.metal ? 0.3 : 0.65, metalness: L.metal ? 0.85 : 0.2,
    emissive: hostile ? 0xaa1818 : 0x000000, ...extra });
  const body = std(L.body), wing = std(L.wing), accent = std(L.accent);
  const h = L.len / 2, R = L.fusR;
  const pts = L.jetNose
    ? [[0.03, -h], [0.45 * R, -0.36 * L.len], [0.85 * R, -0.12 * L.len], [R, 0.12 * L.len], [0.85 * R, 0.3 * L.len], [0.45 * R, 0.43 * L.len], [0.04, h]]
    : [[0.03, -h], [0.4 * R, -0.36 * L.len], [0.8 * R, -0.12 * L.len], [R, 0.15 * L.len], [0.95 * R, 0.36 * L.len], [0.7 * R, 0.44 * L.len], [0.38 * R, 0.45 * L.len]];
  const fg = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), 16); fg.rotateX(Math.PI / 2);
  const fus = new THREE.Mesh(fg, body); fus.scale.set(1, 1.12, 1); inner.add(fus);
  inner.add(new THREE.Mesh(slab(planform(L.span, L.root, L.tip, L.sweep, L.wingZ), 0.16, L.wingY), wing));
  if (L.tailSpan) inner.add(new THREE.Mesh(slab(planform(L.tailSpan, 1.2, 0.6, 0.45, -h + 1.5), 0.1, L.tailY), wing));
  // fin
  const fs = new THREE.Shape(); const z0 = -h + 0.2;
  fs.moveTo(z0 + 1.7, 0.2); fs.lineTo(z0 + 0.5, L.finH); fs.lineTo(z0 - 0.1, L.finH); fs.lineTo(z0, 0.1); fs.closePath();
  const fing = new THREE.ExtrudeGeometry(fs, { depth: 0.1, bevelEnabled: false }); fing.rotateY(-Math.PI / 2); fing.translate(0.05, 0, 0);
  inner.add(new THREE.Mesh(fing, accent));
  // canopy
  const can = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), new THREE.MeshStandardMaterial({ color: 0x9fd8ff, roughness: 0.1, metalness: 0.6, transparent: true, opacity: 0.6 }));
  can.scale.set(R * 0.6, R * 0.55, L.len * 0.11); can.position.set(0, R * 0.95, L.len * 0.06); inner.add(can);
  g.userData.flames = [];
  const flameMat = new THREE.MeshBasicMaterial({ color: L.rocket ? 0xfff0c0 : 0xff9a3c, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const coreMat = new THREE.MeshBasicMaterial({ color: 0xbfe4ff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const flame = (x, y, z, r) => {
    for (const [m0, k, len] of [[flameMat, 1, 11], [coreMat, 0.5, 6]]) {
      const c = new THREE.ConeGeometry(r * k, r * len, 12, 1, true); c.rotateX(-Math.PI / 2); c.translate(0, 0, -r * len / 2);
      const m = new THREE.Mesh(c, m0); m.position.set(x, y, z); inner.add(m); g.userData.flames.push(m);
    }
  };
  if (L.nacelles) {
    // Jumo 004 axial-flow turbojets slung under the wings
    const dark = new THREE.MeshStandardMaterial({ color: 0x0a0a0c, roughness: 0.9 });
    const steel = new THREE.MeshStandardMaterial({ color: 0x8a8f96, roughness: 0.35, metalness: 0.9 });
    const hot = new THREE.MeshBasicMaterial({ color: 0xffb060 });
    g.userData.jets = [];
    for (const sx of [-1, 1]) {
      const n = new THREE.Group(); n.position.set(sx * L.nacelles, L.wingY - 0.62, L.wingZ - 0.7); inner.add(n);
      const prof = [[0.3, -2.7], [0.42, -2.3], [0.56, -1.4], [0.66, 0], [0.64, 1.5], [0.55, 2.35], [0.47, 2.5], [0.4, 2.42]].map(q => new THREE.Vector2(q[0], q[1]));
      const ng = new THREE.LatheGeometry(prof, 20); ng.rotateX(Math.PI / 2); n.add(new THREE.Mesh(ng, body));
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.06, 8, 20), steel); lip.position.z = 2.5; n.add(lip);
      const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.44, 20), dark); mouth.position.z = 2.38; n.add(mouth);
      const cg = new THREE.ConeGeometry(0.17, 0.6, 12); cg.rotateX(Math.PI / 2); const cone = new THREE.Mesh(cg, steel); cone.position.z = 2.5; n.add(cone);
      const nz = new THREE.CylinderGeometry(0.3, 0.36, 0.5, 16, 1, true); nz.rotateX(Math.PI / 2); const noz = new THREE.Mesh(nz, steel); noz.position.z = -2.75; n.add(noz);
      const glow = new THREE.Mesh(new THREE.CircleGeometry(0.29, 16), hot); glow.rotation.y = Math.PI; glow.position.z = -2.8; n.add(glow);
      const pg = new THREE.BoxGeometry(0.16, 0.5, 2.6); const pylon = new THREE.Mesh(pg, body); pylon.position.set(0, 0.45, -0.2); n.add(pylon);
      flame(sx * L.nacelles, L.wingY - 0.62, L.wingZ - 3.7, 0.36);
      g.userData.jets.push(new THREE.Vector3(sx * L.nacelles * 1.6, (L.wingY - 0.62) * 1.6, (L.wingZ - 4.2) * 1.6));
    }
  }
  if (L.rocket) flame(0, 0, -h, 0.38);
  if (L.prop) {
    const sp = new THREE.ConeGeometry(0.38 * R, 0.7, 12); sp.rotateX(Math.PI / 2);
    const spin = new THREE.Mesh(sp, accent); spin.position.z = 0.45 * L.len + 0.35; inner.add(spin);
    const prop = new THREE.Group(); prop.position.z = 0.45 * L.len + 0.25;
    const blade = new THREE.BoxGeometry(0.22, 3.2, 0.05);
    for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(blade, new THREE.MeshStandardMaterial({ color: 0x111111 })); b.rotation.z = i * Math.PI / 2; prop.add(b); }
    const disc = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), new THREE.MeshBasicMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
    prop.add(disc); inner.add(prop); g.userData.prop = prop;
  }
  if (L.roundel) for (const sx of [-1, 1]) {
    const r = new THREE.Mesh(new THREE.CircleGeometry(0.6, 16), new THREE.MeshBasicMaterial({ color: L.roundel }));
    r.rotation.x = -Math.PI / 2; r.position.set(sx * L.span * 0.33, L.wingY + 0.18, L.wingZ - L.sweep * 0.66 - 1.0); inner.add(r);
  }
  return g;
}
