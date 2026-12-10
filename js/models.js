/* ==========================================================
   MODELS — personagens e monstros "blocados" (estilo voxel),
   montados com primitivas e animados por código.
   ========================================================== */
import * as THREE from 'three';

const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: 0.85, metalness: 0.05 }, opts)));
  }
  return matCache.get(key);
}
const glowMat = c => mat(c, { emissive: c, emissiveIntensity: 1.6 });
function box(w, h, d, m) { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.castShadow = true; return g; }
function at(obj, x, y, z) { obj.position.set(x, y, z); return obj; }
function pivot(x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); return g; }

const SKIN = 0xf1c7a5;

/* ---------------- humanoide ---------------- */
export function humanoid(o) {
  const root = new THREE.Group();
  const rig = new THREE.Group(); root.add(rig);
  const skin = mat(o.skin ?? SKIN), body = mat(o.body ?? 0x777777), trim = mat(o.trim ?? 0x444444), hair = mat(o.hair ?? 0x3a2a1a);
  const thin = o.thin ? 0.6 : 1, bulk = o.bulk || 1;

  const legL = pivot(-0.15, 0.8, 0), legR = pivot(0.15, 0.8, 0);
  legL.add(at(box(0.22 * thin, 0.8, 0.24 * thin, trim), 0, -0.4, 0));
  legR.add(at(box(0.22 * thin, 0.8, 0.24 * thin, trim), 0, -0.4, 0));
  const torso = at(box(0.62 * bulk * (o.thin ? 0.7 : 1), 0.72, 0.36 * bulk, body), 0, 1.16, 0);
  const belt = at(box(0.64 * bulk * (o.thin ? 0.7 : 1), 0.1, 0.38 * bulk, trim), 0, 0.86, 0);
  const head = pivot(0, 1.52, 0);
  head.add(at(box(0.44, 0.44, 0.42, skin), 0, 0.22, 0));
  const eyeM = o.eye ? glowMat(o.eye) : mat(0x1a1a2e);
  head.add(at(box(0.07, 0.07, 0.02, eyeM), -0.1, 0.24, 0.215));
  head.add(at(box(0.07, 0.07, 0.02, eyeM), 0.1, 0.24, 0.215));
  if (!['bald', 'hood', 'helmet'].includes(o.hat)) head.add(at(box(0.48, 0.14, 0.46, hair), 0, 0.42, -0.01));
  addHat(head, o);

  const armL = pivot(-0.42 * bulk, 1.46, 0), armR = pivot(0.42 * bulk, 1.46, 0);
  armL.add(at(box(0.18 * thin * bulk, 0.66, 0.2 * thin * bulk, body), 0, -0.3, 0));
  armR.add(at(box(0.18 * thin * bulk, 0.66, 0.2 * thin * bulk, body), 0, -0.3, 0));
  armL.add(at(box(0.16, 0.12, 0.16, skin), 0, -0.68, 0));
  armR.add(at(box(0.16, 0.12, 0.16, skin), 0, -0.68, 0));
  rig.add(legL, legR, torso, belt, head, armL, armR);

  if (o.cape) {
    const cape = pivot(0, 1.48, -0.2);
    cape.add(at(box(0.66, 1.2, 0.05, mat(o.cape)), 0, -0.6, 0));
    rig.add(cape); root.userData.cape = cape;
  }
  if (o.scarf) rig.add(at(box(0.5, 0.12, 0.44, mat(o.scarf)), 0, 1.5, 0));
  if (o.wings) {
    const wm = mat(o.wings);
    const wl = pivot(-0.2, 1.3, -0.2), wr = pivot(0.2, 1.3, -0.2);
    wl.add(at(box(0.9, 0.6, 0.04, wm), -0.45, 0.1, 0)); wr.add(at(box(0.9, 0.6, 0.04, wm), 0.45, 0.1, 0));
    rig.add(wl, wr); root.userData.wings = [wl, wr];
  }
  addWeapon(armR, armL, o);
  Object.assign(root.userData, { rig, legL, legR, armL, armR, head, kind: 'humanoid', height: 1.95 });
  return root;
}

