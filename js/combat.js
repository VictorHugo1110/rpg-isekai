/* ==========================================================
   COMBAT — entidades, habilidades em tempo real, projéteis,
   áreas com aviso, status, IA de inimigos/chefes/aliados.
   ========================================================== */
import * as THREE from 'three';
import { SK, EN, ST, EL_COL, SUMMON } from './data.js';
import { enemyModel, summonModel, animate, mat } from './models.js';
import { growth, rnd, pick, clamp } from './state.js';
import { sfx } from './audio.js';

export const C = {
  scene: null, ents: [], projs: [], zones: [], fx: [], timers: [], t: 0, uid: 0,
  hooks: { dmg() {}, kill() {}, playerHit() {}, log() {}, bossStart() {} },
  world: null, collide: null,
};
export function resetCombat(scene, world, collide) {
  for (const e of C.ents) if (e.side !== 'p') scene.remove(e.model);
  for (const p of C.projs) scene.remove(p.mesh);
  for (const z of C.zones) scene.remove(z.mesh);
  for (const f of C.fx) scene.remove(f.mesh);
  C.scene = scene; C.world = world; C.collide = collide;
  C.ents = C.ents.filter(e => e.side === 'p');
  C.projs = []; C.zones = []; C.fx = []; C.timers = [];
}
const V = new THREE.Vector3();
const opp = e => C.ents.filter(o => o.alive && (e.side === 'e' ? o.side !== 'e' : o.side === 'e'));
const friends = e => C.ents.filter(o => o.alive && (e.side === 'e' ? o.side === 'e' : o.side !== 'e'));
const dist2 = (a, b) => Math.hypot(a.pos.x - b.pos.x, a.pos.z - b.pos.z);
export const player = () => C.ents.find(e => e.side === 'p');
export const enemiesAlive = () => C.ents.filter(e => e.side === 'e' && e.alive).length;

/* ---------------- criação ---------------- */
function baseEnt(o) {
  return Object.assign({
    id: ++C.uid, alive: true, st: {}, cds: {}, yaw: 0, vy: 0, attackT: 0, moveAmt: 0, radius: 0.6,
    weak: [], rs: [], tags: [], imm: [], stimm: [], ai: { think: 0, wind: null }, dash: null, dotAcc: 0,
  }, o);
}
export function makePlayer(model, s, clsId, lvl) {
  const e = baseEnt({
    side: 'p', n: 'Você', model, pos: model.position, lvl, cls: clsId,
    mhp: s.hp, hp: s.hp, mmp: s.mp, mp: s.mp, atk: s.atk, mag: s.mag, def: s.def, res: s.res, crit: s.crit, speed: s.move,
    imm: clsId === 'rei_morto' ? ['trevas'] : [], stimm: clsId === 'rei_morto' ? ['veneno'] : [],
  });
  C.ents = C.ents.filter(x => x.side !== 'p'); C.ents.push(e);
  return e;
}
export function spawnEnemy(id, lv, x, z, mod) {
  const d = EN[id], g = growth(lv), el = mod === 'elite';
  const model = enemyModel(d);
  const sc = (d.scale || 1) * (el ? 1.3 : 1);
  model.scale.setScalar(sc);
  model.position.set(x, 0, z);
  C.scene.add(model);
  const hp = Math.round(d.st.hp * g * (el ? 1.8 : 1) * (d.boss ? 1 : 1));
  const e = baseEnt({
    side: 'e', key: id, src: d, n: (el ? 'Elite ' : '') + d.n, model, pos: model.position, lvl: lv, boss: !!d.boss, elite: el,
    mhp: hp, hp, atk: d.st.atk * g * (el ? 1.25 : 1), mag: d.st.mag * g * (el ? 1.25 : 1), def: d.st.def * g, res: d.st.res * g, crit: 5,
    speed: d.spd, radius: 0.55 * sc, height: (model.userData.height || 2) * sc,
    weak: d.weak || [], rs: d.res || [], tags: d.tags || [], stimm: d.tags && d.tags.includes('morto') ? ['veneno', 'sangrar'] : [],
  });
  e.ai.think = rnd(0.2, 0.8);
  for (const s of d.sk) e.cds[s] = rnd(0.5, 2) + (d.boss ? 1 : 0);
  C.ents.push(e);
  if (d.boss) C.hooks.bossStart(e);
  return e;
}
export function spawnSummon(type, owner, dur) {
  const d = SUMMON[type];
  const model = summonModel(d); model.scale.setScalar(d.scale);
  const a = rnd(0, Math.PI * 2);
  model.position.set(owner.pos.x + Math.cos(a) * 2, 0, owner.pos.z + Math.sin(a) * 2);
  C.scene.add(model);
  const e = baseEnt({
    side: 'a', key: type, src: d, n: d.n, model, pos: model.position, lvl: owner.lvl,
    mhp: owner.mhp * d.hp, hp: owner.mhp * d.hp, atk: Math.max(owner.atk, owner.mag) * d.atk, mag: Math.max(owner.atk, owner.mag) * d.atk,
    def: owner.def * 0.8, res: owner.res * 0.8, crit: 10, speed: d.spd, life: dur, radius: 0.5 * d.scale, height: 2 * d.scale,
  });
  spawnFx('nova', e.pos, d.eye, 2.5, 0.5);
  C.ents.push(e);
  return e;
}

