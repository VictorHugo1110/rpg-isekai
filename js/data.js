/* ==========================================================
   DATA — todo o conteúdo do jogo: raridades, status,
   habilidades em tempo real, classes, inimigos, fendas.
   ========================================================== */

export const TITLE = 'Crônicas do Abismo';

export const RAR = {
  C:  { n: 'Comum',    mul: 1.00, col: '#9aa3ad', rate: 55,  gold: 100 },
  B:  { n: 'Raro',     mul: 1.12, col: '#4fa3ff', rate: 28,  gold: 200 },
  A:  { n: 'Épico',    mul: 1.25, col: '#b569ff', rate: 12,  gold: 400 },
  S:  { n: 'Lendário', mul: 1.45, col: '#ffb347', rate: 4.5, gold: 1000 },
  SS: { n: 'Mítico',   mul: 1.60, col: '#ff4d6d', rate: 0.5, gold: 2000 },
};
export const RAR_ORDER = ['C', 'B', 'A', 'S', 'SS'];

export const EL = { fis: 'Físico', fogo: 'Fogo', gelo: 'Gelo', raio: 'Raio', sagrado: 'Sagrado', trevas: 'Trevas' };
export const EL_COL = { fis: 0xdfe7ee, fogo: 0xff7a2a, gelo: 0x8fe0ff, raio: 0xffe45a, sagrado: 0xfff2b0, trevas: 0x8a5aff };

/* Status (duração em segundos). dot/hot = % da vida máx. por segundo */
export const ST = {
  veneno:   { n: 'Veneno', s: 'VEN', c: '#7bd36b', bad: 1, dot: 0.03 },
  queimar:  { n: 'Queimadura', s: 'QUE', c: '#ff8a3d', bad: 1, dot: 0.04 },
  sangrar:  { n: 'Sangramento', s: 'SAN', c: '#e0334b', bad: 1, dot: 0.035 },
  atordoar: { n: 'Atordoado', s: 'ATO', c: '#f2d04b', bad: 1 },
  lento:    { n: 'Lento', s: 'LEN', c: '#8fe0ff', bad: 1 },
  fraco:    { n: 'Enfraquecido', s: 'ATQ↓', c: '#c48bff', bad: 1 },
  quebra:   { n: 'Armadura quebrada', s: 'DEF↓', c: '#c48bff', bad: 1 },
  atq:      { n: 'Fúria', s: 'ATQ↑', c: '#ff6b6b' },
  def:      { n: 'Proteção', s: 'DEF↑', c: '#6bb6ff' },
  provocar: { n: 'Provocando', s: 'PROV', c: '#ffb347' },
  regen:    { n: 'Regeneração', s: 'REG', c: '#7bd3a6', hot: 0.03 },
  contra:   { n: 'Contra-ataque', s: 'CONT', c: '#ffd27a' },
  esquiva:  { n: 'Névoa', s: 'ESQ', c: '#a8c4ff' },
  invul:    { n: 'Invulnerável', s: 'INV', c: '#fff2b0' },
};

/* Habilidades em tempo real
   k: melee (cone à frente) · proj (projétil) · nova (círculo ao redor) · zone (área à frente, com atraso)
      dash (avança causando dano) · buff · heal · summon
   r: alcance/raio · arc: ângulo do cone · cnt/spread: projéteis · delay: atraso da área · dist: distância do dash
   fx: [status, chance, segundos] · who: 'self' | 'team' (buffs/curas) · stat: atributo usado (atk/mag/hyb/def) */
