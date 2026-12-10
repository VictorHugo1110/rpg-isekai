/* ==========================================================
   WORLD — Cidadela (hub) e arenas temáticas (Torre / Fendas)
   ========================================================== */
import * as THREE from 'three';
import { mat } from './models.js';
import { THEMES, DG } from './data.js';

const glow = c => mat(c, { emissive: c, emissiveIntensity: 1.4 });
function box(w, h, d, m, x = 0, y = 0, z = 0, cast = true) {
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z);
  b.castShadow = cast; b.receiveShadow = true; return b;
}
function cyl(rt, rb, h, seg, m, x = 0, y = 0, z = 0) {
  const c = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); c.position.set(x, y, z);
  c.castShadow = true; c.receiveShadow = true; return c;
}
export function label(text, color = '#f6e7d4', scale = 1) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96;
  const c = cv.getContext('2d');
  c.font = '700 44px Cinzel, Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.85)'; c.strokeText(text, 256, 48);
  c.fillStyle = color; c.fillText(text, 256, 48);
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthWrite: false, transparent: true }));
  s.scale.set(5.3 * scale, 1 * scale, 1); s.renderOrder = 10;
  return s;
}

/* ---------- qualidade gráfica (Baixo / Médio / Alto) ---------- */
export const GFX = { q: 'medio' };
const Q = () => ({ baixo: { shadows: false, map: 512, particles: 60 }, medio: { shadows: true, map: 1024, particles: 160 }, alto: { shadows: true, map: 2048, particles: 320 } }[GFX.q] || { shadows: true, map: 1024, particles: 160 });

/* ---------- texturas procedurais (geradas uma vez, baratas) ---------- */
const TEXC = {};
export function stoneTex(c1, c2, kind = 'cobble') {
  const key = c1 + '_' + c2 + kind;
  if (TEXC[key]) return TEXC[key];
  const s = 256, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d');
  const col = n => '#' + new THREE.Color(n).getHexString();
  g.fillStyle = col(c2); g.fillRect(0, 0, s, s);                       // argamassa
  if (kind === 'cobble') {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
      const ox = (y % 2) * 16, w = 28 + (x * 7 + y * 3) % 6, h = 26 + (x * 5 + y) % 6;
      const c = new THREE.Color(c1).multiplyScalar(0.8 + ((x * 13 + y * 7) % 10) / 25);
      g.fillStyle = '#' + c.getHexString();
      g.beginPath(); g.roundRect(x * 32 + ox - 13 + 2, y * 32 + 3, w, h, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(x * 32 + ox - 9, y * 32 + 5, w - 8, 4);
    }
  } else { // lajotas grandes
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const c = new THREE.Color(c1).multiplyScalar(0.82 + ((x * 3 + y * 5) % 7) / 20);
      g.fillStyle = '#' + c.getHexString(); g.fillRect(x * 64 + 2, y * 64 + 2, 60, 60);
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.moveTo(x * 64 + 10 + (y * 9) % 30, y * 64 + 4); g.lineTo(x * 64 + 30, y * 64 + 40); g.stroke();
    }
  }
  const img = g.getImageData(0, 0, s, s);                               // granulado
  for (let i = 0; i < img.data.length; i += 4) { const n = (Math.random() - 0.5) * 22; img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n; }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return (TEXC[key] = t);
}
function texMat(c1, c2, kind, rep) {
  const t = stoneTex(c1, c2, kind).clone(); t.needsUpdate = true; t.repeat.set(rep, rep);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, bumpMap: t, bumpScale: 0.6 });
}