/* ---------------- dano ---------------- */
function eff(u, k) {
  let v = u[k];
  if (k === 'atk' || k === 'mag') { if (u.st.atq) v *= 1.3; if (u.st.fraco) v *= 0.75; }
  if (k === 'def' || k === 'res') { if (u.st.def) v *= 1.4; if (u.st.quebra) v *= 0.7; }
  return v;
}
export function addSt(u, s, dur) {
  if (!u.alive || u.stimm.includes(s)) return false;
  if (s === 'atordoar' && u.boss) dur *= 0.4;
  u.st[s] = Math.max(u.st[s] || 0, dur);
  return true;
}
export function heal(u, amt) {
  if (!u.alive) return 0;
  const v = Math.min(u.mhp - u.hp, Math.round(amt));
  if (v > 0) { u.hp += v; C.hooks.dmg(u, '+' + v, 'heal'); }
  return v;
}
function hit(a, t, sk, pwOverride) {
  if (!t.alive) return 0;
  if (t.st.invul) { C.hooks.dmg(t, 'Imune', 'miss'); return 0; }
  if (t.st.esquiva && Math.random() < 0.5) { C.hooks.dmg(t, 'Esquivou', 'miss'); return 0; }
  if (t.iframes > 0) return 0;
  const ratio = t.hp / t.mhp;
  // efeitos especiais
  if (sk.sp === 'devour' && !t.boss && t.side === 'e' && ratio < 0.35) { C.hooks.dmg(t, 'DEVORADO', 'big'); kill(t, a, 'devour'); return 1; }
  if (sk.sp === 'death' && !t.boss && t.side === 'e' && Math.random() < 0.2) { C.hooks.dmg(t, 'MORTE', 'big'); kill(t, a); return 1; }
  let pw = pwOverride ?? sk.pw;
  if (sk.sp === 'exec' && ratio < 0.4) pw *= 1.6;
  if (sk.sp === 'assassin' && ratio < 0.35) pw *= 2.5;
  const stat = sk.stat || 'atk';
  let A, D;
  if (stat === 'mag') { A = eff(a, 'mag'); D = eff(t, 'res'); }
  else if (stat === 'hyb') { A = (eff(a, 'atk') + eff(a, 'mag')) / 2; D = (eff(t, 'def') + eff(t, 'res')) / 2; }
  else if (stat === 'def') { A = eff(a, 'def') * 1.1; D = eff(t, 'def'); }
  else { A = eff(a, 'atk'); D = eff(t, 'def'); }
  let dmg = (pw * A * A) / (A + D);
  const el = sk.el || 'fis';
  let tag = '';
  if (t.imm.includes(el)) { C.hooks.dmg(t, 'Imune', 'miss'); return 0; }
  if (t.weak.includes(el)) { dmg *= 1.5; tag = 'weak'; }
  else if (t.rs.includes(el)) { dmg *= 0.6; tag = 'res'; }
  if (a.cls === 'cacador' && (t.tags.includes('morto') || t.tags.includes('demonio'))) dmg *= 1.4;
  const crit = Math.random() * 100 < a.crit + (sk.crit || 0);
  if (crit) dmg *= 1.6;
  if (t.cls === 'guardiao') dmg *= 0.85;
  dmg *= clamp(1 + 0.03 * (a.lvl - t.lvl), 0.4, 1.5);
  dmg *= rnd(0.9, 1.1);
  dmg = Math.max(1, Math.round(dmg));
  t.hp -= dmg;
  t.flash = 0.12;
  C.hooks.dmg(t, String(dmg), crit ? 'crit' : tag === 'weak' ? 'weak' : t.side === 'p' ? 'hurt' : '');
  if (t.side === 'p') { C.hooks.playerHit(dmg); sfx.hurt(); } else (crit ? sfx.crit : sfx.hit)();
  spawnSparks(t, EL_COL[el] || 0xffffff, crit ? 8 : 4);
  const ls = sk.ls || (sk === SK.b_melee && a.cls === 'dhampir' ? 0.15 : 0);
  if (ls) heal(a, dmg * ls);
  if (sk.sp === 'steal' && t.side === 'e' && a.side === 'p') C.hooks.steal(t);
  for (const [s, ch, dur] of sk.fx || []) if (Math.random() < ch * (t.boss && s === 'atordoar' ? 0.5 : 1)) addSt(t, s, dur);
  if (t.st.contra && sk.k === 'melee' && a.alive && dist2(a, t) < 4) { C.timers.push({ t: 0.15, fn: () => hit(t, a, SK.b_melee, 0.8) }); }
  if (t.hp <= 0) kill(t, a);
  return dmg;
}
function kill(t, killer, how) {
  if (!t.alive) return;
  t.alive = false; t.hp = 0; t.st = {}; t.deadT = 0;
  if (t.side === 'e') sfx.die();
  C.hooks.kill(t, killer, how);
}

