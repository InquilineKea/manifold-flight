import * as THREE from 'three';

// Friendly parrots (macaws) that fly along with the aircraft. Local frame: +Z beak, +Y up.
const SPECIES = [
  { body: 0xd62020, wingA: 0xf2c21a, wingB: 0x1c4fd0, tail: 0xd62020, face: 0xf4efe6 },   // scarlet macaw
  { body: 0x1f78d8, wingA: 0x1f78d8, wingB: 0x163e9a, tail: 0x1f78d8, face: 0xf4efe6, belly: 0xf3b81c },   // blue-and-gold macaw
  { body: 0x2f9e3a, wingA: 0x2f9e3a, wingB: 0x1c5fd0, tail: 0xc03020, face: 0xf4efe6 },   // military macaw
  { body: 0x2a3fb0, wingA: 0x2a3fb0, wingB: 0x1c2a80, tail: 0x2a3fb0, face: 0xf2c21a }    // hyacinth macaw
];
const mat = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, metalness: 0, side: THREE.DoubleSide });
function wingGeo(side) {
  // feathered planform: inner coverts, mid band and long primaries with a scalloped trailing edge
  const pos = [], col = [], idx = [], N = 9;
  for (let i = 0; i <= N; i++) { const t = i / N, x = side * t * 1.9, chord = 0.75 * (1 - 0.55 * t * t) * (0.85 + 0.15 * Math.cos(i * Math.PI)), sweep = -0.45 * t * t;
    pos.push(x, 0.05 * Math.sin(t * 3), 0.28 + sweep, x, 0, 0.28 + sweep - chord * 0.5, x, -0.02, 0.28 + sweep - chord); col.push(0, 0, 0, 1, 1, 1, 2, 2, 2); }
  for (let i = 0; i < N; i++) { const a = i * 3; idx.push(a, a + 3, a + 1, a + 1, a + 3, a + 4, a + 1, a + 4, a + 2, a + 2, a + 4, a + 5); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('band', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
export function buildParrot(k) {
  const S = SPECIES[k % SPECIES.length], g = new THREE.Group(), c = new THREE.Color();
  const add = (geo, m, par = g) => { const me = new THREE.Mesh(geo, m); par.add(me); return me; };
  const body = add(new THREE.SphereGeometry(1, 16, 12), mat(S.body)); body.scale.set(0.3, 0.3, 0.72);
  if (S.belly) { const b = add(new THREE.SphereGeometry(1, 14, 10), mat(S.belly)); b.scale.set(0.27, 0.24, 0.62); b.position.set(0, -0.08, 0.04); }
  const head = add(new THREE.SphereGeometry(0.25, 14, 10), mat(S.body)); head.position.set(0, 0.12, 0.72);
  for (const sx of [-1, 1]) { const f = add(new THREE.SphereGeometry(0.13, 10, 8), mat(S.face)); f.scale.set(0.5, 1, 1); f.position.set(sx * 0.2, 0.12, 0.82);
    const e = add(new THREE.SphereGeometry(0.035, 8, 6), new THREE.MeshStandardMaterial({ color: 0x080808, roughness: 0.1 })); e.position.set(sx * 0.245, 0.16, 0.84); }
  const bk = new THREE.TorusGeometry(0.13, 0.075, 8, 10, Math.PI * 0.9); bk.rotateY(Math.PI / 2); const beak = add(bk, new THREE.MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.35 })); beak.position.set(0, 0.02, 0.9); beak.rotation.x = -0.5;
  const ub = add(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshStandardMaterial({ color: 0xe8e0c8, roughness: 0.4 })); ub.scale.set(0.8, 0.7, 1.2); ub.position.set(0, 0.14, 0.96);
  // long tail streamers
  for (const [dx, len] of [[0, 1.9], [-0.07, 1.5], [0.07, 1.5], [-0.14, 1.1], [0.14, 1.1]]) { const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([dx - 0.06, 0, -0.55, dx + 0.06, 0, -0.55, dx * 2.2, -0.05, -0.55 - len], 3)); tg.computeVertexNormals(); add(tg, mat(dx === 0 ? S.tail : S.wingB)); }
  const wings = [];
  for (const sx of [-1, 1]) { const wg = wingGeo(sx), band = wg.attributes.band, cols = [];
    for (let i = 0; i < band.count; i++) { c.set([S.body, S.wingA, S.wingB][band.getX(i)]); cols.push(c.r, c.g, c.b); }
    wg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); wg.computeVertexNormals();
    const piv = new THREE.Group(); piv.position.set(sx * 0.22, 0.12, 0.1); add(wg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), piv); g.add(piv); wings.push([piv, sx]); }
  g.userData.flap = (t, rate) => { const a = Math.sin(t * rate) * 0.75 + 0.15; for (const [p, sx] of wings) p.rotation.z = sx * a; };
  return g;
}
