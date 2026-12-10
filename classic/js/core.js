'use strict';
/* ==========================================================
   CORE — utilidades, save, atributos, progressão e UI base
   ========================================================== */
(function () {
  G.rnd = (a, b) => a + Math.random() * (b - a);
  G.ri = (a, b) => Math.floor(G.rnd(a, b + 1));
  G.pick = arr => arr[Math.floor(Math.random() * arr.length)];
  G.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  G.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  G.fmt = n => Math.round(n).toLocaleString('pt-BR');
  G.$ = sel => document.querySelector(sel);

  /* ---------------- SAVE ---------------- */
  G.newSave = () => ({
    v: 1, name: 'Viajante', intro: false,
    gold: 300, tickets: 5, firstPull: true,
    items: { pocao: 5, pocao_g: 1, eter: 2, pena: 1 }, tomes: 0,
    inv: [], nextId: 1,
    heroes: {}, party: [],
    tower: { best: 0 }, dung: {},
    xpConta: 0, rankIdx: 0,
    pulls: 0, pityA: 0, pityS: 0,
    sombras: 0,
    stats: { kills: 0, battles: 0, bosses: 0 },
    opt: { auto: false, speed: 1 },
  });
  G.load = () => {
    try {
      const raw = localStorage.getItem(G.SAVE_KEY);
      if (raw) {
        const s = JSON.parse(raw);
        G.save = Object.assign(G.newSave(), s);
        G.save.opt = Object.assign(G.newSave().opt, s.opt || {});
        G.save.items = Object.assign({ pocao: 0, pocao_g: 0, eter: 0, pena: 0 }, s.items || {});
        return;
      }
    } catch (e) { console.warn('save inválido', e); }
    G.save = G.newSave();
  };
  G.persist = () => { try { localStorage.setItem(G.SAVE_KEY, JSON.stringify(G.save)); } catch (e) { /* sem storage */ } };

  /* ---------------- HERÓIS ---------------- */
  G.newHero = cls => ({ cls, lvl: 1, xp: 0, stars: 1, evo: false, eq: { arma: null, armadura: null, reliquia: null }, bonus: {} });
  G.xpNext = l => Math.round(30 * Math.pow(l, 1.55));
  G.MAX_LV = 60;
  G.heroName = h => (h.evo ? G.CL[h.cls].evo.n : G.CL[h.cls].n);
  G.heroSkills = h => {
    const c = G.CL[h.cls];
    const list = c.sk.filter((s, i) => h.lvl >= G.SK_LV[i]);
    if (h.evo) list.push(c.evo.sk);
    return list;
  };
  G.itemById = id => G.save.inv.find(i => i.id === id);
  /* curva de crescimento por nível — a mesma para heróis e inimigos */
  G.growth = lv => (1 + 0.09 * (lv - 1)) * Math.pow(1.03, lv - 1);
  G.heroStats = h => {
    const c = G.CL[h.cls], r = G.RAR[c.r].mul;
    const g = G.growth(h.lvl), sg = 1 + 0.025 * (h.lvl - 1);
    const st = 1 + 0.08 * (h.stars - 1), ev = h.evo ? 1.25 : 1;
    const o = {};
    for (const k of ['hp', 'mp', 'atk', 'mag', 'def', 'res']) o[k] = c.st[k] * r * g * st * ev;
    o.spd = c.st.spd * r * sg * (h.evo ? 1.1 : 1);
    o.crit = c.st.crit + (h.evo ? 5 : 0);
    for (const k in h.bonus) o[k] = (o[k] || 0) + h.bonus[k];
    for (const slot in h.eq) {
      const it = h.eq[slot] && G.itemById(h.eq[slot]);
      if (it) for (const k in it.st) o[k] = (o[k] || 0) + it.st[k];
    }
    for (const k in o) o[k] = Math.round(o[k]);
    return o;
  };
  G.power = h => { const s = G.heroStats(h); return Math.round(s.hp / 4 + s.mp / 6 + s.atk + s.mag + s.def + s.res + s.spd + s.crit); };

  G.giveXp = (h, amt) => {
    const msgs = [];
    if (h.lvl >= G.MAX_LV) return msgs;
    h.xp += Math.round(amt);
    while (h.lvl < G.MAX_LV && h.xp >= G.xpNext(h.lvl)) {
      h.xp -= G.xpNext(h.lvl);
      h.lvl++;
      msgs.push(`${G.heroName(h)} subiu para o nível ${h.lvl}!`);
      const idx = G.SK_LV.indexOf(h.lvl);
      if (idx > 0) msgs.push(`${G.heroName(h)} aprendeu ${G.SK[G.CL[h.cls].sk[idx]].n}!`);
      if (h.lvl === G.EVO_LV) msgs.push(`${G.heroName(h)} pode DESPERTAR no Quartel!`);
      if (h.lvl % 10 === 0) { G.save.tickets++; msgs.push(`Marco de nível ${h.lvl}: +1 Selo de Invocação`); }
    }
    if (h.lvl >= G.MAX_LV) h.xp = 0;
    return msgs;
  };
  G.giveAccountXp = amt => {
    G.save.xpConta += Math.round(amt);
    const msgs = [];
    while (G.save.rankIdx < G.RANKS.length - 1 && G.save.xpConta >= G.RANKS[G.save.rankIdx + 1].xp) {
      G.save.rankIdx++;
      G.save.tickets += 2;
      msgs.push(`Rank de Caçador elevado para ${G.RANKS[G.save.rankIdx].r}! +2 Selos`);
    }
    return msgs;
  };

  /* ---------------- EQUIPAMENTOS ---------------- */
  G.rollRarity = (bonus = 0) => {
    const r = Math.random() * 100 - bonus;
    if (r < 0.6) return 'SS';
    if (r < 4) return 'S';
    if (r < 14) return 'A';
    if (r < 40) return 'B';
    return 'C';
  };
  G.makeItem = (lv, bonus = 0) => {
    const slot = G.pick(Object.keys(G.EQ));
    const r = G.rollRarity(bonus);
    const m = G.RAR[r].mul * (r === 'SS' ? 1.3 : r === 'S' ? 1.15 : 1);
    const v = (2 + lv * 0.7) * m;
    const st = {};
    if (slot === 'arma') {
      if (Math.random() < 0.5) st.atk = Math.round(v * 1.3); else st.mag = Math.round(v * 1.3);
      if (r !== 'C') st.crit = Math.round(2 + G.RAR_ORDER.indexOf(r) * 2);
    } else if (slot === 'armadura') {
      st.def = Math.round(v); st.res = Math.round(v * 0.8); st.hp = Math.round(v * 4);
    } else {
      const opts = ['spd', 'crit', 'mp', 'atk', 'mag'];
      const a = G.pick(opts); st[a] = Math.round(a === 'mp' ? v * 3 : a === 'spd' || a === 'crit' ? 2 + v * 0.35 : v);
      if (r === 'S' || r === 'SS') { const b = G.pick(opts.filter(o => o !== a)); st[b] = Math.round(b === 'mp' ? v * 2 : b === 'spd' || b === 'crit' ? 2 + v * 0.25 : v * 0.7); }
    }
    const name = `${G.pick(G.EQ[slot].bases)} ${G.pick(G.EQ_PRE[r])}${r === 'C' ? '' : ' ' + G.pick(G.EQ_SUF)}`;
    const it = { id: G.save.nextId++, slot, r, lv, n: name, st };
    G.save.inv.push(it);
    return it;
  };
  G.itemValue = it => Math.round((20 + it.lv * 6) * (1 + G.RAR_ORDER.indexOf(it.r) * 1.2));
  G.itemOwner = id => Object.values(G.save.heroes).find(h => Object.values(h.eq).includes(id));
  G.STL = { hp: 'Vida', mp: 'MP', atk: 'ATQ', mag: 'MAG', def: 'DEF', res: 'RES', spd: 'VEL', crit: 'CRIT' };
  G.itemStatText = it => Object.entries(it.st).map(([k, v]) => `+${v} ${G.STL[k]}${k === 'crit' ? '%' : ''}`).join(' · ');

  /* ---------------- UI BASE ---------------- */
  G.A = {}; // ações registradas: data-a="nome" data-v="valor"
  G.screen = 'town';
  G.go = (scr, arg) => {
    G.screen = scr;
    G.screenArg = arg;
    G.renderScreen();
    window.scrollTo(0, 0);
  };
  G.renderScreen = () => {
    const fn = G.SCR[G.screen];
    G.$('#app').innerHTML = fn ? fn(G.screenArg) : '';
    G.renderHud();
    if (G.after[G.screen]) G.after[G.screen](G.screenArg);
  };
  G.SCR = {};
  G.after = {};

  G.renderHud = () => {
    const s = G.save, hud = G.$('#hud');
    if (!s || !s.intro || G.screen === 'battle') { hud.hidden = true; return; }
    hud.hidden = false;
    const rk = G.RANKS[s.rankIdx], nx = G.RANKS[s.rankIdx + 1];
    const pct = nx ? ((s.xpConta - rk.xp) / (nx.xp - rk.xp)) * 100 : 100;
    hud.innerHTML = `
      <button class="brand" data-a="go" data-v="town">${G.TITLE}</button>
      <div class="hud-stats">
        <span class="chip" title="Rank de Caçador">Rank <b>${rk.r}</b><i class="mini"><i style="width:${pct}%"></i></i></span>
        <span class="chip gold" title="Ouro"><b>${G.fmt(s.gold)}</b> ouro</span>
        <span class="chip tick" title="Selos de Invocação"><b>${s.tickets}</b> selos</span>
        ${s.heroes.monarca ? `<span class="chip shadow" title="Exército de sombras"><b>${s.sombras}</b> sombras</span>` : ''}
      </div>`;
  };

  /* Janela do "Sistema" (notificações) */
  G.sys = (msg, kind = '') => {
    const box = G.$('#sys');
    const el = document.createElement('div');
    el.className = 'sysmsg ' + kind;
    el.innerHTML = `<b>Sistema</b><span>${G.esc(msg)}</span>`;
    box.appendChild(el);
    setTimeout(() => el.classList.add('out'), 3600);
    setTimeout(() => el.remove(), 4200);
  };

  G.modal = (html, cls = '') => {
    const m = G.$('#modal');
    m.innerHTML = `<div class="mbox ${cls}" role="dialog" aria-modal="true">${html}</div>`;
    m.hidden = false;
  };
  G.closeModal = () => { const m = G.$('#modal'); m.hidden = true; m.innerHTML = ''; };
  G.confirm = (text, onYes) => {
    G._confirmYes = onYes;
    G.modal(`<h3>Confirmar</h3><p>${text}</p><div class="row end"><button class="btn ghost" data-a="closeModal">Cancelar</button><button class="btn red" data-a="confirmYes">Confirmar</button></div>`);
  };
  G.A.confirmYes = () => { const f = G._confirmYes; G.closeModal(); if (f) f(); };
  G.A.closeModal = () => G.closeModal();
  G.A.go = v => G.go(v);

  G.rarTag = r => `<span class="rar r-${r}">${r}</span>`;
  G.stars = n => '<span class="stars">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>';
  G.bar = (v, max, cls) => `<div class="bar ${cls}"><i style="width:${G.clamp((v / max) * 100, 0, 100)}%"></i><span>${Math.max(0, Math.round(v))}/${Math.round(max)}</span></div>`;
})();