/* ---------------- habilidades ---------------- */
function aimFrom(e, dir) {
  if (dir) return dir.clone().setY(0).normalize();
  return new THREE.Vector3(Math.sin(e.yaw), 0, Math.cos(e.yaw));
}
export function canUse(e, id) {
  const sk = SK[id]; return sk && (e.cds[id] || 0) <= 0 && (e.side !== 'p' || e.mp >= sk.mp) && !e.st.atordoar && e.alive;
}
export function useSkill(e, id, dir, targetPos) {
  const sk = SK[id];
  if (!canUse(e, id)) return false;
  e.cds[id] = sk.cd * (e.side === 'p' && e.st.atq ? 0.9 : 1);
  if (e.side === 'p') e.mp -= sk.mp;
  const fwd = aimFrom(e, dir);
  e.yaw = Math.atan2(fwd.x, fwd.z);
  e.attackT = 1;
  const isBasic = id.startsWith('b_');
  if (e.side === 'p' && !isBasic) C.hooks.skillUsed(id);
  switch (sk.k) {
    case 'melee': {
      const range = sk.r + 0.3;
      for (let h = 0; h < sk.hits; h++) {
        C.timers.push({ t: 0.08 + h * 0.12, fn: () => {
          if (!e.alive) return;
          spawnSlash(e, sk, fwd);
          for (const t of opp(e)) {
            const d = dist2(e, t); if (d > range + t.radius) continue;
            V.set(t.pos.x - e.pos.x, 0, t.pos.z - e.pos.z).normalize();
            const ang = Math.acos(clamp(V.dot(fwd), -1, 1)) * 180 / Math.PI;
            if (ang <= sk.arc / 2 + 10 || d < 1.2) hit(e, t, sk);
          }
        } });
      }
      sfx.swing();
      break;
    }
    case 'proj': {
      const n = sk.cnt || 1, spread = (sk.spread || 0) * Math.PI / 180;
      for (let i = 0; i < n; i++) {
        const off = n === 1 ? 0 : spread >= Math.PI * 2 - 0.01 ? (i / n) * Math.PI * 2 : -spread / 2 + (spread * i) / (n - 1);
        const d = fwd.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), off);
        spawnProj(e, sk, d);
      }
      (sk.stat === 'mag' ? sfx.magic : sfx.swing)();
      break;
    }
    case 'nova': {
      spawnFx('nova', e.pos, EL_COL[sk.el] || 0xffffff, sk.r, 0.45);
      for (let h = 0; h < sk.hits; h++) C.timers.push({ t: 0.1 + h * 0.18, fn: () => {
        if (!e.alive) return;
        for (const t of opp(e)) if (dist2(e, t) <= sk.r + t.radius) hit(e, t, sk, sk.sp === 'legion' ? sk.pw + 0.05 * C.hooks.army() : undefined);
        if (sk.heal) heal(e, e.mhp * sk.heal / sk.hits);
      } });
      if (sk.self) for (const [s, , d] of sk.self) addSt(e, s, d);
      sfx.magic();
      break;
    }
    case 'zone': {
      let p;
      if (sk.range === 'target' && targetPos) p = targetPos.clone();
      else if (!sk.range) p = e.pos.clone();
      else p = e.pos.clone().addScaledVector(fwd, sk.range);
      p.y = 0;
      spawnZone(e, sk, p);
      break;
    }
    case 'dash': {
      e.dash = { dir: fwd.clone(), left: sk.dist, speed: sk.dist / 0.22, hitSet: new Set(), sk };
      e.iframes = Math.max(e.iframes || 0, 0.25);
      if (sk.self) for (const [s, , d] of sk.self) addSt(e, s, d);
      sfx.dash();
      break;
    }
    case 'buff': {
      const who = sk.who === 'team' ? friends(e) : [e];
      for (const t of who) for (const [s, , d] of sk.fx) addSt(t, s, d);
      spawnFx('nova', e.pos, 0x6bb6ff, 2.5, 0.5);
      sfx.heal();
      break;
    }
    case 'heal': {
      const who = sk.who === 'team' ? friends(e) : [e];
      for (const t of who) {
        heal(t, sk.pw * eff(e, 'mag') * 1.2 + t.mhp * 0.06 * sk.pw);
        if (sk.cleanse) for (const s in t.st) if (ST[s].bad) delete t.st[s];
        for (const [s, , d] of sk.fx || []) addSt(t, s, d);
        if (sk.sp === 'mp') t.mp = Math.min(t.mmp || 0, (t.mp || 0) + (t.mmp || 0) * 0.4);
      }
      spawnFx('nova', e.pos, 0x7bff9a, 2.5, 0.6);
      sfx.heal();
      break;
    }
    case 'summon': {
      if (e.side === 'e') {
        const add = e.src.adds; if (!add) break;
        for (let i = 0; i < 2; i++) { const a = rnd(0, 6.28); spawnEnemy(add, Math.max(1, e.lvl - 2), e.pos.x + Math.cos(a) * 4, e.pos.z + Math.sin(a) * 4); }
        C.hooks.log(`${e.n} chamou reforços!`);
      } else {
        let n = 1;
        if (sk.sum === 'sombra') { n = Math.min(C.hooks.army(), 2 + Math.floor(e.lvl / 12)); if (!n) { C.hooks.log('Seu exército está vazio. Extraia sombras com F.'); e.cds[id] = 1; e.mp += sk.mp; return false; } }
        // limite por tipo: as invocações mais antigas somem
        const cap = { sombra: Math.max(n, 2 + Math.floor(e.lvl / 12)), cavaleiro_sombra: 1, clone: 2, dragonete: 1, dragao: 1 }[sk.sum] || 2;
        const mine = C.ents.filter(x => x.side === 'a' && x.alive && x.key === sk.sum);
        mine.slice(0, Math.max(0, mine.length + n - cap)).forEach(x => { x.life = 0; });
        for (let i = 0; i < n; i++) spawnSummon(sk.sum, e, sk.dur);
        sfx.portal();
      }
      break;
    }
  }
  return true;
}

