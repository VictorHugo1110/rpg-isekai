'use strict';
/* ==========================================================
   BATALHA — turnos por velocidade, habilidades, status,
   IA de inimigos, modo automático e recompensas.
   ========================================================== */
(function () {
  let B = null, bid = 0, eid = 0;
  G.curBattle = () => B;

  /* ---------- criação de unidades ---------- */
  G.heroUnit = clsId => {
    const h = G.save.heroes[clsId], s = G.heroStats(h);
    return {
      uid: 'h_' + clsId, key: clsId, side: 'h', n: G.heroName(h), spr: G.heroSprite(clsId), lvl: h.lvl,
      atk: s.atk, mag: s.mag, def: s.def, res: s.res, spd: s.spd, crit: s.crit,
      mhp: s.hp, hp: s.hp, mmp: s.mp, mp: s.mp, st: {}, alive: true, skills: G.heroSkills(h),
      tags: [], weak: [], rs: [], imm: clsId === 'rei_morto' ? ['trevas'] : [], stimm: clsId === 'rei_morto' ? ['veneno'] : [],
    };
  };
  G.partyUnits = () => G.save.party.filter(k => G.save.heroes[k]).map(G.heroUnit);
  G.mkEnemy = (id, lv, mod) => {
    const e = G.EN[id], g = G.growth(lv);
    const el = mod === 'elite';
    const mh = el ? 1.7 : 1, ma = el ? 1.2 : 1;
    const hp = Math.round(e.st.hp * g * mh);
    return {
      uid: 'e_' + (++eid), key: id, side: 'e', n: (el ? 'Elite ' : '') + e.n, spr: G.enemySprite(id), lvl: lv,
      boss: !!e.boss, elite: el, mimic: !!e.mimic, scale: e.scale || (el ? 1.2 : 1),
      atk: e.st.atk * g * ma, mag: e.st.mag * g * ma, def: e.st.def * g, res: e.st.res * g,
      spd: e.st.spd * (1 + 0.02 * (lv - 1)), crit: 5,
      mhp: hp, hp, mmp: 0, mp: 0, st: {}, alive: true,
      tags: e.tags || [], weak: e.weak || [], rs: e.res || [], imm: [], stimm: e.tags && e.tags.includes('morto') ? ['veneno', 'sangrar'] : [],
    };
  };

  /* ---------- utilidades ---------- */
  const alive = u => u.alive;
  const speedK = () => [1, 2, 3][(G.save.opt.speed || 1) - 1] || 1;
  function later(fn, k = 1) {
    const my = bid;
    setTimeout(() => { if (B && B.id === my && !B.over) fn(); }, (720 * k) / speedK());
  }
  function log(txt, cls = '') {
    B.log.push(`<p class="${cls}">${txt}</p>`);
    if (B.log.length > 40) B.log.shift();
  }
  function uEl(u) { return document.getElementById(u.uid); }
  function pop(u, txt, cls = '') {
    const el = uEl(u); if (!el) return;
    const p = document.createElement('span');
    p.className = 'pop ' + cls; p.textContent = txt;
    p.style.left = (35 + Math.random() * 30) + '%';
    el.querySelector('.pops').appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
  function anim(u, cls) {
    const el = uEl(u); if (!el) return;
    el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
    setTimeout(() => el.classList.remove(cls), 450);
  }
  const nm = u => `<b class="${u.side === 'h' ? 'hn' : 'en'}">${G.esc(u.n)}</b>`;
  function eff(u, k) {
    let v = u[k];
    if (k === 'atk' || k === 'mag') { if (u.st.atq) v *= 1.3; if (u.st.fraco) v *= 0.75; }
    if (k === 'def' || k === 'res') { if (u.st.def) v *= 1.4; if (u.st.quebra) v *= 0.7; }
    return v;
  }
  function addSt(u, s, turns) {
    if (!u.alive || u.stimm.includes(s)) return false;
    if (s === 'atordoar' && u.boss) turns = 1;
    u.st[s] = Math.max(u.st[s] || 0, turns);
    return true;
  }
  function heal(u, amt) {
    if (!u.alive) return;
    const v = Math.min(u.mhp - u.hp, Math.round(amt));
    u.hp += v;
    if (v > 0) pop(u, '+' + v, 'heal');
  }

  /* ---------- dano ---------- */
  function calc(a, d, sk, pw) {
    let A, D;
    if (sk.k === 'm') { A = eff(a, 'mag'); D = eff(d, 'res'); }
    else if (sk.k === 'y') { A = (eff(a, 'atk') + eff(a, 'mag')) / 2; D = (eff(d, 'def') + eff(d, 'res')) / 2; }
    else if (sk.k === 'd') { A = eff(a, 'def') * 1.1; D = eff(d, 'def'); }
    else { A = eff(a, 'atk'); D = eff(d, 'def'); }
    let dmg = (pw * A * A) / (A + D);
    const el = sk.el || 'fis';
    let tag = '';
    if (d.imm.includes(el)) return { dmg: 0, tag: 'Imune' };
    if (d.weak.includes(el)) { dmg *= 1.5; tag = 'Fraqueza!'; }
    else if (d.rs.includes(el)) { dmg *= 0.6; tag = 'Resiste'; }
    if (a.key === 'cacador' && (d.tags.includes('morto') || d.tags.includes('demonio'))) dmg *= 1.4;
    const crit = Math.random() * 100 < a.crit + (sk.crit || 0);
    if (crit) dmg *= 1.6;
    if (d.defending) dmg *= 0.5;
    if (d.key === 'guardiao' && d.side === 'h') dmg *= 0.85;
    dmg *= G.clamp(1 + 0.03 * (a.lvl - d.lvl), 0.4, 1.5); // diferença de nível
    if (B.round > 30) dmg *= 1 + (B.round - 30) * 0.1;     // frenesi: nenhuma luta trava
    dmg *= G.rnd(0.9, 1.1);
    return { dmg: Math.max(1, Math.round(dmg)), crit, tag };
  }
  function damage(t, amt, cls = '') {
    t.hp -= amt;
    pop(t, String(amt), cls);
    anim(t, 'hit');
  }
  function kill(t) {
    t.alive = false; t.hp = 0; t.st = {}; t.defending = false;
    log(`${nm(t)} caiu!`, 'dim');
    if (t.side === 'e') {
      const e = G.EN[t.key], lv = t.lvl;
      const m = t.boss ? 5 : t.elite || t.mimic ? 2 : 1;
      B.rw.xp += (10 + lv * 6) * m;
      B.rw.acct += lv * 2 * m;
      B.rw.gold += Math.round((5 + lv * 3) * (t.boss ? 6 : t.mimic ? 5 : t.elite ? 2.5 : 1) * G.rnd(0.8, 1.2));
      const ch = t.boss || t.mimic ? 1 : t.elite ? 0.6 : 0.15;
      if (Math.random() < ch) B.rw.drops.push({ lv, bonus: t.boss ? 12 : t.mimic ? 10 : t.elite ? 5 : 0 });
      if (t.boss) { B.rw.drops.push({ lv, bonus: 6 }); G.save.stats.bosses++; }
      G.save.stats.kills++;
      if (G.save.party.includes('monarca') && G.save.heroes.monarca && G.save.sombras < 50) {
        G.save.sombras++;
        if (G.save.sombras % 5 === 0) log(`O exército de sombras cresce: ${G.save.sombras}`, 'shadow');
      }
      void e;
    }
  }
  function devour(u, t) {
    pop(t, 'DEVORADO', 'big');
    kill(t);
    const h = G.save.heroes[u.key];
    if (h) {
      const stat = G.pick(['hp', 'atk', 'mag', 'def', 'res']);
      const amt = stat === 'hp' ? 8 : 1;
      h.bonus[stat] = (h.bonus[stat] || 0) + amt;
      if (stat === 'hp') { u.mhp += amt; u.hp += amt; } else u[stat] += amt;
      log(`${nm(u)} devorou ${G.esc(t.n)} e absorveu +${amt} ${G.STL[stat]} permanente!`, 'gold');
    }
  }

  /* ---------- usar habilidade ---------- */
  function useSkill(u, id, tgt) {
    const sk = G.SK[id];
    if (u.side === 'h') u.mp = Math.max(0, u.mp - (sk.mp || 0));
    anim(u, 'act');
    if (id !== 'atk') log(`${nm(u)} usou <i>${sk.n}</i>`);
    const opp = u.side === 'h' ? B.enemies : B.heroes;
    const mine = u.side === 'h' ? B.heroes : B.enemies;
    let targets;
    switch (sk.t) {
      case 'e': targets = [tgt && tgt.alive && tgt.side !== u.side ? tgt : pickTarget(u, opp)]; break;
      case 'ae': targets = opp.filter(alive); break;
      case 'a': targets = [tgt && tgt.alive ? tgt : mine.filter(alive).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0]]; break;
      case 'aa': targets = mine.filter(alive); break;
      case 's': targets = [u]; break;
      case 'de': targets = [tgt && !tgt.alive ? tgt : mine.find(x => !x.alive)]; break;
    }
    targets = targets.filter(Boolean);

    if (sk.k === 'h') {
      for (const t of targets) {
        heal(t, sk.pw * eff(u, 'mag') * 1.3 + t.mhp * 0.06 * sk.pw);
        if (sk.cleanse) for (const s in t.st) if (G.ST[s].bad) delete t.st[s];
      }
      if (sk.sp === 'mpall') for (const t of targets) t.mp = Math.min(t.mmp, t.mp + t.mmp * 0.2);
    } else if (sk.k === 'r') {
      for (const t of targets) { t.alive = true; t.hp = Math.round(t.mhp * sk.pw); pop(t, 'REVIVIDO', 'heal'); log(`${nm(t)} voltou à luta!`, 'good'); }
    } else if (sk.k !== 'b') {
      const ls = sk.ls || (id === 'atk' && u.key === 'dhampir' ? 0.15 : 0);
      for (const t of targets) {
        if (!t.alive) continue;
        const ratio = t.hp / t.mhp;
        if (sk.sp === 'devour' && !t.boss && ratio < 0.35) { devour(u, t); continue; }
        if (sk.sp === 'extract' && !t.boss && ratio < 0.3) {
          pop(t, 'EXTRAÍDO', 'big'); kill(t);
          G.save.sombras = Math.min(50, G.save.sombras + 2);
          log(`${nm(u)}: "Levante-se." A sombra de ${G.esc(t.n)} se ajoelha.`, 'shadow');
          continue;
        }
        if (sk.sp === 'death' && !t.boss && Math.random() < 0.25) { pop(t, 'MORTE', 'big'); kill(t); continue; }
        let pw = sk.pw;
        if (sk.sp === 'legion') pw = 0.6 + 0.05 * G.save.sombras;
        if (sk.sp === 'gov') pw = 2.0 + 0.03 * G.save.sombras;
        if (sk.sp === 'exec' && ratio < 0.4) pw *= 1.6;
        if (sk.sp === 'assassin' && ratio < 0.35) pw *= 2.5;
        const hits = sk.hits || 1;
        let total = 0;
        for (let i = 0; i < hits && t.alive; i++) {
          if (t.st.esquiva && Math.random() < 0.5) { pop(t, 'Esquivou', 'miss'); continue; }
          const r = calc(u, t, sk, pw);
          damage(t, r.dmg, r.crit ? 'crit' : '');
          if (r.tag) pop(t, r.tag, 'tag');
          total += r.dmg;
          if (t.hp <= 0) kill(t);
        }
        if (total) log(`${nm(u)} → ${nm(t)}: <b>${total}</b> de dano`);
        if (ls && total) heal(u, total * ls);
        if (sk.sp === 'steal' && total) { const g = 8 + t.lvl * 3; B.rw.gold += g; pop(u, '+' + g + ' ouro', 'gold'); }
        if (t.alive && t.st.contra && sk.k === 'p' && sk.t === 'e' && u.alive) {
          const r = calc(t, u, G.SK.atk, 0.8);
          log(`${nm(t)} contra-atacou!`, 'good');
          damage(u, r.dmg); if (u.hp <= 0) kill(u);
        }
      }
    }
    for (const t of targets) {
      if (!t.alive) continue;
      for (const [s, ch, tn] of sk.fx || []) {
        let c = ch;
        if (t.boss && s === 'atordoar') c *= 0.4;
        if (Math.random() < c && addSt(t, s, tn)) pop(t, G.ST[s].s, 'st');
      }
    }
  }

  function useItem(u, id, tgt) {
    G.save.items[id]--;
    anim(u, 'act');
    log(`${nm(u)} usou <i>${G.IT[id].n}</i>`);
    if (id === 'pocao') heal(tgt, tgt.mhp * 0.4);
    if (id === 'pocao_g') B.heroes.filter(alive).forEach(t => heal(t, t.mhp * 0.35));
    if (id === 'eter') { const v = Math.round(tgt.mmp * 0.5); tgt.mp = Math.min(tgt.mmp, tgt.mp + v); pop(tgt, '+' + v + ' MP', 'mp'); }
    if (id === 'pena') { tgt.alive = true; tgt.hp = Math.round(tgt.mhp * 0.5); pop(tgt, 'REVIVIDO', 'heal'); }
  }

  /* ---------- IA ---------- */
  function pickTarget(u, foes) {
    const al = foes.filter(alive);
    if (!al.length) return null;
    if (u.side === 'e') {
      const taunt = al.find(f => f.st.provocar);
      if (taunt) return taunt;
      if (Math.random() < 0.3) return al.slice().sort((a, b) => a.hp - b.hp)[0];
    }
    return G.pick(al);
  }
  function aiEnemy(u) {
    const foes = B.heroes.filter(alive);
    const sks = G.EN[u.key].sk || [];
    let id = 'atk';
    if (sks.length && Math.random() < (u.boss ? 0.55 : 0.35)) {
      id = G.pick(sks);
      if (G.SK[id].k === 'h') {
        const hurt = B.enemies.filter(x => x.alive && x.hp / x.mhp < 0.6);
        if (hurt.length) return useSkill(u, id, hurt[0]);
        id = 'atk';
      }
      if (G.SK[id].t === 's' && u.st[G.SK[id].fx[0][0]]) id = 'atk';
    }
    useSkill(u, id, pickTarget(u, foes));
  }
  G.autoHero = function (u) {
    const sks = u.skills.map(id => [id, G.SK[id]]).filter(([, s]) => (s.mp || 0) <= u.mp);
    const allies = B.heroes.filter(alive), foes = B.enemies.filter(alive), dead = B.heroes.filter(x => !x.alive);
    const rev = sks.find(([, s]) => s.k === 'r');
    if (dead.length && rev) return useSkill(u, rev[0], dead[0]);
    const hurt = allies.filter(x => x.hp / x.mhp < 0.45).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp);
    if (hurt.length) {
      const hs = sks.find(([, s]) => s.k === 'h' && (s.t !== 's' || hurt.includes(u)));
      if (hs) return useSkill(u, hs[0], hurt[0]);
    }
    // sem cura própria: usa itens do inventário em emergências
    const it = G.save.items;
    if (dead.length && it.pena > 0 && Math.random() < 0.7) return useItem(u, 'pena', dead[0]);
    const crit = allies.filter(x => x.hp / x.mhp < 0.3).sort((a, b) => a.hp / a.mhp - b.hp / b.mhp);
    if (crit.length >= 2 && it.pocao_g > 0) return useItem(u, 'pocao_g', null);
    if (crit.length && it.pocao > 0) return useItem(u, 'pocao', crit[0]);
    const buffs = sks.filter(([, s]) => s.k === 'b');
    for (const [id, s] of buffs) {
      if (Math.random() > 0.35) continue;
      const st0 = s.fx[0][0];
      const pool = s.t === 's' ? [u] : s.t === 'aa' ? allies : foes;
      if (pool.some(x => !x.st[st0])) return useSkill(u, id, s.t === 'e' ? foes.find(x => !x.st[st0]) : null);
    }
    const dmg = sks.filter(([id, s]) => 'pmyd'.includes(s.k) && id !== 'atk');
    const weakest = foes.slice().sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0];
    if (dmg.length && Math.random() < (u.mp > u.mmp * 0.3 ? 0.8 : 0.4)) {
      const score = ([, s]) => (s.pw || 1) * (s.hits || 1) * (s.t === 'ae' ? Math.min(foes.length, 3) : 1);
      const best = dmg.slice().sort((a, b) => score(b) - score(a))[0];
      return useSkill(u, best[0], weakest);
    }
    useSkill(u, 'atk', weakest);
  };

  /* ---------- fluxo de turnos ---------- */
  G.startBattle = cfg => {
    if (B) B.over = true; // encerra timers de qualquer batalha anterior
    G.closeModal();
    bid++;
    for (const h of cfg.heroes) { h.st = {}; h.defending = false; }
    B = {
      id: bid, cfg, heroes: cfg.heroes, enemies: cfg.enemies, units: [...cfg.heroes, ...cfg.enemies],
      queue: [], round: 0, log: [], cur: null, waiting: false, mode: null, pending: null, over: false,
      rw: { xp: 0, gold: 0, drops: [], acct: 0 },
    };
    log(`${G.esc(cfg.title)} — ${cfg.enemies.map(e => G.esc(e.n)).join(', ')} apareceram!`, 'sys');
    G.go('battle');
    later(next, 0.8);
  };
  function next() {
    if (B.over || checkEnd()) return;
    if (!B.queue.length) {
      B.round++;
      B.queue = B.units.filter(alive).map(u => [u, u.spd * G.rnd(0.85, 1.15)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    }
    const u = B.queue.shift();
    if (!u.alive) return next();
    B.cur = u;
    u.defending = false;
    const stunned = startTurn(u);
    refresh();
    if (!u.alive) { if (!checkEnd()) later(next, 0.6); return; }
    if (stunned) { log(`${nm(u)} está atordoado e perde a vez.`, 'dim'); pop(u, 'Atordoado', 'st'); return later(next, 0.8); }
    if (u.side === 'h' && !G.save.opt.auto) { B.waiting = true; B.mode = null; refresh(); return; }
    later(() => { if (u.side === 'h') G.autoHero(u); else aiEnemy(u); refresh(); later(next, 0.9); }, 0.5);
  }
  function startTurn(u) {
    for (const s in u.st) {
      const def = G.ST[s];
      if (def.dot) {
        const d = Math.max(1, Math.round(u.mhp * def.dot * (u.boss ? 0.35 : 1)));
        u.hp -= d; pop(u, String(d), 'dot');
        if (u.hp <= 0) { kill(u); return false; }
      }
      if (def.hot) heal(u, u.mhp * def.hot);
    }
    if (u.key === 'devorador' && u.side === 'h') heal(u, u.mhp * 0.05);
    if (u.side === 'h') u.mp = Math.min(u.mmp, u.mp + 2 + u.mmp * 0.04);
    const stunned = !!u.st.atordoar;
    for (const s in u.st) { u.st[s]--; if (u.st[s] <= 0) delete u.st[s]; }
    return stunned;
  }
  function heroDone() { B.waiting = false; B.mode = null; B.pending = null; refresh(); later(next, 0.9); }
  function checkEnd() {
    if (B.over) return true;
    if (!B.enemies.some(alive)) { win(); return true; }
    if (!B.heroes.some(alive)) { lose(); return true; }
    return false;
  }
  function win() {
    B.over = true; refresh();
    const s = G.save, rw = B.rw, msgs = [];
    s.stats.battles++;
    s.gold += rw.gold;
    for (const u of B.heroes) {
      const h = s.heroes[u.key];
      msgs.push(...G.giveXp(h, rw.xp * (u.alive ? 1 : 0.5)));
    }
    msgs.push(...G.giveAccountXp(rw.acct));
    const items = rw.drops.map(d => G.makeItem(d.lv, d.bonus));
    for (const u of B.heroes) { u.st = {}; u.defending = false; }
    G.persist();
    const extra = B.cfg.onWinExtra ? B.cfg.onWinExtra() : '';
    setTimeout(() => {
      G.modal(`<h3 class="win">Vitória</h3>
        <div class="rw"><span><b>+${G.fmt(rw.gold)}</b> ouro</span><span><b>+${G.fmt(rw.xp)}</b> XP por herói</span></div>
        ${items.length ? '<h4>Espólios</h4><ul class="loot">' + items.map(it => `<li>${G.rarTag(it.r)} ${G.esc(it.n)} <small>${G.itemStatText(it)}</small></li>`).join('') + '</ul>' : ''}
        ${extra}
        ${msgs.length ? '<ul class="lvups">' + msgs.map(m => `<li>${G.esc(m)}</li>`).join('') + '</ul>' : ''}
        <div class="row end"><button class="btn red" data-a="bContinue">Continuar</button></div>`);
      msgs.filter(m => /Rank|DESPERTAR/.test(m)).forEach(m => G.sys(m));
    }, 500);
  }
  function lose() {
    B.over = true; refresh();
    G.persist();
    setTimeout(() => {
      G.modal(`<h3 class="lose">Derrota</h3><p>Seu grupo caiu. O Sistema os arrasta de volta à Cidadela...</p>
        <div class="row end"><button class="btn red" data-a="bLost">Voltar</button></div>`);
    }, 600);
  }
  G.A.bContinue = () => { G.closeModal(); B.cfg.onWin(); };
  G.A.bLost = () => { G.closeModal(); B.cfg.onLose(); };

  /* ---------- render ---------- */
  function unitHTML(u) {
    return `<div class="unit ${u.side}${u.boss ? ' boss' : ''}" id="${u.uid}" data-a="bTarget" data-v="${u.uid}">
      <div class="pops"></div>
      <div class="sprw"><img class="spr" src="${u.spr}" style="--sc:${u.scale || 1}" alt="${G.esc(u.n)}"></div>
      <div class="uinfo">
        <div class="un">${G.esc(u.n)} <small>Nv ${u.lvl}</small></div>
        <div class="hpb"></div>${u.side === 'h' ? '<div class="mpb"></div>' : ''}
        <div class="sts"></div>
      </div></div>`;
  }
  G.SCR.battle = () => {
    if (!B) return '';
    return `<section class="battle bg-${B.cfg.bg || 'crypt'}">
      <div class="btop"><span class="btitle">${G.esc(B.cfg.title)}</span><span class="bround" id="bround"></span>
        <div class="btog"><button class="btn sm" id="bAuto" data-a="bAuto">Auto</button><button class="btn sm" id="bSpeed" data-a="bSpeed">1x</button></div></div>
      <div class="field">
        <div class="side foes">${B.enemies.map(unitHTML).join('')}</div>
        <div class="side party">${B.heroes.map(unitHTML).join('')}</div>
      </div>
      <div class="bpanel"><div class="bact" id="bact"></div><div class="blog" id="blog"></div></div>
    </section>`;
  };
  function refresh() {
    if (!B || G.screen !== 'battle') return;
    const tgtType = B.mode === 'target' ? B.pending.t : null;
    for (const u of B.units) {
      const el = uEl(u); if (!el) continue;
      el.classList.toggle('dead', !u.alive);
      el.classList.toggle('cur', B.cur === u && !B.over);
      const ok = tgtType && ((tgtType === 'e' && u.side === 'e' && u.alive) || (tgtType === 'a' && u.side === 'h' && u.alive) || (tgtType === 'de' && u.side === 'h' && !u.alive));
      el.classList.toggle('targetable', !!ok);
      el.querySelector('.hpb').innerHTML = G.bar(u.hp, u.mhp, 'hp');
      const mpb = el.querySelector('.mpb'); if (mpb) mpb.innerHTML = G.bar(u.mp, u.mmp, 'mp');
      el.querySelector('.sts').innerHTML = Object.keys(u.st).map(s => `<i style="--c:${G.ST[s].c}" title="${G.ST[s].n} (${u.st[s]})">${G.ST[s].s}</i>`).join('') + (u.defending ? '<i style="--c:#9ab">GUARDA</i>' : '');
    }
    G.$('#bround').textContent = 'Rodada ' + B.round;
    const lg = G.$('#blog'); lg.innerHTML = B.log.slice(-7).join(''); lg.scrollTop = lg.scrollHeight;
    G.$('#bAuto').classList.toggle('on', !!G.save.opt.auto);
    G.$('#bSpeed').textContent = speedK() + 'x';
    G.$('#bact').innerHTML = actHTML();
  }
  function actHTML() {
    if (B.over) return '';
    const u = B.cur;
    if (!B.waiting || !u) return `<p class="wait">${u ? (u.side === 'h' ? 'Auto: ' : '') + G.esc(u.n) + ' age…' : ''}</p>`;
    const head = `<div class="who"><img src="${u.spr}" alt=""><b>${G.esc(u.n)}</b><small>MP ${Math.round(u.mp)}/${u.mmp}</small></div>`;
    if (B.mode === 'target') {
      const lbl = B.pending.t === 'e' ? 'um inimigo' : B.pending.t === 'de' ? 'um aliado caído' : 'um aliado';
      return head + `<p class="hint">Escolha ${lbl} para <b>${G.esc(B.pending.name)}</b></p><div class="acts"><button class="btn ghost" data-a="bBack">Cancelar</button></div>`;
    }
    if (B.mode === 'skills') {
      return head + '<div class="acts list">' + u.skills.map(id => {
        const s = G.SK[id], dis = s.mp > u.mp;
        return `<button class="btn sk" data-a="bSkill" data-v="${id}" ${dis ? 'disabled' : ''}><b>${s.n}</b><small>${s.mp} MP · ${s.d}</small></button>`;
      }).join('') + '<button class="btn ghost" data-a="bBack">Voltar</button></div>';
    }
    if (B.mode === 'items') {
      const its = Object.keys(G.IT).filter(k => G.save.items[k] > 0);
      return head + '<div class="acts list">' + (its.length ? its.map(k => `<button class="btn sk" data-a="bItem" data-v="${k}"><b>${G.IT[k].n} ×${G.save.items[k]}</b><small>${G.IT[k].d}</small></button>`).join('') : '<p class="hint">Sem itens. Compre no Mercado.</p>') + '<button class="btn ghost" data-a="bBack">Voltar</button></div>';
    }
    return head + `<div class="acts">
      <button class="btn red" data-a="bAttack">Atacar</button>
      <button class="btn" data-a="bMenu" data-v="skills">Habilidades</button>
      <button class="btn" data-a="bMenu" data-v="items">Itens</button>
      <button class="btn" data-a="bDefend">Defender</button>
      ${B.cfg.noFlee ? '' : '<button class="btn ghost" data-a="bFlee">Fugir</button>'}</div>`;
  }

  /* ---------- ações do jogador ---------- */
  const can = () => B && B.waiting && !B.over;
  G.A.bMenu = v => { if (can()) { B.mode = v; refresh(); } };
  G.A.bBack = () => { if (can()) { B.mode = null; B.pending = null; refresh(); } };
  G.A.bAttack = () => { if (can()) { B.pending = { kind: 'skill', id: 'atk', t: 'e', name: 'Atacar' }; B.mode = 'target'; refresh(); } };
  G.A.bSkill = id => {
    if (!can()) return;
    const s = G.SK[id];
    if (s.mp > B.cur.mp) return;
    if (['e', 'a', 'de'].includes(s.t)) {
      if (s.t === 'de' && !B.heroes.some(x => !x.alive)) return G.sys('Ninguém caído para reviver.');
      B.pending = { kind: 'skill', id, t: s.t, name: s.n }; B.mode = 'target'; refresh();
    } else { const u = B.cur; B.waiting = false; useSkill(u, id, null); heroDone(); }
  };
  G.A.bItem = id => {
    if (!can()) return;
    const it = G.IT[id];
    if (it.t === 'de' && !B.heroes.some(x => !x.alive)) return G.sys('Ninguém caído para reviver.');
    if (it.t === 'aa') { const u = B.cur; B.waiting = false; useItem(u, id, null); heroDone(); return; }
    B.pending = { kind: 'item', id, t: it.t, name: it.n }; B.mode = 'target'; refresh();
  };
  G.A.bTarget = uid => {
    if (!can() || B.mode !== 'target') return;
    const t = B.units.find(x => x.uid === uid), p = B.pending;
    if (!t) return;
    const ok = (p.t === 'e' && t.side === 'e' && t.alive) || (p.t === 'a' && t.side === 'h' && t.alive) || (p.t === 'de' && t.side === 'h' && !t.alive);
    if (!ok) return;
    const u = B.cur; B.waiting = false;
    if (p.kind === 'skill') useSkill(u, p.id, t); else useItem(u, p.id, t);
    heroDone();
  };
  G.A.bDefend = () => {
    if (!can()) return;
    const u = B.cur; u.defending = true; u.mp = Math.min(u.mmp, u.mp + u.mmp * 0.1);
    log(`${nm(u)} se defende.`, 'dim'); heroDone();
  };
  G.A.bFlee = () => {
    if (!can() || B.cfg.noFlee) return;
    if (Math.random() < 0.6) {
      B.over = true; log('Fugiu!', 'sys');
      for (const u of B.heroes) { u.st = {}; u.defending = false; }
      G.persist(); B.cfg.onFlee();
    } else { log('Não conseguiu fugir!', 'bad'); heroDone(); }
  };
  G.A.bAuto = () => {
    G.save.opt.auto = !G.save.opt.auto; G.persist();
    if (G.save.opt.auto && can()) { const u = B.cur; B.waiting = false; B.mode = null; G.autoHero(u); heroDone(); }
    else refresh();
  };
  G.A.bSpeed = () => { G.save.opt.speed = (G.save.opt.speed % 3) + 1; G.persist(); refresh(); };
  G.after.battle = () => refresh();
})();
