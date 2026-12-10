/* ==========================================================
   GAME — loop, controles, câmera (3ª/1ª pessoa) e fluxo:
   Cidadela → Torre do Eclipse / Fendas
   ========================================================== */
import * as THREE from 'three';
import { CL, SK, EN, DG, THEMES, TOWER_MAX, TOWER_POOLS, TOWER_BOSSES, IT, SHOP, RAR, RANKS } from './data.js';
import * as S from './state.js';
import { enemyModel, humanoid, animate } from './models.js';
import { buildAvatar, SKINS, RACES, defaultOutfit } from './avatar.js';
import { buildHub, buildArena, makePortal, collide, label, GFX } from './world.js';
import { C, resetCombat, makePlayer, spawnEnemy, useSkill, updateCombat, player, enemiesAlive, heal, spawnFx } from './combat.js';
import * as U from './ui.js';
import { initAudio, sfx, music, setVolumes } from './audio.js';

const { $ } = U;

/* ---------------- renderer ---------------- */
const canvas = $('#game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.35;
const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 400);
let scene = new THREE.Scene();
function applyGfx() {
  GFX.q = S.save.opt.gfx || 'medio';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, { baixo: 0.85, medio: 1.25, alto: 2 }[GFX.q]));
  renderer.shadowMap.enabled = GFX.q !== 'baixo';
  resize();
}
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

/* ---------------- estado de jogo ---------------- */
const G = {
  mode: 'intro', world: null, p: null, model: null, yaw: Math.PI, pitch: -0.25, keys: {}, mouseDown: false, camDist: 6,
  run: null, portals: [], interact: null, boss: null, paused: false, lastSpin: null, deadT: 0, extract: [], chest: null,
};
window.__G = G; // depuração

/* ---------------- montagem do jogador ---------------- */
const playerModel = (look, outfit) => buildAvatar(look ?? S.save.look, S.save.cls || 'viajante', outfit ?? S.save.outfit);
function buildPlayer(keepHp) {
  const prev = G.p;
  if (G.model) scene.remove(G.model);
  G.model = playerModel();
  scene.add(G.model);
  const s = S.stats();
  G.p = makePlayer(G.model, s, S.save.cls, S.save.lvl);
  if (keepHp && prev) { G.p.hp = Math.min(G.p.mhp, prev.hp); G.p.mp = Math.min(G.p.mmp, prev.mp); }
  G.model.visible = !S.save.opt.fp;
}
function refreshStats() { const p = G.p, s = S.stats(); const hpR = p.hp / p.mhp, mpR = p.mp / p.mmp; Object.assign(p, { mhp: s.hp, mmp: s.mp, atk: s.atk, mag: s.mag, def: s.def, res: s.res, crit: s.crit, speed: s.move, lvl: S.save.lvl }); p.hp = Math.max(1, s.hp * hpR); p.mp = s.mp * mpR; }

/* ---------------- prévia 3D da criação (360°, arrastar para girar) ----------------
   Um único renderizador fica vivo enquanto a tela está aberta; trocar opções só remonta o boneco. */
const PV = { r: null, scene: null, cam: null, model: null, zoom: 'body', rot: 0, auto: true, drag: null, raf: 0, cv: null };
function openPreview() {
  const cv = document.getElementById('preview'); if (!cv) return;
  if (PV.cv === cv && PV.r) { rebuildPreview(); return; }
  if (PV.r) { cancelAnimationFrame(PV.raf); PV.r.dispose(); }
  PV.cv = cv;
  PV.r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  PV.r.setPixelRatio(Math.min(devicePixelRatio, 2)); PV.r.setSize(cv.clientWidth || 320, cv.clientHeight || 460, false);
  PV.r.toneMapping = THREE.ACESFilmicToneMapping; PV.r.toneMappingExposure = 1.15; PV.r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = PV.scene = new THREE.Scene();
  // iluminação de estúdio: luz principal quente, preenchimento frio, contraluz violeta e luz de chão
  sc.add(new THREE.HemisphereLight(0xffeee6, 0x2a1830, 0.9));
  const key = new THREE.DirectionalLight(0xffe2cc, 2.6); key.position.set(2, 3, 3); sc.add(key);
  const fill = new THREE.DirectionalLight(0x9ab8ff, 0.9); fill.position.set(-3, 1.5, 2); sc.add(fill);
  const rim = new THREE.DirectionalLight(0xb48aff, 2.4); rim.position.set(-1.5, 2.5, -3); sc.add(rim);
  const bounce = new THREE.PointLight(0xff8a6a, 0.8, 4); bounce.position.set(0, 0.2, 1); sc.add(bounce);
  // pedestal com sombra suave (textura radial: mais leve que sombra em tempo real)
  const sh = document.createElement('canvas'); sh.width = sh.height = 128; const g = sh.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(0,0,0,.65)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sh), transparent: true, depthWrite: false })); blob.rotation.x = -Math.PI / 2; blob.position.y = 0.005; sc.add(blob);
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.82, 0.08, 48), new THREE.MeshStandardMaterial({ color: 0x241628, roughness: 0.6, metalness: 0.2 })); ped.position.y = -0.04; sc.add(ped);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.012, 6, 64), new THREE.MeshBasicMaterial({ color: 0x4fc3ff })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.001; sc.add(ring);
  PV.cam = new THREE.PerspectiveCamera(28, (cv.clientWidth || 320) / (cv.clientHeight || 460), 0.05, 20);
  PV.cam.position.set(0, PV.zoom === 'face' ? 1.68 : 1.05, PV.zoom === 'face' ? 0.8 : 4.6);
  // arrastar para girar
  cv.onpointerdown = e => { PV.drag = { x: e.clientX, rot: PV.rot }; PV.auto = false; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (PV.drag) PV.rot = PV.drag.rot + (e.clientX - PV.drag.x) * 0.012; };
  cv.onpointerup = () => { PV.drag = null; };
  rebuildPreview();
  let t = 0, last = performance.now();
  const loop = () => {
    if (!cv.isConnected) { PV.r.dispose(); PV.r = null; PV.cv = null; return; }
    PV.raf = requestAnimationFrame(loop);
    const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
    if (PV.auto) PV.rot += dt * 0.7;
    PV.model.rotation.y = PV.rot;
    animate(PV.model, t, 0, 0);
    const fz = PV.zoom === 'face';
    PV.cam.position.lerp(new THREE.Vector3(0, fz ? 1.68 : 1.05, fz ? 0.8 : 4.6), 0.15);
    PV.cam.lookAt(0, fz ? 1.66 : 0.95, 0);
    PV.r.render(PV.scene, PV.cam);
  };
  loop();
}
function rebuildPreview() {
  if (!PV.scene) return;
  if (PV.model) PV.scene.remove(PV.model);
  PV.model = playerModel(V.d ? V.d.look : undefined, V.d ? V.d.outfit : undefined);
  PV.scene.add(PV.model);
}