function addHat(head, o) {
  const c = mat(o.hatc ?? 0x444444);
  switch (o.hat) {
    case 'bandana': head.add(at(box(0.47, 0.1, 0.45, c), 0, 0.36, 0)); break;
    case 'hood': head.add(at(box(0.52, 0.52, 0.46, c), 0, 0.27, -0.06)); head.add(at(box(0.52, 0.12, 0.1, c), 0, 0.47, 0.17)); break;
    case 'wizard': { const cone = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.7, 6), c); cone.castShadow = true; head.add(at(cone, 0, 0.78, 0)); head.add(at(box(0.7, 0.05, 0.7, c), 0, 0.45, 0)); break; }
    case 'helmet': head.add(at(box(0.5, 0.5, 0.48, c), 0, 0.24, 0)); head.add(at(box(0.36, 0.06, 0.02, mat(0x0a0a0a)), 0, 0.24, 0.25)); break;
    case 'crown': for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; head.add(at(box(0.08, 0.16, 0.08, glowMat(o.hatc)), Math.cos(a) * 0.2, 0.52, Math.sin(a) * 0.2)); } head.add(at(box(0.48, 0.06, 0.48, c), 0, 0.46, 0)); break;
    case 'feather': head.add(at(box(0.5, 0.12, 0.5, c), 0, 0.48, 0)); head.add(at(box(0.04, 0.4, 0.12, mat(0xffd34a)), 0.18, 0.66, -0.08)); break;
    case 'goggles': head.add(at(box(0.46, 0.1, 0.06, c), 0, 0.26, 0.21)); break;
    case 'mask': head.add(at(box(0.45, 0.16, 0.05, c), 0, 0.1, 0.21)); break;
    case 'horns': { const hm = mat(o.hatc ?? 0xd9c9a0); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.36, 5), hm); h.rotation.z = -s * 0.5; head.add(at(h, s * 0.2, 0.56, 0)); } break; }
    default: break;
  }
}

function addWeapon(armR, armL, o) {
  const hand = pivot(0, -0.7, 0.05); armR.add(hand);
  const off = pivot(0, -0.7, 0.05); armL.add(off);
  attachWeapon(hand, off, o, { shieldAt: [-0.12, 0.25, 0.13] });
}
/* Arma na mão direita (hand) e, se houver, item na esquerda (off). Usado pelos dois tipos de corpo. */
export function attachWeapon(hand, off, o, opt = {}) {
  const steel = mat(0xdfe7ee, { metalness: 0.6, roughness: 0.3 }), wood = mat(0x7a4f2a), gold = mat(0xe0b84a, { metalness: 0.6, roughness: 0.4 });
  const glow = o.glow ? glowMat(o.glow) : steel;
  switch (o.wpn) {
    case 'sword': hand.add(at(box(0.07, 0.07, 1.1, o.glow ? glow : steel), 0, 0, 0.6)); hand.add(at(box(0.3, 0.06, 0.06, gold), 0, 0, 0.06)); break;
    case 'dagger': hand.add(at(box(0.05, 0.05, 0.45, steel), 0, 0, 0.28));
      if (o.dual) off.add(at(box(0.05, 0.05, 0.45, steel), 0, 0, 0.28)); break;
    case 'staff': hand.add(at(box(0.07, 1.6, 0.07, wood), 0, 0.3, 0)); { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), glow); hand.add(at(s, 0, 1.15, 0)); } break;
    case 'bow': { const b = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 4, 10, Math.PI), wood); b.rotation.set(0, Math.PI / 2, Math.PI / 2); hand.add(at(b, 0, 0, 0.1)); } break;
    case 'shield': { const sa = opt.shieldAt || [-0.1, 0.15, 0.1]; const sh = pivot(sa[0], sa[1], sa[2]); off.add(sh); if (opt.shieldScale) sh.scale.setScalar(opt.shieldScale); sh.add(box(0.12, 0.8, 0.62, mat(o.glow ?? 0x7ec46a, { metalness: 0.4 }))); sh.add(at(box(0.14, 0.24, 0.24, gold), 0.02, 0, 0)); } break;
    case 'whip': hand.add(at(box(0.05, 0.05, 0.3, wood), 0, 0, 0.15)); for (let i = 0; i < 5; i++) hand.add(at(box(0.04, 0.04, 0.22, mat(0x9a7a4a)), 0, -0.05 * i, 0.4 + i * 0.2)); break;
    case 'fists': hand.add(at(box(0.16, 0.13, 0.16, gold), 0, 0.02, 0)); off.add(at(box(0.16, 0.13, 0.16, gold), 0, 0.02, 0)); break;
    case 'lute': hand.add(at(box(0.35, 0.45, 0.12, wood), 0, -0.05, 0.2)); hand.add(at(box(0.06, 0.06, 0.5, wood), 0, 0.15, 0.55)); break;
    case 'flask': hand.add(at(new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 0), glow), 0, 0, 0.1)); break;
    case 'hammer': hand.add(at(box(0.07, 0.07, 1.0, wood), 0, 0, 0.5)); hand.add(at(box(0.3, 0.3, 0.45, o.glow ? glow : steel), 0, 0, 1.0)); break;
    case 'spear': { hand.add(at(box(0.06, 0.06, 1.8, wood), 0, 0, 0.6)); const tip = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.4, 4), steel); tip.rotation.x = Math.PI / 2; hand.add(at(tip, 0, 0, 1.6)); } break;
    default: break;
  }
}

