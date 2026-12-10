'use strict';
/* ==========================================================
   DATA — raridades, status, habilidades, classes, inimigos,
   dungeons e itens. Tudo que é "conteúdo" mora aqui.
   ========================================================== */
const G = (window.G = {});

G.TITLE = 'Crônicas do Abismo';
G.SAVE_KEY = 'cronicas_abismo_save_v1';

G.RAR = {
  C:  { n: 'Comum',    mul: 1.00, col: '#9aa3ad', rate: 55,  gold: 100 },
  B:  { n: 'Raro',     mul: 1.12, col: '#4fa3ff', rate: 28,  gold: 200 },
  A:  { n: 'Épico',    mul: 1.25, col: '#b569ff', rate: 12,  gold: 400 },
  S:  { n: 'Lendário', mul: 1.45, col: '#ffb347', rate: 4.5, gold: 1000 },
  SS: { n: 'Mítico',   mul: 1.60, col: '#ff4d6d', rate: 0.5, gold: 2000 },
};
G.RAR_ORDER = ['C', 'B', 'A', 'S', 'SS'];

G.EL = { fis: 'Físico', fogo: 'Fogo', gelo: 'Gelo', raio: 'Raio', sagrado: 'Sagrado', trevas: 'Trevas' };

/* Status: dot = dano por turno (% da vida máx), hot = cura por turno */
G.ST = {
  veneno:   { n: 'Veneno',            s: 'VEN',  c: '#7bd36b', bad: 1, dot: 0.05 },
  queimar:  { n: 'Queimadura',        s: 'QUE',  c: '#ff8a3d', bad: 1, dot: 0.07 },
  sangrar:  { n: 'Sangramento',       s: 'SAN',  c: '#e0334b', bad: 1, dot: 0.06 },
  atordoar: { n: 'Atordoado',         s: 'ATO',  c: '#f2d04b', bad: 1 },
  fraco:    { n: 'Enfraquecido',      s: 'ATQ↓', c: '#c48bff', bad: 1 },
  quebra:   { n: 'Armadura quebrada', s: 'DEF↓', c: '#c48bff', bad: 1 },
  atq:      { n: 'Fúria',             s: 'ATQ↑', c: '#ff6b6b' },
  def:      { n: 'Proteção',          s: 'DEF↑', c: '#6bb6ff' },
  provocar: { n: 'Provocando',        s: 'PROV', c: '#ffb347' },
  regen:    { n: 'Regeneração',       s: 'REG',  c: '#7bd3a6', hot: 0.07 },
  contra:   { n: 'Contra-ataque',     s: 'CONT', c: '#ffd27a' },
  esquiva:  { n: 'Névoa',             s: 'ESQ',  c: '#a8c4ff' },
};

/* Habilidades
   t: e=1 inimigo, ae=todos inimigos, a=1 aliado, aa=todos aliados, s=si mesmo, de=aliado caído
   k: p=físico (ATQ×DEF), m=mágico (MAG×RES), y=híbrido, d=baseado em DEF, h=cura, b=buff/debuff, r=reviver
   fx: [status, chance, turnos]   ls: roubo de vida   crit: bônus de crítico   sp: efeito especial */