/* ---------------- projéteis, áreas, efeitos ---------------- */
function spawnProj(e, sk, dir) {
  const col = EL_COL[sk.el] || 0xffffff;
  const geo = sk.stat === 'mag' ? new THREE.IcosahedronGeometry(0.22, 0) : new THREE.BoxGeometry(0.08, 0.08, 0.7);
  const mesh = new THREE.Mesh(geo, mat(col, { emissive: col, emissiveIntensity: 2 }));
  const h = e.side === 'p' || e.side === 'a' ? 1.3 : Math.min(1.4, (e.height || 2) * 0.6);
  mesh.position.set(e.pos.x + dir.x * 0.8, h + (e.src && e.src.fly ? 0.5 : 0), e.pos.z + dir.z * 0.8);
  mesh.lookAt(mesh.position.clone().add(dir));
  C.scene.add(mesh);
  C.projs.push({ owner: e, sk, mesh, dir: dir.clone(), speed: sk.speed || 20, left: sk.r || 20, total: sk.r || 20, hitSet: new Set(), back: !!sk.back, returning: false });
}
function spawnZone(e, sk, p) {
  const enemy = e.side === 'e';
  const col = enemy ? 0xff3a3a : (EL_COL[sk.el] || 0x4fc3ff);
  const ring = new THREE.Mesh(new THREE.RingGeometry(sk.r - 0.15, sk.r, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  const fill = new THREE.Mesh(new THREE.CircleGeometry(sk.r, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  const g = new THREE.Group(); g.add(ring, fill); g.rotation.x = -Math.PI / 2; g.position.set(p.x, 0.06, p.z);
  C.scene.add(g);
  C.zones.push({ owner: e, sk, mesh: g, fill, pos: p, t: 0, delay: sk.delay || 0.5, hitsLeft: sk.hits || 1, tick: 0 });
}
export function spawnFx(kind, pos, color, r, life) {
  let mesh;
  if (kind === 'nova') {
    mesh = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.6, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.set(pos.x, 0.15, pos.z);
  } else if (kind === 'pillar') {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 8, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }));
    mesh.position.set(pos.x, 4, pos.z);
  } else if (kind === 'rise') {
    mesh = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.9, 3, 10, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
    mesh.position.set(pos.x, 1.5, pos.z);
  }
  C.scene.add(mesh);
  C.fx.push({ kind, mesh, life, max: life, r });
}
function spawnSlash(e, sk, fwd) {
  const col = EL_COL[sk.el] || 0xffffff;
  const arc = (sk.arc || 90) * Math.PI / 180;
  const m = new THREE.Mesh(new THREE.RingGeometry(sk.r * 0.55, sk.r, 20, 1, -arc / 2, arc), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.rotation.z = Math.atan2(fwd.z, fwd.x) * -1;
  m.position.set(e.pos.x, 1.0, e.pos.z);
  C.scene.add(m);
  C.fx.push({ kind: 'slash', mesh: m, life: 0.18, max: 0.18 });
}
function spawnSparks(t, color, n) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), new THREE.MeshBasicMaterial({ color }));
    m.position.set(t.pos.x, (t.height || 1.8) * 0.6, t.pos.z);
    C.scene.add(m);
    C.fx.push({ kind: 'spark', mesh: m, life: 0.4, max: 0.4, v: new THREE.Vector3(rnd(-4, 4), rnd(2, 6), rnd(-4, 4)) });
  }
}