/* ---------------- slime (Devorador) ---------------- */
function slimeModel(color, eye, size = 1) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const m = mat(color, { transparent: true, opacity: 0.88, roughness: 0.3 });
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.6 * size, 10, 8), m); b.scale.y = 0.75; b.position.y = 0.45 * size; b.castShadow = true;
  rig.add(b);
  const em = eye ? glowMat(eye) : mat(0x14200c);
  rig.add(at(box(0.1 * size, 0.14 * size, 0.04, em), -0.18 * size, 0.6 * size, 0.52 * size));
  rig.add(at(box(0.1 * size, 0.14 * size, 0.04, em), 0.18 * size, 0.6 * size, 0.52 * size));
  Object.assign(root.userData, { rig, blob: b, kind: 'slime', height: 1.1 * size });
  return root;
}

/* ---------------- monstros ---------------- */
function quad(color, eye, opts = {}) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const m = mat(color), dk = mat(opts.dark ?? color);
  rig.add(at(box(0.55, 0.5, 1.2, m), 0, 0.75, 0));
  const head = pivot(0, 0.95, 0.65); rig.add(head);
  head.add(at(box(0.42, 0.4, 0.5, m), 0, 0, 0.15)); head.add(at(box(0.25, 0.2, 0.3, dk), 0, -0.08, 0.5));
  head.add(at(box(0.07, 0.07, 0.02, glowMat(eye)), -0.12, 0.08, 0.41)); head.add(at(box(0.07, 0.07, 0.02, glowMat(eye)), 0.12, 0.08, 0.41));
  head.add(at(box(0.1, 0.18, 0.08, m), -0.13, 0.27, 0.05)); head.add(at(box(0.1, 0.18, 0.08, m), 0.13, 0.27, 0.05));
  const legs = [];
  for (const [x, z] of [[-0.2, 0.45], [0.2, 0.45], [-0.2, -0.45], [0.2, -0.45]]) { const l = pivot(x, 0.55, z); l.add(at(box(0.14, 0.55, 0.14, dk), 0, -0.27, 0)); rig.add(l); legs.push(l); }
  const tail = pivot(0, 0.85, -0.6); tail.add(at(box(0.1, 0.1, 0.5, m), 0, 0.05, -0.25)); tail.rotation.x = 0.5; rig.add(tail);
  Object.assign(root.userData, { rig, legs, head, kind: 'quad', height: 1.2 });
  return root;
}
function spider(color, eye) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const m = mat(color), dk = mat(0x1a1018);
  const ab = new THREE.Mesh(new THREE.SphereGeometry(0.5, 8, 6), m); ab.position.set(0, 0.6, -0.4); ab.castShadow = true; rig.add(ab);
  const th = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), m); th.position.set(0, 0.5, 0.25); th.castShadow = true; rig.add(th);
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) rig.add(at(box(0.06, 0.06, 0.02, glowMat(eye)), s * (0.08 + i * 0.1), 0.6, 0.55));
  const legs = [];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
    const l = pivot(s * 0.25, 0.55, 0.3 - i * 0.2); l.rotation.z = s * 0.7;
    l.add(at(box(0.9, 0.06, 0.06, dk), s * 0.45, 0, 0)); rig.add(l); legs.push(l);
  }
  Object.assign(root.userData, { rig, legs, kind: 'spider', height: 1.1 });
  return root;
}
function bat(color, eye) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const m = mat(color), wm = mat(0x2a1838);
  rig.add(at(box(0.35, 0.35, 0.35, m), 0, 0, 0));
  rig.add(at(box(0.06, 0.06, 0.02, glowMat(eye)), -0.08, 0.05, 0.18)); rig.add(at(box(0.06, 0.06, 0.02, glowMat(eye)), 0.08, 0.05, 0.18));
  const wl = pivot(-0.15, 0.05, 0), wr = pivot(0.15, 0.05, 0);
  wl.add(at(box(0.7, 0.04, 0.4, wm), -0.35, 0, 0)); wr.add(at(box(0.7, 0.04, 0.4, wm), 0.35, 0, 0));
  rig.add(wl, wr); rig.position.y = 1.6;
  Object.assign(root.userData, { rig, wings: [wl, wr], kind: 'flyer', height: 2 });
  return root;
}
function ghost(color, eye) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const m = mat(color, { transparent: true, opacity: 0.7, emissive: color, emissiveIntensity: 0.25 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.15, 1.4, 7), m); b.position.y = 1.2; rig.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), m); h.position.y = 1.9; rig.add(h);
  rig.add(at(box(0.1, 0.14, 0.02, mat(0x0a0a1a)), -0.14, 1.95, 0.43)); rig.add(at(box(0.1, 0.14, 0.02, mat(0x0a0a1a)), 0.14, 1.95, 0.43));
  rig.add(at(box(0.12, 0.08, 0.02, glowMat(eye)), 0, 1.75, 0.44));
  Object.assign(root.userData, { rig, kind: 'flyer', height: 2.4 });
  return root;
}
function eyeball(color, eye) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), mat(0xf2e6ea)); rig.add(b);
  const iris = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), glowMat(eye)); iris.position.z = 0.36; rig.add(iris);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), mat(0x050505)); pupil.position.z = 0.6; rig.add(pupil);
  const legs = [];
  for (let i = 0; i < 5; i++) { const t = pivot(Math.cos(i * 1.25) * 0.3, -0.4, Math.sin(i * 1.25) * 0.3); t.add(at(box(0.06, 0.7, 0.06, mat(color)), 0, -0.35, 0)); rig.add(t); legs.push(t); }
  rig.position.y = 1.7;
  Object.assign(root.userData, { rig, legs, kind: 'flyer', height: 2.3 });
  return root;
}
function chest() {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const wood = mat(0x8a5a2a), gold = mat(0xe0b84a, { metalness: 0.6 });
  rig.add(at(box(1.1, 0.6, 0.8, wood), 0, 0.3, 0));
  const lid = pivot(0, 0.6, -0.4); lid.add(at(box(1.12, 0.3, 0.82, wood), 0, 0.15, 0.4)); lid.add(at(box(0.2, 0.2, 0.05, gold), 0, 0.05, 0.82)); rig.add(lid);
  for (let i = 0; i < 6; i++) rig.add(at(box(0.08, 0.12, 0.05, mat(0xf2f2f2)), -0.4 + i * 0.16, 0.66, 0.38));
  rig.add(at(box(0.1, 0.1, 0.02, glowMat(0xff3a3a)), -0.25, 0.85, 0.36)); rig.add(at(box(0.1, 0.1, 0.02, glowMat(0xff3a3a)), 0.25, 0.85, 0.36));
  Object.assign(root.userData, { rig, lid, kind: 'chest', height: 1.2 });
  return root;
}
function dragon(color, eye) {
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const m = mat(color), bel = mat(0xe8b060);
  rig.add(at(box(0.6, 0.55, 1.2, m), 0, 0, 0)); rig.add(at(box(0.45, 0.2, 1.0, bel), 0, -0.25, 0));
  const head = pivot(0, 0.35, 0.7); head.add(at(box(0.4, 0.35, 0.6, m), 0, 0, 0.2));
  head.add(at(box(0.07, 0.07, 0.02, glowMat(eye)), -0.12, 0.08, 0.51)); head.add(at(box(0.07, 0.07, 0.02, glowMat(eye)), 0.12, 0.08, 0.51));
  for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.3, 4), mat(0xe8dcc0)); h.rotation.x = -1; head.add(at(h, s * 0.12, 0.25, -0.05)); }
  rig.add(head);
  const wl = pivot(-0.3, 0.2, 0), wr = pivot(0.3, 0.2, 0);
  wl.add(at(box(1.1, 0.04, 0.7, mat(0x5a1010)), -0.55, 0, 0)); wr.add(at(box(1.1, 0.04, 0.7, mat(0x5a1010)), 0.55, 0, 0));
  rig.add(wl, wr);
  const tail = pivot(0, 0, -0.6); tail.add(at(box(0.2, 0.2, 0.9, m), 0, 0, -0.45)); rig.add(tail);
  rig.position.y = 1.8;
  Object.assign(root.userData, { rig, wings: [wl, wr], head, kind: 'flyer', height: 2.4 });
  return root;
}