G.SK = {
  atk: { n: 'Atacar', mp: 0, t: 'e', k: 'p', pw: 1, el: 'fis', d: 'Ataque básico.' },

  // Espadachim
  corte_duplo:  { n: 'Corte Duplo', mp: 6, t: 'e', k: 'p', pw: 0.75, hits: 2, el: 'fis', d: 'Dois golpes rápidos.' },
  postura:      { n: 'Postura de Ferro', mp: 5, t: 's', k: 'b', fx: [['def', 1, 3]], d: 'Aumenta a própria defesa.' },
  investida:    { n: 'Investida', mp: 10, t: 'e', k: 'p', pw: 1.7, el: 'fis', fx: [['atordoar', 0.3, 1]], d: 'Golpe forte que pode atordoar.' },
  lamina_temp:  { n: 'Lâmina Tempestade', mp: 18, t: 'ae', k: 'p', pw: 1.15, el: 'fis', d: 'Corta todos os inimigos.' },
  corte_celeste:{ n: 'Corte Celestial', mp: 28, t: 'e', k: 'p', pw: 3.2, el: 'sagrado', crit: 15, d: 'Golpe sagrado devastador.' },
  // Arqueiro
  tiro_preciso: { n: 'Tiro Preciso', mp: 6, t: 'e', k: 'p', pw: 1.5, el: 'fis', crit: 30, d: 'Alta chance de crítico.' },
  flecha_ven:   { n: 'Flecha Venenosa', mp: 7, t: 'e', k: 'p', pw: 1.0, el: 'fis', fx: [['veneno', 0.85, 3]], d: 'Envenena o alvo.' },
  chuva_flechas:{ n: 'Chuva de Flechas', mp: 15, t: 'ae', k: 'p', pw: 0.95, el: 'fis', d: 'Atinge todos os inimigos.' },
  olho_falcao:  { n: 'Olho de Falcão', mp: 8, t: 's', k: 'b', fx: [['atq', 1, 3]], d: 'Aumenta o próprio ataque.' },
  flecha_estelar:{ n: 'Flecha Estelar', mp: 30, t: 'ae', k: 'p', pw: 1.9, el: 'raio', d: 'Uma chuva de luz.' },
  // Aprendiz Arcano
  bola_fogo:    { n: 'Bola de Fogo', mp: 8, t: 'e', k: 'm', pw: 1.5, el: 'fogo', fx: [['queimar', 0.4, 3]], d: 'Pode queimar.' },
  lanca_gelo:   { n: 'Lança de Gelo', mp: 10, t: 'e', k: 'm', pw: 1.8, el: 'gelo', fx: [['atordoar', 0.15, 1]], d: 'Pode congelar (atordoar).' },
  cadeia_raios: { n: 'Cadeia de Raios', mp: 16, t: 'ae', k: 'm', pw: 1.1, el: 'raio', d: 'Raios em todos os inimigos.' },
  barreira:     { n: 'Barreira Arcana', mp: 14, t: 'aa', k: 'b', fx: [['def', 1, 3]], d: 'Protege todo o grupo.' },
  meteoro:      { n: 'Meteoro', mp: 40, t: 'ae', k: 'm', pw: 2.4, el: 'fogo', fx: [['queimar', 0.5, 3]], d: 'Magia de destruição em área.' },
  // Clérigo
  cura:         { n: 'Cura', mp: 8, t: 'a', k: 'h', pw: 1.8, d: 'Cura um aliado.' },
  luz_sagrada:  { n: 'Luz Sagrada', mp: 7, t: 'e', k: 'm', pw: 1.4, el: 'sagrado', d: 'Dano sagrado.' },
  bencao:       { n: 'Bênção', mp: 14, t: 'aa', k: 'b', fx: [['regen', 1, 3]], d: 'Regeneração no grupo.' },
  ressurreicao: { n: 'Ressurreição', mp: 25, t: 'de', k: 'r', pw: 0.4, d: 'Revive um aliado com 40% de vida.' },
  milagre:      { n: 'Milagre', mp: 32, t: 'aa', k: 'h', pw: 1.6, cleanse: 1, d: 'Cura o grupo e remove males.' },
  // Ladino
  golpe_furtivo:{ n: 'Golpe Furtivo', mp: 6, t: 'e', k: 'p', pw: 1.4, el: 'fis', crit: 40, d: 'Crítico quase garantido.' },
  adaga_ven:    { n: 'Adaga Envenenada', mp: 6, t: 'e', k: 'p', pw: 0.9, el: 'fis', fx: [['veneno', 0.9, 3]], d: 'Envenena o alvo.' },
  roubar:       { n: 'Roubar', mp: 4, t: 'e', k: 'p', pw: 0.8, el: 'fis', sp: 'steal', d: 'Ataca e rouba ouro.' },
  danca_facas:  { n: 'Dança das Facas', mp: 16, t: 'ae', k: 'p', pw: 0.8, hits: 2, el: 'fis', d: 'Lâminas em todos.' },
  exec_sombria: { n: 'Execução Sombria', mp: 26, t: 'e', k: 'p', pw: 2.6, el: 'trevas', sp: 'exec', d: '+60% de dano em alvos abaixo de 40%.' },
  // Guardião do Escudo
  provocar:     { n: 'Provocar', mp: 6, t: 's', k: 'b', fx: [['provocar', 1, 3], ['def', 1, 3]], d: 'Atrai todos os ataques e defende.' },
  retaliar:     { n: 'Escudo Retaliador', mp: 8, t: 's', k: 'b', fx: [['contra', 1, 3]], d: 'Contra-ataca golpes físicos.' },
  muralha:      { n: 'Muralha', mp: 14, t: 'aa', k: 'b', fx: [['def', 1, 3]], d: 'Defesa para todo o grupo.' },
  furia_escudo: { n: 'Golpe de Escudo', mp: 12, t: 'e', k: 'd', pw: 1.6, el: 'fis', fx: [['atordoar', 0.35, 1]], d: 'Dano baseado na DEF; pode atordoar.' },
  escudo_ira:   { n: 'Escudo da Ira', mp: 24, t: 'ae', k: 'd', pw: 1.5, el: 'fogo', fx: [['queimar', 0.6, 3]], d: 'O escudo explode em chamas de ódio.' },
  // Caçador da Noite
  chicote:      { n: 'Chicote Sagrado', mp: 5, t: 'e', k: 'p', pw: 1.35, el: 'sagrado', d: 'Chicotada abençoada.' },
  agua_benta:   { n: 'Água Benta', mp: 12, t: 'ae', k: 'p', pw: 0.8, el: 'sagrado', fx: [['queimar', 0.5, 3]], d: 'Chamas sagradas em área.' },
  machado:      { n: 'Machado Arremessado', mp: 10, t: 'e', k: 'p', pw: 1.9, el: 'fis', d: 'Arco alto e pesado.' },
  cruz:         { n: 'Cruz Bumerangue', mp: 18, t: 'ae', k: 'p', pw: 0.75, hits: 2, el: 'sagrado', d: 'Vai e volta em todos.' },
  grande_cruz:  { n: 'Grande Cruz', mp: 34, t: 'ae', k: 'p', pw: 2.3, el: 'sagrado', d: 'Colunas de luz purificadora.' },
  // Monge
  punhos:       { n: 'Punhos Rápidos', mp: 6, t: 'e', k: 'p', pw: 0.55, hits: 3, el: 'fis', d: 'Três socos.' },
  chi:          { n: 'Chi Restaurador', mp: 8, t: 's', k: 'h', pw: 1.6, fx: [['regen', 1, 2]], d: 'Cura a si mesmo.' },
  palma:        { n: 'Palma Atordoante', mp: 10, t: 'e', k: 'p', pw: 1.2, el: 'fis', fx: [['atordoar', 0.5, 1]], d: 'Grande chance de atordoar.' },
  cem_punhos:   { n: 'Cem Punhos', mp: 20, t: 'e', k: 'p', pw: 0.45, hits: 6, el: 'fis', d: 'Seis golpes seguidos.' },
  punho_divino: { n: 'Punho Divino', mp: 32, t: 'ae', k: 'p', pw: 2.0, el: 'raio', d: 'Trovão em todos.' },
  // Bardo
  coragem:      { n: 'Canção de Coragem', mp: 10, t: 'aa', k: 'b', fx: [['atq', 1, 3]], d: 'Ataque do grupo aumenta.' },
  melodia:      { n: 'Melodia Curativa', mp: 12, t: 'aa', k: 'h', pw: 0.8, d: 'Cura o grupo.' },
  dissonancia:  { n: 'Nota Dissonante', mp: 10, t: 'ae', k: 'm', pw: 0.7, el: 'raio', fx: [['fraco', 0.7, 3]], d: 'Enfraquece os inimigos.' },
  requiem:      { n: 'Réquiem', mp: 20, t: 'ae', k: 'm', pw: 1.5, el: 'trevas', d: 'Canção fúnebre.' },
  sinfonia:     { n: 'Sinfonia Heroica', mp: 35, t: 'aa', k: 'b', fx: [['atq', 1, 3], ['def', 1, 3], ['regen', 1, 3]], d: 'Fúria, proteção e regeneração.' },
  // Cavaleiro Rúnico
  lamina_runica:{ n: 'Lâmina Rúnica', mp: 8, t: 'e', k: 'y', pw: 1.5, el: 'raio', d: 'Aço e magia.' },
  runa_gelo:    { n: 'Runa de Gelo', mp: 10, t: 'e', k: 'y', pw: 1.5, el: 'gelo', fx: [['atordoar', 0.2, 1]], d: 'Pode congelar.' },
  runa_protecao:{ n: 'Runa Protetora', mp: 14, t: 'aa', k: 'b', fx: [['def', 1, 3]], d: 'Defesa para o grupo.' },
  tempestade_r: { n: 'Tempestade Rúnica', mp: 20, t: 'ae', k: 'y', pw: 1.4, el: 'raio', d: 'Runas explodem em área.' },
  runa_final:   { n: 'Runa do Fim', mp: 34, t: 'e', k: 'y', pw: 3.4, el: 'raio', d: 'A runa proibida.' },
  // Alquimista
  bomba:        { n: 'Bomba Incendiária', mp: 10, t: 'ae', k: 'm', pw: 0.9, el: 'fogo', fx: [['queimar', 0.5, 3]], d: 'Fogo em área.' },
  elixir:       { n: 'Elixir', mp: 8, t: 'a', k: 'h', pw: 2.2, d: 'Cura forte em um aliado.' },
  acido:        { n: 'Frasco de Ácido', mp: 8, t: 'e', k: 'm', pw: 1.0, el: 'fis', fx: [['quebra', 0.9, 3]], d: 'Derrete a armadura.' },
  pedra_filo:   { n: 'Pedra Filosofal', mp: 18, t: 'aa', k: 'h', pw: 1.0, sp: 'mpall', d: 'Cura o grupo e restaura MP.' },
  grande_expl:  { n: 'Grande Explosão', mp: 36, t: 'ae', k: 'm', pw: 2.3, el: 'fogo', d: 'A fórmula perfeita.' },
  // Lâmina Sombria
  corte_sombra: { n: 'Corte Sombrio', mp: 7, t: 'e', k: 'p', pw: 1.4, el: 'trevas', crit: 30, d: 'Lâmina das trevas.' },
  sangria:      { n: 'Sangria', mp: 7, t: 'e', k: 'p', pw: 1.0, el: 'fis', fx: [['sangrar', 0.9, 3]], d: 'Causa sangramento.' },
  passo_sombrio:{ n: 'Passo Sombrio', mp: 10, t: 's', k: 'b', fx: [['esquiva', 1, 2], ['atq', 1, 2]], d: 'Some nas sombras: esquiva e fúria.' },
  assassinar:   { n: 'Assassinar', mp: 16, t: 'e', k: 'p', pw: 1.8, el: 'trevas', sp: 'assassin', d: 'Dano ×2,5 em alvos abaixo de 35%.' },
  mil_cortes:   { n: 'Mil Cortes', mp: 30, t: 'ae', k: 'p', pw: 0.6, hits: 4, el: 'trevas', d: 'Corta tudo ao redor.' },
  // Monarca das Sombras
  adaga_monarca:{ n: 'Adaga do Monarca', mp: 6, t: 'e', k: 'p', pw: 1.6, el: 'trevas', d: 'Golpe preciso das trevas.' },
  extracao:     { n: 'Extração de Sombra', mp: 10, t: 'e', k: 'p', pw: 1.0, el: 'trevas', sp: 'extract', d: 'Abaixo de 30%: arranca a sombra do inimigo (+2 sombras).' },
  legiao:       { n: 'Legião Sombria', mp: 18, t: 'ae', k: 'p', pw: 0.6, el: 'trevas', sp: 'legion', d: 'Seu exército ataca. Mais forte com mais sombras.' },
  dominio:      { n: 'Domínio do Monarca', mp: 14, t: 's', k: 'b', fx: [['atq', 1, 3], ['esquiva', 1, 2]], d: 'Aura do soberano.' },
  governante:   { n: 'Mão do Governante', mp: 36, t: 'ae', k: 'p', pw: 2.0, el: 'trevas', sp: 'gov', d: 'Esmaga tudo. Escala com sombras.' },
  // Devorador Primordial
  devorar:      { n: 'Devorar', mp: 8, t: 'e', k: 'm', pw: 1.2, el: 'trevas', sp: 'devour', d: 'Abaixo de 35%: devora o alvo e ganha atributos permanentes.' },
  analise:      { n: 'Análise Total', mp: 8, t: 'e', k: 'b', fx: [['quebra', 1, 3], ['fraco', 1, 3]], d: 'Revela e expõe as fraquezas.' },
  regeneracao:  { n: 'Regeneração Infinita', mp: 16, t: 'aa', k: 'h', pw: 1.0, fx: [['regen', 1, 3]], d: 'Cura e regeneração no grupo.' },
  tempestade_ab:{ n: 'Tempestade Abissal', mp: 22, t: 'ae', k: 'm', pw: 1.9, el: 'trevas', d: 'Um vórtice negro.' },
  predador:     { n: 'Predador Absoluto', mp: 40, t: 'ae', k: 'm', pw: 1.5, el: 'trevas', sp: 'devour', d: 'Tenta devorar todos os inimigos.' },
  // Rei Feiticeiro
  lanca_negra:  { n: 'Lança Negra', mp: 8, t: 'e', k: 'm', pw: 1.7, el: 'trevas', d: 'Magia de 5º círculo.' },
  toque_morte:  { n: 'Toque da Morte', mp: 14, t: 'e', k: 'm', pw: 1.4, el: 'trevas', sp: 'death', d: '25% de morte instantânea (não funciona em chefes).' },
  explosao_ab:  { n: 'Explosão Abissal', mp: 18, t: 'ae', k: 'm', pw: 1.4, el: 'trevas', d: 'Trevas em área.' },
  desespero:    { n: 'Aura do Desespero', mp: 18, t: 'ae', k: 'b', fx: [['fraco', 0.9, 3], ['quebra', 0.9, 3]], d: 'Inimigos tremem diante do rei.' },
  rito_fim:     { n: 'Rito do Fim', mp: 60, t: 'ae', k: 'm', pw: 3.0, el: 'trevas', d: 'Magia de super-nível.' },
  // Dhampir
  golpe_sangue: { n: 'Golpe Sanguíneo', mp: 7, t: 'e', k: 'p', pw: 1.6, el: 'trevas', ls: 0.5, d: 'Rouba 50% do dano como vida.' },
  nevoa:        { n: 'Forma de Névoa', mp: 10, t: 's', k: 'b', fx: [['esquiva', 1, 3]], d: 'Vira névoa: 50% de esquiva.' },
  chamas_alma:  { n: 'Chamas da Alma', mp: 16, t: 'ae', k: 'm', pw: 1.3, el: 'fogo', fx: [['queimar', 0.4, 3]], d: 'Fogo azul em área.' },
  sentenca:     { n: 'Sentença Carmesim', mp: 22, t: 'e', k: 'p', pw: 2.6, el: 'trevas', ls: 0.5, d: 'Golpe vampírico supremo.' },
  noite_eterna: { n: 'Noite Eterna', mp: 40, t: 'ae', k: 'p', pw: 2.2, el: 'trevas', ls: 0.3, d: 'A lua sangra sobre todos.' },

  // ---- Inimigos ----
  e_mordida:  { n: 'Mordida', t: 'e', k: 'p', pw: 1.1, el: 'fis', ls: 0.5 },
  e_veneno:   { n: 'Ferrão', t: 'e', k: 'p', pw: 0.9, el: 'fis', fx: [['veneno', 0.7, 3]] },
  e_garra:    { n: 'Garra Rasgante', t: 'e', k: 'p', pw: 1.1, el: 'fis', fx: [['sangrar', 0.5, 3]] },
  e_grito:    { n: 'Lamento', t: 'ae', k: 'm', pw: 0.75, el: 'trevas' },
  e_fogo:     { n: 'Chama Negra', t: 'e', k: 'm', pw: 1.4, el: 'fogo', fx: [['queimar', 0.4, 3]] },
  e_raio:     { n: 'Olhar Elétrico', t: 'e', k: 'm', pw: 1.4, el: 'raio', fx: [['atordoar', 0.25, 1]] },
  e_cura:     { n: 'Rito Profano', t: 'a', k: 'h', pw: 1.5 },
  e_rugido:   { n: 'Rugido', t: 's', k: 'b', fx: [['atq', 1, 3]] },
  e_teia:     { n: 'Teia', t: 'e', k: 'p', pw: 0.5, el: 'fis', fx: [['atordoar', 0.6, 1]] },
  e_esmagar:  { n: 'Esmagar', t: 'e', k: 'p', pw: 1.8, el: 'fis' },
  e_varrer:   { n: 'Golpe Giratório', t: 'ae', k: 'p', pw: 0.9, el: 'fis' },
  e_sangue:   { n: 'Chuva de Sangue', t: 'ae', k: 'm', pw: 1.1, el: 'trevas', ls: 0.3 },
  e_sopro:    { n: 'Sopro Infernal', t: 'ae', k: 'm', pw: 1.3, el: 'fogo', fx: [['queimar', 0.4, 3]] },
  e_armadura: { n: 'Endurecer', t: 's', k: 'b', fx: [['def', 1, 3]] },
  e_maldicao: { n: 'Maldição', t: 'ae', k: 'b', fx: [['fraco', 0.6, 3]] },
};