const S = (o) => Object.assign({ mp: 0, cd: 1, pw: 1, el: 'fis', hits: 1 }, o);
export const SK = {
  // ---------- ataques básicos ----------
  b_melee: S({ n: 'Ataque', k: 'melee', cd: 0.55, pw: 1, r: 2.6, arc: 110 }),
  b_long:  S({ n: 'Ataque', k: 'melee', cd: 0.6, pw: 1, r: 3.8, arc: 50 }),
  b_bow:   S({ n: 'Disparo', k: 'proj', cd: 0.6, pw: 0.9, r: 26, speed: 30 }),
  b_magic: S({ n: 'Orbe', k: 'proj', cd: 0.65, pw: 0.95, r: 22, speed: 20, stat: 'mag', el: 'trevas' }),
  b_holy:  S({ n: 'Orbe', k: 'proj', cd: 0.65, pw: 0.95, r: 22, speed: 20, stat: 'mag', el: 'sagrado' }),
  b_fire:  S({ n: 'Orbe', k: 'proj', cd: 0.65, pw: 0.95, r: 22, speed: 20, stat: 'mag', el: 'fogo' }),

  // ---------- Espadachim ----------
  corte_duplo:  S({ n: 'Corte Duplo', k: 'melee', mp: 6, cd: 3, pw: 0.85, hits: 2, r: 2.8, arc: 130, d: 'Dois golpes rápidos.' }),
  postura:      S({ n: 'Postura de Ferro', k: 'buff', mp: 6, cd: 14, fx: [['def', 1, 7]], d: 'Defesa +40% por 7s.' }),
  investida:    S({ n: 'Investida', k: 'dash', mp: 10, cd: 7, pw: 1.6, dist: 8, fx: [['atordoar', 0.4, 1.2]], d: 'Avança e pode atordoar.' }),
  lamina_temp:  S({ n: 'Lâmina Tempestade', k: 'nova', mp: 18, cd: 10, pw: 1.4, r: 4.5, d: 'Giro que corta tudo ao redor.' }),
  corte_celeste:S({ n: 'Corte Celestial', k: 'melee', mp: 28, cd: 14, pw: 3.4, r: 5, arc: 170, el: 'sagrado', crit: 15, d: 'Arco de luz devastador.' }),
  mil_laminas:  S({ n: 'Mil Lâminas', k: 'nova', mp: 45, cd: 22, pw: 0.9, hits: 6, r: 7, d: 'Uma tempestade de cortes.' }),
  // ---------- Arqueiro ----------
  tiro_preciso: S({ n: 'Tiro Preciso', k: 'proj', mp: 6, cd: 2.5, pw: 1.7, r: 30, speed: 45, crit: 35, pierce: 1, d: 'Atravessa e quase sempre é crítico.' }),
  flecha_ven:   S({ n: 'Flecha Venenosa', k: 'proj', mp: 7, cd: 4, pw: 1, r: 26, speed: 32, fx: [['veneno', 0.9, 6]], d: 'Envenena.' }),
  chuva_flechas:S({ n: 'Chuva de Flechas', k: 'zone', mp: 15, cd: 9, pw: 0.7, hits: 3, r: 4.5, range: 12, delay: 0.5, d: 'Flechas caem numa área.' }),
  olho_falcao:  S({ n: 'Olho de Falcão', k: 'buff', mp: 8, cd: 16, fx: [['atq', 1, 8]], d: 'Ataque +30% por 8s.' }),
  flecha_estelar:S({ n: 'Flecha Estelar', k: 'proj', mp: 30, cd: 12, pw: 1.6, r: 30, speed: 36, cnt: 7, spread: 70, pierce: 1, el: 'raio', d: 'Leque de 7 flechas de luz.' }),
  tempestade_fl:S({ n: 'Tempestade de Flechas', k: 'zone', mp: 45, cd: 22, pw: 0.8, hits: 7, r: 7, range: 12, delay: 0.6, el: 'raio', d: 'O céu inteiro dispara.' }),
  // ---------- Aprendiz Arcano ----------
  bola_fogo:    S({ n: 'Bola de Fogo', k: 'proj', mp: 8, cd: 2.5, pw: 1.6, r: 24, speed: 22, el: 'fogo', stat: 'mag', boom: 2.5, fx: [['queimar', 0.5, 5]], d: 'Explode e queima.' }),
  lanca_gelo:   S({ n: 'Lança de Gelo', k: 'proj', mp: 10, cd: 4, pw: 1.9, r: 26, speed: 34, el: 'gelo', stat: 'mag', pierce: 1, fx: [['lento', 1, 3], ['atordoar', 0.2, 1]], d: 'Atravessa e deixa lento.' }),
  cadeia_raios: S({ n: 'Cadeia de Raios', k: 'nova', mp: 16, cd: 8, pw: 1.3, r: 7, el: 'raio', stat: 'mag', d: 'Raios em todos por perto.' }),
  barreira:     S({ n: 'Barreira Arcana', k: 'buff', mp: 14, cd: 18, who: 'team', fx: [['def', 1, 8]], d: 'Protege você e aliados.' }),
  meteoro:      S({ n: 'Meteoro', k: 'zone', mp: 40, cd: 15, pw: 3.2, r: 5.5, range: 12, delay: 1.1, el: 'fogo', stat: 'mag', fx: [['queimar', 0.6, 5]], d: 'Um meteoro cai do céu.' }),
  cataclismo:   S({ n: 'Cataclismo', k: 'zone', mp: 70, cd: 26, pw: 4.5, r: 9, range: 10, delay: 1.4, el: 'fogo', stat: 'mag', d: 'Fim do mundo em miniatura.' }),
  // ---------- Clérigo ----------
  cura:         S({ n: 'Cura', k: 'heal', mp: 10, cd: 5, pw: 2.2, who: 'team', d: 'Cura você e aliados.' }),
  luz_sagrada:  S({ n: 'Luz Sagrada', k: 'proj', mp: 7, cd: 2.5, pw: 1.5, r: 24, speed: 26, el: 'sagrado', stat: 'mag', d: 'Raio sagrado.' }),
  bencao:       S({ n: 'Bênção', k: 'buff', mp: 14, cd: 16, who: 'team', fx: [['regen', 1, 8]], d: 'Regeneração por 8s.' }),
  julgamento:   S({ n: 'Julgamento', k: 'zone', mp: 16, cd: 9, pw: 2.0, r: 3.5, range: 9, delay: 0.7, el: 'sagrado', stat: 'mag', fx: [['atordoar', 0.5, 1.2]], d: 'Coluna de luz que atordoa.' }),
  milagre:      S({ n: 'Milagre', k: 'heal', mp: 32, cd: 20, pw: 3.5, who: 'team', cleanse: 1, fx: [['def', 1, 6]], d: 'Cura forte, remove males e protege.' }),
  santuario:    S({ n: 'Santuário', k: 'nova', mp: 50, cd: 26, pw: 2.2, hits: 3, r: 8, el: 'sagrado', stat: 'mag', heal: 0.25, d: 'Área sagrada: fere inimigos e cura você.' }),
  // ---------- Ladino ----------
  golpe_furtivo:S({ n: 'Golpe Furtivo', k: 'melee', mp: 6, cd: 3, pw: 1.5, r: 2.6, arc: 90, crit: 45, d: 'Crítico quase garantido.' }),
  adaga_ven:    S({ n: 'Adaga Envenenada', k: 'proj', mp: 6, cd: 3.5, pw: 1, r: 20, speed: 30, fx: [['veneno', 0.95, 6]], d: 'Arremessa e envenena.' }),
  roubar:       S({ n: 'Roubar', k: 'melee', mp: 5, cd: 6, pw: 0.9, r: 2.6, arc: 90, sp: 'steal', d: 'Ataca e rouba ouro.' }),
  danca_facas:  S({ n: 'Dança das Facas', k: 'nova', mp: 16, cd: 9, pw: 0.85, hits: 3, r: 4.5, d: 'Lâminas giram ao redor.' }),
  exec_sombria: S({ n: 'Execução Sombria', k: 'dash', mp: 26, cd: 12, pw: 2.8, dist: 9, el: 'trevas', sp: 'exec', d: '+60% em alvos abaixo de 40%.' }),
  rei_ladroes:  S({ n: 'Fantasma Ladrão', k: 'nova', mp: 45, cd: 22, pw: 1.0, hits: 5, r: 7, el: 'trevas', sp: 'steal', d: 'Corta e rouba tudo ao redor.' }),
  // ---------- Guardião do Escudo ----------
  provocar:     S({ n: 'Provocar', k: 'buff', mp: 6, cd: 12, fx: [['provocar', 1, 6], ['def', 1, 6]], d: 'Atrai inimigos e defende.' }),
  retaliar:     S({ n: 'Escudo Retaliador', k: 'buff', mp: 8, cd: 14, fx: [['contra', 1, 6]], d: 'Devolve golpes corpo a corpo.' }),
  muralha:      S({ n: 'Muralha', k: 'buff', mp: 14, cd: 20, who: 'team', fx: [['def', 1, 8], ['regen', 1, 8]], d: 'Defesa e regeneração.' }),
  furia_escudo: S({ n: 'Golpe de Escudo', k: 'melee', mp: 12, cd: 6, pw: 1.7, r: 3, arc: 100, stat: 'def', fx: [['atordoar', 0.5, 1.2]], d: 'Dano baseado na DEF; atordoa.' }),
  escudo_ira:   S({ n: 'Escudo da Ira', k: 'nova', mp: 24, cd: 14, pw: 1.8, r: 6, stat: 'def', el: 'fogo', fx: [['queimar', 0.7, 5]], d: 'O escudo explode em chamas de ódio.' }),
  escudo_sup:   S({ n: 'Escudo Supremo', k: 'buff', mp: 40, cd: 30, who: 'team', fx: [['invul', 1, 3], ['contra', 1, 8]], d: 'Invulnerável por 3s.' }),
  // ---------- Caçador da Noite ----------
  chicote:      S({ n: 'Chicote Sagrado', k: 'melee', mp: 5, cd: 2, pw: 1.4, r: 5, arc: 40, el: 'sagrado', d: 'Chicotada de longo alcance.' }),
  agua_benta:   S({ n: 'Água Benta', k: 'zone', mp: 12, cd: 7, pw: 0.7, hits: 3, r: 3.5, range: 8, delay: 0.4, el: 'sagrado', fx: [['queimar', 0.6, 4]], d: 'Frasco que vira chamas sagradas.' }),
  machado:      S({ n: 'Machado Arremessado', k: 'proj', mp: 10, cd: 5, pw: 2.0, r: 22, speed: 20, pierce: 1, d: 'Pesado e atravessa.' }),
  cruz:         S({ n: 'Cruz Bumerangue', k: 'proj', mp: 18, cd: 9, pw: 1.1, r: 16, speed: 22, pierce: 1, back: 1, el: 'sagrado', d: 'Vai e volta.' }),
  grande_cruz:  S({ n: 'Grande Cruz', k: 'nova', mp: 34, cd: 15, pw: 2.5, r: 8, el: 'sagrado', d: 'Colunas de luz.' }),
  noite_branca: S({ n: 'Sinfonia da Alvorada', k: 'zone', mp: 55, cd: 24, pw: 1.1, hits: 6, r: 8, range: 8, delay: 0.6, el: 'sagrado', d: 'Chove luz sobre os mortos.' }),
  // ---------- Monge ----------
  punhos:       S({ n: 'Punhos Rápidos', k: 'melee', mp: 6, cd: 2.5, pw: 0.6, hits: 3, r: 2.4, arc: 90, d: 'Três socos.' }),
  chi:          S({ n: 'Chi Restaurador', k: 'heal', mp: 8, cd: 10, pw: 1.8, fx: [['regen', 1, 5]], d: 'Cura e regenera.' }),
  palma:        S({ n: 'Palma Atordoante', k: 'melee', mp: 10, cd: 6, pw: 1.3, r: 2.6, arc: 80, fx: [['atordoar', 0.7, 1.5]], d: 'Grande chance de atordoar.' }),
  cem_punhos:   S({ n: 'Cem Punhos', k: 'melee', mp: 20, cd: 10, pw: 0.5, hits: 8, r: 2.8, arc: 100, d: 'Oito golpes seguidos.' }),
  punho_divino: S({ n: 'Punho Divino', k: 'nova', mp: 32, cd: 14, pw: 2.2, r: 7, el: 'raio', d: 'Trovão ao redor.' }),
  punho_ceu:    S({ n: 'Punho do Céu', k: 'zone', mp: 50, cd: 22, pw: 4.2, r: 6, range: 6, delay: 0.8, el: 'raio', fx: [['atordoar', 0.8, 2]], d: 'Um soco que cai do céu.' }),
  // ---------- Bardo ----------
  coragem:      S({ n: 'Canção de Coragem', k: 'buff', mp: 10, cd: 14, who: 'team', fx: [['atq', 1, 8]], d: 'Ataque +30% no grupo.' }),
  melodia:      S({ n: 'Melodia Curativa', k: 'heal', mp: 12, cd: 8, pw: 1.4, who: 'team', d: 'Cura o grupo.' }),
  dissonancia:  S({ n: 'Nota Dissonante', k: 'nova', mp: 10, cd: 7, pw: 0.8, r: 7, el: 'raio', stat: 'mag', fx: [['fraco', 0.8, 6]], d: 'Enfraquece inimigos.' }),
  requiem:      S({ n: 'Réquiem', k: 'nova', mp: 20, cd: 10, pw: 1.6, r: 7, el: 'trevas', stat: 'mag', d: 'Canção fúnebre.' }),
  sinfonia:     S({ n: 'Sinfonia Heroica', k: 'buff', mp: 35, cd: 24, who: 'team', fx: [['atq', 1, 10], ['def', 1, 10], ['regen', 1, 10]], d: 'Fúria, proteção e regeneração.' }),
  opera_fim:    S({ n: 'Ópera do Fim', k: 'nova', mp: 55, cd: 24, pw: 1.2, hits: 5, r: 9, el: 'trevas', stat: 'mag', fx: [['lento', 1, 4]], d: 'O último ato.' }),
  // ---------- Cavaleiro Rúnico ----------
  lamina_runica:S({ n: 'Lâmina Rúnica', k: 'melee', mp: 8, cd: 2.5, pw: 1.6, r: 3, arc: 120, stat: 'hyb', el: 'raio', d: 'Aço e magia.' }),
  runa_gelo:    S({ n: 'Runa de Gelo', k: 'proj', mp: 10, cd: 4, pw: 1.5, r: 22, speed: 26, stat: 'hyb', el: 'gelo', fx: [['lento', 1, 3]], d: 'Congela e deixa lento.' }),
  runa_protecao:S({ n: 'Runa Protetora', k: 'buff', mp: 14, cd: 18, who: 'team', fx: [['def', 1, 8]], d: 'Defesa no grupo.' }),
  tempestade_r: S({ n: 'Tempestade Rúnica', k: 'nova', mp: 20, cd: 10, pw: 1.5, r: 6, stat: 'hyb', el: 'raio', d: 'Runas explodem ao redor.' }),
  runa_final:   S({ n: 'Runa do Fim', k: 'zone', mp: 34, cd: 14, pw: 3.6, r: 5, range: 8, delay: 0.9, stat: 'hyb', el: 'raio', d: 'A runa proibida.' }),
  runa_suprema: S({ n: 'Círculo Primordial', k: 'nova', mp: 55, cd: 24, pw: 1.3, hits: 5, r: 9, stat: 'hyb', el: 'gelo', fx: [['lento', 1, 4]], d: 'Todas as runas de uma vez.' }),
  // ---------- Alquimista ----------
  bomba:        S({ n: 'Bomba Incendiária', k: 'zone', mp: 10, cd: 5, pw: 1.1, r: 3.5, range: 9, delay: 0.5, el: 'fogo', stat: 'mag', fx: [['queimar', 0.6, 5]], d: 'Fogo em área.' }),
  elixir:       S({ n: 'Elixir', k: 'heal', mp: 8, cd: 9, pw: 2.6, d: 'Cura forte.' }),
  acido:        S({ n: 'Frasco de Ácido', k: 'proj', mp: 8, cd: 4, pw: 1.1, r: 20, speed: 22, stat: 'mag', boom: 2.5, fx: [['quebra', 0.9, 6]], d: 'Derrete armaduras.' }),
  pedra_filo:   S({ n: 'Pedra Filosofal', k: 'heal', mp: 0, cd: 25, pw: 1.4, who: 'team', sp: 'mp', d: 'Cura e restaura 40% do MP.' }),
  grande_expl:  S({ n: 'Grande Explosão', k: 'zone', mp: 36, cd: 14, pw: 3.0, r: 6, range: 9, delay: 0.9, el: 'fogo', stat: 'mag', d: 'A fórmula perfeita.' }),
  transmutacao: S({ n: 'Transmutação Total', k: 'nova', mp: 55, cd: 24, pw: 2.8, r: 8, stat: 'mag', el: 'trevas', fx: [['quebra', 1, 8], ['lento', 1, 4]], d: 'Transforma o chão em ácido.' }),
  // ---------- Lâmina Sombria ----------
  corte_sombra: S({ n: 'Corte Sombrio', k: 'melee', mp: 7, cd: 2.5, pw: 1.5, r: 2.8, arc: 100, el: 'trevas', crit: 30, d: 'Lâmina das trevas.' }),
  sangria:      S({ n: 'Sangria', k: 'melee', mp: 7, cd: 4, pw: 1.0, r: 2.8, arc: 100, fx: [['sangrar', 0.95, 6]], d: 'Causa sangramento.' }),
  passo_sombrio:S({ n: 'Passo Sombrio', k: 'dash', mp: 10, cd: 6, pw: 1.2, dist: 9, el: 'trevas', self: [['esquiva', 1, 3], ['atq', 1, 4]], d: 'Atravessa inimigos e some nas sombras.' }),
  assassinar:   S({ n: 'Assassinar', k: 'melee', mp: 16, cd: 9, pw: 2.0, r: 2.8, arc: 80, el: 'trevas', sp: 'assassin', d: '×2,5 em alvos abaixo de 35%.' }),
  mil_cortes:   S({ n: 'Mil Cortes', k: 'nova', mp: 30, cd: 14, pw: 0.7, hits: 5, r: 5, el: 'trevas', d: 'Corta tudo ao redor.' }),
  ceifa:        S({ n: 'Ceifa da Lua Nova', k: 'dash', mp: 50, cd: 22, pw: 4.5, dist: 14, el: 'trevas', sp: 'exec', d: 'Um traço negro que ceifa tudo no caminho.' }),
  // ---------- Monarca das Sombras ----------
  adaga_monarca:S({ n: 'Adaga do Monarca', k: 'melee', mp: 6, cd: 2, pw: 1.6, r: 2.8, arc: 110, el: 'trevas', d: 'Golpe preciso das trevas.' }),
  erguer:       S({ n: 'Erguer Sombras', k: 'summon', mp: 20, cd: 25, sum: 'sombra', dur: 30, d: 'Invoca soldados do seu exército de sombras (pressione F perto de inimigos caídos para extrair).' }),
  legiao:       S({ n: 'Legião Sombria', k: 'nova', mp: 18, cd: 10, pw: 0.8, r: 7, el: 'trevas', sp: 'legion', d: 'Mais forte quanto maior o exército.' }),
  dominio:      S({ n: 'Domínio do Monarca', k: 'buff', mp: 14, cd: 18, who: 'team', fx: [['atq', 1, 8], ['esquiva', 1, 4]], d: 'Aura do soberano.' }),
  governante:   S({ n: 'Mão do Governante', k: 'zone', mp: 36, cd: 14, pw: 2.4, r: 6, range: 10, delay: 0.6, el: 'trevas', sp: 'gov', fx: [['atordoar', 0.8, 1.5]], d: 'Esmaga e prende. Escala com sombras.' }),
  arise:        S({ n: 'Cavaleiro das Sombras', k: 'summon', mp: 45, cd: 40, sum: 'cavaleiro_sombra', dur: 40, d: 'Invoca o general do seu exército.' }),
  // ---------- Devorador Primordial ----------
  devorar:      S({ n: 'Devorar', k: 'melee', mp: 8, cd: 3, pw: 1.3, r: 3.2, arc: 120, el: 'trevas', stat: 'mag', sp: 'devour', d: 'Abaixo de 35%: devora e ganha atributos permanentes.' }),
  analise:      S({ n: 'Análise Total', k: 'nova', mp: 8, cd: 10, pw: 0.3, r: 9, stat: 'mag', fx: [['quebra', 1, 8], ['fraco', 1, 8]], d: 'Expõe as fraquezas de todos.' }),
  regeneracao:  S({ n: 'Regeneração Infinita', k: 'heal', mp: 16, cd: 14, pw: 1.6, who: 'team', fx: [['regen', 1, 8]], d: 'Cura e regeneração.' }),
  tempestade_ab:S({ n: 'Tempestade Abissal', k: 'zone', mp: 22, cd: 10, pw: 0.8, hits: 4, r: 5, range: 10, delay: 0.4, el: 'trevas', stat: 'mag', d: 'Um vórtice negro.' }),
  predador:     S({ n: 'Predador Absoluto', k: 'nova', mp: 40, cd: 16, pw: 1.8, r: 7, el: 'trevas', stat: 'mag', sp: 'devour', d: 'Tenta devorar todos ao redor.' }),
  fome:         S({ n: 'Fome Infinita', k: 'zone', mp: 60, cd: 26, pw: 1.0, hits: 6, r: 8, range: 8, delay: 0.5, el: 'trevas', stat: 'mag', ls: 0.3, d: 'Engole a luz e a vida ao redor.' }),
  // ---------- Rei Feiticeiro ----------
  lanca_negra:  S({ n: 'Lança Negra', k: 'proj', mp: 8, cd: 2, pw: 1.8, r: 26, speed: 30, el: 'trevas', stat: 'mag', pierce: 1, d: 'Magia de 5º círculo.' }),
  toque_morte:  S({ n: 'Toque da Morte', k: 'proj', mp: 14, cd: 7, pw: 1.4, r: 22, speed: 18, el: 'trevas', stat: 'mag', sp: 'death', d: '20% de morte instantânea (não em chefes).' }),
  explosao_ab:  S({ n: 'Explosão Abissal', k: 'nova', mp: 18, cd: 8, pw: 1.6, r: 7, el: 'trevas', stat: 'mag', d: 'Trevas ao redor.' }),
  desespero:    S({ n: 'Aura do Desespero', k: 'nova', mp: 18, cd: 14, pw: 0.3, r: 10, stat: 'mag', fx: [['fraco', 0.9, 8], ['quebra', 0.9, 8], ['lento', 0.9, 4]], d: 'Os inimigos tremem diante do rei.' }),
  rito_fim:     S({ n: 'Rito do Fim', k: 'zone', mp: 60, cd: 20, pw: 3.8, r: 8, range: 10, delay: 1.2, el: 'trevas', stat: 'mag', d: 'Magia de super-nível.' }),
  ser_supremo:  S({ n: 'O Ser Supremo', k: 'nova', mp: 90, cd: 35, pw: 5, r: 12, el: 'trevas', stat: 'mag', sp: 'death', d: 'Tudo ao redor morre ou quase.' }),
  // ---------- Príncipe Dhampir ----------
  golpe_sangue: S({ n: 'Golpe Sanguíneo', k: 'melee', mp: 7, cd: 2.5, pw: 1.7, r: 3, arc: 120, el: 'trevas', ls: 0.5, d: 'Rouba 50% do dano como vida.' }),
  nevoa:        S({ n: 'Forma de Névoa', k: 'dash', mp: 10, cd: 7, pw: 0.6, dist: 9, el: 'trevas', self: [['esquiva', 1, 4]], d: 'Vira névoa e atravessa.' }),
  chamas_alma:  S({ n: 'Chamas da Alma', k: 'nova', mp: 16, cd: 8, pw: 1.5, r: 6, el: 'fogo', stat: 'mag', fx: [['queimar', 0.5, 5]], d: 'Fogo azul ao redor.' }),
  sentenca:     S({ n: 'Sentença Carmesim', k: 'melee', mp: 22, cd: 10, pw: 2.8, r: 4, arc: 140, el: 'trevas', ls: 0.5, d: 'Golpe vampírico supremo.' }),
  noite_eterna: S({ n: 'Noite Eterna', k: 'nova', mp: 40, cd: 16, pw: 2.4, r: 8, el: 'trevas', ls: 0.3, d: 'A lua sangra sobre todos.' }),
  lua_sangue:   S({ n: 'Lua de Sangue', k: 'zone', mp: 70, cd: 28, pw: 1.4, hits: 6, r: 9, range: 6, delay: 0.8, el: 'trevas', ls: 0.25, d: 'Invoca a lua vermelha.' }),
  // ---------- Ninja (novo) ----------
  shuriken:     S({ n: 'Shuriken', k: 'proj', mp: 5, cd: 2, pw: 0.8, r: 22, speed: 34, cnt: 3, spread: 30, d: 'Três estrelas de aço.' }),
  kawarimi:     S({ n: 'Substituição', k: 'dash', mp: 8, cd: 6, pw: 0.5, dist: 10, self: [['esquiva', 1, 3]], d: 'Troca de lugar com um tronco.' }),
  clone:        S({ n: 'Clone das Sombras', k: 'summon', mp: 16, cd: 22, sum: 'clone', dur: 18, d: 'Cria um clone que luta.' }),
  vento:        S({ n: 'Lâmina do Vento', k: 'dash', mp: 14, cd: 8, pw: 1.8, dist: 10, d: 'Corta no caminho.' }),
  kunai:        S({ n: 'Tempestade de Kunai', k: 'proj', mp: 30, cd: 12, pw: 0.9, r: 22, speed: 34, cnt: 12, spread: 360, d: 'Kunais para todos os lados.' }),
  arte_final:   S({ n: 'Arte Proibida: Lua Crescente', k: 'nova', mp: 50, cd: 22, pw: 1.2, hits: 6, r: 8, el: 'raio', d: 'Mil cortes num piscar.' }),
  // ---------- Paladino (novo) ----------
  martelo:      S({ n: 'Martelo Sagrado', k: 'melee', mp: 7, cd: 2.5, pw: 1.6, r: 3, arc: 110, el: 'sagrado', d: 'Golpe abençoado.' }),
  aura_vida:    S({ n: 'Aura da Vida', k: 'heal', mp: 12, cd: 12, pw: 1.4, who: 'team', fx: [['regen', 1, 6]], d: 'Cura e regeneração.' }),
  escudo_fe:    S({ n: 'Escudo da Fé', k: 'buff', mp: 12, cd: 16, fx: [['def', 1, 8], ['contra', 1, 8]], d: 'Defesa e contra-ataque.' }),
  julgamento_p: S({ n: 'Juízo Final', k: 'zone', mp: 18, cd: 9, pw: 2.2, r: 4, range: 8, delay: 0.7, el: 'sagrado', fx: [['atordoar', 0.5, 1.2]], d: 'Luz que esmaga e atordoa.' }),
  arcanjo:      S({ n: 'Espada do Arcanjo', k: 'melee', mp: 34, cd: 14, pw: 3.6, r: 5.5, arc: 160, el: 'sagrado', d: 'Uma espada de luz gigante.' }),
  ascensao:     S({ n: 'Ascensão', k: 'buff', mp: 55, cd: 32, who: 'team', fx: [['invul', 1, 3], ['atq', 1, 10], ['regen', 1, 10]], d: 'Asas de luz: invulnerável e forte.' }),
  // ---------- Domador de Dragões (novo) ----------
  sopro:        S({ n: 'Sopro de Fogo', k: 'melee', mp: 8, cd: 3, pw: 0.6, hits: 3, r: 6, arc: 50, el: 'fogo', stat: 'mag', fx: [['queimar', 0.5, 4]], d: 'Cone de chamas.' }),
  dragonete:    S({ n: 'Chamar Dragonete', k: 'summon', mp: 20, cd: 30, sum: 'dragonete', dur: 30, d: 'Um filhote de dragão luta ao seu lado.' }),
  asa:          S({ n: 'Asa Cortante', k: 'dash', mp: 10, cd: 7, pw: 1.5, dist: 9, d: 'Investida alada.' }),
  rugido:       S({ n: 'Rugido Dracônico', k: 'nova', mp: 12, cd: 14, pw: 0.4, r: 7, fx: [['fraco', 0.9, 6], ['atordoar', 0.3, 1]], self: [['atq', 1, 8]], d: 'Enfraquece inimigos e te enfurece.' }),
  dragao_ancestral: S({ n: 'Dragão Ancestral', k: 'zone', mp: 40, cd: 16, pw: 3.2, r: 7, range: 10, delay: 1, el: 'fogo', stat: 'mag', fx: [['queimar', 0.7, 6]], d: 'Um dragão cospe fogo do céu.' }),
  rei_dragoes:  S({ n: 'Rei dos Dragões', k: 'summon', mp: 60, cd: 45, sum: 'dragao', dur: 30, d: 'Invoca um dragão adulto.' }),

  // ---------- inimigos ----------
  e_melee:  S({ n: 'Golpe', k: 'melee', cd: 1.6, pw: 1, r: 2.2, arc: 90 }),
  e_bite:   S({ n: 'Mordida', k: 'melee', cd: 1.4, pw: 1, r: 2, arc: 90, ls: 0.4 }),
  e_poison: S({ n: 'Ferrão', k: 'melee', cd: 1.6, pw: 0.9, r: 2.2, arc: 90, fx: [['veneno', 0.6, 5]] }),
  e_claw:   S({ n: 'Garra', k: 'melee', cd: 1.4, pw: 1, r: 2.2, arc: 100, fx: [['sangrar', 0.4, 5]] }),
  e_orb:    S({ n: 'Orbe Negro', k: 'proj', cd: 2.4, pw: 1.1, r: 18, speed: 12, stat: 'mag', el: 'trevas' }),
  e_fire:   S({ n: 'Chama', k: 'proj', cd: 2.6, pw: 1.2, r: 18, speed: 13, stat: 'mag', el: 'fogo', fx: [['queimar', 0.4, 4]] }),
  e_zap:    S({ n: 'Olhar Elétrico', k: 'proj', cd: 2.4, pw: 1.1, r: 18, speed: 16, stat: 'mag', el: 'raio', fx: [['lento', 0.5, 2]] }),
  e_slam:   S({ n: 'Esmagar', k: 'zone', cd: 5, pw: 1.8, r: 3.5, range: 0, delay: 1.0 }),
  e_ring:   S({ n: 'Anel de Trevas', k: 'proj', cd: 6, pw: 1.0, r: 20, speed: 10, cnt: 12, spread: 360, stat: 'mag', el: 'trevas' }),
  e_fall:   S({ n: 'Chuva Profana', k: 'zone', cd: 7, pw: 1.6, r: 4, range: 'target', delay: 1.2, stat: 'mag', el: 'fogo' }),
  e_charge: S({ n: 'Investida', k: 'dash', cd: 7, pw: 1.5, dist: 10 }),
  e_summon: S({ n: 'Chamado', k: 'summon', cd: 14 }),
};