export function heroModel(clsDef) {
  const o = clsDef.mdl;
  return o.slime ? slimeModel(o.body, o.eye, 1.1) : humanoid(o);
}
export function enemyModel(def) {
  const t = def.tint;
  switch (def.mdl) {
    case 'skeleton': return humanoid({ thin: 1, skin: t ?? 0xe8e2d0, body: t ?? 0xe8e2d0, trim: 0x9a917c, hair: t ?? 0xe8e2d0, hat: def.boss ? 'crown' : 'bald', hatc: 0xffd34a, eye: 0xff3a3a, wpn: 'sword' });
    case 'zombie': return humanoid({ skin: 0x8aa86a, body: 0x5a4a3a, trim: 0x3a2e22, hair: 0x3a4a2a, eye: 0xff3a3a, wpn: 'none' });
    case 'cultist': return humanoid({ skin: 0xc9b0a0, body: 0x5a1a2a, trim: 0x3a0d18, hat: 'hood', hatc: 0x3a0d18, cape: 0x2a0812, eye: 0xff3a3a, wpn: 'staff', glow: 0xff5a3a });
    case 'knight': return humanoid({ skin: 0x2a2a2a, body: t ?? 0x3a3a4a, trim: 0x22222e, hat: 'helmet', hatc: t ? 0x2a2a3a : 0x5a5a6a, cape: 0x4a0d18, eye: def.boss ? 0x4fc3ff : 0xff3a3a, wpn: 'sword', bulk: 1.1 });
    case 'vampire': return humanoid({ skin: 0xe8e0e6, body: 0x1a1a24, trim: 0x5a1020, hair: 0x111111, cape: t ?? 0x7a1020, eye: 0xff3a3a, wpn: 'none' });
    case 'demon': return humanoid({ skin: t ?? 0xc03a3a, body: 0x3a0d0d, trim: 0x1a0808, hair: 0x1a0808, hat: 'horns', hatc: 0xd9c9a0, eye: 0xffd34a, wpn: 'none', bulk: 1.15, wings: 0x2a0808 });
    case 'gargoyle': return humanoid({ skin: t ?? 0x7a7a8a, body: t ?? 0x6a6a7a, trim: 0x4a4a5a, hair: 0x5a5a6a, hat: 'horns', hatc: 0x9a9aaa, eye: 0xffd34a, wpn: 'none', wings: 0x4a4a5a });
    case 'golem': return humanoid({ skin: t ?? 0x6ac8e8, body: t ?? 0x6ac8e8, trim: 0x3a7aa8, hair: t ?? 0x6ac8e8, hat: 'bald', eye: 0xffffff, wpn: 'fists', bulk: 1.6 });
    case 'bat': return bat(0x5a3a6a, 0xff3a3a);
    case 'slime': return slimeModel(0x6ad04a, null, 0.9);
    case 'wolf': return quad(0x4a4a5a, 0xffd34a, { dark: 0x2a2a36 });
    case 'spider': return spider(t ?? 0x3a2a3a, 0xff3a3a);
    case 'ghost': return ghost(0xcfd8ff, 0x8a9aff);
    case 'eye': return eyeball(0x8a2a4a, 0xff3a3a);
    case 'chest': return chest();
    default: return humanoid({});
  }
}
export function summonModel(def) {
  if (def.fly) return dragon(def.col, def.eye);
  return humanoid({ skin: 0x0d0d18, body: def.col, trim: 0x0a0a14, hair: 0x05050a, eye: def.eye, wpn: 'sword', glow: def.eye, cape: 0x0a0a1a, hat: def.scale > 1.2 ? 'helmet' : 'none', hatc: 0x14142a });
}