/* Classes
   st: atributos no nível 1 (antes do multiplicador de raridade)
   sk: [nível 1, nível 1, nível 6, nível 12]   evo: classe despertada (nível 20)
   spr: aparência do sprite (chapéu, arma, paleta) */
G.SK_LV = [1, 1, 6, 12];
G.EVO_LV = 20;
G.EVO_COST = 1500;

G.CL = {
  espadachim: { n: 'Espadachim', r: 'C', role: 'Dano físico equilibrado',
    st: { hp: 120, mp: 30, atk: 17, mag: 6, def: 12, res: 8, spd: 11, crit: 8 },
    sk: ['corte_duplo', 'postura', 'investida', 'lamina_temp'], evo: { n: 'Mestre da Lâmina', sk: 'corte_celeste' },
    spr: { hat: 'bandana', wpn: 'sword', pal: { h: '#6b4a2b', a: '#8a95a5', b: '#4a5568', k: '#b8323f', c: null } } },
  arqueiro: { n: 'Arqueiro', r: 'C', role: 'Crítico e veneno à distância',
    st: { hp: 95, mp: 35, atk: 16, mag: 8, def: 8, res: 9, spd: 15, crit: 15 },
    sk: ['tiro_preciso', 'flecha_ven', 'chuva_flechas', 'olho_falcao'], evo: { n: 'Sentinela Élfico', sk: 'flecha_estelar' },
    spr: { hat: 'hood', wpn: 'bow', pal: { h: '#d9b56b', a: '#3f6b3a', b: '#2d4a2a', k: '#2f5a2f', c: '#244022' } } },
  aprendiz: { n: 'Aprendiz Arcano', r: 'C', role: 'Magia elemental',
    st: { hp: 80, mp: 60, atk: 6, mag: 19, def: 6, res: 13, spd: 11, crit: 6 },
    sk: ['bola_fogo', 'lanca_gelo', 'cadeia_raios', 'barreira'], evo: { n: 'Arquimago', sk: 'meteoro' },
    spr: { hat: 'wizard', wpn: 'staff', pal: { h: '#c9c9d9', a: '#3b4fa0', b: '#2a3670', k: '#2a3670', c: '#1e2a5a', g: '#6fd3ff' } } },
  clerigo: { n: 'Clérigo', r: 'C', role: 'Cura e suporte',
    st: { hp: 95, mp: 60, atk: 8, mag: 15, def: 9, res: 14, spd: 10, crit: 5 },
    sk: ['cura', 'luz_sagrada', 'bencao', 'ressurreicao'], evo: { n: 'Santo', sk: 'milagre' },
    spr: { hat: 'hood', wpn: 'staff', pal: { h: '#e8d7a8', a: '#e8e4da', b: '#c9a94a', k: '#e8e4da', c: '#d9d2c0', g: '#ffe27a' } } },
  ladino: { n: 'Ladino', r: 'C', role: 'Veloz, crítico e roubo',
    st: { hp: 90, mp: 35, atk: 15, mag: 8, def: 8, res: 8, spd: 17, crit: 20 },
    sk: ['golpe_furtivo', 'adaga_ven', 'roubar', 'danca_facas'], evo: { n: 'Mestre das Sombras', sk: 'exec_sombria' },
    spr: { hat: 'bandana', wpn: 'dagger', pal: { h: '#2b2b2b', a: '#4a3b5c', b: '#2b2236', k: '#5c2b3a', c: null } } },

  guardiao: { n: 'Guardião do Escudo', r: 'B', role: 'Tanque: provoca e contra-ataca',
    passive: 'Recebe 15% menos dano.',
    st: { hp: 160, mp: 35, atk: 10, mag: 6, def: 20, res: 14, spd: 8, crit: 5 },
    sk: ['provocar', 'retaliar', 'muralha', 'furia_escudo'], evo: { n: 'Escudo Lendário', sk: 'escudo_ira' },
    spr: { hat: 'none', wpn: 'shield', pal: { h: '#5a3a22', a: '#6a7f3a', b: '#3d4a22', c: '#4a2e1c', m: '#7ec46a', g: '#ffd34a' } } },
  cacador: { n: 'Caçador da Noite', r: 'B', role: 'Exterminador de mortos-vivos',
    passive: '+40% de dano contra mortos-vivos e demônios.',
    st: { hp: 115, mp: 35, atk: 17, mag: 9, def: 11, res: 10, spd: 12, crit: 10 },
    sk: ['chicote', 'agua_benta', 'machado', 'cruz'], evo: { n: 'Algoz da Noite', sk: 'grande_cruz' },
    spr: { hat: 'none', wpn: 'whip', pal: { h: '#8a5a2b', a: '#7a2e2a', b: '#4a1c1a', c: '#5a2a1a', t: '#9a7a4a' } } },
  monge: { n: 'Monge', r: 'B', role: 'Combos e atordoamento',
    st: { hp: 115, mp: 40, atk: 16, mag: 8, def: 10, res: 10, spd: 14, crit: 12 },
    sk: ['punhos', 'chi', 'palma', 'cem_punhos'], evo: { n: 'Punho Celestial', sk: 'punho_divino' },
    spr: { hat: 'bald', wpn: 'fists', pal: { h: '#f1c7a5', a: '#d9822b', b: '#9a5a1b', c: null, g: '#d9b04a' } } },
  bardo: { n: 'Bardo', r: 'B', role: 'Buffs e cura em grupo',
    st: { hp: 95, mp: 60, atk: 9, mag: 15, def: 8, res: 12, spd: 12, crit: 6 },
    sk: ['coragem', 'melodia', 'dissonancia', 'requiem'], evo: { n: 'Maestro', sk: 'sinfonia' },
    spr: { hat: 'feather', wpn: 'lute', pal: { h: '#c4733a', a: '#2a7a7a', b: '#1c4a5a', k: '#7a2a5a', c: '#5a1c4a', g: '#ffd34a' } } },

  cav_runico: { n: 'Cavaleiro Rúnico', r: 'A', role: 'Híbrido de aço e runas',
    st: { hp: 125, mp: 50, atk: 15, mag: 15, def: 12, res: 12, spd: 11, crit: 8 },
    sk: ['lamina_runica', 'runa_gelo', 'runa_protecao', 'tempestade_r'], evo: { n: 'Lorde Rúnico', sk: 'runa_final' },
    spr: { hat: 'helmet', wpn: 'sword', pal: { h: '#555', a: '#3a5a8a', b: '#22385a', c: '#1c2a4a', m: '#9ab8d8', w: '#7fe0ff' } } },
  alquimista: { n: 'Alquimista', r: 'A', role: 'Bombas, ácido e elixires',
    st: { hp: 95, mp: 60, atk: 8, mag: 17, def: 9, res: 12, spd: 12, crit: 6 },
    sk: ['bomba', 'elixir', 'acido', 'pedra_filo'], evo: { n: 'Grão-Alquimista', sk: 'grande_expl' },
    spr: { hat: 'goggles', wpn: 'flask', pal: { h: '#a0522d', a: '#6a5a3a', b: '#4a3a22', c: '#3a2e1c', g: '#7bff9a', m: '#c9a94a' } } },
  lamina: { n: 'Lâmina Sombria', r: 'A', role: 'Assassino de críticos',
    st: { hp: 95, mp: 40, atk: 19, mag: 8, def: 8, res: 8, spd: 18, crit: 25 },
    sk: ['corte_sombra', 'sangria', 'passo_sombrio', 'assassinar'], evo: { n: 'Ceifador', sk: 'mil_cortes' },
    spr: { hat: 'mask', wpn: 'dagger', wpn2: 1, pal: { h: '#1a1a1a', a: '#2a2236', b: '#15111c', k: '#1a1a24', c: '#3a1c2a', w: '#c4b5ff' } } },

  monarca: { n: 'Monarca das Sombras', r: 'S', role: 'Ergue um exército de sombras',
    passive: 'Cada inimigo derrotado vira uma sombra (até 50). As sombras fortalecem suas habilidades.',
    st: { hp: 130, mp: 55, atk: 21, mag: 12, def: 12, res: 12, spd: 16, crit: 18 },
    sk: ['adaga_monarca', 'extracao', 'legiao', 'dominio'], evo: { n: 'Monarca Absoluto', sk: 'governante' },
    spr: { hat: 'none', wpn: 'dagger', wpn2: 1, pal: { h: '#111', a: '#1a1a2a', b: '#0d0d18', c: '#14142a', e: '#4fc3ff', w: '#6a5aff' } } },
  devorador: { n: 'Devorador Primordial', r: 'S', role: 'Devora inimigos e cresce sem limite',
    passive: 'Regenera 5% da vida por turno. Inimigos devorados dão atributos permanentes.',
    st: { hp: 140, mp: 60, atk: 15, mag: 18, def: 13, res: 14, spd: 12, crit: 10 },
    sk: ['devorar', 'analise', 'regeneracao', 'tempestade_ab'], evo: { n: 'Soberano Devorador', sk: 'predador' },
    spr: { hat: 'none', wpn: 'none', body: 'slimeling', pal: { h: '#5ab8ff', s: '#7fd0ff', a: '#3a8ad8', b: '#2a6ab8', c: '#1c4a8a', e: '#ffd34a' } } },
  rei_morto: { n: 'Rei Feiticeiro', r: 'S', role: 'Magia de morte suprema',
    passive: 'Imune a veneno e a trevas.',
    st: { hp: 115, mp: 90, atk: 8, mag: 24, def: 12, res: 18, spd: 10, crit: 8 },
    sk: ['lanca_negra', 'toque_morte', 'explosao_ab', 'desespero'], evo: { n: 'Ser Supremo', sk: 'rito_fim' },
    spr: { hat: 'crown', wpn: 'staff', pal: { h: '#e8e2d0', s: '#e8e2d0', e: '#ff3a3a', a: '#2a1a3a', b: '#c9a94a', c: '#1a0d24', g: '#b569ff', t: '#c9a94a' } } },

  dhampir: { n: 'Príncipe Dhampir', r: 'SS', role: 'Meio-vampiro: rouba vida e domina a noite',
    passive: 'Ataques básicos roubam 15% do dano como vida.',
    st: { hp: 140, mp: 60, atk: 21, mag: 18, def: 13, res: 14, spd: 16, crit: 15 },
    sk: ['golpe_sangue', 'nevoa', 'chamas_alma', 'sentenca'], evo: { n: 'Lorde da Noite Eterna', sk: 'noite_eterna' },
    spr: { hat: 'none', wpn: 'sword', pal: { h: '#e8e8f0', s: '#f2e6ea', e: '#ffd34a', a: '#1a1a24', b: '#5a1020', c: '#7a1020', w: '#e8e8f0', g: '#c9a94a' } } },
};