/* Classes. sk: 4 habilidades (níveis 1, 3, 6, 10) · evo1 (nível 20) · evo2 (nível 40)
   atk: ataque básico · mdl: aparência do modelo 3D */
export const SK_LV = [1, 3, 6, 10];
export const EVO = [{ lv: 20, cost: 1500 }, { lv: 40, cost: 6000 }];

export const CL = {
  espadachim: { n: 'Espadachim', r: 'C', role: 'Dano físico equilibrado', atk: 'b_melee', st: { hp: 120, mp: 30, atk: 17, mag: 6, def: 12, res: 8, spd: 11, crit: 8 },
    sk: ['corte_duplo', 'postura', 'investida', 'lamina_temp'], evo: [['Mestre da Lâmina', 'corte_celeste'], ['Santo da Espada', 'mil_laminas']],
    mdl: { body: 0x8a95a5, trim: 0x4a5568, hair: 0x6b4a2b, cape: null, hat: 'bandana', hatc: 0xb8323f, wpn: 'sword' } },
  arqueiro: { n: 'Arqueiro', r: 'C', role: 'Crítico e veneno à distância', atk: 'b_bow', st: { hp: 95, mp: 35, atk: 16, mag: 8, def: 8, res: 9, spd: 15, crit: 15 },
    sk: ['tiro_preciso', 'flecha_ven', 'chuva_flechas', 'olho_falcao'], evo: [['Sentinela Élfico', 'flecha_estelar'], ['Arqueiro Celestial', 'tempestade_fl']],
    mdl: { body: 0x3f6b3a, trim: 0x2d4a2a, hair: 0xd9b56b, cape: 0x244022, hat: 'hood', hatc: 0x2f5a2f, wpn: 'bow' } },
  aprendiz: { n: 'Aprendiz Arcano', r: 'C', role: 'Magia elemental', atk: 'b_fire', st: { hp: 80, mp: 60, atk: 6, mag: 19, def: 6, res: 13, spd: 11, crit: 6 },
    sk: ['bola_fogo', 'lanca_gelo', 'cadeia_raios', 'barreira'], evo: [['Arquimago', 'meteoro'], ['Sábio Arcano', 'cataclismo']],
    mdl: { body: 0x3b4fa0, trim: 0x2a3670, hair: 0xc9c9d9, cape: 0x1e2a5a, hat: 'wizard', hatc: 0x2a3670, wpn: 'staff', glow: 0x6fd3ff } },
  clerigo: { n: 'Clérigo', r: 'C', role: 'Cura e luz sagrada', atk: 'b_holy', st: { hp: 100, mp: 60, atk: 8, mag: 16, def: 10, res: 14, spd: 10, crit: 5 },
    sk: ['cura', 'luz_sagrada', 'bencao', 'julgamento'], evo: [['Santo', 'milagre'], ['Avatar Divino', 'santuario']],
    mdl: { body: 0xe8e4da, trim: 0xc9a94a, hair: 0xe8d7a8, cape: 0xd9d2c0, hat: 'hood', hatc: 0xe8e4da, wpn: 'staff', glow: 0xffe27a } },
  ladino: { n: 'Ladino', r: 'C', role: 'Veloz, crítico e roubo', atk: 'b_melee', st: { hp: 90, mp: 35, atk: 15, mag: 8, def: 8, res: 8, spd: 17, crit: 20 },
    sk: ['golpe_furtivo', 'adaga_ven', 'roubar', 'danca_facas'], evo: [['Mestre das Sombras', 'exec_sombria'], ['Rei dos Ladrões', 'rei_ladroes']],
    mdl: { body: 0x4a3b5c, trim: 0x2b2236, hair: 0x2b2b2b, cape: null, hat: 'bandana', hatc: 0x5c2b3a, wpn: 'dagger', dual: 1 } },

  guardiao: { n: 'Guardião do Escudo', r: 'B', role: 'Tanque: provoca e contra-ataca', passive: 'Recebe 15% menos dano.', atk: 'b_melee', st: { hp: 160, mp: 35, atk: 10, mag: 6, def: 20, res: 14, spd: 8, crit: 5 },
    sk: ['provocar', 'retaliar', 'muralha', 'furia_escudo'], evo: [['Escudo Lendário', 'escudo_ira'], ['Escudo Supremo', 'escudo_sup']],
    mdl: { body: 0x6a7f3a, trim: 0x3d4a22, hair: 0x5a3a22, cape: 0x4a2e1c, hat: 'none', wpn: 'shield', glow: 0x7ec46a } },
  cacador: { n: 'Caçador da Noite', r: 'B', role: 'Exterminador de mortos-vivos', passive: '+40% de dano contra mortos-vivos e demônios.', atk: 'b_long', st: { hp: 115, mp: 35, atk: 17, mag: 9, def: 11, res: 10, spd: 12, crit: 10 },
    sk: ['chicote', 'agua_benta', 'machado', 'cruz'], evo: [['Algoz da Noite', 'grande_cruz'], ['Lenda da Alvorada', 'noite_branca']],
    mdl: { body: 0x7a2e2a, trim: 0x4a1c1a, hair: 0x8a5a2b, cape: 0x5a2a1a, hat: 'none', wpn: 'whip' } },
  monge: { n: 'Monge', r: 'B', role: 'Combos e atordoamento', atk: 'b_melee', st: { hp: 115, mp: 40, atk: 16, mag: 8, def: 10, res: 10, spd: 14, crit: 12 },
    sk: ['punhos', 'chi', 'palma', 'cem_punhos'], evo: [['Punho Celestial', 'punho_divino'], ['Buda de Ferro', 'punho_ceu']],
    mdl: { body: 0xd9822b, trim: 0x9a5a1b, hair: 0xf1c7a5, cape: null, hat: 'bald', wpn: 'fists' } },
  bardo: { n: 'Bardo', r: 'B', role: 'Buffs e cura', atk: 'b_magic', st: { hp: 95, mp: 60, atk: 9, mag: 15, def: 8, res: 12, spd: 12, crit: 6 },
    sk: ['coragem', 'melodia', 'dissonancia', 'requiem'], evo: [['Maestro', 'sinfonia'], ['Lenda Viva', 'opera_fim']],
    mdl: { body: 0x2a7a7a, trim: 0x1c4a5a, hair: 0xc4733a, cape: 0x5a1c4a, hat: 'feather', hatc: 0x7a2a5a, wpn: 'lute' } },
  ninja: { n: 'Ninja', r: 'B', role: 'Mobilidade, shurikens e clones', atk: 'b_melee', st: { hp: 95, mp: 40, atk: 16, mag: 9, def: 8, res: 9, spd: 18, crit: 18 },
    sk: ['shuriken', 'kawarimi', 'vento', 'clone'], evo: [['Jōnin', 'kunai'], ['Sombra Sem Nome', 'arte_final']],
    mdl: { body: 0x22222e, trim: 0x15151c, hair: 0x111111, cape: null, hat: 'mask', hatc: 0x2a2a3a, wpn: 'dagger', scarf: 0xb8323f } },

  cav_runico: { n: 'Cavaleiro Rúnico', r: 'A', role: 'Híbrido de aço e runas', atk: 'b_melee', st: { hp: 125, mp: 50, atk: 15, mag: 15, def: 12, res: 12, spd: 11, crit: 8 },
    sk: ['lamina_runica', 'runa_gelo', 'runa_protecao', 'tempestade_r'], evo: [['Lorde Rúnico', 'runa_final'], ['Rei das Runas', 'runa_suprema']],
    mdl: { body: 0x3a5a8a, trim: 0x22385a, hair: 0x555555, cape: 0x1c2a4a, hat: 'helmet', hatc: 0x9ab8d8, wpn: 'sword', glow: 0x7fe0ff } },
  alquimista: { n: 'Alquimista', r: 'A', role: 'Bombas, ácido e elixires', atk: 'b_magic', st: { hp: 95, mp: 60, atk: 8, mag: 17, def: 9, res: 12, spd: 12, crit: 6 },
    sk: ['bomba', 'elixir', 'acido', 'pedra_filo'], evo: [['Grão-Alquimista', 'grande_expl'], ['Senhor da Transmutação', 'transmutacao']],
    mdl: { body: 0x6a5a3a, trim: 0x4a3a22, hair: 0xa0522d, cape: 0x3a2e1c, hat: 'goggles', hatc: 0xc9a94a, wpn: 'flask', glow: 0x7bff9a } },
  lamina: { n: 'Lâmina Sombria', r: 'A', role: 'Assassino de críticos', atk: 'b_melee', st: { hp: 95, mp: 40, atk: 19, mag: 8, def: 8, res: 8, spd: 18, crit: 25 },
    sk: ['corte_sombra', 'sangria', 'passo_sombrio', 'assassinar'], evo: [['Ceifador', 'mil_cortes'], ['Deus da Morte', 'ceifa']],
    mdl: { body: 0x2a2236, trim: 0x15111c, hair: 0x1a1a1a, cape: 0x3a1c2a, hat: 'mask', hatc: 0x1a1a24, wpn: 'dagger', dual: 1 } },
  paladino: { n: 'Paladino', r: 'A', role: 'Tanque sagrado que cura', atk: 'b_melee', st: { hp: 145, mp: 45, atk: 15, mag: 12, def: 17, res: 14, spd: 10, crit: 6 },
    sk: ['martelo', 'aura_vida', 'escudo_fe', 'julgamento_p'], evo: [['Cruzado', 'arcanjo'], ['Paladino Celeste', 'ascensao']],
    mdl: { body: 0xd8d8e0, trim: 0xc9a94a, hair: 0xd9b56b, cape: 0x2a4aa0, hat: 'helmet', hatc: 0xe8e8f0, wpn: 'hammer', glow: 0xffe27a } },
  domador: { n: 'Domador de Dragões', r: 'A', role: 'Fogo e um dragão aliado', atk: 'b_fire', st: { hp: 120, mp: 50, atk: 14, mag: 16, def: 11, res: 11, spd: 12, crit: 8 },
    sk: ['sopro', 'asa', 'dragonete', 'rugido'], evo: [['Cavaleiro Dragão', 'dragao_ancestral'], ['Rei dos Dragões', 'rei_dragoes']],
    mdl: { body: 0x8a2a1a, trim: 0x4a1408, hair: 0x2a1a0a, cape: 0x5a1408, hat: 'horns', hatc: 0xd9c9a0, wpn: 'spear' } },

  monarca: { n: 'Monarca das Sombras', r: 'S', role: 'Ergue um exército de sombras', passive: 'Pressione F perto de um inimigo derrotado para extrair sua sombra (até 50). Sombras fortalecem suas habilidades e lutam ao seu lado.', atk: 'b_melee', st: { hp: 130, mp: 55, atk: 21, mag: 12, def: 12, res: 12, spd: 16, crit: 18 },
    sk: ['adaga_monarca', 'erguer', 'legiao', 'dominio'], evo: [['Monarca Absoluto', 'governante'], ['Rei das Sombras', 'arise']],
    mdl: { body: 0x1a1a2a, trim: 0x0d0d18, hair: 0x111111, cape: 0x14142a, hat: 'none', wpn: 'dagger', dual: 1, eye: 0x4fc3ff, glow: 0x6a5aff } },
  devorador: { n: 'Devorador Primordial', r: 'S', role: 'Devora inimigos e cresce sem limite', passive: 'Regenera 1,5% da vida por segundo. Inimigos devorados dão atributos permanentes.', atk: 'b_magic', st: { hp: 140, mp: 60, atk: 15, mag: 18, def: 13, res: 14, spd: 12, crit: 10 },
    sk: ['devorar', 'analise', 'regeneracao', 'tempestade_ab'], evo: [['Soberano Devorador', 'predador'], ['Deus Devorador', 'fome']],
    mdl: { slime: 1, body: 0x3a8ad8, trim: 0x2a6ab8, hair: 0x5ab8ff, eye: 0xffd34a } },
  rei_morto: { n: 'Rei Feiticeiro', r: 'S', role: 'Magia de morte suprema', passive: 'Imune a veneno e a trevas.', atk: 'b_magic', st: { hp: 115, mp: 90, atk: 8, mag: 24, def: 12, res: 18, spd: 10, crit: 8 },
    sk: ['lanca_negra', 'toque_morte', 'explosao_ab', 'desespero'], evo: [['Rei Supremo', 'rito_fim'], ['Ser Supremo', 'ser_supremo']],
    mdl: { body: 0x2a1a3a, trim: 0xc9a94a, hair: 0xe8e2d0, skin: 0xe8e2d0, cape: 0x1a0d24, hat: 'crown', hatc: 0xc9a94a, wpn: 'staff', eye: 0xff3a3a, glow: 0xb569ff } },

  dhampir: { n: 'Príncipe Dhampir', r: 'SS', role: 'Meio-vampiro que domina a noite', passive: 'Ataques básicos roubam 15% do dano como vida.', atk: 'b_melee', st: { hp: 140, mp: 60, atk: 21, mag: 18, def: 13, res: 14, spd: 16, crit: 15 },
    sk: ['golpe_sangue', 'nevoa', 'chamas_alma', 'sentenca'], evo: [['Lorde da Noite Eterna', 'noite_eterna'], ['Imperador Carmesim', 'lua_sangue']],
    mdl: { body: 0x1a1a24, trim: 0x5a1020, hair: 0xe8e8f0, skin: 0xf2e6ea, cape: 0x7a1020, hat: 'none', wpn: 'sword', eye: 0xffd34a } },
};