/* ---------------- tela "Mudar Visual" / criação ----------------
   V.d = rascunho { look, outfit }; só salva ao clicar em Salvar */
const V = { d: null, tab: 'raca', slot: 'main' };
function migrateLook(l) { return Object.assign({ race: 'humano', body: 'm', skin: 1, hair: 'curto', hairCol: 1, eye: 0, eyeGlow: false, brow: 0, detail: 'none' }, l); }
function migrateOutfit(o) { const d = defaultOutfit(S.save.cls || 'viajante'); return Object.assign(d, o || {}, { c: Object.assign({}, d.c, (o && o.c) || {}), pants: (o && o.pants) || d.pants }); }
function openVisual(first) {
  V.d = { look: migrateLook(JSON.parse(JSON.stringify(S.save.look))), outfit: migrateOutfit(JSON.parse(JSON.stringify(S.save.outfit))) };
  V.tab = 'raca'; V.first = !!first;
  U.openMenu('visual', U.creatorHTML(V.d, V.tab, V.slot, V.first));
  bindPick(); openPreview();
}
function refreshVisual() {
  // troca só o painel de opções: a prévia (canvas) continua viva
  const tmp = document.createElement('div'); tmp.innerHTML = U.creatorHTML(V.d, V.tab, V.slot, V.first);
  const cur = document.querySelector('#menu .copts'), nxt = tmp.querySelector('.copts');
  if (cur && nxt) { const sc = cur.scrollTop; cur.innerHTML = nxt.innerHTML; cur.scrollTop = sc; } else U.openMenu('visual', tmp.innerHTML);
  bindPick(); openPreview();
}
function bindPick() {
  const pick = document.getElementById('wPick');
  if (pick) pick.addEventListener('input', e => { V.d.outfit.c[V.slot] = parseInt(e.target.value.slice(1), 16); rebuildPreview(); });
}

/* ---------------- troca de cena ---------------- */
function newScene() {
  U.clearOverlay(); U.bossBar(null); G.boss = null; G.portals = []; G.extract = []; G.chest = null;
  scene = new THREE.Scene();
  return scene;
}
function goHub(msg) {
  newScene();
  G.world = buildHub(scene, S.save);
  G.mode = 'hub'; G.run = null;
  buildPlayer(false);
  resetCombat(scene, G.world, collide);
  G.p.pos.set(G.world.spawn.x, 0, G.world.spawn.z); G.yaw = Math.PI; G.pitch = -0.2;
  music('hub');
  if (msg) U.sys(msg);
  S.ensureMissions(); S.persist();
}
function enterArena(theme, title, keepHp) {
  newScene();
  G.world = buildArena(scene, theme, { title });
  G.mode = 'arena';
  buildPlayer(keepHp);
  resetCombat(scene, G.world, collide);
  G.p.pos.set(G.world.spawn.x, 0, G.world.spawn.z); G.yaw = Math.PI; G.pitch = -0.2;
}

/* ---------------- Torre ---------------- */
const towerLv = f => 1 + Math.round(f * 0.6);
function startTower(floor, keepHp) {
  G.run = { type: 'tower', floor, wave: 0 };
  enterArena('tower', `Torre do Eclipse — Andar ${floor}`, keepHp);
  const boss = floor % 5 === 0;
  music(boss ? 'boss' : 'dungeon');
  U.sys(boss ? `Andar ${floor}: um guardião aguarda.` : `Andar ${floor}`);
  setTimeout(() => spawnTowerWave(), 900);
}
function spawnTowerWave() {
  const r = G.run, f = r.floor, lv = towerLv(f);
  const pool = TOWER_POOLS[Math.min(TOWER_POOLS.length - 1, Math.floor((f - 1) / 20))];
  r.wave++;
  if (f % 5 === 0) {
    const id = TOWER_BOSSES[(f / 5 - 1) % TOWER_BOSSES.length];
    bossIntro(id, () => { spawnEnemy(id, lv + 1, 0, -8); if (f >= 20) spawnEnemy(S.pick(pool), lv, -5, -6); });
    r.waves = 1;
    return;
  }
  r.waves = f < 3 ? 1 : 2;
  const n = r.wave === 1 ? S.ri(3, 4) : S.ri(2, 3);
  for (let i = 0; i < n; i++) spawnRing(S.pick(pool), lv, i === 0 && f % 3 === 0 && r.wave === 1 ? 'elite' : undefined);
}
function spawnRing(id, lv, mod) {
  const a = S.rnd(0, Math.PI * 2), d = S.rnd(8, 16);
  const pz = G.p.pos;
  const x = Math.cos(a) * d, z = Math.sin(a) * d - 4;
  spawnEnemy(id, lv, Math.hypot(x - pz.x, z - pz.z) < 6 ? -x : x, z, mod);
  spawnFx('rise', { x, z }, 0xff3a5a, 1, 0.6);
}
function bossIntro(id, then) {
  const d = EN[id];
  sfx.boss();
  U.dialog(d.n, d.lines || ['...'], () => { then(); U.sys('Clique na tela para voltar a lutar.'); });
}