/* Inimigos — st no nível 1; cresce 9% por nível */
G.EN = {
  esqueleto: { n: 'Esqueleto', spr: 'skeleton', st: { hp: 60, atk: 13, mag: 4, def: 9, res: 6, spd: 9 }, weak: ['sagrado'], res: ['trevas'], tags: ['morto'], sk: ['e_varrer'] },
  morcego:   { n: 'Morcego Sanguíneo', spr: 'bat', st: { hp: 42, atk: 11, mag: 4, def: 5, res: 6, spd: 17 }, weak: ['raio', 'sagrado'], sk: ['e_mordida'] },
  zumbi:     { n: 'Carniçal', spr: 'zombie', st: { hp: 85, atk: 13, mag: 4, def: 8, res: 5, spd: 6 }, weak: ['fogo', 'sagrado'], tags: ['morto'], sk: ['e_garra'] },
  slime:     { n: 'Lodo Ácido', spr: 'slime', st: { hp: 70, atk: 10, mag: 9, def: 6, res: 10, spd: 7 }, weak: ['fogo'], res: ['fis'], sk: ['e_veneno'] },
  lobo:      { n: 'Lobo Sombrio', spr: 'wolf', st: { hp: 58, atk: 15, mag: 4, def: 7, res: 6, spd: 15 }, weak: ['fogo'], sk: ['e_garra', 'e_rugido'] },
  aranha:    { n: 'Aranha Tecelã', spr: 'spider', st: { hp: 58, atk: 12, mag: 6, def: 8, res: 7, spd: 12 }, weak: ['fogo'], sk: ['e_veneno', 'e_teia'] },
  fantasma:  { n: 'Espectro', spr: 'ghost', st: { hp: 48, atk: 6, mag: 14, def: 22, res: 5, spd: 11 }, weak: ['sagrado', 'raio'], res: ['fis', 'trevas'], tags: ['morto'], sk: ['e_grito'] },
  cultista:  { n: 'Cultista da Lua', spr: 'cultist', st: { hp: 55, atk: 5, mag: 15, def: 6, res: 12, spd: 10 }, weak: ['sagrado'], sk: ['e_fogo', 'e_cura'] },
  cavaleiro: { n: 'Cavaleiro Maldito', spr: 'knight', st: { hp: 105, atk: 16, mag: 4, def: 18, res: 8, spd: 8 }, weak: ['raio', 'sagrado'], res: ['fis'], tags: ['morto'], sk: ['e_esmagar', 'e_armadura'] },
  gargula:   { n: 'Gárgula', spr: 'gargoyle', st: { hp: 78, atk: 14, mag: 8, def: 15, res: 10, spd: 13 }, weak: ['raio'], res: ['fogo'], sk: ['e_garra'] },
  vampiro:   { n: 'Vampiro Menor', spr: 'vampire', st: { hp: 90, atk: 15, mag: 14, def: 10, res: 12, spd: 14 }, weak: ['sagrado', 'fogo'], res: ['trevas'], tags: ['morto', 'demonio'], sk: ['e_mordida', 'e_sangue'] },
  golem:     { n: 'Golem de Cristal', spr: 'golem', st: { hp: 145, atk: 15, mag: 6, def: 24, res: 6, spd: 5 }, weak: ['raio', 'fis'], res: ['gelo', 'fogo'], sk: ['e_esmagar', 'e_armadura'] },
  olho:      { n: 'Olho Abissal', spr: 'eye', st: { hp: 52, atk: 5, mag: 17, def: 8, res: 14, spd: 12 }, weak: ['sagrado'], res: ['trevas'], sk: ['e_raio', 'e_maldicao'] },
  demonio:   { n: 'Demônio Menor', spr: 'demon', st: { hp: 110, atk: 18, mag: 16, def: 12, res: 12, spd: 12 }, weak: ['sagrado', 'gelo'], res: ['fogo', 'trevas'], tags: ['demonio'], sk: ['e_fogo', 'e_varrer'] },
  mimico:    { n: 'Mímico', spr: 'chest', st: { hp: 120, atk: 18, mag: 8, def: 14, res: 14, spd: 10 }, weak: ['raio'], sk: ['e_mordida', 'e_esmagar'], mimic: 1 },

  // Chefes (boss: 1 => imune a morte instantânea e resiste a atordoar)
  rei_esqueleto: { n: 'Rei Esqueleto', spr: 'skeleton', boss: 1, scale: 1.5, pal: { b: '#e8d9a0', g: '#ffd34a' },
    st: { hp: 300, atk: 16, mag: 10, def: 12, res: 10, spd: 10 }, weak: ['sagrado'], res: ['trevas'], tags: ['morto'], sk: ['e_varrer', 'e_esmagar', 'e_rugido'] },
  matriarca: { n: 'Matriarca Aranha', spr: 'spider', boss: 1, scale: 1.6, pal: { a: '#5a1a3a', e: '#ff3a3a' },
    st: { hp: 340, atk: 17, mag: 12, def: 12, res: 10, spd: 13 }, weak: ['fogo'], sk: ['e_veneno', 'e_teia', 'e_varrer'] },
  conde: { n: 'Conde Carmesim', spr: 'vampire', boss: 1, scale: 1.5, pal: { c: '#a0102a', a: '#2a0d14', g: '#ffd34a' },
    st: { hp: 380, atk: 18, mag: 18, def: 13, res: 15, spd: 15 }, weak: ['sagrado'], res: ['trevas'], tags: ['morto', 'demonio'], sk: ['e_mordida', 'e_sangue', 'e_fogo', 'e_maldicao'] },
  colosso: { n: 'Colosso de Cristal', spr: 'golem', boss: 1, scale: 1.7, pal: { a: '#9a5aff', b: '#5a2ab8' },
    st: { hp: 480, atk: 18, mag: 10, def: 26, res: 10, spd: 6 }, weak: ['raio'], res: ['gelo', 'fogo'], sk: ['e_esmagar', 'e_varrer', 'e_armadura'] },
  arquiduque: { n: 'Arquiduque Infernal', spr: 'demon', boss: 1, scale: 1.6, pal: { s: '#8a1020', a: '#1a0808' },
    st: { hp: 520, atk: 20, mag: 20, def: 15, res: 15, spd: 14 }, weak: ['sagrado'], res: ['fogo', 'trevas'], tags: ['demonio'], sk: ['e_sopro', 'e_varrer', 'e_maldicao', 'e_rugido'] },
  rei_sem_nome: { n: 'O Rei Sem Nome', spr: 'knight', boss: 1, scale: 1.7, pal: { a: '#1a1a24', m: '#3a3a4a', e: '#4fc3ff', c: '#0d0d18' },
    st: { hp: 600, atk: 22, mag: 18, def: 18, res: 18, spd: 15 }, weak: [], res: ['trevas'], tags: ['morto'], sk: ['e_varrer', 'e_esmagar', 'e_sangue', 'e_maldicao', 'e_armadura'] },
  guardiao_torre: { n: 'Guardião da Torre', spr: 'gargoyle', boss: 1, scale: 1.6, pal: { a: '#4a4a6a', e: '#ffd34a' },
    st: { hp: 360, atk: 17, mag: 14, def: 16, res: 14, spd: 12 }, weak: ['raio'], sk: ['e_garra', 'e_varrer', 'e_rugido'] },
};