/* Aliados invocados */
export const SUMMON = {
  sombra:           { n: 'Soldado Sombrio', hp: 0.45, atk: 0.55, spd: 6, r: 2.2, col: 0x1a1a3a, eye: 0x4fc3ff, kind: 'melee', scale: 0.95 },
  cavaleiro_sombra: { n: 'General das Sombras', hp: 1.4, atk: 1.3, spd: 6.5, r: 3, col: 0x101024, eye: 0x9a7aff, kind: 'melee', scale: 1.5 },
  clone:            { n: 'Clone', hp: 0.4, atk: 0.7, spd: 8, r: 2.2, col: 0x22222e, eye: 0xffffff, kind: 'melee', scale: 1 },
  dragonete:        { n: 'Dragonete', hp: 0.6, atk: 0.7, spd: 7, r: 10, col: 0xc0402a, eye: 0xffd34a, kind: 'ranged', scale: 0.8, fly: 1 },
  dragao:           { n: 'Dragão Rubro', hp: 2.0, atk: 1.4, spd: 7, r: 12, col: 0x9a1a1a, eye: 0xffd34a, kind: 'ranged', scale: 1.8, fly: 1 },
};

/* Inimigos. st no nível 1 (cresce com o nível). ai: melee | ranged · spd = velocidade de movimento */
export const EN = {
  esqueleto: { n: 'Esqueleto', mdl: 'skeleton', st: { hp: 60, atk: 13, mag: 4, def: 9, res: 6 }, spd: 3.2, ai: 'melee', sk: ['e_melee'], weak: ['sagrado'], res: ['trevas'], tags: ['morto'] },
  morcego:   { n: 'Morcego Sanguíneo', mdl: 'bat', st: { hp: 40, atk: 11, mag: 4, def: 5, res: 6 }, spd: 5, ai: 'melee', sk: ['e_bite'], weak: ['raio', 'sagrado'], fly: 1 },
  zumbi:     { n: 'Carniçal', mdl: 'zombie', st: { hp: 85, atk: 13, mag: 4, def: 8, res: 5 }, spd: 2.4, ai: 'melee', sk: ['e_claw'], weak: ['fogo', 'sagrado'], tags: ['morto'] },
  slime:     { n: 'Lodo Ácido', mdl: 'slime', st: { hp: 70, atk: 10, mag: 9, def: 6, res: 10 }, spd: 2.6, ai: 'melee', sk: ['e_poison'], weak: ['fogo'], res: ['fis'] },
  lobo:      { n: 'Lobo Sombrio', mdl: 'wolf', st: { hp: 58, atk: 15, mag: 4, def: 7, res: 6 }, spd: 5.5, ai: 'melee', sk: ['e_claw'], weak: ['fogo'] },
  aranha:    { n: 'Aranha Tecelã', mdl: 'spider', st: { hp: 58, atk: 12, mag: 6, def: 8, res: 7 }, spd: 4, ai: 'melee', sk: ['e_poison'], weak: ['fogo'] },
  fantasma:  { n: 'Espectro', mdl: 'ghost', st: { hp: 48, atk: 6, mag: 14, def: 22, res: 5 }, spd: 3, ai: 'ranged', sk: ['e_orb'], weak: ['sagrado', 'raio'], res: ['fis', 'trevas'], tags: ['morto'], fly: 1 },
  cultista:  { n: 'Cultista da Lua', mdl: 'cultist', st: { hp: 55, atk: 5, mag: 15, def: 6, res: 12 }, spd: 3, ai: 'ranged', sk: ['e_fire'], weak: ['sagrado'] },
  cavaleiro: { n: 'Cavaleiro Maldito', mdl: 'knight', st: { hp: 105, atk: 16, mag: 4, def: 18, res: 8 }, spd: 2.8, ai: 'melee', sk: ['e_melee', 'e_charge'], weak: ['raio', 'sagrado'], res: ['fis'], tags: ['morto'] },
  gargula:   { n: 'Gárgula', mdl: 'gargoyle', st: { hp: 78, atk: 14, mag: 8, def: 15, res: 10 }, spd: 4.2, ai: 'melee', sk: ['e_claw'], weak: ['raio'], res: ['fogo'], fly: 1 },
  vampiro:   { n: 'Vampiro Menor', mdl: 'vampire', st: { hp: 90, atk: 15, mag: 14, def: 10, res: 12 }, spd: 4, ai: 'melee', sk: ['e_bite', 'e_orb'], weak: ['sagrado', 'fogo'], res: ['trevas'], tags: ['morto', 'demonio'] },
  golem:     { n: 'Golem de Cristal', mdl: 'golem', st: { hp: 145, atk: 15, mag: 6, def: 24, res: 6 }, spd: 2, ai: 'melee', sk: ['e_melee', 'e_slam'], weak: ['raio', 'fis'], res: ['gelo', 'fogo'] },
  olho:      { n: 'Olho Abissal', mdl: 'eye', st: { hp: 52, atk: 5, mag: 17, def: 8, res: 14 }, spd: 2.5, ai: 'ranged', sk: ['e_zap'], weak: ['sagrado'], res: ['trevas'], fly: 1 },
  demonio:   { n: 'Demônio Menor', mdl: 'demon', st: { hp: 110, atk: 18, mag: 16, def: 12, res: 12 }, spd: 3.6, ai: 'melee', sk: ['e_melee', 'e_fire'], weak: ['sagrado', 'gelo'], res: ['fogo', 'trevas'], tags: ['demonio'] },
  mimico:    { n: 'Mímico', mdl: 'chest', st: { hp: 120, atk: 18, mag: 8, def: 14, res: 14 }, spd: 3.5, ai: 'melee', sk: ['e_bite', 'e_charge'], weak: ['raio'], mimic: 1 },

  // Chefes: alternam entre as habilidades da lista; summon chama adds
  rei_esqueleto: { n: 'Rei Esqueleto', mdl: 'skeleton', boss: 1, scale: 2.2, tint: 0xe8d9a0, st: { hp: 420, atk: 16, mag: 10, def: 12, res: 10 }, spd: 3, ai: 'melee', sk: ['e_melee', 'e_slam', 'e_summon'], adds: 'esqueleto', weak: ['sagrado'], res: ['trevas'], tags: ['morto'],
    lines: ['Mais um invocado... Meus ossos lembram de vocês.', 'Ajoelhe-se diante do Rei das Catacumbas!'] },
  matriarca: { n: 'Matriarca Aranha', mdl: 'spider', boss: 1, scale: 2.6, tint: 0x5a1a3a, st: { hp: 480, atk: 17, mag: 12, def: 12, res: 10 }, spd: 4.2, ai: 'melee', sk: ['e_poison', 'e_charge', 'e_summon'], adds: 'aranha', weak: ['fogo'],
    lines: ['Meus filhos estão com fome.', 'Fiquem quietos na teia... vai doer menos.'] },
  conde: { n: 'Conde Carmesim', mdl: 'vampire', boss: 1, scale: 2, tint: 0xa0102a, st: { hp: 540, atk: 18, mag: 18, def: 13, res: 15 }, spd: 4.5, ai: 'melee', sk: ['e_bite', 'e_ring', 'e_fall', 'e_summon'], adds: 'morcego', weak: ['sagrado'], res: ['trevas'], tags: ['morto', 'demonio'],
    lines: ['Que é um homem? Uma pilha miserável de sonhos... e sangue.', 'Esta noite, o castelo bebe de vocês.'] },
  colosso: { n: 'Colosso de Cristal', mdl: 'golem', boss: 1, scale: 2.6, tint: 0x9a5aff, st: { hp: 680, atk: 18, mag: 10, def: 26, res: 10 }, spd: 2.4, ai: 'melee', sk: ['e_melee', 'e_slam', 'e_ring'], weak: ['raio'], res: ['gelo', 'fogo'],
    lines: ['...', 'INTRUSOS. CRISTALIZAR.'] },
  arquiduque: { n: 'Arquiduque Infernal', mdl: 'demon', boss: 1, scale: 2.4, tint: 0x8a1020, st: { hp: 740, atk: 20, mag: 20, def: 15, res: 15 }, spd: 4, ai: 'melee', sk: ['e_melee', 'e_fall', 'e_ring', 'e_charge', 'e_summon'], adds: 'demonio', weak: ['sagrado'], res: ['fogo', 'trevas'], tags: ['demonio'],
    lines: ['Um Jogador? O Sistema mandou outro brinquedo.', 'Queime, e talvez eu lembre seu nome.'] },
  rei_sem_nome: { n: 'O Rei Sem Nome', mdl: 'knight', boss: 1, scale: 2.4, tint: 0x1a1a24, st: { hp: 860, atk: 22, mag: 18, def: 18, res: 18 }, spd: 4.5, ai: 'melee', sk: ['e_melee', 'e_charge', 'e_ring', 'e_fall', 'e_slam'], weak: [], res: ['trevas'], tags: ['morto'],
    lines: ['Eu também fui invocado, um dia.', 'O caminho de casa passa por mim. Ninguém passou.'] },
  guardiao_torre: { n: 'Guardião da Torre', mdl: 'gargoyle', boss: 1, scale: 2.4, tint: 0x4a4a6a, st: { hp: 500, atk: 17, mag: 14, def: 16, res: 14 }, spd: 4, ai: 'melee', sk: ['e_claw', 'e_slam', 'e_charge'], weak: ['raio'],
    lines: ['A Torre testa todos que sobem.', 'Prove que merece o próximo andar.'] },
};