/* ---------------- Fendas ---------------- */
const DOORS = {
  batalha: { n: 'Batalha', col: 0xe0405a, w: 44 }, elite: { n: 'Elite', col: 0xb569ff, w: 16 }, tesouro: { n: 'Tesouro', col: 0xe0b84a, w: 16 },
  fonte: { n: 'Fonte Sagrada', col: 0x4fc3ff, w: 14 }, mercador: { n: 'Mercador', col: 0x7bd36b, w: 10 },
};
function genDoors(d, step) {
  if (step >= d.rooms - 1) return ['boss'];
  const n = S.ri(2, 3), out = [];
  while (out.length < n) { let x = Math.random() * 100, t = 'batalha'; for (const k in DOORS) { if (x < DOORS[k].w) { t = k; break; } x -= DOORS[k].w; } if (!out.includes(t) || t === 'batalha') out.push(t); }
  return out;
}
const dgLv = (d, step) => Math.round(d.lv[0] + ((d.lv[1] - d.lv[0]) * step) / Math.max(1, d.rooms - 2));
function startFenda(id) {
  const d = DG.find(x => x.id === id);
  G.run = { type: 'fenda', id, step: 0, room: 'batalha' };
  enterRoom(false);
}
function enterRoom(keepHp) {
  const r = G.run, d = DG.find(x => x.id === r.id), lv = dgLv(d, r.step);
  const t = r.room;
  enterArena(d.theme, `${d.n} — ${t === 'boss' ? 'Chefe' : 'Sala ' + (r.step + 1)}`, keepHp);
  music(t === 'boss' ? 'boss' : 'dungeon');
  r.cleared = false;
  if (t === 'batalha' || t === 'elite') {
    setTimeout(() => {
      const n = t === 'elite' ? 1 : S.ri(3, 5);
      if (t === 'elite') { spawnRing(S.pick(d.pool), lv + 1, 'elite'); spawnRing(S.pick(d.pool), lv); spawnRing(S.pick(d.pool), lv); }
      else for (let i = 0; i < n; i++) spawnRing(S.pick(d.pool), lv);
    }, 700);
  } else if (t === 'boss') {
    setTimeout(() => bossIntro(d.boss, () => { spawnEnemy(d.boss, d.bossLv, 0, -8); if (DG.indexOf(d) >= 2) { spawnRing(S.pick(d.pool), d.lv[1]); spawnRing(S.pick(d.pool), d.lv[1]); } }), 600);
  } else if (t === 'tesouro') {
    const mdl = enemyModel(EN.mimico); mdl.position.set(0, 0, -4); scene.add(mdl);
    G.chest = { mdl, lv, opened: false };
    r.cleared = 'wait';
  } else if (t === 'fonte') {
    heal(G.p, G.p.mhp * 0.5); G.p.mp = Math.min(G.p.mmp, G.p.mp + G.p.mmp * 0.5);
    spawnFx('pillar', G.p.pos, 0x4fc3ff, 2, 1.2); sfx.heal();
    U.sys('A Fonte Sagrada restaurou 50% de vida e MP.');
    roomCleared();
  } else if (t === 'mercador') {
    U.sys('Um mercador perdido acena das sombras. Pressione E perto dele.');
    G.world.interact.push({ kind: 'dmerchant', x: 0, z: -5, r: 4, text: 'Comprar do Mercador Perdido' });
    const l = label('Mercador Perdido  [E]', '#7bd36b', 0.8); l.position.set(0, 3.5, -5); scene.add(l);
    const mdl = humanoid({ body: 0x3a5a2a, trim: 0x2a3a1a, hat: 'hood', hatc: 0x2a3a1a, wpn: 'flask', glow: 0x7bff9a }); mdl.position.set(0, 0, -5); scene.add(mdl);
    roomCleared();
  }
}
function roomCleared() {
  const r = G.run;
  if (r.cleared === true) return;
  r.cleared = true;
  if (r.type === 'tower') {
    const f = r.floor, s = S.save, msgs = [];
    msgs.push(...S.track('floor'));
    if (f > s.tower.best) {
      s.tower.best = f;
      if (f % 10 === 0) { s.selos += 2; U.sys(`Marco do andar ${f}: +2 Selos`, 'big'); }
      else if (f % 5 === 0) { s.selos += 1; U.sys(`Chefe do andar ${f} vencido pela 1ª vez: +1 Selo`, 'big'); }
      s.gold += 15 * f;
    }
    if (f % 5 === 0) { heal(G.p, G.p.mhp * 0.3); G.p.mp = Math.min(G.p.mmp, G.p.mp + G.p.mmp * 0.3); }
    msgs.forEach(m => U.sys('Missão concluída: ' + m));
    S.persist();
    addPortal(-3.5, 'next', 0x4fc3ff, f >= TOWER_MAX ? 'Topo da Torre' : `Andar ${f + 1}`);
    addPortal(3.5, 'hub', 0xe0405a, 'Voltar à Cidadela');
    U.sys(`Andar ${f} concluído! Entre num portal.`);
  } else {
    const d = DG.find(x => x.id === r.id);
    if (r.room === 'boss') {
      const s = S.save, rec = s.dung[d.id] || (s.dung[d.id] = { clears: 0 });
      rec.clears++;
      const bonus = 150 * (DG.indexOf(d) + 1); s.gold += bonus;
      U.sys(`Fenda ${d.rank} fechada! +${bonus} ouro`, 'big');
      if (rec.clears === 1) { s.selos += 2; U.sys('Primeira vez: +2 Selos', 'big'); }
      S.track('fenda').forEach(m => U.sys('Missão concluída: ' + m));
      S.persist();
      addPortal(0, 'hub', 0xe0b84a, 'Voltar à Cidadela');
      return;
    }
    r.doors = genDoors(d, r.step + 1);
    r.doors.forEach((t, i) => {
      const x = (i - (r.doors.length - 1) / 2) * 6;
      if (t === 'boss') addPortal(x, 'door:boss', 0xff2a3a, `Chefe: ${EN[d.boss].n}`);
      else addPortal(x, 'door:' + t, DOORS[t].col, DOORS[t].n);
    });
    addPortal(0, 'hub', 0x555566, 'Abandonar fenda', 10);
  }
}
function addPortal(x, action, color, text, z = -14) {
  const p = makePortal(color, text);
  p.position.set(x, 0, z);
  scene.add(p);
  G.portals.push({ obj: p, action, x, z });
}
function usePortal(action) {
  sfx.portal();
  if (action === 'hub') return goHub('De volta à Cidadela. Vida e MP restaurados.');
  if (action === 'next') { if (G.run.floor >= TOWER_MAX) return goHub('Você conquistou a Torre do Eclipse!'); return startTower(G.run.floor + 1, true); }
  if (action.startsWith('door:')) { G.run.step++; G.run.room = action.slice(5); enterRoom(true); }
}

