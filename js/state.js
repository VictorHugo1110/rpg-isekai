/* ==========================================================
   STATE — save, atributos, XP, classe única, itens, missões
   ========================================================== */
import { CL, RAR, RAR_ORDER, SK_LV, EVO, EQ, EQ_PRE, EQ_SUF, RANKS, MISSIONS } from './data.js';

export const SAVE_KEY = 'cronicas_abismo_3d_v1';
export const rnd = (a, b) => a + Math.random() * (b - a);
export const ri = (a, b) => Math.floor(rnd(a, b + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const growth = lv => (1 + 0.09 * (lv - 1)) * Math.pow(1.03, lv - 1);
export const xpNext = l => Math.round(40 * Math.pow(l, 1.55));
export const MAX_LV = 60;
export const FREE_SPINS = 5;

export const newSave = () => ({
  v: 1, name: 'Viajante', intro: false,
  lvl: 1, xp: 0, gold: 300, selos: 0, freeSpins: FREE_SPINS, pulls: 0, pityA: 0, pityS: 0, gotB: false,
  cls: null, stars: 1, awaken: 0, bonus: {}, army: 0,
  items: { pocao: 5, eter: 2 }, tomos: 0,
  inv: [], nextId: 1, eq: { arma: null, armadura: null, reliquia: null },
  tower: { best: 0 }, dung: {},
  xpConta: 0, rankIdx: 0,
  stats: { kills: 0, bosses: 0, deaths: 0 },
  missions: { day: '', list: [] },
  opt: { fp: false, sens: 1, vol: 0.6, music: 0.35, cam: 'lock' },
  look: { body: 'm', skin: 1, hair: 'curto', hairCol: 1, eye: 0, brow: 0, detail: 'none' },
  skins: {}, // por classe: { owned: ['padrao'], cur: 'padrao' }
});

export let save = newSave();
export function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      const d = newSave();
      save = Object.assign(d, s, { opt: Object.assign(d.opt, s.opt || {}), items: Object.assign(d.items, s.items || {}) });
      return;
    }
  } catch (e) { console.warn('save inválido', e); }
  save = newSave();
}
export function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* sem storage */ } }
export function resetSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* */ } save = newSave(); }
export function replaceSave(obj) { localStorage.setItem(SAVE_KEY, JSON.stringify(obj)); load(); }

/* ---------- classe ---------- */
export const cls = () => (save.cls ? CL[save.cls] : null);
export const className = () => { const c = cls(); if (!c) return 'Sem classe'; return save.awaken ? c.evo[save.awaken - 1][0] : c.n; };
export function skills() {
  const c = cls(); if (!c) return [];
  const list = c.sk.map((id, i) => (save.lvl >= SK_LV[i] ? id : null));
  list.push(save.awaken >= 1 ? c.evo[0][1] : null);
  list.push(save.awaken >= 2 ? c.evo[1][1] : null);
  return list; // 6 posições (teclas 1–6), null = bloqueada
}
export const itemById = id => save.inv.find(i => i.id === id);
export function stats() {
  const c = cls() || CL.espadachim;
  const r = RAR[c.r].mul, g = growth(save.lvl), st = 1 + 0.08 * (save.stars - 1), ev = [1, 1.25, 1.55][save.awaken];
  const o = {};
  for (const k of ['hp', 'mp', 'atk', 'mag', 'def', 'res']) o[k] = c.st[k] * r * g * st * ev;
  o.spd = c.st.spd; o.crit = c.st.crit + save.awaken * 5;
  for (const k in save.bonus) o[k] = (o[k] || 0) + save.bonus[k];
  for (const slot in save.eq) { const it = save.eq[slot] && itemById(save.eq[slot]); if (it) for (const k in it.st) o[k] = (o[k] || 0) + it.st[k]; }
  for (const k in o) o[k] = Math.round(o[k]);
  o.move = 6 + (o.spd - 10) * 0.08; // velocidade de movimento (m/s)
  return o;
}
export const power = () => { const s = stats(); return Math.round(s.hp / 4 + s.mp / 6 + s.atk + s.mag + s.def + s.res + s.spd + s.crit); };