export const DG = [
  { id: 'catacumbas', n: 'Catacumbas Esquecidas', rank: 'E', lv: [1, 4], rooms: 5, pool: ['esqueleto', 'morcego', 'zumbi', 'slime'], boss: 'rei_esqueleto', bossLv: 5, theme: 'crypt', d: 'Ossos que não aceitam o descanso.' },
  { id: 'floresta', n: 'Floresta dos Enforcados', rank: 'D', lv: [6, 9], rooms: 6, pool: ['lobo', 'aranha', 'fantasma', 'slime', 'morcego'], boss: 'matriarca', bossLv: 11, theme: 'forest', d: 'Árvores que sussurram nomes.' },
  { id: 'castelo', n: 'Castelo do Conde Carmesim', rank: 'C', lv: [12, 16], rooms: 6, pool: ['morcego', 'cavaleiro', 'gargula', 'fantasma', 'vampiro', 'cultista'], boss: 'conde', bossLv: 18, theme: 'castle', d: 'Surge apenas na lua de sangue.' },
  { id: 'cavernas', n: 'Cavernas de Cristal Vivo', rank: 'B', lv: [20, 24], rooms: 7, pool: ['golem', 'slime', 'olho', 'aranha'], boss: 'colosso', bossLv: 27, theme: 'cave', d: 'Cristais que se movem.' },
  { id: 'fenda', n: 'Fenda Vermelha', rank: 'A', lv: [30, 36], rooms: 7, pool: ['demonio', 'cavaleiro', 'vampiro', 'olho', 'gargula'], boss: 'arquiduque', bossLv: 40, theme: 'rift', d: 'Um portal instável.' },
  { id: 'abismo', n: 'Abismo do Rei Sem Nome', rank: 'S', lv: [45, 52], rooms: 8, pool: ['demonio', 'cavaleiro', 'golem', 'vampiro', 'olho', 'fantasma'], boss: 'rei_sem_nome', bossLv: 56, theme: 'abyss', d: 'Dizem que lá está o caminho de casa.' },
];