/* ---------------- recompensas e morte ---------------- */
C.hooks.dmg = (e, text, cls) => U.pop(e, text, cls);
C.hooks.log = msg => U.sys(msg);
C.hooks.army = () => (S.save.cls === 'monarca' ? S.save.army : 0);
C.hooks.skillUsed = () => S.track('skill').forEach(m => U.sys('Missão concluída: ' + m));
C.hooks.bossStart = e => { G.boss = e; };
C.hooks.playerHit = () => { $('#hurt').classList.remove('on'); void $('#hurt').offsetWidth; $('#hurt').classList.add('on'); };
C.hooks.steal = t => { const g = 6 + t.lvl * 3; S.save.gold += g; U.pop(G.p, `+${g} ouro`, 'gold'); sfx.coin(); };
C.hooks.kill = (t, killer, how) => {
  if (t.side === 'p') return onPlayerDeath();
  if (t.side !== 'e') return;
  const s = S.save, lv = t.lvl, m = t.boss ? 5 : t.elite || t.src.mimic ? 2 : 1;
  const xp = (10 + lv * 6) * m, gold = Math.round((5 + lv * 3) * (t.boss ? 6 : t.src.mimic ? 5 : t.elite ? 2.5 : 1) * S.rnd(0.8, 1.2));
  s.gold += gold; s.stats.kills++;
  U.pop(t, `+${xp} XP`, 'xp');
  const msgs = [...S.giveXp(xp), ...S.giveAccountXp(lv * 2 * m), ...S.track('kill')];
  if (t.elite) msgs.push(...S.track('elite'));
  if (t.boss) { s.stats.bosses++; msgs.push(...S.track('boss')); }
  const ch = t.boss || t.src.mimic ? 1 : t.elite ? 0.6 : 0.12;
  if (Math.random() < ch) { const it = S.makeItem(lv, t.boss ? 12 : t.elite ? 5 : 0); U.sys(`Espólio: [${it.r}] ${it.n}`, it.r === 'S' || it.r === 'SS' ? 'big' : ''); }
  if (how === 'devour' && s.cls === 'devorador') {
    const stat = S.pick(['hp', 'atk', 'mag', 'def', 'res']), amt = stat === 'hp' ? 8 : 1;
    s.bonus[stat] = (s.bonus[stat] || 0) + amt; refreshStats();
    U.sys(`Devorou ${t.n}: +${amt} ${S.STL[stat]} permanente`);
  }
  if (s.cls === 'monarca' && !t.src.mimic) G.extract.push({ e: t, until: C.t + 6 });
  if (msgs.some(x => x.startsWith('Nível'))) { sfx.level(); refreshStats(); G.p.hp = G.p.mhp; G.p.mp = G.p.mmp; spawnFx('pillar', G.p.pos, 0xffd34a, 1.2, 0.8); }
  msgs.forEach(x => U.sys(x.startsWith('Missão') ? x : x, /Nível|Rank|DESPERTAR/.test(x) ? 'big' : ''));
  S.persist();
};
function onPlayerDeath() {
  G.deadT = 2.5; G.p.alive = false;
  const lost = Math.round(S.save.gold * 0.1); S.save.gold -= lost; S.save.stats.deaths++; S.persist();
  $('#death').hidden = false; $('#death p').textContent = `O Sistema arrasta seu corpo de volta à Cidadela. (−${lost} ouro)`;
}
function tryExtract() {
  if (S.save.cls !== 'monarca') return;
  const near = G.extract.find(x => x.until > C.t && Math.hypot(x.e.pos.x - G.p.pos.x, x.e.pos.z - G.p.pos.z) < 4.5 && !x.done);
  if (!near) return;
  near.done = true;
  if (S.save.army >= 50) return U.sys('Seu exército está no limite (50).');
  S.save.army++; S.persist();
  spawnFx('rise', near.e.pos, 0x6a5aff, 1, 1);
  U.pop(near.e, 'Levante-se.', 'big');
  sfx.portal();
}