/* Dungeons (Fendas) */
G.DG = [
  { id: 'catacumbas', n: 'Catacumbas Esquecidas', rank: 'E', lv: [1, 4], rooms: 6, pool: ['esqueleto', 'morcego', 'zumbi', 'slime'], boss: 'rei_esqueleto', bossLv: 5, bg: 'crypt',
    d: 'Ossos que não aceitam o descanso. Bom lugar para um recém-despertado.' },
  { id: 'floresta', n: 'Floresta dos Enforcados', rank: 'D', lv: [6, 9], rooms: 7, pool: ['lobo', 'aranha', 'fantasma', 'slime', 'morcego'], boss: 'matriarca', bossLv: 11, bg: 'forest',
    d: 'Árvores que sussurram nomes. Teias por toda parte.' },
  { id: 'castelo', n: 'Castelo do Conde Carmesim', rank: 'C', lv: [12, 16], rooms: 8, pool: ['morcego', 'cavaleiro', 'gargula', 'fantasma', 'vampiro', 'cultista'], boss: 'conde', bossLv: 18, bg: 'castle',
    d: 'O castelo surge apenas na lua de sangue. O Conde espera no salão do trono.' },
  { id: 'cavernas', n: 'Cavernas de Cristal Vivo', rank: 'B', lv: [20, 24], rooms: 8, pool: ['golem', 'slime', 'olho', 'aranha'], boss: 'colosso', bossLv: 27, bg: 'cave',
    d: 'Cristais que se movem e devoram luz.' },
  { id: 'fenda', n: 'Fenda Vermelha', rank: 'A', lv: [30, 36], rooms: 9, pool: ['demonio', 'cavaleiro', 'vampiro', 'olho', 'gargula'], boss: 'arquiduque', bossLv: 40, bg: 'rift',
    d: 'Um portal instável. Quem entra não pode sair até matar o chefe.' },
  { id: 'abismo', n: 'Abismo do Rei Sem Nome', rank: 'S', lv: [45, 52], rooms: 10, pool: ['demonio', 'cavaleiro', 'golem', 'vampiro', 'olho', 'fantasma'], boss: 'rei_sem_nome', bossLv: 56, bg: 'abyss',
    d: 'O fundo do mundo. Dizem que lá está o caminho de volta para casa.' },
];

