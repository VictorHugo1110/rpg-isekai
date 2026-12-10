'use strict';
/* ==========================================================
   MUNDO — Introdução, Cidadela, Torre do Eclipse e Fendas
   ========================================================== */
(function () {
  /* ================= INTRODUÇÃO ================= */
  G.SCR.intro = () => `<section class="intro">
    <div class="moon"></div>
    <div class="intro-box">
      <h1>${G.TITLE}</h1>
      <p>Num instante você estava atravessando a rua. No outro, acordou sob uma lua vermelha, num mundo onde torres rasgam o céu e fendas vomitam monstros.</p>
      <div class="syswin">
        <b>[ Sistema ]</b>
        <p>Você foi escolhido como <i>Jogador</i>.</p>
        <p>Recompensa inicial: <b>5 Selos de Invocação</b>.</p>
        <p>Objetivo: conquistar a Torre do Eclipse e fechar as Fendas.</p>
      </div>
      <form id="introForm" class="row wrap">
        <label class="sr" for="pname">Seu nome</label>
        <input id="pname" maxlength="18" placeholder="Seu nome" autocomplete="off" required>
        <button class="btn red big" type="submit">Despertar</button>
      </form>
    </div>
  </section>`;
  G.after.intro = () => {
    const f = G.$('#introForm');
    f.addEventListener('submit', e => {
      e.preventDefault();
      G.save.name = G.$('#pname').value.trim() || 'Viajante';
      G.save.intro = true; G.persist();
      G.go('gacha');
      G.sys('Bem-vindo, ' + G.save.name + '. Use seus 5 selos no Altar do Destino.');
    });
    G.$('#pname').focus();
  };

  /* ================= CIDADELA ================= */
  const SCENE = `<svg class="scene" viewBox="0 0 1200 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140818"/><stop offset=".6" stop-color="#3a0f24"/><stop offset="1" stop-color="#6a1a2a"/></linearGradient>
      <radialGradient id="mn"><stop offset="0" stop-color="#ffe3d0"/><stop offset=".55" stop-color="#ff9a8a"/><stop offset="1" stop-color="#c0283c" stop-opacity="0"/></radialGradient>
      <linearGradient id="tw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1a0d22"/><stop offset=".5" stop-color="#2e1838"/><stop offset="1" stop-color="#140a1a"/></linearGradient>
    </defs>
    <rect width="1200" height="420" fill="url(#sky)"/>
    <circle cx="900" cy="120" r="150" fill="url(#mn)" opacity=".55"/>
    <circle cx="900" cy="120" r="70" fill="#ffd9c4"/>
    <circle cx="880" cy="105" r="12" fill="#f2bfa8"/><circle cx="925" cy="140" r="8" fill="#f2bfa8"/>
    <g fill="#ffffff" opacity=".7">${Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 137) % 1200}" cy="${(i * 71) % 220}" r="${i % 3 ? 1 : 1.6}"/>`).join('')}</g>
    <path d="M0 300 L120 220 L220 270 L340 190 L470 280 L600 230 L760 300 L900 240 L1050 290 L1200 230 L1200 420 L0 420Z" fill="#250c20"/>
    <!-- Torre do Eclipse -->
    <g>
      <rect x="560" y="30" width="70" height="320" fill="url(#tw)"/>
      <path d="M548 30 L595 -10 L642 30Z" fill="#1a0d22"/>
      <rect x="548" y="28" width="94" height="10" fill="#3a1f44"/>
      ${[70, 120, 170, 220, 270].map(y => `<rect x="586" y="${y}" width="18" height="26" rx="9" fill="#ffb347" opacity=".85"/><rect x="552" y="${y - 12}" width="86" height="5" fill="#3a1f44"/>`).join('')}
      <circle cx="595" cy="10" r="6" fill="#ff4d6d"><animate attributeName="opacity" values="1;.3;1" dur="3s" repeatCount="indefinite"/></circle>
    </g>
    <!-- Castelo -->
    <g fill="#12070f">
      <rect x="140" y="230" width="260" height="120"/>
      <rect x="160" y="170" width="40" height="90"/><path d="M152 170 L180 120 L208 170Z"/>
      <rect x="250" y="150" width="50" height="110"/><path d="M240 150 L275 90 L310 150Z"/>
      <rect x="340" y="185" width="40" height="80"/><path d="M332 185 L360 140 L388 185Z"/>
      <rect x="860" y="250" width="220" height="100"/>
      <rect x="880" y="200" width="36" height="60"/><path d="M872 200 L898 160 L924 200Z"/>
      <rect x="1010" y="190" width="40" height="70"/><path d="M1002 190 L1030 145 L1058 190Z"/>
    </g>
    <g fill="#ffb347" opacity=".8">
      <rect x="268" y="190" width="10" height="16" rx="5"/><rect x="176" y="200" width="8" height="12" rx="4"/><rect x="895" y="220" width="8" height="12" rx="4"/>
      <rect x="1026" y="215" width="8" height="12" rx="4"/><rect x="300" y="270" width="10" height="14"/><rect x="960" y="280" width="10" height="14"/>
    </g>
    <path d="M0 350 Q300 320 600 345 T1200 340 L1200 420 L0 420Z" fill="#0d0509"/>
    <g fill="#0d0509">${[60, 420, 760, 1150].map(x => `<path d="M${x} 352 l-14 -60 l6 0 l-10 -40 l6 0 l-8 -30 l20 0 l-8 30 l6 0 l-10 40 l6 0Z" transform="translate(${x * 0.02},0)"/>`).join('')}</g>
    <g fill="#2a0a14" opacity=".9"><path d="M700 80 q10 -8 20 0 q10 -8 20 0 q-10 2 -20 8 q-10 -6 -20 -8Z"/><path d="M380 60 q8 -6 16 0 q8 -6 16 0 q-8 2 -16 6 q-8 -4 -16 -6Z"/></g>
  </svg>`;

  function nextGoal() {
    const s = G.save;
    if (!Object.keys(s.heroes).length) return 'Use seus selos no Altar do Destino.';
    if (!s.party.length) return 'Monte seu grupo no Quartel.';
    const d = G.DG.find(x => !(s.dung[x.id] && s.dung[x.id].clears));
    if (d && G.dgUnlocked(d)) return `Feche a fenda: ${d.n} (nível ${d.lv[0]}–${d.bossLv}).`;
    return `Alcance o andar ${Math.min(G.TOWER_MAX, (Math.floor(s.tower.best / 10) + 1) * 10)} da Torre do Eclipse.`;
  }
  G.SCR.town = () => {
    const s = G.save, owned = Object.keys(s.heroes).length;
    const cleared = G.DG.filter(d => s.dung[d.id] && s.dung[d.id].clears).length;
    const card = (a, t, d, meta, cls = '') => `<button class="mcard ${cls}" data-a="go" data-v="${a}"><b>${t}</b><p>${d}</p><span>${meta}</span></button>`;
    return `<section class="town">
      <div class="hero-scene">${SCENE}
        <div class="scene-text"><h1>Cidadela de Grimvale</h1><p>Última cidade antes das Torres. ${G.esc(s.name)}, Caçador Rank ${G.RANKS[s.rankIdx].r}.</p></div>
      </div>
      <div class="band">
        <div class="goal"><b>[ Missão do Sistema ]</b> ${nextGoal()}</div>
        <div class="menu">
          ${card('tower', 'Torre do Eclipse', '100 andares. Chefe a cada 5. Selos ao alcançar marcos.', `Melhor andar: ${s.tower.best}`, 'main')}
          ${card('dungeons', 'Fendas', 'Dungeons com salas, escolhas, tesouros e um chefe no fim.', `${cleared}/${G.DG.length} fechadas`, 'main')}
          ${card('gacha', 'Altar do Destino', 'Sorteie novas classes com Selos de Invocação.', `${s.tickets} selos`)}
          ${card('heroes', 'Quartel', 'Grupo, níveis, equipamentos e Despertar de classe.', `${owned}/${Object.keys(G.CL).length} classes`)}
          ${card('market', 'Mercado Noturno', 'Poções, selos, tomos de XP. Venda espólios.', `${G.fmt(s.gold)} ouro`)}
          ${card('options', 'Janela de Status', 'Estatísticas, backup e configurações.', `Rank ${G.RANKS[s.rankIdx].r}`)}
        </div>
      </div>
    </section>`;
  };

  /* ================= CONTROLE DE CORRIDA (run) ================= */
  G.run = null;
  const needParty = () => {
    if (!G.save.party.length) { G.sys('Monte um grupo no Quartel primeiro.'); return false; }
    return true;
  };
  function partyHTML(units) {
    return `<div class="rparty">${units.map(u => `<div class="rp ${u.alive ? '' : 'dead'}"><img src="${u.spr}" alt=""><div><b>${G.esc(u.n)}</b>${G.bar(u.hp, u.mhp, 'hp')}${G.bar(u.mp, u.mmp, 'mp')}</div></div>`).join('')}</div>`;
  }
  function fieldItemsHTML() {
    const s = G.save;
    return `<div class="row wrap fitems">
      <button class="btn sm" data-a="fItem" data-v="pocao" ${s.items.pocao ? '' : 'disabled'}>Poção (${s.items.pocao})</button>
      <button class="btn sm" data-a="fItem" data-v="pocao_g" ${s.items.pocao_g ? '' : 'disabled'}>Poção Grande (${s.items.pocao_g})</button>
      <button class="btn sm" data-a="fItem" data-v="eter" ${s.items.eter ? '' : 'disabled'}>Éter (${s.items.eter})</button>
      <button class="btn sm" data-a="fItem" data-v="pena" ${s.items.pena ? '' : 'disabled'}>Pena da Fênix (${s.items.pena})</button></div>`;
  }
  G.A.fItem = id => {
    const s = G.save, us = G.run && G.run.units; if (!us || !s.items[id]) return;
    const live = us.filter(u => u.alive);
    let t;
    if (id === 'pocao') t = live.sort((a, b) => a.hp / a.mhp - b.hp / b.mhp)[0];
    if (id === 'eter') t = live.sort((a, b) => a.mp / a.mmp - b.mp / b.mmp)[0];
    if (id === 'pena') t = us.find(u => !u.alive);
    if (id !== 'pocao_g' && !t) return G.sys('Ninguém precisa disso agora.');
    s.items[id]--;
    if (id === 'pocao') t.hp = Math.min(t.mhp, t.hp + t.mhp * 0.4);
    if (id === 'pocao_g') live.forEach(u => (u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.35)));
    if (id === 'eter') t.mp = Math.min(t.mmp, t.mp + t.mmp * 0.5);
    if (id === 'pena') { t.alive = true; t.hp = Math.round(t.mhp * 0.5); }
    G.persist(); G.go('run');
  };
  G.A.leaveRun = () => G.confirm('Voltar à Cidadela? O progresso desta incursão termina (os espólios já ganhos ficam com você).', () => { G.run = null; G.go('town'); });

  const pickN = (pool, n) => Array.from({ length: n }, () => G.pick(pool));
  const lose = () => { G.run = null; G.go('town'); };

  /* ================= TORRE DO ECLIPSE ================= */
  G.towerLv = f => 1 + Math.round(f * 0.6);
  function towerEnemies(f) {
    const lv = G.towerLv(f);
    const pool = G.TOWER_POOLS[Math.min(G.TOWER_POOLS.length - 1, Math.floor((f - 1) / 20))];
    if (f % 5 === 0) {
      const boss = G.TOWER_BOSSES[(f / 5 - 1) % G.TOWER_BOSSES.length];
      const list = [G.mkEnemy(boss, lv + 1)];
      if (f >= 20) list.push(G.mkEnemy(G.pick(pool), lv));
      if (f >= 50) list.unshift(G.mkEnemy(G.pick(pool), lv));
      return list;
    }
    const n = f < 3 ? 2 : G.ri(2, 3);
    const list = pickN(pool, n).map(id => G.mkEnemy(id, lv));
    if (f % 3 === 0) list[0] = G.mkEnemy(G.pick(pool), lv, 'elite');
    return list;
  }
  G.SCR.tower = () => {
    const s = G.save, cps = [1];
    for (let c = 11; c <= G.TOWER_MAX; c += 10) if (s.tower.best >= c - 1) cps.push(c);
    return `<section class="band tower-scr">
      <div class="tower-head">
        <div><h1>Torre do Eclipse</h1>
        <p class="lead">Cada andar é uma luta. Sua vida não se recupera entre andares — só nos andares de chefe (30%). Fuja ou volte quando quiser.</p>
        <ul class="facts"><li>Chefe a cada 5 andares</li><li>+1 selo ao vencer um chefe pela 1ª vez</li><li>+2 selos a cada 10 andares inéditos</li><li>Pontos de retorno a cada 10 andares</li></ul></div>
        <div class="tgauge"><span>Melhor andar</span><b>${s.tower.best}</b><i><i style="--p:${(s.tower.best / G.TOWER_MAX) * 100};height:${(s.tower.best / G.TOWER_MAX) * 100}%"></i></i><small>de ${G.TOWER_MAX}</small></div>
      </div>
      <h2>Começar do andar</h2>
      <div class="row wrap">${cps.map(c => `<button class="btn ${c === cps[cps.length - 1] ? 'red' : ''}" data-a="towerStart" data-v="${c}">Andar ${c}<small>Nível ${G.towerLv(c)}</small></button>`).join('')}</div>
      <p class="small">Grupo atual: ${s.party.map(k => G.esc(G.heroName(s.heroes[k])) + ' Nv ' + s.heroes[k].lvl).join(' · ') || 'nenhum'}</p>
    </section>`;
  };
  G.A.towerStart = f => {
    if (!needParty()) return;
    G.run = { type: 'tw', floor: +f, units: G.partyUnits() };
    towerBattle();
  };
  function towerBattle() {
    const r = G.run, f = r.floor;
    G.startBattle({
      title: `Torre — Andar ${f}`, bg: f % 5 === 0 ? 'tower-boss' : 'tower', heroes: r.units, enemies: towerEnemies(f), noFlee: f % 5 === 0,
      onWinExtra: () => {
        const s = G.save, out = [];
        if (f > s.tower.best) {
          s.tower.best = f;
          if (f % 10 === 0) { s.tickets += 2; out.push(`Marco do andar ${f}: +2 Selos`); }
          else if (f % 5 === 0) { s.tickets += 1; out.push(`Chefe do andar ${f} derrotado pela 1ª vez: +1 Selo`); }
          const g = 15 * f; s.gold += g; out.push(`Andar inédito: +${g} ouro`);
        }
        if (f % 5 === 0) r.units.forEach(u => { if (u.alive) { u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.3); u.mp = Math.min(u.mmp, u.mp + u.mmp * 0.3); } });
        G.persist();
        return out.length ? '<ul class="lvups">' + out.map(m => `<li>${m}</li>`).join('') + '</ul>' : '';
      },
      onWin: () => { r.floor++; if (r.floor > G.TOWER_MAX) { G.run = null; G.sys('Você conquistou a Torre do Eclipse!', 'big'); G.go('tower'); } else G.go('run'); },
      onLose: lose,
      onFlee: () => { G.run = null; G.go('tower'); },
    });
  }
  G.A.towerNext = () => towerBattle();

  /* ================= FENDAS (dungeons) ================= */
  G.dgUnlocked = d => { const i = G.DG.indexOf(d); return i === 0 || !!(G.save.dung[G.DG[i - 1].id] && G.save.dung[G.DG[i - 1].id].clears); };
  G.SCR.dungeons = () => {
    const s = G.save;
    return `<section class="band">
      <h1>Fendas</h1>
      <p class="lead">Portais que se abrem pelo mundo. Escolha portas, colete espólios e derrote o chefe para fechar a fenda. A vida não se recupera entre salas — procure fontes.</p>
      <div class="dlist">${G.DG.map(d => {
        const ok = G.dgUnlocked(d), cl = (s.dung[d.id] && s.dung[d.id].clears) || 0;
        return `<div class="dcard bg-${d.bg} ${ok ? '' : 'locked'}">
          <div class="drank">${d.rank}</div>
          <div class="dinfo"><h3>${d.n}</h3><p>${d.d}</p>
          <small>Nível ${d.lv[0]}–${d.bossLv} · ${d.rooms} salas · Chefe: ${G.EN[d.boss].n} · ${cl ? `fechada ${cl}×` : '1ª vez: +2 selos'}</small></div>
          <div class="dside"><img src="${G.enemySprite(d.boss)}" alt="">
          ${ok ? `<button class="btn red" data-a="enterDg" data-v="${d.id}">Entrar</button>` : '<span class="lock">Feche a fenda anterior</span>'}</div>
        </div>`;
      }).join('')}</div>
    </section>`;
  };
  const DOORS = {
    batalha: { n: 'Batalha', d: 'Monstros comuns.', w: 44 },
    elite: { n: 'Elite', d: 'Inimigo forte. Melhores espólios.', w: 16 },
    tesouro: { n: 'Tesouro', d: 'Um baú… provavelmente.', w: 16 },
    fonte: { n: 'Fonte Sagrada', d: 'Recupera vida e MP.', w: 14 },
    mercador: { n: 'Mercador Perdido', d: 'Compre suprimentos.', w: 10 },
  };
  function genDoors(d, step) {
    if (step >= d.rooms - 1) return ['boss'];
    const n = G.ri(2, 3), out = [];
    while (out.length < n) {
      let x = Math.random() * 100, t = 'batalha';
      for (const k in DOORS) { if (x < DOORS[k].w) { t = k; break; } x -= DOORS[k].w; }
      if (!out.includes(t) || t === 'batalha') out.push(t);
    }
    return out;
  }
  const dgLv = (d, step) => Math.round(d.lv[0] + ((d.lv[1] - d.lv[0]) * step) / Math.max(1, d.rooms - 2));
  G.A.enterDg = id => {
    if (!needParty()) return;
    const d = G.DG.find(x => x.id === id);
    G.run = { type: 'dg', id, step: 0, units: G.partyUnits(), doors: genDoors(d, 0), msg: '' };
    G.go('run');
  };
  function advance(msg = '') {
    const r = G.run, d = G.DG.find(x => x.id === r.id);
    r.step++; r.doors = genDoors(d, r.step); r.msg = msg;
    G.go('run');
  }
  function dgBattle(enemies, kind) {
    const r = G.run, d = G.DG.find(x => x.id === r.id);
    G.startBattle({
      title: `${d.n} — ${kind === 'boss' ? 'Chefe' : 'Sala ' + (r.step + 1)}`, bg: d.bg, heroes: r.units, enemies, noFlee: kind === 'boss',
      onWin: () => (kind === 'boss' ? clearDg(d) : advance()),
      onLose: lose,
      onFlee: () => advance('Vocês fugiram e encontraram outro corredor.'),
    });
  }
  G.A.door = i => {
    const r = G.run, d = G.DG.find(x => x.id === r.id), t = r.doors[+i], lv = dgLv(d, r.step), s = G.save;
    if (t === 'batalha') return dgBattle(pickN(d.pool, r.step === 0 ? 2 : G.ri(2, 3)).map(id => G.mkEnemy(id, lv)), t);
    if (t === 'elite') { const l = [G.mkEnemy(G.pick(d.pool), lv + 1, 'elite')]; if (Math.random() < 0.5) l.push(G.mkEnemy(G.pick(d.pool), lv)); return dgBattle(l, t); }
    if (t === 'boss') {
      const l = [G.mkEnemy(d.boss, d.bossLv)];
      if (G.DG.indexOf(d) >= 2) { l.unshift(G.mkEnemy(G.pick(d.pool), d.lv[1])); l.push(G.mkEnemy(G.pick(d.pool), d.lv[1])); }
      return dgBattle(l, t);
    }
    if (t === 'tesouro') {
      if (Math.random() < 0.2) { G.sys('O baú abriu a boca. É um MÍMICO!'); return dgBattle([G.mkEnemy('mimico', lv + 1)], 'elite'); }
      const g = Math.round((20 + lv * 8) * G.rnd(0.8, 1.4)); s.gold += g;
      let m = `Baú aberto: +${g} ouro`;
      if (Math.random() < 0.6) { const it = G.makeItem(lv, 4); m += ` e ${G.RAR[it.r].n}: ${it.n}`; }
      if (Math.random() < 0.15) { s.items.pocao++; m += ' e uma Poção'; }
      G.persist(); return advance(m + '.');
    }
    if (t === 'fonte') {
      r.units.forEach(u => { if (!u.alive) { u.alive = true; u.hp = Math.round(u.mhp * 0.25); } else { u.hp = Math.min(u.mhp, u.hp + u.mhp * 0.4); } u.mp = Math.min(u.mmp, u.mp + u.mmp * 0.4); });
      return advance('A Fonte Sagrada restaurou o grupo.');
    }
    if (t === 'mercador') return merchant();
  };
  function merchant() {
    const s = G.save;
    G.modal(`<h3>Mercador Perdido</h3><p>"Preços de masmorra, amigo. Sem choro."</p>
      <div class="ilist">${Object.keys(G.IT).map(k => { const p = Math.round(G.IT[k].p * 1.2); return `<div class="irow"><b>${G.IT[k].n}</b> <small>${G.IT[k].d} · você tem ${s.items[k]}</small><button class="btn sm" data-a="mBuy" data-v="${k}" ${s.gold < p ? 'disabled' : ''}>${p} ouro</button></div>`; }).join('')}</div>
      <p class="small">Ouro: ${G.fmt(s.gold)}</p>
      <div class="row end"><button class="btn red" data-a="mLeave">Seguir em frente</button></div>`);
  }
  G.A.mBuy = k => { const s = G.save, p = Math.round(G.IT[k].p * 1.2); if (s.gold < p) return; s.gold -= p; s.items[k]++; G.persist(); G.renderHud(); merchant(); };
  G.A.mLeave = () => { G.closeModal(); advance('O mercador desaparece na escuridão.'); };
  function clearDg(d) {
    const s = G.save;
    const rec = s.dung[d.id] || (s.dung[d.id] = { clears: 0 });
    rec.clears++;
    const bonus = 100 * (G.DG.indexOf(d) + 1);
    s.gold += bonus;
    let extra = '';
    if (rec.clears === 1) { s.tickets += 2; extra = '<li>Primeira vez: +2 Selos de Invocação</li>'; }
    G.persist(); G.run = null;
    G.modal(`<h3 class="win">Fenda fechada</h3><p>${d.n} desmorona atrás de vocês.</p><ul class="lvups"><li>Bônus de conclusão: +${bonus} ouro</li>${extra}</ul>
      <div class="row end"><button class="btn red" data-a="dgDone">Voltar à Cidadela</button></div>`);
    G.sys(`Fenda ${d.rank} fechada!`, 'big');
  }
  G.A.dgDone = () => { G.closeModal(); G.go('dungeons'); };

  /* ================= TELA ENTRE COMBATES ================= */
  G.SCR.run = () => {
    const r = G.run;
    if (!r) return G.SCR.town();
    if (r.type === 'tw') {
      const f = r.floor, boss = f % 5 === 0;
      return `<section class="band run tower-scr">
        <h1>Torre do Eclipse — Andar ${f}</h1>
        <p class="lead">${boss ? 'Uma presença esmagadora aguarda neste andar. <b>Andar de chefe</b> — não há fuga.' : `Inimigos de nível ${G.towerLv(f)}. A escada continua subindo na escuridão.`}</p>
        ${partyHTML(r.units)}${fieldItemsHTML()}
        <div class="row wrap"><button class="btn red big" data-a="towerNext">Subir para o andar ${f}</button><button class="btn ghost" data-a="leaveRun">Voltar à Cidadela</button></div>
      </section>`;
    }
    const d = G.DG.find(x => x.id === r.id);
    return `<section class="band run bg-${d.bg}">
      <h1>${d.n}</h1>
      <div class="prog">${Array.from({ length: d.rooms }, (_, i) => `<i class="${i < r.step ? 'done' : i === r.step ? 'now' : ''} ${i === d.rooms - 1 ? 'b' : ''}"></i>`).join('')}</div>
      ${r.msg ? `<p class="rmsg">${G.esc(r.msg)}</p>` : ''}
      ${partyHTML(r.units)}${fieldItemsHTML()}
      <h2>${r.doors[0] === 'boss' ? 'A porta do chefe' : 'Escolha uma porta'}</h2>
      <div class="doors">${r.doors.map((t, i) => t === 'boss'
        ? `<button class="door boss" data-a="door" data-v="${i}"><span class="arch"></span><b>${G.EN[d.boss].n}</b><small>Chefe · Nível ${d.bossLv}</small></button>`
        : `<button class="door d-${t}" data-a="door" data-v="${i}"><span class="arch"></span><b>${DOORS[t].n}</b><small>${DOORS[t].d}</small></button>`).join('')}</div>
      <div class="row"><button class="btn ghost" data-a="leaveRun">Abandonar fenda</button></div>
    </section>`;
  };
})();