/* ---------------- animação ---------------- */
export function animate(model, t, moveAmt, attackT) {
  const u = model.userData;
  if (u.anim) return u.anim(model, t, moveAmt, attackT); // corpos novos (avatar.js) trazem a própria animação
  const sw = Math.sin(t * 10) * 0.7 * moveAmt;
  if (u.kind === 'humanoid') {
    u.legL.rotation.x = sw; u.legR.rotation.x = -sw;
    u.armL.rotation.x = -sw * 0.8;
    u.armR.rotation.x = attackT > 0 ? -1.8 + (1 - attackT) * 2.6 : sw * 0.8;
    u.rig.position.y = Math.abs(Math.sin(t * 10)) * 0.06 * moveAmt;
    if (u.cape) u.cape.rotation.x = 0.15 + moveAmt * 0.35 + Math.sin(t * 3) * 0.05;
    if (u.wings) { u.wings[0].rotation.y = 0.4 + Math.sin(t * 6) * 0.3; u.wings[1].rotation.y = -0.4 - Math.sin(t * 6) * 0.3; }
  } else if (u.kind === 'slime') {
    const s = 1 + Math.sin(t * 8) * 0.08 * (0.4 + moveAmt) + (attackT > 0 ? attackT * 0.25 : 0);
    u.blob.scale.set(s, 0.75 / s, s);
  } else if (u.kind === 'quad' || u.kind === 'spider') {
    u.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 12 + i * 1.6) * 0.5 * moveAmt; });
    if (u.head) u.head.rotation.x = attackT > 0 ? -0.5 * attackT : 0;
  } else if (u.kind === 'flyer') {
    u.rig.position.y = (u.baseY ?? (u.baseY = u.rig.position.y)) + Math.sin(t * 3) * 0.15;
    if (u.wings) { u.wings[0].rotation.z = Math.sin(t * 14) * 0.6; u.wings[1].rotation.z = -Math.sin(t * 14) * 0.6; }
    if (u.legs) u.legs.forEach((l, i) => { l.rotation.x = Math.sin(t * 4 + i) * 0.4; });
    if (attackT > 0) u.rig.position.z = attackT * 0.4; else u.rig.position.z = 0;
  } else if (u.kind === 'chest') {
    u.lid.rotation.x = -0.3 - Math.abs(Math.sin(t * 6)) * 0.4 - (attackT > 0 ? 0.6 : 0);
    u.rig.position.y = Math.abs(Math.sin(t * 8)) * 0.15 * moveAmt;
  }
}