G.TOWER_MAX = 100;
G.TOWER_POOLS = [
  ['esqueleto', 'morcego', 'slime', 'zumbi'],
  ['lobo', 'aranha', 'fantasma', 'cultista', 'zumbi'],
  ['cavaleiro', 'gargula', 'vampiro', 'cultista', 'fantasma'],
  ['golem', 'olho', 'vampiro', 'gargula', 'aranha'],
  ['demonio', 'cavaleiro', 'olho', 'vampiro', 'golem'],
];
G.TOWER_BOSSES = ['guardiao_torre', 'rei_esqueleto', 'matriarca', 'conde', 'colosso', 'arquiduque', 'rei_sem_nome'];

/* Consumíveis e loja */
G.IT = {
  pocao:  { n: 'Poção de Vida', p: 50, t: 'a', d: 'Cura 40% da vida de um aliado.' },
  pocao_g:{ n: 'Poção Grande', p: 160, t: 'aa', d: 'Cura 35% da vida do grupo.' },
  eter:   { n: 'Éter', p: 80, t: 'a', d: 'Recupera 50% do MP de um aliado.' },
  pena:   { n: 'Pena da Fênix', p: 220, t: 'de', d: 'Revive um aliado com 50% da vida.' },
};
G.SHOP = {
  ticket: 400,
  tome: 250,
};