export const THEMES = {
  hub:    { sky: 0x2a0d1e, fog: 0x1a0812, ground: 0x2a2228, wall: 0x1a1218, light: 0xff8a7a },
  crypt:  { sky: 0x0e0c14, fog: 0x0e0c14, ground: 0x2a2630, wall: 0x3a3440, light: 0x9a8aff },
  forest: { sky: 0x08120c, fog: 0x0c1810, ground: 0x1c2a1a, wall: 0x14200f, light: 0x7aff9a },
  castle: { sky: 0x1a0408, fog: 0x200810, ground: 0x3a1a20, wall: 0x2a0d14, light: 0xff4a5a },
  cave:   { sky: 0x050a18, fog: 0x0a1428, ground: 0x1a2a44, wall: 0x2a4a7a, light: 0x6ac8ff },
  rift:   { sky: 0x200408, fog: 0x300810, ground: 0x4a1018, wall: 0x2a0408, light: 0xff6a2a },
  abyss:  { sky: 0x020206, fog: 0x05050e, ground: 0x10101c, wall: 0x1a1a2a, light: 0x4fc3ff },
  tower:  { sky: 0x140a1e, fog: 0x1e1028, ground: 0x2e1c38, wall: 0x3a2448, light: 0xffb347 },
};

export const TOWER_MAX = 100;
export const TOWER_POOLS = [
  ['esqueleto', 'morcego', 'slime', 'zumbi'],
  ['lobo', 'aranha', 'fantasma', 'cultista', 'zumbi'],
  ['cavaleiro', 'gargula', 'vampiro', 'cultista', 'fantasma'],
  ['golem', 'olho', 'vampiro', 'gargula', 'aranha'],
  ['demonio', 'cavaleiro', 'olho', 'vampiro', 'golem'],
];
export const TOWER_BOSSES = ['guardiao_torre', 'rei_esqueleto', 'matriarca', 'conde', 'colosso', 'arquiduque', 'rei_sem_nome'];