/* Base comum: céu em degradê, névoa, luzes, lua, estrelas, partículas */
export function setupScene(scene, themeKey) {
  const th = THEMES[themeKey], q = Q();
  scene.background = new THREE.Color(th.sky);
  scene.fog = new THREE.Fog(th.fog, 18, themeKey === 'hub' ? 120 : 70);
  const g = new THREE.Group();
  // cúpula do céu: cores por vértice (topo escuro → horizonte avermelhado)
  const dome = new THREE.SphereGeometry(280, 24, 14);
  const top = new THREE.Color(th.sky).multiplyScalar(0.45), hor = new THREE.Color(th.fog).lerp(new THREE.Color(th.light), 0.25);
  const cols = [];
  for (let i = 0; i < dome.attributes.position.count; i++) { const y = dome.attributes.position.getY(i) / 280; const c = hor.clone().lerp(top, Math.min(1, Math.max(0, y * 1.6))); cols.push(c.r, c.g, c.b); }
  dome.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.add(new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })));
  // partículas no ar (brasas, vaga-lumes, poeira) — quantidade depende da qualidade
  const N = q.particles, pp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) pp.set([(Math.random() - 0.5) * 60, Math.random() * 8, (Math.random() - 0.5) * 60], i * 3);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const motes = new THREE.Points(pg, new THREE.PointsMaterial({ color: th.light, size: 0.09, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending }));
  g.add(motes);
  g.userData.update = (t, dt, center) => {
    const a = pg.attributes.position;
    for (let i = 0; i < N; i++) {
      let y = a.getY(i) + dt * (0.25 + (i % 5) * 0.06);
      if (y > 8) y = 0;
      a.setY(i, y); a.setX(i, a.getX(i) + Math.sin(t * 0.7 + i) * dt * 0.2);
    }
    a.needsUpdate = true;
    if (center) motes.position.set(center.x, 0, center.z);
  };
  g.add(new THREE.HemisphereLight(0xc8b8e0, 0x3a2030, 1.6));
  g.add(new THREE.AmbientLight(0x6a5070, 0.6));
  const moon = new THREE.DirectionalLight(th.light, 2.2);
  moon.position.set(30, 50, -20); moon.castShadow = q.shadows;
  moon.shadow.mapSize.set(q.map, q.map); moon.shadow.bias = -0.0005;
  Object.assign(moon.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 });
  g.add(moon, moon.target);
  g.userData.sun = moon;
  // lua e estrelas
  const m = new THREE.Mesh(new THREE.SphereGeometry(9, 20, 14), mat(0xffd9c4, { emissive: 0xff9a8a, emissiveIntensity: 1, fog: false }));
  m.position.set(70, 80, -170); g.add(m);
  const pts = new Float32Array(900);
  for (let i = 0; i < 300; i++) { const a = Math.random() * Math.PI * 2, e = 0.15 + Math.random() * 1.2, r = 200; pts.set([Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  g.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 0.8, fog: false })));
  scene.add(g);
  return g;
}

