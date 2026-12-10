/* ==========================================================
   UI — HUD, números de dano, barras de inimigos, menus,
   diálogos e janelas do Sistema (tudo em DOM sobre o canvas)
   ========================================================== */
import { SK, ST, CL, RAR, RAR_ORDER, IT, SHOP, EQ, MISSIONS, RANKS, TITLE } from './data.js';
import * as S from './state.js';
import * as A_ from './avatar.js';

export const $ = s => document.querySelector(s);
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const fmt = n => Math.round(n).toLocaleString('pt-BR');
const rarTag = r => `<span class="rar r-${r}">${r}</span>`;
const stars = n => '<span class="stars">' + '★'.repeat(n) + '<i>' + '★'.repeat(5 - n) + '</i></span>';

/* ---------- Sistema (toasts) ---------- */
export function sys(msg, kind = '') {
  const el = document.createElement('div');
  el.className = 'sysmsg ' + kind;
  el.innerHTML = `<b>Sistema</b><span>${esc(msg)}</span>`;
  $('#sys').appendChild(el);
  setTimeout(() => el.classList.add('out'), 3400);
  setTimeout(() => el.remove(), 4000);
}

/* ---------- HUD ---------- */
export function renderHud(p, skills, ctx) {
  const s = S.save;
  $('#hpbar i').style.width = (p.hp / p.mhp) * 100 + '%';
  $('#hpbar span').textContent = `${Math.max(0, Math.round(p.hp))} / ${Math.round(p.mhp)}`;
  $('#mpbar i').style.width = (p.mp / p.mmp) * 100 + '%';
  $('#mpbar span').textContent = `${Math.round(p.mp)} / ${Math.round(p.mmp)}`;
  $('#xpbar i').style.width = (s.lvl >= S.MAX_LV ? 100 : (s.xp / S.xpNext(s.lvl)) * 100) + '%';
  $('#plv').textContent = s.lvl;
  $('#pcls').textContent = S.className() + (s.cls ? ' ' + '★'.repeat(s.stars) : '');
  $('#pres').innerHTML = `<b>${fmt(s.gold)}</b> ouro · <b>${s.selos}</b> selos${s.cls === 'monarca' ? ` · <b>${s.army}</b> sombras` : ''} · Rank <b>${RANKS[s.rankIdx].r}</b>`;
  $('#psts').innerHTML = Object.keys(p.st).map(k => `<i style="--c:${ST[k].c}" title="${ST[k].n}">${ST[k].s} ${Math.ceil(p.st[k])}</i>`).join('');
  const slots = $('#skills').children;
  skills.forEach((id, i) => {
    const el = slots[i]; if (!el) return;
    if (!id) { el.className = 'slot lock'; el.querySelector('b').textContent = ''; el.querySelector('em').style.height = '0'; el.title = 'Bloqueada'; return; }
    const sk = SK[id], cd = Math.max(0, p.cds[id] || 0);
    el.className = 'slot' + (p.mp < sk.mp ? ' nomp' : '') + (cd > 0 ? ' cd' : '');
    el.querySelector('b').textContent = cd > 0 ? Math.ceil(cd) : sk.n.split(' ')[0].slice(0, 7);
    el.querySelector('em').style.height = (cd / sk.cd) * 100 + '%';
    el.title = `${sk.n} — ${sk.mp} MP · recarga ${sk.cd}s\n${sk.d || ''}`;
  });
  $('#qpot').textContent = s.items.pocao; $('#qeter').textContent = s.items.eter;
  $('#ctxinfo').textContent = ctx || '';
}