/* ---------------- ações de menu ---------------- */
const A = {
  closeMenu: () => { if (G.creating) return U.sys('Termine de criar seu personagem.'); U.closeMenu(); },
  spin: () => {
    initAudio();
    if (G.lastSpin) return U.sys('Aceite ou recuse a classe sorteada primeiro.');
    const r = S.spin();
    if (!r) return U.sys('Selos insuficientes.');
    G.lastSpin = r;
    (RAR[r.r].rate < 5 ? sfx.rare : sfx.spin)();
    if (r.r === 'S' || r.r === 'SS') U.sys(`[${r.r}] ${CL[r.cls].n} respondeu ao chamado!`, 'big');
    U.openMenu('altar', U.altarHTML(r));
  },
  accept: id => {
    const had = S.save.cls;
    const msgs = S.acceptClass(id);
    G.lastSpin = null;
    if (had !== id) buildPlayerAt(); else refreshStats();
    msgs.forEach(m => U.sys(m, 'big'));
    U.openMenu('altar', U.altarHTML(null));
  },
  refuse: id => { const g = S.refuseClass(id); G.lastSpin = null; U.sys(`Recusou: +${g} ouro`); U.openMenu('altar', U.altarHTML(null)); },
  awaken: () => { if (S.awaken()) { refreshStats(); sfx.level(); U.sys(`Despertar: você agora é ${S.className()}!`, 'big'); spawnFx('pillar', G.p.pos, 0xffd34a, 1.5, 1.2); } U.openMenu('altar', U.altarHTML(null)); },
  buy: v => {
    const [k, q] = v.split(':'), n = +q, s = S.save;
    const price = (k === 'selo' ? SHOP.selo : k === 'tomo' ? SHOP.tomo : IT[k].p) * n * (U.ui.open === 'dmerchant' ? 1.2 : 1);
    if (s.gold < price) return U.sys('Ouro insuficiente.');
    s.gold -= Math.round(price); sfx.coin();
    if (k === 'selo') s.selos += n; else if (k === 'tomo') s.tomos += n; else s.items[k] += n;
    S.persist(); U.openMenu(U.ui.open, U.ui.open === 'dmerchant' ? dMerchantHTML() : U.marketHTML());
  },
  useTomo: () => { const s = S.save; if (!s.tomos) return; s.tomos--; const m = S.giveXp(S.xpNext(s.lvl) * 0.6); refreshStats(); m.forEach(x => U.sys(x, 'big')); if (m.length) sfx.level(); S.persist(); U.openMenu('market', U.marketHTML()); },
  sell: id => { const s = S.save, it = S.itemById(+id); if (!it || S.isEquipped(it.id)) return; s.gold += S.itemValue(it); s.inv = s.inv.filter(i => i !== it); sfx.coin(); S.persist(); U.openMenu('market', U.marketHTML()); },
  sellBulk: r => { const s = S.save, list = s.inv.filter(i => i.r === r && !S.isEquipped(i.id)); if (!list.length) return U.sys('Nada dessa raridade.'); s.gold += list.reduce((a, i) => a + S.itemValue(i), 0); s.inv = s.inv.filter(i => !list.includes(i)); sfx.coin(); S.persist(); U.openMenu('market', U.marketHTML()); },
  claim: i => { const rw = S.claimMission(+i); if (rw) { sfx.coin(); U.sys(`Recompensa: ${rw.gold ? rw.gold + ' ouro ' : ''}${rw.selos ? rw.selos + ' selo' : ''}`); } U.openMenu('missions', U.missionsHTML()); },
  status: () => U.openMenu('status', U.statusHTML()),
  visual: () => openVisual(false),
  vTab: t => { V.tab = t; refreshVisual(); },
  vRace: r => {
    const R = RACES[r]; V.d.look.race = r; V.d.look.skin = 0;
    if (R.eye !== undefined) V.d.look.eye = R.eye;
    refreshVisual();
  },
  vLook: v => { const [k, val] = v.split(':'); V.d.look[k] = ['skin', 'hairCol', 'eye', 'brow'].includes(k) ? +val : val; refreshVisual(); },
  vGlowEyes: () => { V.d.look.eyeGlow = !V.d.look.eyeGlow; refreshVisual(); },
  vOut: v => { const [k, val] = v.split(':'); V.d.outfit[k] = val; refreshVisual(); },
  vX: id => { const x = V.d.outfit.x; if (x.includes(id)) x.splice(x.indexOf(id), 1); else x.push(id); refreshVisual(); },
  vSlot: k => { V.slot = k; refreshVisual(); },
  vColor: c => { V.d.outfit.c[V.slot] = +c; refreshVisual(); },
  vPalette: id => { const p = SKINS.find(s => s.id === id); Object.assign(V.d.outfit.c, p.c); V.d.outfit.glowTrim = !!p.glowTrim; refreshVisual(); },
  vGlowTrim: () => { V.d.outfit.glowTrim = !V.d.outfit.glowTrim; refreshVisual(); },
  vTraits: () => { V.d.outfit.traits = V.d.outfit.traits !== true; refreshVisual(); },
  vClass: () => { const keep = V.d.outfit.traits; V.d.outfit = defaultOutfit(S.save.cls || 'viajante'); V.d.outfit.traits = keep; refreshVisual(); },
  pvZoom: z => { PV.zoom = z; },
  pvSpin: () => { PV.auto = !PV.auto; },
  vCancel: () => { V.d = null; U.closeMenu(); },
  vSave: () => {
    S.save.look = V.d.look; S.save.outfit = V.d.outfit; V.d = null; S.persist();
    if (G.creating) {
      G.creating = false; S.save.intro = true; S.persist(); U.closeMenu();
      $('#hud').hidden = false; goHub();
      U.dialog('Sistema', [`Bem-vindo, ${S.save.name}.`, 'Vá até o Altar do Destino (à sua frente) e pressione E.', 'Você tem 5 giros grátis. Pode trocar de classe entre eles — mas só fica com uma.', 'Depois disso, cada giro custa 1 Selo.', 'Para mudar sua aparência depois, use o botão "Mudar Visual".'], () => lockSoon());
      return;
    }
    buildPlayerAt(); sfx.heal(); U.sys('Visual salvo.'); U.closeMenu();
  },
  eqPick: sl => U.openMenu('status', U.eqPickHTML(sl)),
  eqSet: v => { const [sl, id] = v.split(':'); S.save.eq[sl] = +id || null; S.persist(); refreshStats(); U.openMenu('status', U.statusHTML()); },
  towerGo: f => { U.closeMenu(); startTower(+f, false); lockSoon(); },
  fendaGo: id => { U.closeMenu(); startFenda(id); lockSoon(); },
  copySave: () => { const t = $('#saveIO'); t.value = btoa(unescape(encodeURIComponent(JSON.stringify(S.save)))); navigator.clipboard.writeText(t.value).then(() => U.sys('Backup copiado.'), () => { t.select(); U.sys('Selecione e copie o texto.'); }); },
  importSave: () => { try { const o = JSON.parse(decodeURIComponent(escape(atob($('#saveIO').value.trim())))); if (!o || o.lvl === undefined) throw 0; S.replaceSave(o); U.closeMenu(); goHub('Backup importado.'); } catch (e) { U.sys('Backup inválido.'); } },
  resetSave: () => { if ($('#saveIO').value.trim() !== 'APAGAR') return U.sys('Para apagar, digite APAGAR na caixa de texto e clique de novo.'); S.resetSave(); location.reload(); },
  deathOk: () => { $('#death').hidden = true; goHub(); },
  openChest: () => {},
};
function buildPlayerAt() { const pos = G.p.pos.clone(); buildPlayer(false); G.p.pos.copy(pos); }
function dMerchantHTML() {
  const s = S.save;
  return `<h2>Mercador Perdido</h2><p class="lead">"Preços de masmorra, amigo." Ouro: <b>${U.fmt(s.gold)}</b></p><div class="shop">${Object.keys(IT).map(k => `<div class="sitem"><b>${IT[k].n}</b><p>${IT[k].d} Você tem ${s.items[k]}.</p><div class="row"><button class="btn" data-a="buy" data-v="${k}:1">${Math.round(IT[k].p * 1.2)}</button><button class="btn" data-a="buy" data-v="${k}:3">×3 · ${Math.round(IT[k].p * 3.6)}</button></div></div>`).join('')}</div>`;
}
function towerMenu() {
  const s = S.save, cps = [1];
  for (let c = 11; c <= TOWER_MAX; c += 10) if (s.tower.best >= c - 1) cps.push(c);
  return `<h2>Torre do Eclipse</h2><p class="lead">Melhor andar: <b>${s.tower.best}</b> de ${TOWER_MAX}. Chefe a cada 5 andares. A vida não recupera entre andares (só 30% após chefes).</p>
    <div class="row wrap">${cps.map(c => `<button class="btn ${c === cps[cps.length - 1] ? 'red' : ''}" data-a="towerGo" data-v="${c}">Andar ${c}<small>Nível ${towerLv(c)}</small></button>`).join('')}</div>`;
}
function fendaMenu(id) {
  const d = DG.find(x => x.id === id), cl = (S.save.dung[id] && S.save.dung[id].clears) || 0;
  return `<h2>${d.rank} · ${d.n}</h2><p class="lead">${d.d}</p><p>Nível ${d.lv[0]}–${d.bossLv} · ${d.rooms} salas · Chefe: <b>${EN[d.boss].n}</b> · ${cl ? `fechada ${cl}×` : '1ª vez: +2 selos'}</p>
    <p class="small">Em cada sala, escolha um portal: Batalha, Elite, Tesouro (cuidado com mímicos), Fonte ou Mercador.</p>
    <div class="row"><button class="btn red big" data-a="fendaGo" data-v="${id}">Entrar na fenda</button></div>`;
}
function interact() {
  const it = G.interact; if (!it) return;
  initAudio(); sfx.ui();
  if (it.kind === 'altar') U.openMenu('altar', U.altarHTML(G.lastSpin));
  else if (it.kind === 'market') U.openMenu('market', U.marketHTML());
  else if (it.kind === 'missions') U.openMenu('missions', U.missionsHTML());
  else if (it.kind === 'tower') { if (!S.save.cls) return U.sys('Você precisa de uma classe. Use o Altar do Destino.'); U.openMenu('tower', towerMenu()); }
  else if (it.kind === 'portal') { if (it.locked) return U.sys('Selada. Feche a fenda anterior primeiro.'); if (!S.save.cls) return U.sys('Você precisa de uma classe. Use o Altar do Destino.'); U.openMenu('fenda', fendaMenu(it.id)); }
  else if (it.kind === 'dmerchant') U.openMenu('dmerchant', dMerchantHTML());
  else if (it.kind === 'chest') openChest();
}
function openChest() {
  const ch = G.chest; if (!ch || ch.opened) return;
  ch.opened = true;
  G.world.interact = G.world.interact.filter(i => i.kind !== 'chest');
  if (Math.random() < 0.25) {
    scene.remove(ch.mdl); U.sys('O baú abriu a boca. É um MÍMICO!', 'big');
    spawnEnemy('mimico', ch.lv + 1, 0, -4); G.run.cleared = false; return;
  }
  const g = Math.round((25 + ch.lv * 9) * S.rnd(0.8, 1.4)); S.save.gold += g; sfx.coin();
  let m = `Baú: +${g} ouro`;
  if (Math.random() < 0.65) { const it = S.makeItem(ch.lv, 4); m += ` e [${it.r}] ${it.n}`; }
  if (Math.random() < 0.3) { S.save.items.pocao++; m += ' e uma Poção'; }
  U.sys(m); S.persist();
  ch.mdl.userData.lid.rotation.x = -1.2;
  roomCleared();
}