/* Sorteio: retorna { cls, r }. Os 5 primeiros giros são grátis; depois custa 1 Selo. */
export function spinCost() { return save.freeSpins > 0 ? 0 : 1; }
export function spin() {
  if (save.freeSpins > 0) save.freeSpins--;
  else if (save.selos > 0) save.selos--;
  else return null;
  save.pulls++; save.pityA++; save.pityS++;
  let r;
  if (save.pityS >= 60) r = Math.random() < 0.1 ? 'SS' : 'S';
  else {
    let x = Math.random() * 100; r = 'C';
    for (const k of ['SS', 'S', 'A', 'B']) { if (x < RAR[k].rate) { r = k; break; } x -= RAR[k].rate; }
  }
  if (save.pityA >= 10 && (r === 'C' || r === 'B')) r = 'A';
  if (save.freeSpins === 0 && save.pulls === FREE_SPINS && !save.gotB && r === 'C') r = 'B'; // 5º giro grátis garante Raro+
  if (r !== 'C') save.gotB = true;
  if (r !== 'C' && r !== 'B') save.pityA = 0;
  if (r === 'S' || r === 'SS') save.pityS = 0;
  const id = pick(Object.keys(CL).filter(k => CL[k].r === r));
  persist();
  return { cls: id, r };
}
/* Aceitar uma classe sorteada. Trocar = perder a anterior (estrelas, despertares, bônus de devorar). */
export function acceptClass(id) {
  const msgs = [];
  if (save.cls === id) {
    if (save.stars < 5) { save.stars++; msgs.push(`${CL[id].n} subiu para ${save.stars}★`); }
    else { save.gold += RAR[CL[id].r].gold; msgs.push(`Já em 5★: +${RAR[CL[id].r].gold} ouro`); }
  } else {
    save.cls = id; save.stars = 1; save.awaken = 0; save.bonus = {};
    if (id !== 'monarca') save.army = 0;
    msgs.push(`Agora você é ${CL[id].n}.`);
  }
  persist();
  return msgs;
}
export function refuseClass(id) { const g = Math.round(RAR[CL[id].r].gold / 2); save.gold += g; persist(); return g; }
export function canAwaken() {
  const n = save.awaken; if (!save.cls || n >= 2) return null;
  const e = EVO[n]; return { lv: e.lv, cost: e.cost, ok: save.lvl >= e.lv && save.gold >= e.cost, name: CL[save.cls].evo[n][0], sk: CL[save.cls].evo[n][1] };
}
export function awaken() { const a = canAwaken(); if (!a || !a.ok) return false; save.gold -= a.cost; save.awaken++; persist(); return true; }

/* ---------- skins (cosméticas, guardadas por classe) ---------- */
export function skinState(c = save.cls) {
  if (!c) return { owned: ['padrao'], cur: 'padrao' };
  if (!save.skins[c]) save.skins[c] = { owned: ['padrao'], cur: 'padrao' };
  return save.skins[c];
}
export const curSkin = () => skinState().cur;
export function skinStatus(sk, c = save.cls) {
  const st = skinState(c);
  if (sk.id === 'padrao' || st.owned.includes(sk.id)) return { ok: true };
  if (sk.price) return { ok: false, buy: sk.price, why: `${sk.price} ouro` };
  if (sk.stars) return save.stars >= sk.stars ? { ok: true, auto: 1 } : { ok: false, why: `Precisa de ${sk.stars}★ nesta classe` };
  if (sk.awaken) return save.awaken >= sk.awaken ? { ok: true, auto: 1 } : { ok: false, why: 'Precisa do 1º Despertar' };
  if (sk.fenda) return save.dung[sk.fenda] && save.dung[sk.fenda].clears ? { ok: true, auto: 1 } : { ok: false, why: 'Feche a Fenda do Abismo' };
  return { ok: false, why: 'Bloqueada' };
}
export function equipSkin(sk) {
  const st = skinState(), s = skinStatus(sk);
  if (!s.ok) {
    if (!s.buy || save.gold < s.buy) return false;
    save.gold -= s.buy;
  }
  if (!st.owned.includes(sk.id)) st.owned.push(sk.id);
  st.cur = sk.id; persist();
  return true;
}