/* ---------------- CIDADELA ---------------- */
export function buildHub(scene, save) {
  const env = setupScene(scene, 'hub');
  const g = new THREE.Group(); scene.add(g);
  const colliders = [], interact = [];
  const stone = mat(0x3a3038), dark = mat(0x1e161c), roof = mat(0x4a1a24), wood = mat(0x5a3a22), gold = mat(0xe0b84a, { metalness: 0.5 });

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), texMat(0x2e2428, 0x1a1216, 'slab', 40)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; g.add(ground);
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(20, 48), texMat(0x403840, 0x1c161c, 'cobble', 10)); plaza.rotation.x = -Math.PI / 2; plaza.position.y = 0.04; plaza.receiveShadow = true; g.add(plaza);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; g.add(box(1.2, 0.12, 0.6, stone, Math.cos(a) * 20, 0.1, Math.sin(a) * 20)).children; }
  const road = new THREE.Mesh(new THREE.PlaneGeometry(7, 40), texMat(0x4a3e46, 0x241a20, 'cobble', 1)); road.material.map.repeat.set(2, 11); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.03, -32); road.receiveShadow = true; g.add(road);

  // Torre do Eclipse
  const tw = new THREE.Group(); tw.position.set(0, 0, -62);
  tw.add(cyl(7, 8, 80, 12, mat(0x24142e), 0, 40, 0));
  for (let y = 8; y < 78; y += 9) { tw.add(cyl(7.6, 7.6, 1, 12, mat(0x3a1f44), 0, y, 0)); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + y * 0.1; tw.add(box(1, 2.2, 0.3, glow(0xffb347), Math.sin(a) * 7.1, y + 3, Math.cos(a) * 7.1, false)).children; } }
  const cone = new THREE.Mesh(new THREE.ConeGeometry(8.5, 14, 12), mat(0x1a0d22)); cone.position.y = 87; tw.add(cone);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), glow(0xff4d6d)); beacon.position.y = 95; tw.add(beacon);
  tw.add(box(4, 6, 1, glow(0x8a2a5a), 0, 3, 7.6, false)); // porta
  g.add(tw); colliders.push({ x: 0, z: -62, r: 8.2 });
  const tl = label('Torre do Eclipse  [E]', '#ffb347', 1.1); tl.position.set(0, 9, -53); g.add(tl);
  interact.push({ kind: 'tower', x: 0, z: -53, r: 4.5, text: 'Entrar na Torre do Eclipse' });

  // Altar do Destino
  const alt = new THREE.Group(); alt.position.set(0, 0, -8);
  alt.add(cyl(3.5, 3.8, 0.5, 24, stone, 0, 0.25, 0));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3, 0.08, 6, 40), glow(0x4fc3ff)); ring.rotation.x = Math.PI / 2; ring.position.y = 0.55; alt.add(ring);
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; alt.add(cyl(0.35, 0.45, 4, 6, stone, Math.cos(a) * 3, 2.3, Math.sin(a) * 3)); alt.add(box(0.5, 0.5, 0.5, glow(0x4fc3ff), Math.cos(a) * 3, 4.5, Math.sin(a) * 3, false)); }
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), glow(0x6ad8ff)); crystal.position.y = 2.6; alt.add(crystal);
  g.add(alt); colliders.push({ x: 0, z: -8, r: 3.6 });
  const al = label('Altar do Destino  [E]', '#7fd8ff'); al.position.set(0, 5.6, -8); g.add(al);
  interact.push({ kind: 'altar', x: 0, z: -8, r: 5.2, text: 'Usar o Altar do Destino' });

  // Mercado
  const mk = new THREE.Group(); mk.position.set(-15, 0, 2);
  mk.add(box(5, 1.1, 1.6, wood, 0, 0.55, 0));
  for (const x of [-2.3, 2.3]) mk.add(box(0.2, 3.2, 0.2, wood, x, 1.6, -0.6));
  mk.add(box(5.6, 0.2, 2.6, roof, 0, 3.2, -0.2));
  mk.add(box(0.5, 0.6, 0.5, glow(0xffb347), 2.6, 2.6, 0.6, false));
  for (let i = 0; i < 5; i++) mk.add(box(0.35, 0.45, 0.35, glow([0xff4d6d, 0x4fc3ff, 0x7bff9a][i % 3]), -1.8 + i * 0.9, 1.35, 0.2, false));
  mk.rotation.y = 0.5; g.add(mk); colliders.push({ x: -15, z: 2, r: 2.8 });
  const ml = label('Mercado Noturno  [E]', '#e0b84a', 0.9); ml.position.set(-15, 4.6, 2); g.add(ml);
  interact.push({ kind: 'market', x: -15, z: 2, r: 4.5, text: 'Abrir o Mercado Noturno' });

  // Quadro de missões
  const bd = new THREE.Group(); bd.position.set(15, 0, 2);
  for (const x of [-1.3, 1.3]) bd.add(box(0.2, 3, 0.2, wood, x, 1.5, 0));
  bd.add(box(3, 1.8, 0.15, mat(0x6a4a2a), 0, 2, 0));
  for (let i = 0; i < 3; i++) bd.add(box(0.7, 0.9, 0.05, glow(0x4fc3ff), -0.9 + i * 0.9, 2, 0.1, false));
  bd.rotation.y = -0.5; g.add(bd); colliders.push({ x: 15, z: 2, r: 1.8 });
  const bl = label('Missões do Sistema  [E]', '#7fd8ff', 0.9); bl.position.set(15, 4, 2); g.add(bl);
  interact.push({ kind: 'missions', x: 15, z: 2, r: 4, text: 'Ver missões diárias' });

  // Portais das Fendas
  const portals = [];
  DG.forEach((d, i) => {
    const side = i < 3 ? -1 : 1, row = i % 3;
    const x = side * 34, z = -22 + row * 13;
    const unlocked = i === 0 || !!(save.dung[DG[i - 1].id] && save.dung[DG[i - 1].id].clears);
    const col = unlocked ? THEMES[d.theme].light : 0x444444;
    const p = new THREE.Group(); p.position.set(x, 0, z); p.rotation.y = side * Math.PI / 2;
    p.add(box(6, 0.4, 2, stone, 0, 0.2, 0));
    const tor = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.3, 8, 28), mat(0x2a2030)); tor.position.y = 3; p.add(tor);
    const disc = new THREE.Mesh(new THREE.CircleGeometry(2.2, 28), mat(col, { emissive: col, emissiveIntensity: unlocked ? 1.1 : 0.2, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    disc.position.y = 3; p.add(disc);
    g.add(p); colliders.push({ x, z, r: 1.6 });
    const lb = label(`${d.rank} · ${d.n}`, unlocked ? '#f6e7d4' : '#8a8090', 0.75); lb.position.set(x, 6.4, z); g.add(lb);
    interact.push({ kind: 'portal', id: d.id, x: x - side * 2.5, z, r: 3.5, text: unlocked ? `Entrar: ${d.n} (Nv ${d.lv[0]}–${d.bossLv})` : 'Selada: feche a fenda anterior', locked: !unlocked });
    portals.push(disc);
  });

  // Casas, árvores mortas, postes
  const rngSeed = [[-40, 30], [-28, 40], [-12, 44], [12, 44], [28, 40], [40, 30], [-46, 12], [46, 12], [-44, -42], [44, -42], [-24, -48], [24, -48]];
  for (const [x, z] of rngSeed) {
    const h = new THREE.Group(); h.position.set(x, 0, z);
    const w = 6 + (Math.abs(x * z) % 3), hh = 5 + (Math.abs(x) % 3);
    h.add(box(w, hh, 6, mat(0x3a2e36), 0, hh / 2, 0));
    const rf = new THREE.Mesh(new THREE.ConeGeometry(w * 0.8, 4, 4), roof); rf.rotation.y = Math.PI / 4; rf.position.y = hh + 2; rf.castShadow = true; h.add(rf);
    h.add(box(1, 1.3, 0.1, glow(0xffb347), -1.4, hh * 0.6, 3.01, false)); h.add(box(1, 1.3, 0.1, glow(0xffb347), 1.4, hh * 0.6, 3.01, false));
    h.lookAt(0, 0, 0); g.add(h); colliders.push({ x, z, r: w * 0.55 });
  }
  for (let i = 0; i < 18; i++) {
    const a = i * 2.1, r = 52 + (i % 4) * 4, x = Math.cos(a) * r, z = Math.sin(a) * r;
    const t = new THREE.Group(); t.position.set(x, 0, z);
    t.add(cyl(0.25, 0.4, 5, 5, dark, 0, 2.5, 0));
    for (let k = 0; k < 3; k++) { const b = box(0.15, 1.8, 0.15, dark, 0, 4 + k * 0.4, 0); b.rotation.z = (k - 1) * 0.8; b.position.x = (k - 1) * 0.5; t.add(b); }
    g.add(t);
  }
  const lights = [];
  for (const [x, z] of [[-8, 14], [8, 14], [-8, -22], [8, -22]]) {
    g.add(cyl(0.12, 0.15, 4, 6, dark, x, 2, z)); g.add(box(0.5, 0.6, 0.5, glow(0xffb347), x, 4.2, z, false));
    const pl = new THREE.PointLight(0xffa050, 18, 18, 1.6); pl.position.set(x, 4, z); g.add(pl); lights.push(pl);
  }
  // castelo distante
  const cs = new THREE.Group(); cs.position.set(-60, 0, -130);
  cs.add(box(60, 20, 10, dark, 0, 10, 0));
  for (const [x, h] of [[-26, 40], [-10, 55], [8, 45], [24, 38]]) { cs.add(box(7, h, 7, dark, x, h / 2, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(5.5, 12, 4), dark); c.position.set(x, h + 6, 0); cs.add(c); cs.add(box(1, 2, 0.2, glow(0xff6a4a), x, h * 0.7, 3.6, false)); }
  g.add(cs);

  return { env, group: g, colliders, interact, bounds: { type: 'box', half: 58 }, spawn: { x: 0, z: 14 }, anim: (t) => { lights.forEach((l, i) => { l.intensity = 16 + Math.sin(t * 9 + i * 2) * 2 + Math.sin(t * 23 + i) * 1.5; }); crystal.rotation.y = t; crystal.position.y = 2.6 + Math.sin(t * 2) * 0.25; beacon.material.emissiveIntensity = 1 + Math.sin(t * 2) * 0.6; portals.forEach((p, i) => { p.rotation.z = t * 0.5 + i; }); } };
}

/* ---------------- ARENA ---------------- */
export function buildArena(scene, theme, opts = {}) {
  const env = setupScene(scene, theme);
  const th = THEMES[theme];
  const g = new THREE.Group(); scene.add(g);
  const R = opts.radius || 24;
  const gm = mat(th.ground), wm = mat(th.wall);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 2, 56), texMat(new THREE.Color(th.ground).multiplyScalar(1.5).getHex(), new THREE.Color(th.ground).multiplyScalar(0.6).getHex(), theme === 'forest' || theme === 'cave' ? 'cobble' : 'slab', 10));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor); void gm;
  for (let i = 0; i < 6; i++) { const ring = new THREE.Mesh(new THREE.RingGeometry(4 + i * 3.6, 4.15 + i * 3.6, 48), mat(th.wall)); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring); }
  const N = 18;
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2, x = Math.cos(a) * (R + 1.5), z = Math.sin(a) * (R + 1.5);
    const h = 6 + (i % 3) * 2;
    g.add(box(2, h, 2, wm, x, h / 2, z));
    if (i % 3 === 0) { g.add(box(0.6, 0.8, 0.6, glow(th.light), x * 0.96, h + 0.6, z * 0.96, false)); }
  }
  const pl = new THREE.PointLight(th.light, 40, 50, 1.5); pl.position.set(0, 10, 0); g.add(pl);
  const deco = [];
  const rand = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  for (let i = 0; i < 14; i++) {
    const a = Math.abs(rand(i + 1)) * Math.PI * 2, r = 9 + Math.abs(rand(i + 7)) * (R - 12);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.hypot(x, z) < 7) continue;
    let o;
    if (theme === 'crypt') { o = box(1, 1.4, 0.3, mat(0x5a5460), x, 0.7, z); o.rotation.y = a; }
    else if (theme === 'forest') { o = new THREE.Group(); o.position.set(x, 0, z); o.add(cyl(0.3, 0.5, 4, 5, mat(0x2a1a10), 0, 2, 0)); const c = new THREE.Mesh(new THREE.ConeGeometry(2, 4, 6), mat(0x14301a)); c.position.y = 5; c.castShadow = true; o.add(c); }
    else if (theme === 'castle') { o = cyl(0.6, 0.7, 5, 8, mat(0x4a2a30), x, 2.5, z); }
    else if (theme === 'cave') { o = new THREE.Mesh(new THREE.OctahedronGeometry(1 + Math.abs(rand(i)), 0), glow(0x6ac8ff)); o.position.set(x, 1.2, z); o.scale.y = 2; }
    else if (theme === 'rift') { o = box(3, 0.05, 0.4, glow(0xff4a1a), x, 0.03, z, false); o.rotation.y = a; }
    else if (theme === 'abyss') { o = new THREE.Mesh(new THREE.DodecahedronGeometry(1.2, 0), mat(0x1a1a2a)); o.position.set(x, 3 + Math.abs(rand(i)) * 4, z); }
    else { o = box(1.2, 3, 1.2, wm, x, 1.5, z); }
    g.add(o); deco.push(o);
  }
  const colliders = (theme === 'crypt' || theme === 'forest' || theme === 'castle' || theme === 'tower') ? deco.map(o => ({ x: o.position.x, z: o.position.z, r: theme === 'forest' ? 0.7 : 0.8 })) : [];
  if (opts.title) { const l = label(opts.title, '#f6e7d4', 1.2); l.position.set(0, 7, -R + 2); g.add(l); }
  return { env, group: g, colliders, interact: [], bounds: { type: 'circle', r: R }, spawn: { x: 0, z: R - 5 }, anim: (t) => { pl.intensity = 38 + Math.sin(t * 7) * 3 + Math.sin(t * 19) * 2; if (theme === 'abyss') deco.forEach((d, i) => { d.position.y += Math.sin(t + i) * 0.005; d.rotation.y += 0.003; }); } };
}