/* ---------------- IA ---------------- */
function nearest(e, list) {
  let best = null, bd = 1e9;
  for (const o of list) { const d = dist2(e, o); if (d < bd) { bd = d; best = o; } }
  return best ? [best, bd] : [null, 1e9];
}
function moveToward(e, tx, tz, dt, speedMul = 1, stopAt = 0) {
  const dx = tx - e.pos.x, dz = tz - e.pos.z, d = Math.hypot(dx, dz);
  if (d <= stopAt) { e.moveAmt = Math.max(0, e.moveAmt - dt * 4); return; }
  const sp = e.speed * speedMul * (e.st.lento ? 0.5 : 1);
  e.pos.x += (dx / d) * sp * dt; e.pos.z += (dz / d) * sp * dt;
  e.yaw = Math.atan2(dx, dz);
  e.moveAmt = Math.min(1, e.moveAmt + dt * 4);
}
function separate(e) {
  for (const o of C.ents) {
    if (o === e || !o.alive) continue;
    const dx = e.pos.x - o.pos.x, dz = e.pos.z - o.pos.z, d = Math.hypot(dx, dz), m = e.radius + o.radius;
    if (d < m && d > 0.001) { const push = (m - d) * 0.5; e.pos.x += (dx / d) * push; e.pos.z += (dz / d) * push; }
  }
}
function enemyAI(e, dt) {
  const foes = opp(e);
  if (!foes.length) { e.moveAmt = 0; return; }
  const taunt = foes.find(f => f.st.provocar);
  const [near, nd] = nearest(e, foes);
  const tgt = taunt || near, d = taunt ? dist2(e, taunt) : nd;
  const d2 = e.src;
  // em preparação de golpe (telegrafado)
  if (e.ai.wind) {
    e.ai.wind.t -= dt;
    e.yaw = Math.atan2(tgt.pos.x - e.pos.x, tgt.pos.z - e.pos.z);
    if (e.ai.wind.t <= 0) { const w = e.ai.wind; e.ai.wind = null; useSkill(e, w.id, null, tgt.pos); }
    return;
  }
  // escolher habilidade pronta (chefes priorizam especiais)
  const ready = d2.sk.filter(s => (e.cds[s] || 0) <= 0);
  const special = ready.filter(s => SK[s].k !== 'melee' || SK[s].pw > 1.2);
  let choice = null;
  if (e.boss && special.length && Math.random() < 0.6) choice = pick(special);
  else if (ready.length) {
    for (const s of ready) {
      const sk = SK[s];
      const reach = sk.k === 'melee' ? sk.r + tgt.radius : sk.k === 'proj' ? sk.r * 0.8 : sk.k === 'dash' ? sk.dist : sk.k === 'zone' ? (sk.range === 'target' ? 18 : sk.r) : 99;
      if (d <= reach && (sk.k !== 'summon' || C.ents.filter(x => x.side === 'e' && x.alive).length < 6)) { choice = s; break; }
    }
  }
  if (choice) {
    const sk = SK[choice];
    const wind = sk.k === 'melee' ? (e.boss ? 0.45 : 0.4) : sk.k === 'dash' ? 0.55 : sk.k === 'proj' ? 0.35 : 0.2;
    e.ai.wind = { id: choice, t: wind };
    e.flash = wind; e.windFlash = 1;
    return;
  }
  // movimento
  if (d2.ai === 'ranged') {
    if (d > 13) moveToward(e, tgt.pos.x, tgt.pos.z, dt);
    else if (d < 7) moveToward(e, e.pos.x * 2 - tgt.pos.x, e.pos.z * 2 - tgt.pos.z, dt, 0.8);
    else { e.ai.strafe = e.ai.strafe || (Math.random() < 0.5 ? 1 : -1); const a = Math.atan2(e.pos.z - tgt.pos.z, e.pos.x - tgt.pos.x) + e.ai.strafe * dt * 0.6; moveToward(e, tgt.pos.x + Math.cos(a) * d, tgt.pos.z + Math.sin(a) * d, dt, 0.6); e.yaw = Math.atan2(tgt.pos.x - e.pos.x, tgt.pos.z - e.pos.z); }
  } else moveToward(e, tgt.pos.x, tgt.pos.z, dt, 1, SK[d2.sk[0]].r * 0.7 + tgt.radius);
}
function allyAI(e, dt) {
  const p = player();
  const foes = opp(e);
  const [tgt, d] = nearest(e, foes);
  if (!tgt || (p && dist2(e, p) > 18)) { if (p) moveToward(e, p.pos.x, p.pos.z, dt, 1.2, 3); return; }
  if (e.src.kind === 'ranged') {
    if (d > e.src.r) moveToward(e, tgt.pos.x, tgt.pos.z, dt);
    else { e.yaw = Math.atan2(tgt.pos.x - e.pos.x, tgt.pos.z - e.pos.z); e.moveAmt = 0; useSkill(e, 'b_fire', null); }
  } else {
    if (d > 2) moveToward(e, tgt.pos.x, tgt.pos.z, dt, 1, 1.6);
    else { e.yaw = Math.atan2(tgt.pos.x - e.pos.x, tgt.pos.z - e.pos.z); useSkill(e, 'b_melee', null); }
  }
}