/* ---------------- entrada ---------------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (el && !el.disabled) { initAudio(); sfx.ui(); const f = A[el.dataset.a]; if (f) f(el.dataset.v); return; }
  if (U.inDialog() && !e.target.closest('#menu')) { U.dialogNext(); return; }
});
document.addEventListener('change', e => {
  const o = S.save.opt;
  if (e.target.id === 'o_fp') { o.fp = e.target.value === '1'; G.model.visible = !o.fp; }
  if (e.target.id === 'o_sens') o.sens = +e.target.value;
  if (e.target.id === 'o_gfx') { o.gfx = e.target.value; applyGfx(); U.sys('Qualidade aplicada. Sombras e partículas mudam ao trocar de área.'); }
  if (e.target.id === 'o_cam') { o.cam = e.target.value; G.lockWarned = false; if (o.cam === 'drag' && document.pointerLockElement) document.exitPointerLock(); }
  if (e.target.id === 'o_vol' || e.target.id === 'o_mus') { o.vol = +$('#o_vol').value; o.music = +$('#o_mus').value; setVolumes(o.vol, o.music); }
  S.persist();
});
/* ---- câmera: 3 formas de girar ----
   1) Travar o mouse (clique na tela)  2) Segurar o botão direito e arrastar  3) Setas do teclado */
