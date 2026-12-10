'use strict';
/* ==========================================================
   TELAS — Altar (sorteio de classes), Quartel (heróis),
   Mercado e Sistema (opções)
   ========================================================== */
(function () {
  /* ================= ALTAR DO DESTINO (gacha) ================= */
  G.pullOne = forceB => {
    const s = G.save;
    s.pulls++; s.pityA++; s.pityS++;
    let r;
    if (s.pityS >= 60) r = Math.random() < 0.1 ? 'SS' : 'S';
    else {
      let x = Math.random() * 100;
      r = 'C';
      for (const k of ['SS', 'S', 'A', 'B']) { if (x < G.RAR[k].rate) { r = k; break; } x -= G.RAR[k].rate; }
    }
    if (s.pityA >= 10 && (r === 'C' || r === 'B')) r = 'A';
    if (forceB && r === 'C') r = 'B';
    if (r !== 'C' && r !== 'B') s.pityA = 0;
    if (r === 'S' || r === 'SS') s.pityS = 0;
    const cls = G.pick(Object.keys(G.CL).filter(k => G.CL[k].r === r));
    let res;
    if (!s.heroes[cls]) {
      s.heroes[cls] = G.newHero(cls); res = 'new';
      if (s.party.length < 3) s.party.push(cls);
    } else if (s.heroes[cls].stars < 5) { s.heroes[cls].stars++; res = 'star'; }
    else { s.gold += G.RAR[r].gold; res = 'gold'; }
    return { cls, r, res };
  };
  G.A.pull = v => {
    const n = +v, s = G.save;
    if (s.tickets < n) return G.sys('Selos insuficientes. Compre no Mercado ou suba na Torre.');
    s.tickets -= n;
    const out = [];
    let gotB = false;
    for (let i = 0; i < n; i++) {
      const force = s.firstPull && i === n - 1 && !gotB;
      const r = G.pullOne(force);
      if (r.r !== 'C') gotB = true;
      out.push(r);
    }
    s.firstPull = false;
    G.persist();
    G.lastPull = out;
    G.go('gacha');
    const best = out.reduce((a, b) => (G.RAR_ORDER.indexOf(b.r) > G.RAR_ORDER.indexOf(a.r) ? b : a));
    if (best.r === 'S' || best.r === 'SS') G.sys(`[${best.r}] ${G.CL[best.cls].n} respondeu ao chamado!`, 'big');
  };
  G.SCR.gacha = () => {
    const s = G.save, res = G.lastPull;
    const pullBtn = n => `<button class="btn ${n > 1 ? 'red' : ''} big" data-a="pull" data-v="${n}" ${s.tickets < n ? 'disabled' : ''}>Invocar ×${n}<small>${n} selo${n > 1 ? 's' : ''}</small></button>`;
    return `<section class="band altar">
      <div class="altar-head">
        <div>
          <h1>Altar do Destino</h1>
          <p class="lead">Ofereça Selos de Invocação e o Sistema sorteia uma classe para você. Classes repetidas ganham estrelas (até 5★, +8% de atributos cada).</p>
          <div class="row wrap">${pullBtn(1)}${pullBtn(5)}${pullBtn(10)}</div>
          <p class="small">Você tem <b>${s.tickets}</b> selos · Épico garantido em ${Math.max(0, 10 - s.pityA)} invocações · Lendário garantido em ${Math.max(0, 60 - s.pityS)}</p>
        </div>
        <div class="rates">${G.RAR_ORDER.slice().reverse().map(r => `<div><span class="rar r-${r}">${r}</span> ${G.RAR[r].n}<b>${G.RAR[r].rate}%</b></div>`).join('')}</div>
      </div>
      ${res ? `<div class="pulls">${res.map((p, i) => {
        const c = G.CL[p.cls];
        return `<div class="pcard r-${p.r}" style="--d:${i * 0.12}s">
          <img src="${G.heroSprite(p.cls)}" alt=""><b>${c.n}</b>${G.rarTag(p.r)}
          <small>${p.res === 'new' ? 'NOVA CLASSE' : p.res === 'star' ? '+1 estrela' : '+' + G.RAR[p.r].gold + ' ouro'}</small></div>`;
      }).join('')}</div>` : ''}
      <div class="row end"><button class="btn" data-a="go" data-v="heroes">Ir ao Quartel</button><button class="btn ghost" data-a="go" data-v="town">Cidadela</button></div>
    </section>`;
  };

  /* ================= QUARTEL (heróis) ================= */
  G.sel = null;
  G.SCR.heroes = () => {
    const s = G.save, owned = Object.keys(s.heroes);
    if (!G.sel || !s.heroes[G.sel]) G.sel = s.party[0] || owned[0] || null;
    const order = Object.keys(G.CL);
    const sorted = owned.sort((a, b) => G.RAR_ORDER.indexOf(G.CL[b].r) - G.RAR_ORDER.indexOf(G.CL[a].r) || s.heroes[b].lvl - s.heroes[a].lvl);
    const slot = i => {
      const k = s.party[i];
      if (!k) return `<div class="pslot empty">Vazio</div>`;
      const h = s.heroes[k];
      return `<button class="pslot" data-a="selHero" data-v="${k}"><img src="${G.heroSprite(k)}" alt=""><b>${G.esc(G.heroName(h))}</b><small>Nv ${h.lvl}</small></button>`;
    };
    return `<section class="band">
      <h1>Quartel</h1>
      <div class="party-bar"><span class="lbl">Grupo</span>${[0, 1, 2].map(slot).join('')}</div>
      <div class="barracks">
        <div class="hgrid">${sorted.map(k => {
          const h = s.heroes[k], c = G.CL[k];
          return `<button class="hcard r-${c.r} ${G.sel === k ? 'sel' : ''} ${s.party.includes(k) ? 'inp' : ''}" data-a="selHero" data-v="${k}">
            <img src="${G.heroSprite(k)}" alt=""><b>${G.esc(G.heroName(h))}</b>
            <span>${G.rarTag(c.r)} Nv ${h.lvl}</span>${G.stars(h.stars)}</button>`;
        }).join('') || '<p>Nenhum herói ainda. Vá ao Altar.</p>'}</div>
        <div class="hdetail">${G.sel ? detail(G.sel) : ''}</div>
      </div>
      <h2>Grimório de classes <small>${owned.length}/${order.length}</small></h2>
      <div class="codex">${order.map(k => `<div class="cx ${s.heroes[k] ? '' : 'locked'}" title="${s.heroes[k] ? G.CL[k].n : '???'}"><img src="${G.heroSprite(k)}" alt=""><span class="rar r-${G.CL[k].r}">${G.CL[k].r}</span></div>`).join('')}</div>
    </section>`;
  };
  function detail(k) {
    const s = G.save, h = s.heroes[k], c = G.CL[k], st = G.heroStats(h);
    const inParty = s.party.includes(k);
    const sk = c.sk.map((id, i) => ({ id, lv: G.SK_LV[i] })).concat([{ id: c.evo.sk, lv: G.EVO_LV, evo: 1 }]);
    const unlocked = x => (x.evo ? h.evo : h.lvl >= x.lv);
    const slots = ['arma', 'armadura', 'reliquia'].map(sl => {
      const it = h.eq[sl] && G.itemById(h.eq[sl]);
      return `<button class="eqs" data-a="eqPick" data-v="${sl}"><span class="lbl">${G.EQ[sl].n}</span>${it ? `${G.rarTag(it.r)} ${G.esc(it.n)}<small>${G.itemStatText(it)}</small>` : '<i>vazio</i>'}</button>`;
    }).join('');
    const canEvo = !h.evo && h.lvl >= G.EVO_LV;
    return `<div class="dhead"><img src="${G.heroSprite(k)}" alt="">
        <div><h2>${G.esc(G.heroName(h))}</h2><p>${G.rarTag(c.r)} ${G.stars(h.stars)} ${h.evo ? '<span class="tag">Despertado</span>' : ''}</p>
        <p class="small">${c.role}</p>
        <p>Nível <b>${h.lvl}</b>${h.lvl < G.MAX_LV ? ` · ${h.xp}/${G.xpNext(h.lvl)} XP` : ' (máx.)'}</p>
        ${h.lvl < G.MAX_LV ? `<div class="bar xp"><i style="width:${(h.xp / G.xpNext(h.lvl)) * 100}%"></i></div>` : ''}</div></div>
      ${c.passive ? `<p class="passive"><b>Passiva:</b> ${c.passive}</p>` : ''}
      <div class="stgrid">${Object.keys(G.STL).map(x => `<div><span>${G.STL[x]}</span><b>${st[x]}${x === 'crit' ? '%' : ''}</b></div>`).join('')}<div><span>Poder</span><b>${G.power(h)}</b></div></div>
      <h3>Habilidades</h3>
      <ul class="sklist">${sk.map(x => { const d = G.SK[x.id]; return `<li class="${unlocked(x) ? '' : 'lk'}"><b>${d.n}</b> <small>${d.mp} MP</small>${unlocked(x) ? '' : `<em>${x.evo ? 'Despertar' : 'Nv ' + x.lv}</em>`}<p>${d.d}</p></li>`; }).join('')}</ul>
      <h3>Equipamento</h3><div class="eqgrid">${slots}</div>
      <div class="row wrap">
        <button class="btn ${inParty ? 'ghost' : 'red'}" data-a="toggleParty" data-v="${k}">${inParty ? 'Tirar do grupo' : 'Pôr no grupo'}</button>
        <button class="btn" data-a="useTome" data-v="${k}" ${s.tomes > 0 && h.lvl < G.MAX_LV ? '' : 'disabled'}>Usar Tomo de XP (${s.tomes})</button>
        ${!h.evo ? `<button class="btn gold" data-a="evolve" data-v="${k}" ${canEvo ? '' : 'disabled'}>Despertar → ${c.evo.n}<small>Nv ${G.EVO_LV} · ${G.EVO_COST} ouro</small></button>` : ''}
      </div>`;
  }
  G.A.selHero = k => { G.sel = k; G.go('heroes'); };
  G.A.toggleParty = k => {
    const p = G.save.party;
    if (p.includes(k)) p.splice(p.indexOf(k), 1);
    else if (p.length >= 3) return G.sys('O grupo já tem 3 heróis. Tire alguém primeiro.');
    else p.push(k);
    G.persist(); G.go('heroes');
  };
  G.A.useTome = k => {
    const s = G.save, h = s.heroes[k];
    if (s.tomes <= 0) return;
    s.tomes--;
    const msgs = G.giveXp(h, G.xpNext(h.lvl) * 0.6);
    G.persist(); G.go('heroes');
    msgs.forEach(m => G.sys(m));
  };
  G.A.evolve = k => {
    const s = G.save, h = s.heroes[k], c = G.CL[k];
    if (h.evo || h.lvl < G.EVO_LV) return;
    if (s.gold < G.EVO_COST) return G.sys(`Precisa de ${G.EVO_COST} ouro para despertar.`);
    G.confirm(`Despertar <b>${c.n}</b> em <b>${c.evo.n}</b> por ${G.EVO_COST} ouro? Atributos +25% e nova habilidade: <b>${G.SK[c.evo.sk].n}</b>.`, () => {
      s.gold -= G.EVO_COST; h.evo = true; G.persist(); G.go('heroes');
      G.sys(`${c.n} despertou como ${c.evo.n}!`, 'big');
    });
  };
  G.A.eqPick = slot => {
    const s = G.save, h = s.heroes[G.sel];
    const items = s.inv.filter(i => i.slot === slot).sort((a, b) => G.RAR_ORDER.indexOf(b.r) - G.RAR_ORDER.indexOf(a.r) || b.lv - a.lv);
    G.modal(`<h3>${G.EQ[slot].n} — ${G.esc(G.heroName(h))}</h3>
      <div class="ilist">${h.eq[slot] ? `<button class="btn ghost" data-a="eqSet" data-v="${slot}:0">Remover equipamento</button>` : ''}
      ${items.map(it => {
        const ow = G.itemOwner(it.id);
        return `<button class="irow ${h.eq[slot] === it.id ? 'on' : ''}" data-a="eqSet" data-v="${slot}:${it.id}">${G.rarTag(it.r)} <b>${G.esc(it.n)}</b> <small>Nv ${it.lv} · ${G.itemStatText(it)}${ow && ow !== h ? ' · com ' + G.esc(G.heroName(ow)) : ''}</small></button>`;
      }).join('') || '<p>Nenhum item deste tipo. Explore dungeons e a Torre.</p>'}</div>
      <div class="row end"><button class="btn" data-a="closeModal">Fechar</button></div>`);
  };
  G.A.eqSet = v => {
    const [slot, idStr] = v.split(':'), id = +idStr, h = G.save.heroes[G.sel];
    if (id) { const ow = G.itemOwner(id); if (ow) for (const sl in ow.eq) if (ow.eq[sl] === id) ow.eq[sl] = null; }
    h.eq[slot] = id || null;
    G.persist(); G.closeModal(); G.go('heroes');
  };

  /* ================= MERCADO ================= */
  G.SCR.market = () => {
    const s = G.save;
    const free = s.inv.filter(i => !G.itemOwner(i.id)).sort((a, b) => G.RAR_ORDER.indexOf(b.r) - G.RAR_ORDER.indexOf(a.r));
    return `<section class="band">
      <h1>Mercado Noturno</h1>
      <p class="lead">Um mercador encapuzado que só abre depois da meia-noite. Não pergunte de onde vêm as mercadorias.</p>
      <div class="shop">
        <div class="sitem feat"><b>Selo de Invocação</b><p>Uma invocação no Altar do Destino.</p><span>Você tem ${s.tickets}</span>
          <div class="row"><button class="btn red" data-a="buy" data-v="ticket:1">${G.SHOP.ticket} ouro</button><button class="btn" data-a="buy" data-v="ticket:5">×5 · ${G.SHOP.ticket * 5}</button></div></div>
        <div class="sitem"><b>Tomo de Experiência</b><p>Dá 60% do XP do próximo nível a um herói (use no Quartel). Ótimo para treinar reservas.</p><span>Você tem ${s.tomes}</span>
          <div class="row"><button class="btn" data-a="buy" data-v="tome:1">${G.SHOP.tome} ouro</button></div></div>
        ${Object.keys(G.IT).map(k => `<div class="sitem"><b>${G.IT[k].n}</b><p>${G.IT[k].d}</p><span>Você tem ${s.items[k] || 0}</span>
          <div class="row"><button class="btn" data-a="buy" data-v="${k}:1">${G.IT[k].p} ouro</button><button class="btn" data-a="buy" data-v="${k}:5">×5 · ${G.IT[k].p * 5}</button></div></div>`).join('')}
      </div>
      <h2>Vender equipamentos <small>${free.length} livres</small></h2>
      <div class="row wrap"><button class="btn" data-a="sellBulk" data-v="C">Vender todos Comuns</button><button class="btn" data-a="sellBulk" data-v="B">Vender todos Raros</button></div>
      <div class="ilist">${free.map(it => `<div class="irow">${G.rarTag(it.r)} <b>${G.esc(it.n)}</b> <small>${G.EQ[it.slot].n} · Nv ${it.lv} · ${G.itemStatText(it)}</small><button class="btn sm" data-a="sell" data-v="${it.id}">${G.itemValue(it)} ouro</button></div>`).join('') || '<p class="small">Nada para vender. Itens equipados não aparecem aqui.</p>'}</div>
    </section>`;
  };
  G.A.buy = v => {
    const [k, q] = v.split(':'), n = +q, s = G.save;
    const price = (k === 'ticket' ? G.SHOP.ticket : k === 'tome' ? G.SHOP.tome : G.IT[k].p) * n;
    if (s.gold < price) return G.sys('Ouro insuficiente.');
    s.gold -= price;
    if (k === 'ticket') s.tickets += n; else if (k === 'tome') s.tomes += n; else s.items[k] = (s.items[k] || 0) + n;
    G.persist(); G.go('market');
  };
  G.A.sell = id => {
    const s = G.save, it = G.itemById(+id);
    if (!it || G.itemOwner(it.id)) return;
    s.gold += G.itemValue(it); s.inv = s.inv.filter(i => i !== it);
    G.persist(); G.go('market');
  };
  G.A.sellBulk = r => {
    const s = G.save;
    const list = s.inv.filter(i => i.r === r && !G.itemOwner(i.id));
    if (!list.length) return G.sys('Nenhum item dessa raridade para vender.');
    const total = list.reduce((a, i) => a + G.itemValue(i), 0);
    G.confirm(`Vender ${list.length} itens ${G.RAR[r].n.toLowerCase()}s por ${G.fmt(total)} ouro?`, () => {
      s.gold += total; s.inv = s.inv.filter(i => !list.includes(i)); G.persist(); G.go('market');
    });
  };

  /* ================= SISTEMA (opções) ================= */
  G.SCR.options = () => {
    const s = G.save;
    return `<section class="band narrow">
      <h1>Janela de Status</h1>
      <div class="statusw">
        <div><span>Nome</span><b>${G.esc(s.name)}</b></div>
        <div><span>Rank</span><b>${G.RANKS[s.rankIdx].r}</b></div>
        <div><span>XP de Caçador</span><b>${G.fmt(s.xpConta)}</b></div>
        <div><span>Torre — melhor andar</span><b>${s.tower.best}</b></div>
        <div><span>Inimigos derrotados</span><b>${G.fmt(s.stats.kills)}</b></div>
        <div><span>Chefes derrotados</span><b>${s.stats.bosses}</b></div>
        <div><span>Invocações</span><b>${s.pulls}</b></div>
        <div><span>Classes</span><b>${Object.keys(s.heroes).length}/${Object.keys(G.CL).length}</b></div>
      </div>
      <h2>Backup do progresso</h2>
      <p class="small">O jogo salva automaticamente neste navegador. Para levar o save a outro lugar, copie o código abaixo e cole em "Importar".</p>
      <textarea id="saveCode" rows="4" readonly>${btoa(unescape(encodeURIComponent(JSON.stringify(s))))}</textarea>
      <div class="row wrap"><button class="btn" data-a="copySave">Copiar código</button></div>
      <textarea id="importCode" rows="3" placeholder="Cole um código de save aqui"></textarea>
      <div class="row wrap"><button class="btn" data-a="importSave">Importar</button><button class="btn ghost danger" data-a="resetSave">Apagar progresso</button></div>
    </section>`;
  };
  G.A.copySave = () => {
    const t = G.$('#saveCode');
    navigator.clipboard.writeText(t.value).then(() => G.sys('Código copiado.'), () => { t.select(); G.sys('Selecione e copie manualmente.'); });
  };
  G.A.importSave = () => {
    try {
      const obj = JSON.parse(decodeURIComponent(escape(atob(G.$('#importCode').value.trim()))));
      if (!obj || !obj.heroes) throw 0;
      G.confirm('Substituir o progresso atual pelo save importado?', () => {
        localStorage.setItem(G.SAVE_KEY, JSON.stringify(obj)); G.load(); G.go('town'); G.sys('Save importado.');
      });
    } catch (e) { G.sys('Código inválido.'); }
  };
  G.A.resetSave = () => G.confirm('Apagar TODO o progresso? Não dá para desfazer.', () => {
    try { localStorage.removeItem(G.SAVE_KEY); } catch (e) { /* */ }
    G.save = G.newSave(); G.lastPull = null; G.go('intro');
  });
})();