/* ---------- números flutuantes e barras de inimigos ---------- */
const pops = [];
export function pop(ent, text, cls) {
  const el = document.createElement('span');
  el.className = 'pop ' + (cls || '');
  el.textContent = text;
  $('#pops').appendChild(el);
  pops.push({ el, x: ent.pos.x + (Math.random() - 0.5) * 0.6, y: (ent.height || 1.9) + 0.2, z: ent.pos.z, t: 0 });
}
const bars = new Map();
export function updateOverlay(camera, ents, dt, W, H) {
  const v = { x: 0, y: 0, z: 0 };
  const project = (x, y, z) => {
    const p = camera.position.constructor ? new camera.position.constructor(x, y, z) : null;
    p.project(camera);
    return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, vis: p.z < 1 && p.z > -1 };
  };
  void v;
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i]; p.t += dt;
    const s = project(p.x, p.y + p.t * 1.2, p.z);
    p.el.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%,-50%) scale(${p.t < 0.12 ? 0.6 + p.t * 4 : 1})`;
    p.el.style.opacity = s.vis ? String(Math.max(0, 1 - Math.max(0, p.t - 0.5) * 2)) : '0';
    if (p.t > 1) { p.el.remove(); pops.splice(i, 1); }
  }
  const seen = new Set();
  for (const e of ents) {
    if (e.side === 'p' || !e.alive) continue;
    seen.add(e.id);
    let b = bars.get(e.id);
    if (!b) {
      b = document.createElement('div'); b.className = 'ebar ' + (e.side === 'a' ? 'ally' : e.elite ? 'elite' : '');
      b.innerHTML = `<small></small><i><i></i></i><s></s><u>!</u>`;
      $('#bars').appendChild(b); bars.set(e.id, b);
      b.querySelector('small').textContent = `${e.n} · Nv ${e.lvl}`;
    }
    const s = project(e.pos.x, (e.height || 2) + 0.5, e.pos.z);
    const dx = camera.position.x - e.pos.x, dz = camera.position.z - e.pos.z;
    const far = Math.hypot(dx, dz) > 30 || e.boss;
    b.style.display = s.vis && !far ? '' : 'none';
    b.style.transform = `translate(${s.x}px, ${s.y}px) translate(-50%,-100%)`;
    b.querySelector('i i').style.width = (e.hp / e.mhp) * 100 + '%';
    b.querySelector('s').textContent = Object.keys(e.st).map(k => ST[k].s).join(' ');
    b.classList.toggle('wind', !!(e.ai && e.ai.wind));
  }
  for (const [id, b] of bars) if (!seen.has(id)) { b.remove(); bars.delete(id); }
}
export function clearOverlay() { pops.forEach(p => p.el.remove()); pops.length = 0; for (const b of bars.values()) b.remove(); bars.clear(); }
export function bossBar(e) {
  const el = $('#bossbar');
  if (!e || !e.alive) { el.hidden = true; return; }
  el.hidden = false;
  el.querySelector('b').textContent = e.n;
  el.querySelector('i i').style.width = (e.hp / e.mhp) * 100 + '%';
}

/* ---------- prompt de interação ---------- */
export function prompt(text) { const el = $('#prompt'); el.hidden = !text; if (text) el.innerHTML = text; }

/* ---------- menus ---------- */
export const ui = { open: null };
export function openMenu(name, html) {
  ui.open = name;
  const m = $('#menu');
  m.innerHTML = `<div class="mbox"><button class="x" data-a="closeMenu" aria-label="Fechar">×</button>${html}</div>`;
  m.hidden = false;
  if (document.pointerLockElement) document.exitPointerLock();
}
export function closeMenu() { ui.open = null; $('#menu').hidden = true; $('#menu').innerHTML = ''; }

export function altarHTML(last) {
  const s = S.save, cost = S.spinCost(), c = S.cls();
  const aw = S.canAwaken();
  const canSpin = (cost === 0 || s.selos >= 1) && !last; // decida a oferta atual antes de girar de novo
  return `<h2>Altar do Destino</h2>
    <p class="lead">Você só pode ter <b>uma classe</b>. Ao trocar, perde a anterior (estrelas, despertares e bônus). Sortear a mesma classe dá +1★.</p>
    <div class="cur">${c ? `<b>Sua classe:</b> ${rarTag(c.r)} ${esc(S.className())} ${stars(s.stars)}` : '<b>Você ainda não tem classe.</b>'}</div>
    <div class="row wrap">
      <button class="btn red big" data-a="spin" ${canSpin ? '' : 'disabled'}>Girar<small>${cost === 0 ? `grátis (${s.freeSpins} restantes)` : `1 selo · você tem ${s.selos}`}</small></button>
      ${aw ? `<button class="btn gold" data-a="awaken" ${aw.ok ? '' : 'disabled'}>Despertar → ${esc(aw.name)}<small>Nv ${aw.lv} · ${fmt(aw.cost)} ouro · nova habilidade: ${esc(SK[aw.sk].n)}</small></button>` : ''}
    </div>
    <p class="small">Épico garantido em ${Math.max(0, 10 - s.pityA)} giros · Lendário garantido em ${Math.max(0, 60 - s.pityS)} · ${s.freeSpins > 0 ? 'Depois dos giros grátis, cada giro custa 1 Selo (Mercado: ' + SHOP.selo + ' ouro).' : 'Selos: Mercado, missões, chefes da Torre, marcos de nível e rank.'}</p>
    ${last ? spinCard(last) : ''}
    <details><summary>Chances e classes</summary><div class="rates">${RAR_ORDER.slice().reverse().map(r => `<div>${rarTag(r)} ${RAR[r].n} <b>${RAR[r].rate}%</b><small>${Object.values(CL).filter(x => x.r === r).map(x => x.n).join(', ')}</small></div>`).join('')}</div></details>`;
}
function spinCard(r) {
  const c = CL[r.cls], same = S.save.cls === r.cls, first = !S.save.cls;
  return `<div class="spin r-${r.r}">
    <div class="sc-head">${rarTag(r.r)} <b>${esc(c.n)}</b> <span>${RAR[r.r].n}</span></div>
    <p>${esc(c.role)}${c.passive ? ' · ' + esc(c.passive) : ''}</p>
    <p class="small">Habilidades: ${c.sk.map(k => esc(SK[k].n)).join(', ')} · Despertares: ${c.evo.map(e => esc(e[0])).join(' → ')}</p>
    <div class="row wrap">${same ? `<button class="btn red" data-a="accept" data-v="${r.cls}">Receber +1★</button>`
      : `<button class="btn red" data-a="accept" data-v="${r.cls}">${first ? 'Aceitar esta classe' : 'Trocar (perde a atual)'}</button>${first ? '' : `<button class="btn ghost" data-a="refuse" data-v="${r.cls}">Recusar (+${Math.round(RAR[r.r].gold / 2)} ouro)</button>`}`}</div>
  </div>`;
}

export function marketHTML() {
  const s = S.save;
  const free = s.inv.filter(i => !S.isEquipped(i.id)).sort((a, b) => RAR_ORDER.indexOf(b.r) - RAR_ORDER.indexOf(a.r));
  return `<h2>Mercado Noturno</h2><p class="lead">Ouro: <b>${fmt(s.gold)}</b></p>
    <div class="shop">
      <div class="sitem feat"><b>Selo de Invocação</b><p>Um giro no Altar. Você tem ${s.selos}.</p><div class="row"><button class="btn red" data-a="buy" data-v="selo:1">${SHOP.selo}</button><button class="btn" data-a="buy" data-v="selo:5">×5 · ${SHOP.selo * 5}</button></div></div>
      <div class="sitem"><b>Tomo de Experiência</b><p>60% do XP do próximo nível. Você tem ${s.tomos}.</p><div class="row"><button class="btn" data-a="buy" data-v="tomo:1">${SHOP.tomo}</button><button class="btn" data-a="useTomo" ${s.tomos ? '' : 'disabled'}>Usar</button></div></div>
      ${Object.keys(IT).map(k => `<div class="sitem"><b>${IT[k].n}</b><p>${IT[k].d} Você tem ${s.items[k]}.</p><div class="row"><button class="btn" data-a="buy" data-v="${k}:1">${IT[k].p}</button><button class="btn" data-a="buy" data-v="${k}:5">×5 · ${IT[k].p * 5}</button></div></div>`).join('')}
    </div>
    <h3>Vender equipamentos <small>${free.length}</small></h3>
    <div class="row wrap"><button class="btn sm" data-a="sellBulk" data-v="C">Vender Comuns</button><button class="btn sm" data-a="sellBulk" data-v="B">Vender Raros</button></div>
    <div class="ilist">${free.map(it => `<div class="irow">${rarTag(it.r)} <b>${esc(it.n)}</b><small>${EQ[it.slot].n} · Nv ${it.lv} · ${S.itemStatText(it)}</small><button class="btn sm" data-a="sell" data-v="${it.id}">${S.itemValue(it)}</button></div>`).join('') || '<p class="small">Nada para vender.</p>'}</div>`;
}

export function missionsHTML() {
  S.ensureMissions();
  return `<h2>Missões do Sistema</h2><p class="lead">Renovam todo dia.</p>
    <div class="ilist">${S.save.missions.list.map((m, i) => {
      const d = MISSIONS.find(x => x.id === m.id);
      const rw = [d.rw.gold ? `${d.rw.gold} ouro` : '', d.rw.selos ? `${d.rw.selos} selo` : ''].filter(Boolean).join(' + ');
      return `<div class="irow mis ${m.claimed ? 'claimed' : ''}"><b>${esc(d.n.replace('{n}', m.goal))}</b><small>${m.prog}/${m.goal} · recompensa: ${rw}</small>
        <button class="btn sm ${m.done && !m.claimed ? 'red' : ''}" data-a="claim" data-v="${i}" ${m.done && !m.claimed ? '' : 'disabled'}>${m.claimed ? 'Recebida' : m.done ? 'Receber' : 'Em andamento'}</button></div>`;
    }).join('')}</div>`;
}

export function statusHTML() {
  const s = S.save, c = S.cls(), st = S.stats(), sk = S.skills();
  const slots = ['arma', 'armadura', 'reliquia'].map(sl => {
    const it = s.eq[sl] && S.itemById(s.eq[sl]);
    return `<button class="eqs" data-a="eqPick" data-v="${sl}"><span class="lbl">${EQ[sl].n}</span>${it ? `${rarTag(it.r)} ${esc(it.n)}<small>${S.itemStatText(it)}</small>` : '<i>vazio</i>'}</button>`;
  }).join('');
  return `<h2>Janela de Status</h2>
    <div class="row wrap"><button class="btn sm" data-a="look">Aparência</button><button class="btn sm" data-a="wardrobe">Guarda-roupa</button></div>
    <div class="statusw">
      <div><span>Nome</span><b>${esc(s.name)}</b></div>
      <div><span>Classe</span><b>${c ? rarTag(c.r) + ' ' + esc(S.className()) + ' ' + '★'.repeat(s.stars) : '—'}</b></div>
      <div><span>Nível</span><b>${s.lvl} (${s.lvl >= S.MAX_LV ? 'máx.' : s.xp + '/' + S.xpNext(s.lvl) + ' XP'})</b></div>
      <div><span>Rank de Caçador</span><b>${RANKS[s.rankIdx].r}</b></div>
      <div><span>Grupo</span><b>Solo <small>(multijogador em breve)</small></b></div>
    </div>
    ${c && c.passive ? `<p class="passive"><b>Passiva:</b> ${esc(c.passive)}</p>` : ''}
    <div class="stgrid">${Object.keys(S.STL).map(k => `<div><span>${S.STL[k]}</span><b>${st[k]}${k === 'crit' ? '%' : ''}</b></div>`).join('')}<div><span>Poder</span><b>${S.power()}</b></div></div>
    <h3>Habilidades</h3>
    <ul class="sklist">${(c ? c.sk.concat(c.evo.map(e => e[1])) : []).map((id, i) => { const d = SK[id], ok = !!sk[i]; const req = i < 4 ? 'Nv ' + [1, 3, 6, 10][i] : `${i === 4 ? '1º' : '2º'} Despertar`; return `<li class="${ok ? '' : 'lk'}"><kbd>${i + 1}</kbd><b>${esc(d.n)}</b> <small>${d.mp} MP · ${d.cd}s</small>${ok ? '' : `<em>${req}</em>`}<p>${esc(d.d || '')}</p></li>`; }).join('')}</ul>
    <h3>Equipamento</h3><div class="eqgrid">${slots}</div>
    <h3>Estatísticas</h3>
    <p class="small">Torre: andar ${s.tower.best} · Inimigos: ${fmt(s.stats.kills)} · Chefes: ${s.stats.bosses} · Giros: ${s.pulls}</p>`;
}
export function eqPickHTML(slot) {
  const s = S.save;
  const items = s.inv.filter(i => i.slot === slot).sort((a, b) => RAR_ORDER.indexOf(b.r) - RAR_ORDER.indexOf(a.r) || b.lv - a.lv);
  return `<h2>${EQ[slot].n}</h2><div class="ilist">
    ${s.eq[slot] ? `<button class="btn ghost" data-a="eqSet" data-v="${slot}:0">Remover</button>` : ''}
    ${items.map(it => `<button class="irow ${s.eq[slot] === it.id ? 'on' : ''}" data-a="eqSet" data-v="${slot}:${it.id}">${rarTag(it.r)} <b>${esc(it.n)}</b><small>Nv ${it.lv} · ${S.itemStatText(it)}</small></button>`).join('') || '<p>Nenhum item deste tipo ainda.</p>'}
  </div><div class="row"><button class="btn" data-a="status">Voltar</button></div>`;
}

export function settingsHTML() {
  const o = S.save.opt;
  return `<h2>Pausado</h2>
    <div class="row wrap"><button class="btn red big" data-a="closeMenu">Continuar</button><button class="btn" data-a="status">Status</button></div>
    <h3>Controles</h3>
    <table class="keys"><tr><td>WASD</td><td>Mover</td></tr><tr><td>Mouse</td><td>Girar a câmera (com o mouse travado)</td></tr><tr><td>Botão direito + arrastar</td><td>Girar a câmera (sempre funciona)</td></tr><tr><td>Setas ← → ↑ ↓</td><td>Girar a câmera pelo teclado</td></tr><tr><td>Roda do mouse</td><td>Aproximar / afastar a câmera</td></tr><tr><td>Clique esquerdo</td><td>Ataque básico</td></tr>
      <tr><td>1 – 6</td><td>Habilidades</td></tr><tr><td>Shift</td><td>Esquiva (rolamento)</td></tr><tr><td>Espaço</td><td>Pular</td></tr>
      <tr><td>V</td><td>Trocar 3ª / 1ª pessoa</td></tr><tr><td>E</td><td>Interagir</td></tr><tr><td>F</td><td>Extrair sombra (Monarca)</td></tr>
      <tr><td>Q / Z</td><td>Poção / Éter</td></tr><tr><td>Tab ou C</td><td>Status</td></tr><tr><td>Esc</td><td>Pausar</td></tr></table>
    <h3>Opções</h3>
    <label class="opt">Câmera <select id="o_fp"><option value="0" ${!o.fp ? 'selected' : ''}>3ª pessoa</option><option value="1" ${o.fp ? 'selected' : ''}>1ª pessoa</option></select></label>
    <label class="opt">Qualidade gráfica <select id="o_gfx"><option value="baixo" ${o.gfx === 'baixo' ? 'selected' : ''}>Baixa (PC fraco)</option><option value="medio" ${!o.gfx || o.gfx === 'medio' ? 'selected' : ''}>Média</option><option value="alto" ${o.gfx === 'alto' ? 'selected' : ''}>Alta</option></select></label>
    <label class="opt">Controle da câmera <select id="o_cam"><option value="lock" ${o.cam !== 'drag' ? 'selected' : ''}>Travar o mouse (clique na tela)</option><option value="drag" ${o.cam === 'drag' ? 'selected' : ''}>Arrastar com o botão direito</option></select></label>
    <label class="opt">Sensibilidade do mouse <input id="o_sens" type="range" min="0.3" max="2.5" step="0.1" value="${o.sens}"></label>
    <label class="opt">Efeitos <input id="o_vol" type="range" min="0" max="1" step="0.05" value="${o.vol}"></label>
    <label class="opt">Música <input id="o_mus" type="range" min="0" max="1" step="0.05" value="${o.music}"></label>
    <h3>Progresso</h3>
    <p class="small">Salvo automaticamente neste navegador.</p>
    <div class="row wrap"><button class="btn sm" data-a="copySave">Copiar backup</button><button class="btn sm" data-a="importSave">Importar backup</button><button class="btn sm danger" data-a="resetSave">Apagar progresso</button><a class="btn sm ghost" href="classic/">Versão clássica (2D)</a></div>
    <textarea id="saveIO" rows="3" placeholder="Cole aqui um backup para importar"></textarea>`;
}

/* ---------- aparência e guarda-roupa ---------- */
export function lookHTML(first) {
  const L = S.save.look;
  const opts = (key, list, cur, fmtFn) => `<div class="opts">${list.map((v, i) => `<button class="ob ${String(cur) === String(v.k ?? i) ? 'on' : ''}" data-a="setLook" data-v="${key}:${v.k ?? i}" ${v.sw ? `style="--sw:${v.sw}"` : ''} title="${esc(v.n || '')}">${fmtFn ? fmtFn(v, i) : esc(v.n)}</button>`).join('')}</div>`;
  const hexc = n => '#' + n.toString(16).padStart(6, '0');
  return `<h2>${first ? 'Crie seu personagem' : 'Aparência'}</h2>
    <div class="creator">
      <div class="pv"><canvas id="preview" width="300" height="420"></canvas>
        <div class="row"><button class="btn sm" data-a="pvZoom" data-v="body">Corpo</button><button class="btn sm" data-a="pvZoom" data-v="face">Rosto</button></div></div>
      <div class="copts">
        <h3>Corpo</h3>${opts('body', [{ k: 'm', n: 'Masculino' }, { k: 'f', n: 'Feminino' }], L.body)}
        <h3>Tom de pele</h3>${opts('skin', A_.SKIN_TONES.map(c => ({ sw: hexc(c) })), L.skin, () => '')}
        <h3>Cabelo</h3>${opts('hair', Object.entries(A_.HAIR_STYLES).map(([k, n]) => ({ k, n })), L.hair)}
        <h3>Cor do cabelo</h3>${opts('hairCol', A_.HAIR_COLS.map(c => ({ sw: hexc(c) })), L.hairCol, () => '')}
        <h3>Olhos</h3>${opts('eye', A_.EYE_COLS.map(c => ({ sw: c })), L.eye, () => '')}
        <h3>Sobrancelhas</h3>${opts('brow', A_.BROWS.map(n => ({ n })), L.brow)}
        <h3>Detalhe</h3>${opts('detail', Object.entries(A_.DETAILS).map(([k, n]) => ({ k, n })), L.detail)}
        <p class="small">As roupas você escolhe no Guarda-roupa. Algumas classes têm traços próprios (olhos, cabelo, rosto) que podem ser desligados lá.</p>
      </div>
    </div>
    <div class="row wrap"><button class="btn red big" data-a="lookDone">${first ? 'Despertar neste corpo' : 'Salvar'}</button>${first ? '' : '<button class="btn" data-a="wardrobe">Guarda-roupa</button>'}</div>`;
}
/* Guarda-roupa livre: o = rascunho da roupa, tab = 'pecas' | 'cores' | 'paletas', slot = cor sendo editada */
export function wardrobeHTML(o, tab, slot) {
  const hexc = n => '#' + n.toString(16).padStart(6, '0');
  const one = (key, list) => `<div class="opts">${Object.entries(list).map(([k, n]) => `<button class="ob ${o[key] === k ? 'on' : ''}" data-a="wSet" data-v="${key}:${k}">${esc(n)}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'pecas') {
    body = `<h3>Tronco</h3>${one('top', A_.PIECES.top)}
      <h3>Cabeça</h3>${one('hat', A_.PIECES.hat)}
      <h3>Capa</h3>${one('cape', A_.PIECES.cape)}
      <h3>Acessórios <small>(vários)</small></h3><div class="opts">${Object.entries(A_.PIECES.x).map(([k, n]) => `<button class="ob ${o.x.includes(k) ? 'on' : ''}" data-a="wX" data-v="${k}">${esc(n)}</button>`).join('')}</div>
      <h3>Traços da classe</h3><div class="opts"><button class="ob ${o.traits !== false ? 'on' : ''}" data-a="wTraits">${o.traits !== false ? 'Ligados' : 'Desligados'}</button></div>
      <p class="small">Olhos brilhantes do Monarca, rosto de caveira do Rei Feiticeiro, cabelo e presas do Dhampir etc. Desligue para usar só a sua aparência.</p>`;
  } else if (tab === 'cores') {
    body = `<h3>Parte</h3><div class="opts">${Object.entries(A_.COLOR_SLOTS).map(([k, n]) => `<button class="ob ${slot === k ? 'on' : ''}" data-a="wSlot" data-v="${k}"><i class="dot" style="background:${hexc(o.c[k] ?? 0)}"></i>${esc(n)}</button>`).join('')}</div>
      <h3>Cor: ${esc(A_.COLOR_SLOTS[slot])}</h3><div class="opts">${A_.PALETTE.map(c => `<button class="ob ${o.c[slot] === c ? 'on' : ''}" data-a="wColor" data-v="${c}" style="--sw:${hexc(c)}" title="${hexc(c)}"></button>`).join('')}
        <label class="ob pick">Outra <input type="color" id="wPick" value="${hexc(o.c[slot] ?? 0)}"></label></div>
      <h3>Brilho nos detalhes</h3><div class="opts"><button class="ob ${o.glowTrim ? 'on' : ''}" data-a="wGlow">${o.glowTrim ? 'Ligado' : 'Desligado'}</button></div>`;
  } else {
    body = `<div class="ilist">${A_.SKINS.map(p => `<div class="irow"><span class="sws">${['main', 'trim', 'cape', 'metal'].map(k => `<i style="background:${hexc(p.c[k])}"></i>`).join('')}</span><b>${esc(p.n)}</b><small>${esc(p.d)}</small><button class="btn sm" data-a="wPalette" data-v="${p.id}">Aplicar</button></div>`).join('')}</div>
      <p class="small">As paletas só trocam as cores; as peças continuam as suas.</p>`;
  }
  return `<h2>Guarda-roupa</h2>
    <div class="creator">
      <div class="pv"><canvas id="preview" width="300" height="420"></canvas>
        <div class="row"><button class="btn sm" data-a="pvZoom" data-v="body">Corpo</button><button class="btn sm" data-a="pvZoom" data-v="face">Rosto</button></div></div>
      <div class="copts">
        <div class="tabs">${[['pecas', 'Peças'], ['cores', 'Cores'], ['paletas', 'Paletas']].map(([k, n]) => `<button class="tab ${tab === k ? 'on' : ''}" data-a="wTab" data-v="${k}">${n}</button>`).join('')}</div>
        ${body}
      </div>
    </div>
    <div class="row wrap"><button class="btn red big" data-a="wSave">Vestir</button><button class="btn" data-a="wClass">Conjunto da classe</button><button class="btn ghost" data-a="look">Aparência (rosto e cabelo)</button></div>
    <p class="small">Tudo liberado por enquanto. A arma continua sendo a da sua classe.</p>`;
}

/* ---------- diálogo ---------- */
let dlg = null;
export function dialog(speaker, lines, done) {
  dlg = { speaker, lines, i: 0, done };
  if (document.pointerLockElement) document.exitPointerLock();
  showLine();
}
function showLine() {
  const el = $('#dialog');
  el.hidden = false;
  el.innerHTML = `<b>${esc(dlg.speaker)}</b><p>${esc(dlg.lines[dlg.i])}</p><small>Clique ou Enter para continuar</small>`;
}
export function dialogNext() {
  if (!dlg) return false;
  dlg.i++;
  if (dlg.i >= dlg.lines.length) { const d = dlg.done; dlg = null; $('#dialog').hidden = true; if (d) d(); }
  else showLine();
  return true;
}
export const inDialog = () => !!dlg;

/* ---------- intro ---------- */
export function introHTML() {
  return `<div class="intro-box"><h1>${TITLE}</h1>
    <p>Num instante você estava atravessando a rua. No outro, acordou sob uma lua vermelha, num mundo onde torres rasgam o céu e fendas vomitam monstros.</p>
    <div class="syswin"><b>[ Sistema ]</b><p>Você foi escolhido como <i>Jogador</i>.</p><p>Recompensa: <b>5 giros grátis</b> no Altar do Destino.</p><p>Você terá <b>uma única classe</b>. Escolha bem.</p></div>
    <form id="introForm" class="row wrap"><label class="sr" for="pname">Seu nome</label><input id="pname" maxlength="18" placeholder="Seu nome" autocomplete="off" required><button class="btn red big" type="submit">Despertar</button></form>
    <p class="small">Recomendado: teclado e mouse. Clique na tela para controlar a câmera.</p></div>`;
}