const dragMode = () => S.save.opt.cam === 'drag';
function tryLock() {
  if (dragMode() || document.pointerLockElement) return;
  try {
    const r = canvas.requestPointerLock();
    if (r && r.catch) r.catch(lockFailed);
  } catch (err) { lockFailed(); }
}
function lockFailed() {
  if (G.lockWarned) return;
  G.lockWarned = true;
  U.sys('O navegador não deixou travar o mouse. Segure o botão DIREITO e arraste para girar a câmera (ou use as setas).', 'big');
  updateHint();
}
document.addEventListener('pointerlockerror', lockFailed);
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('wheel', e => { e.preventDefault(); G.camDist = S.clamp(G.camDist + Math.sign(e.deltaY) * 0.6, 2.4, 11); }, { passive: false });
canvas.addEventListener('mousedown', e => {
  if (G.mode === 'intro' || U.ui.open || U.inDialog()) return;
  initAudio();
  if (e.button === 2) { G.drag = true; e.preventDefault(); updateHint(); return; }
  if (e.button === 0) {
    if (!document.pointerLockElement && !dragMode() && !G.lockWarned) { tryLock(); return; }
    G.mouseDown = true;
  }
});
addEventListener('mouseup', e => { if (e.button === 0) G.mouseDown = false; if (e.button === 2) G.drag = false; });
function updateHint() {
  const busy = G.mode === 'intro' || !!U.ui.open || U.inDialog() || !$('#death').hidden;
  const free = !!document.pointerLockElement || dragMode() || G.lockWarned || G.dragged;
  $('#clickhint').hidden = busy || free;
}
document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) G.mouseDown = false; updateHint(); });
function lockSoon() { updateHint(); }
addEventListener('mousemove', e => {
  const locked = document.pointerLockElement === canvas;
  if (!locked && !G.drag) return;
  if (G.drag) G.dragged = true;
  const k = 0.0022 * S.save.opt.sens * (locked ? 1 : 1.6);
  G.yaw -= e.movementX * k;
  G.pitch = S.clamp(G.pitch - e.movementY * k, -1.2, 0.9);
});
addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
  const k = e.key.toLowerCase();
  if (U.inDialog()) { if (k === 'enter' || k === ' ' || k === 'e') { U.dialogNext(); e.preventDefault(); } return; }
  if (k === 'escape') { if (G.creating) return; if (U.ui.open) U.closeMenu(); else if (G.mode !== 'intro') U.openMenu('pause', U.settingsHTML()); return; }
  if (k === 'tab' || k === 'c') { e.preventDefault(); if (G.mode === 'intro') return; if (U.ui.open === 'status') U.closeMenu(); else A.status(); return; }
  if (U.ui.open || G.mode === 'intro') return;
  G.keys[k] = true;
  if (k.startsWith('arrow')) e.preventDefault();
  if (k === ' ') { e.preventDefault(); if (G.p.pos.y <= 0.001) { G.p.vy = 7; sfx.jump(); } }
  if (k === 'v') { S.save.opt.fp = !S.save.opt.fp; G.model.visible = !S.save.opt.fp; S.persist(); U.sys(S.save.opt.fp ? 'Câmera: 1ª pessoa' : 'Câmera: 3ª pessoa'); }
  if (k === 'e') interact();
  if (k === 'f') tryExtract();
  if (k === 'shift') dodge();
  if (k === 'q') quickItem('pocao');
  if (k === 'z') quickItem('eter');
  if (k >= '1' && k <= '6') castSlot(+k - 1);
});
addEventListener('keyup', e => { G.keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { G.keys = {}; G.mouseDown = false; });

function camForward() { return new THREE.Vector3(Math.sin(G.yaw), 0, Math.cos(G.yaw)); }
function aimDir() { return camForward().negate().multiplyScalar(-1); }
function castSlot(i) {
  if (!G.p || !G.p.alive || G.mode !== 'arena' && G.mode !== 'hub') return;
  const id = S.skills()[i];
  if (!id) return U.sys(S.cls() ? 'Habilidade bloqueada.' : 'Sem classe.');
  const sk = SK[id];
  if (G.p.mp < sk.mp) return U.sys('MP insuficiente.');
  if ((G.p.cds[id] || 0) > 0) return;
  useSkill(G.p, id, aimDir());
}
function basicAttack() {
  if (!G.p || !G.p.alive) return;
  const c = S.cls(); if (!c) return;
  useSkill(G.p, c.atk, aimDir());
}
function dodge() {
  const p = G.p; if (!p || !p.alive || (p.cds.dodge || 0) > 0) return;
  p.cds.dodge = 0.9;
  const mv = moveVec();
  const dir = mv.lengthSq() > 0 ? mv.normalize() : camForward();
  p.dash = { dir, left: 5, speed: 5 / 0.25, hitSet: new Set(), sk: { pw: 0 } };
  p.iframes = 0.4; sfx.dash();
}
function quickItem(k) {
  const s = S.save, p = G.p; if (!p || !p.alive) return;
  if (!s.items[k]) return U.sys(`Sem ${IT[k].n}. Compre no Mercado.`);
  if ((p.cds['item_' + k] || 0) > 0) return;
  p.cds['item_' + k] = 1.5; s.items[k]--;
  if (k === 'pocao') heal(p, p.mhp * 0.4); else { p.mp = Math.min(p.mmp, p.mp + p.mmp * 0.5); U.pop(p, '+MP', 'mp'); }
  sfx.heal(); S.persist();
}
function moveVec() {
  const f = camForward(), r = new THREE.Vector3(-f.z, 0, f.x);
  const v = new THREE.Vector3();
  if (G.keys.w) v.add(f);
  if (G.keys.s) v.sub(f);
  if (G.keys.d) v.add(r);
  if (G.keys.a) v.sub(r);
  return v;
}

/* ---------------- intro ---------------- */
function showIntro() {
  G.mode = 'intro';
  newScene(); G.world = buildHub(scene, S.save); buildPlayer(false); resetCombat(scene, G.world, collide);
  G.p.pos.set(0, 0, 6); G.yaw = Math.PI * 0.9;
  $('#intro').hidden = false; $('#intro').innerHTML = U.introHTML();
  $('#hud').hidden = true;
  $('#introForm').addEventListener('submit', e => {
    e.preventDefault(); initAudio();
    S.save.name = $('#pname').value.trim() || 'Viajante'; S.persist();
    $('#intro').hidden = true;
    G.creating = true; openVisual(true); // próximo passo: criação de personagem
  });
}

/* ---------------- loop ---------------- */
const clock = new THREE.Clock();
let hudT = 0, t = 0;
function frame() {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, clock.getDelta());
  t += dt;
  const paused = !!U.ui.open || U.inDialog() || G.mode === 'intro';
  const p = G.p;
  if (!paused) { // setas giram a câmera
    if (G.keys.arrowleft) G.yaw += 2.4 * dt * S.save.opt.sens;
    if (G.keys.arrowright) G.yaw -= 2.4 * dt * S.save.opt.sens;
    if (G.keys.arrowup) G.pitch = S.clamp(G.pitch + 1.5 * dt, -1.2, 0.9);
    if (G.keys.arrowdown) G.pitch = S.clamp(G.pitch - 1.5 * dt, -1.2, 0.9);
  }
  if (!paused && p) {
    if (p.alive) {
      // movimento
      const mv = moveVec();
      if (!p.dash && !p.st.atordoar) {
        if (mv.lengthSq() > 0) {
          mv.normalize();
          const sp = p.speed * (p.st.lento ? 0.55 : 1);
          p.pos.x += mv.x * sp * dt; p.pos.z += mv.z * sp * dt;
          if (p.attackT <= 0.05) p.yaw = Math.atan2(mv.x, mv.z);
          p.moveAmt = Math.min(1, p.moveAmt + dt * 6);
        } else p.moveAmt = Math.max(0, p.moveAmt - dt * 6);
      }
      if (S.save.opt.fp || p.attackT > 0.05) { if (S.save.opt.fp) p.yaw = G.yaw; }
      p.vy -= 20 * dt; p.pos.y = Math.max(0, p.pos.y + p.vy * dt); if (p.pos.y <= 0) p.vy = 0;
      collide(p.pos, G.world, 0.5);
      if (G.mouseDown) basicAttack();
    }
    if (G.mode === 'arena' || G.mode === 'hub') updateCombat(dt);
    // morte
    if (!p.alive && G.deadT > 0) { G.deadT -= dt; G.model.rotation.z = Math.min(1.4, G.model.rotation.z + dt * 3); if (G.deadT <= 0 && document.pointerLockElement) document.exitPointerLock(); }
    // arena: progresso de ondas
    if (G.mode === 'arena' && G.run && p.alive) {
      if (G.run.type === 'tower' && !G.run.cleared && G.run.wave > 0 && enemiesAlive() === 0 && !U.inDialog()) {
        if (G.run.wave < (G.run.waves || 1)) { G.run.wave = -G.run.wave; setTimeout(() => { G.run.wave = -G.run.wave; spawnTowerWave(); }, 1200); }
        else if (G.run.wave > 0) roomCleared();
      }
      if (G.run.type === 'fenda' && G.run.cleared === false && (G.run.room === 'batalha' || G.run.room === 'elite' || G.run.room === 'boss' || G.run.room === 'tesouro') && enemiesAlive() === 0 && C.ents.some(e => e.side === 'e') && !U.inDialog()) roomCleared();
      if (G.run.type === 'fenda' && G.chest && !G.chest.opened && !G.world.interact.some(i => i.kind === 'chest')) G.world.interact.push({ kind: 'chest', x: 0, z: -4, r: 3, text: 'Abrir o baú' });
      // portais
      for (const pt of G.portals) { pt.obj.userData.disc.rotation.z += dt; if (Math.hypot(p.pos.x - pt.x, p.pos.z - pt.z) < 1.6) { usePortal(pt.action); break; } }
    }
  }
  if (p) {
    G.model.rotation.y = p.yaw;
    animate(G.model, t, p.moveAmt, p.attackT);
    G.model.visible = !S.save.opt.fp && p.alive !== false || (!S.save.opt.fp);
  }
  if (G.world && G.world.anim) G.world.anim(t);
  if (G.world && G.world.env.userData.update && !paused) G.world.env.userData.update(t, dt, p && p.pos);
  // interação
  G.interact = null;
  if (p && G.world && !paused) {
    for (const it of G.world.interact) if (Math.hypot(p.pos.x - it.x, p.pos.z - it.z) < it.r) { G.interact = it; break; }
    let extractable = S.save.cls === 'monarca' && G.extract.some(x => !x.done && x.until > C.t && Math.hypot(x.e.pos.x - p.pos.x, x.e.pos.z - p.pos.z) < 4.5);
    U.prompt(G.interact ? `<kbd>E</kbd> ${U.esc(G.interact.text)}` : extractable ? '<kbd>F</kbd> Extrair sombra' : '');
  } else U.prompt('');
  // câmera
  if (p) {
    const head = new THREE.Vector3(p.pos.x, p.pos.y + 1.65, p.pos.z);
    if (S.save.opt.fp) {
      camera.position.copy(head).add(new THREE.Vector3(Math.sin(G.yaw) * 0.25, 0.05, Math.cos(G.yaw) * 0.25));
      camera.lookAt(head.clone().add(new THREE.Vector3(Math.sin(G.yaw) * Math.cos(G.pitch), Math.sin(G.pitch), Math.cos(G.yaw) * Math.cos(G.pitch)).multiplyScalar(10)));
    } else {
      const dist = G.camDist, back = new THREE.Vector3(-Math.sin(G.yaw) * Math.cos(G.pitch), -Math.sin(G.pitch), -Math.cos(G.yaw) * Math.cos(G.pitch));
      const side = new THREE.Vector3(-Math.cos(G.yaw), 0, Math.sin(G.yaw)).multiplyScalar(1.15);
      head.y += 0.35;
      const target = head.clone().add(side);
      camera.position.copy(target).addScaledVector(back, dist);
      camera.position.y = Math.max(0.4, camera.position.y);
      camera.lookAt(target.clone().addScaledVector(back, -4));
    }
    const sun = G.world && G.world.env.userData.sun;
    if (sun) { sun.position.set(p.pos.x + 30, 50, p.pos.z - 20); sun.target.position.set(p.pos.x, 0, p.pos.z); }
  }
  renderer.render(scene, camera);
  U.updateOverlay(camera, C.ents, paused ? 0 : dt, innerWidth, innerHeight);
  hudT -= dt;
  if (p && hudT <= 0 && G.mode !== 'intro') {
    hudT = 0.1;
    const ctx = G.mode === 'hub' ? 'Cidadela de Grimvale' : G.run ? (G.run.type === 'tower' ? `Torre — Andar ${G.run.floor}` : `${DG.find(d => d.id === G.run.id).n} — sala ${G.run.step + 1}`) : '';
    U.renderHud(p, S.skills(), ctx);
    U.bossBar(G.boss);
    $('#reticle').hidden = !(document.pointerLockElement || dragMode() || G.lockWarned) || paused;
    updateHint();
  }
}

/* depuração (console): window.__dbg */
window.__dbg = { G, A, S, C, startTower, startFenda, castSlot, basicAttack, goHub, usePortal, interact };

/* ---------------- início ---------------- */
S.load();
applyGfx();
setVolumes(S.save.opt.vol, S.save.opt.music);
if (S.save.intro) { goHub(); $('#hud').hidden = false; lockSoon(); }
else showIntro();
$('#loading').hidden = true;
frame();