/* Portal de saída / próximo andar dentro da arena */
export function makePortal(color, text) {
  const p = new THREE.Group();
  const tor = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.2, 8, 24), mat(0x2a2030)); tor.position.y = 2; p.add(tor);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.45, 24), mat(color, { emissive: color, emissiveIntensity: 1.2, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  disc.position.y = 2; p.add(disc);
  const l = label(text, '#f6e7d4', 0.7); l.position.y = 4.4; p.add(l);
  p.userData.disc = disc;
  return p;
}

/* Colisão: círculo do jogador contra cilindros + limites */
export function collide(pos, world, rad = 0.5) {
  for (const c of world.colliders) {
    const dx = pos.x - c.x, dz = pos.z - c.z, d = Math.hypot(dx, dz), m = c.r + rad;
    if (d < m && d > 0.0001) { pos.x = c.x + (dx / d) * m; pos.z = c.z + (dz / d) * m; }
  }
  const b = world.bounds;
  if (b.type === 'box') { pos.x = Math.max(-b.half, Math.min(b.half, pos.x)); pos.z = Math.max(-b.half, Math.min(b.half, pos.z)); }
  else { const d = Math.hypot(pos.x, pos.z); if (d > b.r - rad) { pos.x *= (b.r - rad) / d; pos.z *= (b.r - rad) / d; } }
}