G.RANKS = [
  { r: 'E', xp: 0 }, { r: 'D', xp: 600 }, { r: 'C', xp: 2500 }, { r: 'B', xp: 7000 },
  { r: 'A', xp: 16000 }, { r: 'S', xp: 35000 }, { r: 'Nacional', xp: 80000 },
];

/* Equipamentos */
G.EQ = {
  arma:     { n: 'Arma', bases: ['Espada', 'Lança', 'Cajado', 'Adaga', 'Chicote', 'Machado', 'Arco', 'Grimório'] },
  armadura: { n: 'Armadura', bases: ['Cota de Malha', 'Manto', 'Couraça', 'Túnica', 'Armadura'] },
  reliquia: { n: 'Relíquia', bases: ['Anel', 'Amuleto', 'Rosário', 'Brinco', 'Medalhão'] },
};
G.EQ_PRE = { C: ['Gasto', 'Simples'], B: ['Refinado', 'Afiado'], A: ['Encantado', 'Rúnico'], S: ['Lendário', 'Ancestral'], SS: ['Mítico', 'Divino'] };
G.EQ_SUF = ['da Lua Rubra', 'do Eclipse', 'de Sangue', 'do Vazio', 'da Aurora', 'do Corvo', 'das Catacumbas', 'do Abismo'];