/* ---------------- atualização ---------------- */
export function updateCombat(dt) {
  C.t += dt;
  // timers
  for (const tm of C.timers) tm.t -= dt;
  const due = C.timers.filter(t => t.t <= 0); C.timers = C.timers.filter(t => t.t > 0);
  due.forEach(t => t.fn());

  for (const e of C.ents) {
    if (!e.alive) {
      if (e.side !== 'p') {
        e.deadT += dt;
        e.model.position.y = -e.deadT * 0.8; e.model.rotation.z = Math.min(1.4, e.deadT * 3);
        if (e.deadT > 6) { C.scene.remove(e.model); e.removed = true; }
      }
      continue;
    }
    for (const k in e.cds) e.cds[k] -= dt;
    if (e.iframes > 0) e.iframes -= dt;
    // status
    let dot = 0;
    for (const s in e.st) {
      const def = ST[s];
      if (def.dot) dot += def.dot * (e.boss ? 0.35 : 1);
      if (def.hot) heal(e, 0); // marca (cura aplicada abaixo)
      e.st[s] -= dt; if (e.st[s] <= 0) delete e.st[s];
    }
    e.dotAcc += dt;
    if (e.dotAcc >= 1) {
      e.dotAcc = 0;
      if (dot) { const d = Math.max(1, Math.round(e.mhp * dot)); e.hp -= d; C.hooks.dmg(e, String(d), 'dot'); if (e.hp <= 0) { kill(e, null); continue; } }
      if (e.st.regen) heal(e, e.mhp * ST.regen.hot);
      if (e.cls === 'devorador') heal(e, e.mhp * 0.015);
      if (e.side === 'p') e.mp = Math.min(e.mmp, e.mp + 2 + e.mmp * 0.03);
    }
    if (e.life !== undefined) { e.life -= dt; if (e.life <= 0) { e.alive = false; e.deadT = 3; spawnFx('rise', e.pos, 0x6a5aff, 1, 0.5); continue; } }
    // dash
    if (e.dash) {
      const step = Math.min(e.dash.left, e.dash.speed * dt);
      e.pos.x += e.dash.dir.x * step; e.pos.z += e.dash.dir.z * step; e.dash.left -= step;
      if (e.dash.sk.pw) for (const t of opp(e)) if (!e.dash.hitSet.has(t.id) && dist2(e, t) < 1.6 + t.radius) { e.dash.hitSet.add(t.id); hit(e, t, e.dash.sk); }
      if (e.dash.left <= 0) e.dash = null;
    } else if (!e.st.atordoar) {
      if (e.side === 'e') enemyAI(e, dt);
      else if (e.side === 'a') allyAI(e, dt);
    } else e.moveAmt = 0;
    if (e.side !== 'p') { separate(e); if (C.collide) C.collide(e.pos, C.world, e.radius); e.model.rotation.y = e.yaw; }
    e.attackT = Math.max(0, e.attackT - dt * 3.5);
    if (e.side !== 'p') animate(e.model, C.t + e.id, e.moveAmt, e.attackT);
    // brilho de dano/aviso
    if (e.flash > 0) { e.flash -= dt; }
  }
  C.ents = C.ents.filter(e => !e.removed);

  // projéteis
  for (const p of C.projs) {
    const step = p.speed * (1 / 1) * dt;
    if (p.back && !p.returning && p.left < p.total / 2) { p.returning = true; p.hitSet.clear(); }
    if (p.returning && p.owner.alive) {
      V.set(p.owner.pos.x - p.mesh.position.x, 0, p.owner.pos.z - p.mesh.position.z);
      if (V.length() < 1) p.left = 0; else p.dir.copy(V.normalize());
    }
    p.mesh.position.addScaledVector(p.dir, step);
    p.mesh.rotation.y += dt * 12;
    p.left -= step;
    for (const t of opp(p.owner)) {
      if (p.hitSet.has(t.id)) continue;
      const dx = t.pos.x - p.mesh.position.x, dz = t.pos.z - p.mesh.position.z;
      if (Math.hypot(dx, dz) < t.radius + 0.45) {
        p.hitSet.add(t.id);
        if (p.sk.boom) { spawnFx('nova', p.mesh.position, EL_COL[p.sk.el], p.sk.boom, 0.35); for (const o of opp(p.owner)) if (Math.hypot(o.pos.x - p.mesh.position.x, o.pos.z - p.mesh.position.z) < p.sk.boom + o.radius) hit(p.owner, o, p.sk); sfx.boom(); p.left = 0; break; }
        hit(p.owner, t, p.sk);
        if (!p.sk.pierce) { p.left = 0; break; }
      }
    }
    if (p.left <= 0) { C.scene.remove(p.mesh); p.dead = true; }
  }
  C.projs = C.projs.filter(p => !p.dead);

  // áreas
  for (const z of C.zones) {
    z.t += dt;
    const k = Math.min(1, z.t / z.delay);
    z.fill.scale.setScalar(k);
    if (z.t >= z.delay) {
      z.tick -= dt;
      if (z.tick <= 0 && z.hitsLeft > 0) {
        z.hitsLeft--; z.tick = 0.28;
        spawnFx('pillar', z.pos, EL_COL[z.sk.el] || 0xff5a3a, z.sk.r * 0.9, 0.3);
        if (z.hitsLeft === (z.sk.hits || 1) - 1) sfx.boom();
        const pw = z.sk.sp === 'gov' ? z.sk.pw + 0.03 * C.hooks.army() : undefined;
        for (const t of opp(z.owner)) if (Math.hypot(t.pos.x - z.pos.x, t.pos.z - z.pos.z) <= z.sk.r + t.radius * 0.5) hit(z.owner, t, z.sk, pw);
      }
      if (z.hitsLeft <= 0 && z.tick <= 0) { C.scene.remove(z.mesh); z.dead = true; }
    }
  }
  C.zones = C.zones.filter(z => !z.dead);

  // efeitos visuais
  for (const f of C.fx) {
    f.life -= dt; const k = 1 - f.life / f.max;
    if (f.kind === 'nova') { const s = 0.5 + k * (f.r / 0.6); f.mesh.scale.setScalar(s); f.mesh.material.opacity = 0.9 * (1 - k); }
    else if (f.kind === 'pillar' || f.kind === 'slash' || f.kind === 'rise') { f.mesh.material.opacity = 0.6 * (1 - k); if (f.kind === 'rise') f.mesh.position.y += dt * 3; }
    else if (f.kind === 'spark') { f.v.y -= 15 * dt; f.mesh.position.addScaledVector(f.v, dt); }
    if (f.life <= 0) { C.scene.remove(f.mesh); f.dead = true; }
  }
  C.fx = C.fx.filter(f => !f.dead);
}