export const IT = {
  pocao:  { n: 'Poção de Vida', p: 50, d: 'Cura 40% da vida. Tecla Q.' },
  eter:   { n: 'Éter', p: 80, d: 'Recupera 50% do MP. Tecla Z.' },
};
export const SHOP = { selo: 400, tomo: 250 };

export const RANKS = [
  { r: 'E', xp: 0 }, { r: 'D', xp: 600 }, { r: 'C', xp: 2500 }, { r: 'B', xp: 7000 },
  { r: 'A', xp: 16000 }, { r: 'S', xp: 35000 }, { r: 'Nacional', xp: 80000 },
];

export const EQ = {
  // ":f" = feminino (concordância do adjetivo)
  arma:     { n: 'Arma', bases: ['Espada:f', 'Lança:f', 'Cajado', 'Adaga:f', 'Chicote', 'Machado', 'Arco', 'Grimório'] },
  armadura: { n: 'Armadura', bases: ['Cota de Malha:f', 'Manto', 'Couraça:f', 'Túnica:f', 'Armadura:f'] },
  reliquia: { n: 'Relíquia', bases: ['Anel', 'Amuleto', 'Rosário', 'Brinco', 'Medalhão'] },
};
export const EQ_PRE = { C: [['Gasto', 'Gasta'], ['Simples', 'Simples']], B: [['Refinado', 'Refinada'], ['Afiado', 'Afiada']], A: [['Encantado', 'Encantada'], ['Rúnico', 'Rúnica']], S: [['Lendário', 'Lendária'], ['Ancestral', 'Ancestral']], SS: [['Mítico', 'Mítica'], ['Divino', 'Divina']] };
export const EQ_SUF = ['da Lua Rubra', 'do Eclipse', 'de Sangue', 'do Vazio', 'da Aurora', 'do Corvo', 'das Catacumbas', 'do Abismo'];

/* Missões diárias do Sistema (3 sorteadas por dia) */
export const MISSIONS = [
  { id: 'kill', n: 'Derrote {n} inimigos', min: 30, max: 60, rw: { gold: 300 } },
  { id: 'floor', n: 'Vença {n} andares da Torre', min: 3, max: 6, rw: { selos: 1 } },
  { id: 'fenda', n: 'Feche {n} Fenda(s)', min: 1, max: 1, rw: { selos: 1, gold: 200 } },
  { id: 'skill', n: 'Use habilidades {n} vezes', min: 40, max: 80, rw: { gold: 250 } },
  { id: 'boss', n: 'Derrote {n} chefe(s)', min: 1, max: 2, rw: { selos: 1 } },
  { id: 'elite', n: 'Derrote {n} elites', min: 2, max: 4, rw: { gold: 350 } },
];