/* ---------- XP / rank ---------- */
export function giveXp(amt) {
  const msgs = [];
  if (save.lvl >= MAX_LV) return msgs;
  save.xp += Math.round(amt);
  while (save.lvl < MAX_LV && save.xp >= xpNext(save.lvl)) {
    save.xp -= xpNext(save.lvl); save.lvl++;
    msgs.push(`Nível ${save.lvl}!`);
    const i = SK_LV.indexOf(save.lvl);
    if (i > 0 && cls()) msgs.push(`Nova habilidade liberada (tecla ${i + 1}).`);
    if (EVO.some(e => e.lv === save.lvl) && cls()) msgs.push('Você pode DESPERTAR sua classe no Altar.');
    if (save.lvl % 10 === 0) { save.selos++; msgs.push(`Marco de nível ${save.lvl}: +1 Selo`); }
  }
  if (save.lvl >= MAX_LV) save.xp = 0;
  return msgs;
}
export function giveAccountXp(amt) {
  save.xpConta += Math.round(amt);
  const msgs = [];
  while (save.rankIdx < RANKS.length - 1 && save.xpConta >= RANKS[save.rankIdx + 1].xp) {
    save.rankIdx++; save.selos += 2;
    msgs.push(`Rank de Caçador: ${RANKS[save.rankIdx].r}! +2 Selos`);
  }
  return msgs;
}

/* ---------- equipamentos ---------- */
export function makeItem(lv, bonus = 0) {
  const slot = pick(Object.keys(EQ));
  const x = Math.random() * 100 - bonus;
  const r = x < 0.6 ? 'SS' : x < 4 ? 'S' : x < 14 ? 'A' : x < 40 ? 'B' : 'C';
  const m = RAR[r].mul * (r === 'SS' ? 1.3 : r === 'S' ? 1.15 : 1);
  const v = (2 + lv * 0.9) * m * Math.pow(1.02, lv);
  const st = {};
  if (slot === 'arma') { if (Math.random() < 0.5) st.atk = Math.round(v * 1.3); else st.mag = Math.round(v * 1.3); if (r !== 'C') st.crit = 2 + RAR_ORDER.indexOf(r) * 2; }
  else if (slot === 'armadura') { st.def = Math.round(v); st.res = Math.round(v * 0.8); st.hp = Math.round(v * 4); }
  else {
    const opts = ['spd', 'crit', 'mp', 'atk', 'mag'];
    const a = pick(opts); st[a] = Math.round(a === 'mp' ? v * 3 : a === 'spd' || a === 'crit' ? 2 + v * 0.2 : v);
    if (r === 'S' || r === 'SS') { const b = pick(opts.filter(o => o !== a)); st[b] = Math.round(b === 'mp' ? v * 2 : b === 'spd' || b === 'crit' ? 2 + v * 0.15 : v * 0.7); }
  }
  const [base, gen] = pick(EQ[slot].bases).split(':');
  const it = { id: save.nextId++, slot, r, lv, n: `${base} ${pick(EQ_PRE[r])[gen === 'f' ? 1 : 0]}${r === 'C' ? '' : ' ' + pick(EQ_SUF)}`, st };
  save.inv.push(it);
  return it;
}
export const itemValue = it => Math.round((20 + it.lv * 6) * (1 + RAR_ORDER.indexOf(it.r) * 1.2));
export const isEquipped = id => Object.values(save.eq).includes(id);
export const STL = { hp: 'Vida', mp: 'MP', atk: 'ATQ', mag: 'MAG', def: 'DEF', res: 'RES', spd: 'VEL', crit: 'CRIT' };
export const itemStatText = it => Object.entries(it.st).map(([k, v]) => `+${v} ${STL[k]}${k === 'crit' ? '%' : ''}`).join(' · ');

/* ---------- missões diárias ---------- */
const today = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
export function ensureMissions() {
  if (save.missions.day === today()) return;
  const pool = MISSIONS.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  save.missions = { day: today(), list: pool.map(m => ({ id: m.id, goal: ri(m.min, m.max), prog: 0, done: false, claimed: false })) };
  persist();
}
export function track(id, n = 1) {
  const out = [];
  for (const m of save.missions.list) {
    if (m.id !== id || m.done) continue;
    m.prog = Math.min(m.goal, m.prog + n);
    if (m.prog >= m.goal) { m.done = true; out.push(MISSIONS.find(x => x.id === id).n.replace('{n}', m.goal)); }
  }
  return out;
}
export function claimMission(i) {
  const m = save.missions.list[i]; if (!m || !m.done || m.claimed) return null;
  const def = MISSIONS.find(x => x.id === m.id);
  m.claimed = true;
  if (def.rw.gold) save.gold += def.rw.gold;
  if (def.rw.selos) save.selos += def.rw.selos;
  persist();
  return def.rw;
}
