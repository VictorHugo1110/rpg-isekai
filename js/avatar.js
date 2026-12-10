/* ==========================================================
   AVATAR — personagens com proporções humanas, rosto pintado
   (olhos, íris, sobrancelhas, nariz, boca), cabelos, roupas
   por classe e skins. Tudo procedural, sem arquivos externos.
   ========================================================== */
import * as THREE from 'three';
import { mat, attachWeapon } from './models.js';

/* ---------------- aparência do jogador ---------------- */
export const SKIN_TONES = [0xf6dcc6, 0xeec0a0, 0xd9a07a, 0xb57a52, 0x8a5636, 0x5e3a24];
export const HAIR_COLS = [0x15100e, 0x3e2616, 0x7a4a24, 0xc99a5a, 0xe8e0d4, 0xa8202e, 0x2c4aa8, 0x5a2a7a, 0x9aa0a8, 0x2a7a5a];
export const EYE_COLS = ['#4a2e16', '#2a6ad8', '#2f8a4a', '#7a8494', '#c0283c', '#d9a02a', '#b569ff', '#4fe0e8'];
export const HAIR_STYLES = { curto: 'Curto', longo: 'Longo', rabo: 'Preso (rabo)', coque: 'Coque', espetado: 'Espetado', moicano: 'Moicano', lateral: 'Franja de lado', raspado: 'Raspado' };

/* Raças: só visual (não mudam atributos). tones = tons de pele próprios da raça */
export const RACES = {
  humano:  { n: 'Humano',  d: 'Equilibrado e versátil. Orelhas arredondadas.', tones: SKIN_TONES },
  elfo:    { n: 'Elfo',    d: 'Orelhas longas e pontudas, traços finos.', tones: [0xf8e6d6, 0xf0d2bc, 0xd8b898, 0xa88462, 0x8a7a9a, 0x5a5470] },
  demonio: { n: 'Demônio', d: 'Chifres curvos e olhos que brilham no escuro.', tones: [0xc8403a, 0x8a2a3a, 0x6a4a7a, 0x4a3a4a, 0xd8a8a0, 0xe8c4a8], glow: true, eye: 5 },
  vampiro: { n: 'Vampiro', d: 'Pele pálida, presas e olhar carmesim.', tones: [0xf6eeea, 0xece4ea, 0xdcd6e2, 0xd0c6cc, 0xc8bcc4, 0xb0a8b8], fangs: true, eye: 4 },
  fera:    { n: 'Fera',    d: 'Orelhas de lobo e cauda peluda (na cor do cabelo).', tones: SKIN_TONES },
  slime:   { n: 'Slime',   d: 'Corpo gelatinoso, brilhante e translúcido.', tones: [0x5ab8ff, 0x6ad08a, 0xff7ab8, 0xb07aff, 0xffc84a, 0x7ae8e0] },
};
export const BROWS = ['Suave', 'Marcante', 'Arqueada'];
export const DETAILS = { none: 'Nenhum', cicatriz: 'Cicatriz', sardas: 'Sardas', pinta: 'Pinta', pintura: 'Pintura de guerra' };

/* ---------------- roupas por classe ----------------
   top: tunic | robe | armor | leather | gi | coat
   c: main (roupa), trim (detalhes), pants, leather (botas/cinto), metal, cape
   hat: none | hood | wizard | helmet | crown | feather | bandana | goggles | mask | horns
   x: extras (pauldrons, scarf, belt, gloves, straps, sash) */
export const OUTFIT = {
  viajante:   { top: 'tunic', hat: 'none', x: ['belt'], c: { main: 0x6a5a4a, trim: 0x9a8a6a, pants: 0x3a3028, leather: 0x4a3020 }, wpn: 'none' },
  espadachim: { top: 'tunic', hat: 'bandana', x: ['pauldrons', 'belt', 'gloves'], c: { main: 0x8a95a5, trim: 0xb8323f, pants: 0x3a3440, leather: 0x5a3a22, metal: 0xb8c2cc }, wpn: 'sword' },
  arqueiro:   { top: 'leather', hat: 'hood', x: ['belt', 'straps', 'gloves'], c: { main: 0x3f6b3a, trim: 0xc9a94a, pants: 0x2d3a26, leather: 0x6a4a2a, cape: 0x2a4a26 }, wpn: 'bow' },
  aprendiz:   { top: 'robe', hat: 'wizard', x: ['sash'], c: { main: 0x3b4fa0, trim: 0xc9a94a, pants: 0x22285a, leather: 0x3a2a1a, cape: 0x1e2a5a }, wpn: 'staff', glow: 0x6fd3ff },
  clerigo:    { top: 'robe', hat: 'none', x: ['sash', 'belt'], c: { main: 0xece6da, trim: 0xc9a94a, pants: 0xd9d2c0, leather: 0x8a6a4a, cape: 0xd9d2c0 }, wpn: 'staff', glow: 0xffe27a },
  ladino:     { top: 'leather', hat: 'bandana', x: ['belt', 'straps', 'gloves', 'scarf'], c: { main: 0x4a3b5c, trim: 0x8a2a3a, pants: 0x2b2236, leather: 0x3a2a22 }, wpn: 'dagger', dual: 1 },
  guardiao:   { top: 'armor', hat: 'none', x: ['pauldrons', 'belt', 'gloves'], c: { main: 0x6a7f3a, trim: 0xc9a94a, pants: 0x3d4a22, leather: 0x5a3a22, metal: 0x8a9a6a, cape: 0x4a2e1c }, wpn: 'shield', glow: 0x7ec46a },
  cacador:    { top: 'coat', hat: 'none', x: ['belt', 'gloves', 'straps'], c: { main: 0x7a2e2a, trim: 0xc9a94a, pants: 0x2a1a18, leather: 0x4a2a1a, cape: 0x5a1a14 }, wpn: 'whip' },
  monge:      { top: 'gi', hat: 'none', x: ['sash'], c: { main: 0xd9822b, trim: 0x9a5a1b, pants: 0x9a5a1b, leather: 0x4a3020 }, wpn: 'fists' },
  bardo:      { top: 'coat', hat: 'feather', x: ['belt', 'scarf'], c: { main: 0x2a7a7a, trim: 0xe0b84a, pants: 0x1c3a4a, leather: 0x5a3a22, cape: 0x6a1c4a, hat: 0x7a2a5a }, wpn: 'lute' },
  ninja:      { top: 'gi', hat: 'mask', x: ['scarf', 'gloves', 'sash'], c: { main: 0x22222e, trim: 0xb8323f, pants: 0x18181f, leather: 0x15151c, hat: 0x22222e }, wpn: 'dagger' },
  cav_runico: { top: 'armor', hat: 'helmet', x: ['pauldrons', 'gloves', 'belt'], c: { main: 0x3a5a8a, trim: 0x7fe0ff, pants: 0x22385a, leather: 0x2a2a3a, metal: 0x9ab8d8, cape: 0x1c2a4a }, wpn: 'sword', glow: 0x7fe0ff },
  alquimista: { top: 'coat', hat: 'goggles', x: ['belt', 'straps', 'gloves'], c: { main: 0x6a5a3a, trim: 0x7bff9a, pants: 0x3a2e1c, leather: 0x4a3020, hat: 0xc9a94a }, wpn: 'flask', glow: 0x7bff9a },
  lamina:     { top: 'leather', hat: 'hood', x: ['gloves', 'straps', 'scarf'], c: { main: 0x2a2236, trim: 0x8a2a5a, pants: 0x15111c, leather: 0x1a1420, cape: 0x3a1c2a }, wpn: 'dagger', dual: 1 },
  paladino:   { top: 'armor', hat: 'none', x: ['pauldrons', 'gloves', 'belt'], c: { main: 0xd8d8e0, trim: 0xc9a94a, pants: 0x8a8a9a, leather: 0x5a4a3a, metal: 0xe8e8f0, cape: 0x2a4aa0 }, wpn: 'hammer', glow: 0xffe27a },
  domador:    { top: 'leather', hat: 'horns', x: ['pauldrons', 'belt', 'gloves'], c: { main: 0x8a2a1a, trim: 0xe0b84a, pants: 0x3a1a10, leather: 0x4a2414, metal: 0x6a3a2a, cape: 0x5a1408, hat: 0xd9c9a0 }, wpn: 'spear' },
  monarca:    { top: 'coat', hat: 'none', x: ['gloves', 'belt'], c: { main: 0x16162a, trim: 0x4fc3ff, pants: 0x0d0d18, leather: 0x0d0d14, cape: 0x14142a }, wpn: 'dagger', dual: 1, glowEyes: '#4fc3ff', glow: 0x6a5aff },
  devorador:  { top: 'coat', hat: 'none', x: ['belt'], c: { main: 0x1a1a24, trim: 0x5ab8ff, pants: 0x14141c, leather: 0x101016 }, wpn: 'none', hair: 0x7fd0ff, eyes: '#ffd34a', glowEyes: '#ffd34a' },
  rei_morto:  { top: 'robe', hat: 'crown', x: ['sash', 'pauldrons'], c: { main: 0x2a1a3a, trim: 0xc9a94a, pants: 0x1a0d24, leather: 0x1a0d24, metal: 0xc9a94a, cape: 0x1a0d24, hat: 0xc9a94a }, wpn: 'staff', glow: 0xb569ff, face: 'skull' },
  dhampir:    { top: 'coat', hat: 'none', x: ['gloves', 'belt', 'scarf'], c: { main: 0x1a1a24, trim: 0xc9a94a, pants: 0x14141c, leather: 0x101016, cape: 0x7a1020 }, wpn: 'sword', hair: 0xe8e8f0, eyes: '#ffd34a', skin: 0xf2e6ea, fangs: 1 },
};

/* ---------------- guarda-roupa livre ----------------
   O jogador escolhe cada peça e cada cor. A roupa da classe é só uma sugestão (botão "Conjunto da classe").
   Por enquanto tudo é liberado; a loja (ouro/dinheiro real) vem depois. */
export const PIECES = {
  top: { tunic: 'Túnica', shirt: 'Camisa', leather: 'Gibão de couro', armor: 'Armadura leve', heavy: 'Armadura pesada', robe: 'Robe longo', dress: 'Vestido', coat: 'Sobretudo', gi: 'Gi de monge' },
  hat: { none: 'Nenhum', hood: 'Capuz', wizard: 'Chapéu de mago', feather: 'Chapéu com pena', bandana: 'Bandana', helmet: 'Elmo aberto', greathelm: 'Elmo fechado', crown: 'Coroa', tiara: 'Tiara', goggles: 'Óculos', mask: 'Máscara', horns: 'Chifres' },
  pants: { calca: 'Calça reta', couro: 'Calça de couro', larga: 'Calça larga', saia: 'Saia' },
  cape: { none: 'Sem capa', short: 'Capa curta', long: 'Capa longa', tattered: 'Capa rasgada', fur: 'Manto com pele' },
  x: { pauldrons: 'Ombreiras', gloves: 'Luvas', bracers: 'Braçadeiras', belt: 'Cinto', sash: 'Faixa', straps: 'Correias', scarf: 'Cachecol' },
};
export const COLOR_SLOTS = { main: 'Camisa / Armadura', trim: 'Detalhes', pants: 'Calça', cape: 'Capa', leather: 'Botas e luvas', metal: 'Metal', hat: 'Chapéu' };
export const PALETTE = [
  0x101016, 0x2a2a34, 0x5a5a66, 0x9a9aa8, 0xe8e6ee, 0x6a0d1a, 0xb8323f, 0xd9822b, 0xe0b84a,
  0x3f6b3a, 0x2a7a7a, 0x3b4fa0, 0x2a4aa0, 0x5a2a7a, 0x8a6aff, 0x7a4a24, 0x4a3020, 0xc9a94a,
];
/* Paletas prontas (só cores) */
export const SKINS = [
  { id: 'carmesim', n: 'Carmesim', d: 'Vinho, preto e ouro.', c: { main: 0x6a0d1a, trim: 0xe0b84a, pants: 0x1a0a0e, leather: 0x2a1410, metal: 0x8a6a3a, cape: 0x2a0508, hat: 0x4a0a14 } },
  { id: 'sombra', n: 'Sombra', d: 'Preto com brilho violeta.', c: { main: 0x14121c, trim: 0x8a6aff, pants: 0x0d0c12, leather: 0x0d0c12, metal: 0x2a2836, cape: 0x0d0c18, hat: 0x14121c }, glowTrim: 1 },
  { id: 'celestial', n: 'Celestial', d: 'Branco, ouro e azul.', c: { main: 0xeeeaf4, trim: 0xe0b84a, pants: 0xb8c0d8, leather: 0x8a7a5a, metal: 0xf2e6c0, cape: 0x2a4aa0, hat: 0xeeeaf4 }, glowTrim: 1 },
  { id: 'abissal', n: 'Abissal', d: 'Preto e vermelho brilhante.', c: { main: 0x0a0a14, trim: 0xff3a3a, pants: 0x05050a, leather: 0x05050a, metal: 0x1a1a2a, cape: 0x200408, hat: 0x0a0a14 }, glowTrim: 1 },
  { id: 'floresta', n: 'Floresta', d: 'Verdes e couro.', c: { main: 0x3f6b3a, trim: 0xc9a94a, pants: 0x2d3a26, leather: 0x6a4a2a, metal: 0x9a9a8a, cape: 0x244022, hat: 0x2f5a2f } },
  { id: 'real', n: 'Real', d: 'Azul profundo e ouro.', c: { main: 0x22307a, trim: 0xe0b84a, pants: 0x14183a, leather: 0x3a2a1a, metal: 0xe0c070, cape: 0x6a0d1a, hat: 0xe0b84a } },
];
/* Conjunto sugerido pela classe → formato do guarda-roupa */
export function defaultOutfit(clsId) {
  const o = OUTFIT[clsId] || OUTFIT.viajante;
  return {
    top: o.top, hat: o.hat, cape: o.c.cape ? (o.top === 'coat' || o.top === 'robe' ? 'long' : 'short') : 'none',
    pants: ['leather', 'coat'].includes(o.top) ? 'couro' : o.top === 'gi' ? 'larga' : 'calca',
    x: (o.x || []).slice(), c: Object.assign({ main: 0x6a5a4a, trim: 0x9a8a6a, pants: 0x3a3028, leather: 0x4a3020, metal: 0xb8c2cc, cape: 0x3a1a1a, hat: o.c.main }, o.c),
    glowTrim: false, traits: false,
  };
}

/* ---------------- rosto (textura) ---------------- */
const hex = n => '#' + n.toString(16).padStart(6, '0');
function shade(n, k) { const c = new THREE.Color(n); c.multiplyScalar(k); return '#' + c.getHexString(); }
function mixHex(a, b, t) { const c = new THREE.Color(a).lerp(new THREE.Color(b), t); return '#' + c.getHexString(); }

const FS = 1.6; // escala dos traços do rosto
function drawFace(o) {
  const W = 1024, H = 512, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const cx = W * 0.25, ey = H * 0.47;          // centro do rosto (u = 0,25 aponta para +Z)
  const skin = o.skin, fem = o.body === 'f';
  // pele com volume
  g.fillStyle = hex(skin); g.fillRect(0, 0, W, H);
  let gr = g.createRadialGradient(cx, ey + 20, 10, cx, ey + 20, 260);
  gr.addColorStop(0, mixHex(skin, 0xffffff, 0.12)); gr.addColorStop(1, shade(skin, 0.86));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // textura suave da pele (granulado bem leve)
  for (let i = 0; i < 5000; i++) { g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(90,40,30,.035)'; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  // têmporas/maxilar sombreados
  gr = g.createLinearGradient(0, ey + 40, 0, ey + 140); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(60,20,10,.18)');
  g.fillStyle = gr; g.fillRect(cx - 160, ey + 40, 320, 110);

  // os traços são desenhados ampliados em volta do centro do rosto
  g.save(); g.translate(cx, ey + 20); g.scale(FS, FS); g.translate(-cx, -(ey + 20));
  if (o.face === 'skull') { drawSkull(g, cx, ey, o); g.restore(); return finish(cv, o, cx, ey); }

  // bochechas
  for (const s of [-1, 1]) { gr = g.createRadialGradient(cx + s * 52, ey + 42, 2, cx + s * 52, ey + 42, 30); gr.addColorStop(0, `rgba(220,90,90,${fem ? 0.32 : 0.16})`); gr.addColorStop(1, 'rgba(220,90,90,0)'); g.fillStyle = gr; g.fillRect(cx + s * 52 - 32, ey + 10, 64, 64); }
  // olhos
  const ew = fem ? 19 : 18, eh = fem ? 9.5 : 8;
  for (const s of [-1, 1]) {
    const x = cx + s * 40, y = ey;
    g.save();
    g.beginPath();
    g.moveTo(x - s * ew, y + 1);                                  // canto interno
    g.bezierCurveTo(x - s * ew * 0.5, y - eh * 1.25, x + s * ew * 0.6, y - eh * 1.3, x + s * ew, y - 1.5); // pálpebra superior
    g.bezierCurveTo(x + s * ew * 0.5, y + eh * 0.9, x - s * ew * 0.5, y + eh * 0.95, x - s * ew, y + 1);   // inferior
    g.closePath();
    g.fillStyle = '#f3eee8'; g.fill();
    g.clip();
    const ir = eh * 1.05;
    const ig = g.createRadialGradient(x, y - 1, 1, x, y - 1, ir);
    ig.addColorStop(0, mixHex(parseInt(o.eye.slice(1), 16), 0xffffff, 0.35)); ig.addColorStop(0.7, o.eye); ig.addColorStop(1, shade(parseInt(o.eye.slice(1), 16), 0.5));
    g.fillStyle = ig; g.beginPath(); g.arc(x, y - 1, ir, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(0,0,0,.22)'; g.lineWidth = 0.7;                       // raios da íris
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2; g.beginPath(); g.moveTo(x + Math.cos(a) * ir * 0.45, y - 1 + Math.sin(a) * ir * 0.45); g.lineTo(x + Math.cos(a) * ir * 0.95, y - 1 + Math.sin(a) * ir * 0.95); g.stroke(); }
    g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 1; g.beginPath(); g.arc(x, y - 1, ir * 0.97, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#0a0606'; g.beginPath(); g.arc(x, y - 1, ir * 0.45, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x - 3, y - 4, 2.2, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(x - ew, y - eh * 1.4, ew * 2, eh * 0.7); // sombra da pálpebra sobre o olho
    g.restore();
    // pálpebra superior e cílios
    g.strokeStyle = '#1a0e0a'; g.lineWidth = fem ? 3.4 : 2.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x - s * ew, y + 1); g.bezierCurveTo(x - s * ew * 0.5, y - eh * 1.25, x + s * ew * 0.6, y - eh * 1.3, x + s * ew, y - 1.5);
    if (fem) g.lineTo(x + s * (ew + 6), y - 6);
    g.stroke();
    g.strokeStyle = 'rgba(40,20,10,.35)'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(x - s * ew * 0.8, y + 3); g.quadraticCurveTo(x, y + eh * 1.1, x + s * ew * 0.9, y + 1); g.stroke();
    // dobra da pálpebra
    g.strokeStyle = shade(skin, 0.72); g.lineWidth = 1.4;
    g.beginPath(); g.moveTo(x - s * ew * 0.6, y - eh * 1.35); g.quadraticCurveTo(x, y - eh * 2, x + s * ew * 0.9, y - eh * 1.1); g.stroke();
    // sobrancelha
    const hc = shade(o.hairCol, 0.75);
    g.strokeStyle = hc; g.lineWidth = fem ? 3.6 : 5.2;
    g.beginPath();
    const by = y - 26;
    if (o.brow === 1) { g.moveTo(x - s * 20, by + 5); g.lineTo(x + s * 4, by - 1); g.lineTo(x + s * 22, by + 1); }
    else if (o.brow === 2) { g.moveTo(x - s * 20, by + 3); g.quadraticCurveTo(x, by - 10, x + s * 22, by + 3); }
    else { g.moveTo(x - s * 20, by + 2); g.quadraticCurveTo(x, by - 5, x + s * 22, by + 2); }
    g.stroke();
  }
  // nariz: luz na ponte + sombra lateral
  gr = g.createLinearGradient(cx - 6, 0, cx + 6, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,.16)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(cx - 6, ey - 8, 12, 38);
  g.strokeStyle = shade(skin, 0.7); g.lineWidth = 2;
  g.beginPath(); g.moveTo(cx + 4, ey + 6); g.quadraticCurveTo(cx + 8, ey + 26, cx + 6, ey + 34); g.stroke();
  gr = g.createRadialGradient(cx, ey + 34, 1, cx, ey + 34, 14); gr.addColorStop(0, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(cx - 14, ey + 20, 28, 28);
  g.fillStyle = shade(skin, 0.55);
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 7, ey + 38, 3.2, 1.8, s * 0.3, 0, Math.PI * 2); g.fill(); }
  // boca
  const lip = mixHex(skin, fem ? 0xc0283c : 0x9a4a40, fem ? 0.55 : 0.3);
  const my = ey + 62;
  g.fillStyle = lip;
  g.beginPath(); g.moveTo(cx - 20, my); g.quadraticCurveTo(cx - 8, my - 7, cx, my - 3); g.quadraticCurveTo(cx + 8, my - 7, cx + 20, my); g.quadraticCurveTo(cx, my + 2, cx - 20, my); g.fill();
  g.fillStyle = mixHex(skin, 0xc0283c, fem ? 0.45 : 0.22);
  g.beginPath(); g.moveTo(cx - 18, my + 1); g.quadraticCurveTo(cx, my + 13, cx + 18, my + 1); g.quadraticCurveTo(cx, my + 4, cx - 18, my + 1); g.fill();
  g.strokeStyle = shade(skin, 0.45); g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(cx - 20, my); g.quadraticCurveTo(cx, my + 3, cx + 20, my); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(cx + 4, my + 6, 5, 1.6, 0, 0, Math.PI * 2); g.fill();
  if (o.fangs) { g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 10, my + 1); g.lineTo(cx + s * 7, my + 1); g.lineTo(cx + s * 8.5, my + 8); g.fill(); } }
  // queixo
  gr = g.createRadialGradient(cx, my + 34, 2, cx, my + 34, 22); gr.addColorStop(0, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(cx - 24, my + 12, 48, 44);
  // detalhes
  if (o.detail === 'cicatriz') { g.strokeStyle = 'rgba(170,70,70,.9)'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx + 30, ey - 34); g.lineTo(cx + 52, ey + 30); g.stroke(); g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { const t = i / 3, x = cx + 32 + 20 * t, y = ey - 28 + 54 * t; g.beginPath(); g.moveTo(x - 5, y + 2); g.lineTo(x + 5, y - 2); g.stroke(); } }
  if (o.detail === 'sardas') { g.fillStyle = 'rgba(140,70,40,.55)'; for (let i = 0; i < 40; i++) { const s = i % 2 ? 1 : -1, a = (i * 2.39) % 6.28, r = 6 + (i * 7) % 26; g.beginPath(); g.arc(cx + s * (34 + Math.cos(a) * r * 0.8), ey + 30 + Math.sin(a) * r * 0.4, 1.3, 0, 6.28); g.fill(); } }
  if (o.detail === 'pinta') { g.fillStyle = '#3a1a10'; g.beginPath(); g.arc(cx + 28, my - 6, 2.4, 0, 6.28); g.fill(); }
  if (o.detail === 'pintura') { g.fillStyle = 'rgba(160,20,30,.85)'; for (const s of [-1, 1]) { g.fillRect(cx + s * 40 - 3, ey + 14, 6, 26); g.fillRect(cx + s * 52 - 3, ey + 18, 5, 20); } }
  g.restore();
  return finish(cv, o, cx, ey);
}
function drawSkull(g, cx, ey, o) {
  const bone = '#e8e2d0';
  g.fillStyle = bone; g.fillRect(0, 0, 1024, 512);
  let gr = g.createRadialGradient(cx, ey, 10, cx, ey, 240); gr.addColorStop(0, '#f2ecdc'); gr.addColorStop(1, '#9a917c'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
  g.fillStyle = '#120a10';
  for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 40, ey + 2, 22, 19, s * -0.2, 0, Math.PI * 2); g.fill(); }
  g.beginPath(); g.moveTo(cx, ey + 26); g.lineTo(cx - 9, ey + 44); g.lineTo(cx + 9, ey + 44); g.fill();
  g.fillStyle = '#d8d0bc'; g.fillRect(cx - 34, ey + 58, 68, 20);
  g.strokeStyle = '#3a2a24'; g.lineWidth = 2; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + i * 9.5, ey + 58); g.lineTo(cx + i * 9.5, ey + 78); g.stroke(); }
  g.beginPath(); g.moveTo(cx - 34, ey + 68); g.lineTo(cx + 34, ey + 68); g.stroke();
  g.strokeStyle = 'rgba(80,60,40,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx + 20, ey - 80); g.lineTo(cx + 30, ey - 50); g.lineTo(cx + 24, ey - 30); g.stroke();
  o.glowEyes = o.glowEyes || '#ff3a3a';
}
function finish(cv, o, cx, ey) {
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  let em = null;
  if (o.glowEyes) {
    const c2 = document.createElement('canvas'); c2.width = 1024; c2.height = 512;
    const g = c2.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 1024, 512);
    g.translate(cx, ey + 20); g.scale(FS, FS); g.translate(-cx, -(ey + 20));
    g.fillStyle = o.glowEyes;
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 40, ey - 1, o.face === 'skull' ? 5 : 8, 0, Math.PI * 2); g.fill(); }
    em = new THREE.CanvasTexture(c2); em.colorSpace = THREE.SRGBColorSpace;
  }
  return { map: tex, em };
}

/* ---------------- cabelo ---------------- */
function hairMesh(style, color, r, slime) {
  const g = new THREE.Group();
  const m = hairMat(color, slime);
  const sph = (rad, ps, pl, ts, tl) => { const s = new THREE.Mesh(new THREE.SphereGeometry(rad, 28, 18, ps, pl, ts, tl), m); s.castShadow = true; return s; };
  const R = r * 1.06;
  if (style === 'raspado') { g.add(sph(r * 1.015, 0, Math.PI * 2, 0, Math.PI * 0.42)); return g; }
  if (style === 'moicano') {
    const stub = new THREE.Mesh(new THREE.SphereGeometry(r * 1.008, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.4), mat(new THREE.Color(color).multiplyScalar(0.6).lerp(new THREE.Color(0x8a7060), 0.35).getHex(), { roughness: 0.95, transparent: true, opacity: 0.55 }));
    g.add(stub);                                                                   // laterais raspadas (sombra de cabelo)
    for (let i = 0; i < 8; i++) {                                                // crista do meio, da testa à nuca
      const th = -0.85 + i * 0.33, h = r * (0.7 + Math.sin(i / 7 * Math.PI) * 0.45);
      const c = new THREE.Mesh(new THREE.ConeGeometry(r * 0.16, h, 6), m); c.scale.z = 1.9;
      c.position.set(0, Math.cos(th) * R * 0.95, -Math.sin(th) * R * 0.95);       // sobre a linha do meio
      c.rotation.x = -th - 0.25; c.castShadow = true; g.add(c);
    }
    return g;
  }
  // (phi: 0,5π = frente · 1,5π = nuca · 0/π = laterais)
  g.add(sph(R, 0, Math.PI * 2, 0, Math.PI * 0.335));                        // topo
  g.add(sph(R * 0.995, -Math.PI * 0.05, Math.PI * 0.35, Math.PI * 0.3, Math.PI * 0.12)); // têmpora esquerda
  g.add(sph(R * 0.995, Math.PI * 0.7, Math.PI * 0.35, Math.PI * 0.3, Math.PI * 0.12));   // têmpora direita
  g.add(sph(R, Math.PI, Math.PI, Math.PI * 0.28, Math.PI * 0.42));          // nuca
  g.add(sph(R, -Math.PI * 0.25, Math.PI * 0.36, Math.PI * 0.28, Math.PI * 0.2)); // lateral esquerda (atrás da orelha)
  g.add(sph(R, Math.PI * 0.89, Math.PI * 0.36, Math.PI * 0.28, Math.PI * 0.2));  // lateral direita
  g.add(sph(R * 1.01, Math.PI * 0.22, Math.PI * 0.56, Math.PI * 0.26, Math.PI * 0.07)); // linha da franja
  if (style === 'lateral') {
    // franja varrida para um lado, cobrindo parte da testa e um olho
    const sw = new THREE.Mesh(new THREE.SphereGeometry(R * 1.03, 24, 12, Math.PI * 0.18, Math.PI * 0.62, Math.PI * 0.2, Math.PI * 0.2), m);
    sw.rotation.z = -0.32; sw.castShadow = true; g.add(sw);
    for (let i = 0; i < 4; i++) { const lock = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * (0.8 + i * 0.12), 5), m); lock.position.set(r * (0.42 - i * 0.12), r * (0.42 - i * 0.07), R * 0.84); lock.rotation.set(Math.PI - 0.35, 0.3, -0.75 - i * 0.05); lock.castShadow = true; g.add(lock); }
  } else {
    // mechas da franja
    for (let i = 0; i < 6; i++) {
      const a = -0.6 + i * 0.24;
      const lock = new THREE.Mesh(new THREE.ConeGeometry(r * 0.2, r * 0.6, 5), m);
      lock.position.set(Math.sin(a) * R * 0.96, r * 0.56, Math.cos(a) * R * 0.86);
      lock.rotation.set(Math.PI - 0.38, a, (i - 2.5) * 0.08); lock.castShadow = true; g.add(lock);
    }
  }
  if (style === 'longo') {
    const m2 = m.clone(); m2.side = THREE.DoubleSide;
    const back = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.95, R * 1.15, r * 3.6, 18, 1, true, Math.PI * 0.55, Math.PI * 0.9), m2);
    back.position.set(0, -r * 1.3, -r * 0.05); g.add(back);
    for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CapsuleGeometry(r * 0.13, r * 1.7, 4, 8), m); l.position.set(s * R * 0.74, -r * 0.55, r * 0.1); l.rotation.z = s * 0.06; l.scale.set(1, 1, 0.7); g.add(l); }
  }
  if (style === 'rabo') {
    const tie = new THREE.Mesh(new THREE.SphereGeometry(r * 0.32, 12, 10), m); tie.position.set(0, r * 0.35, -R); g.add(tie);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(r * 0.32, r * 2.6, 10), m); tail.position.set(0, -r * 0.9, -R * 1.15); tail.rotation.x = Math.PI + 0.25; g.add(tail);
  }
  if (style === 'coque') { const bun = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 14, 12), m); bun.position.set(0, r * 0.75, -r * 0.75); g.add(bun); }
  if (style === 'espetado') {
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, up = 0.35 + (i % 3) * 0.12;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(r * 0.28, r * 1.1, 5), m);
      sp.position.set(Math.sin(a) * R * 0.7, r * (0.6 + up * 0.4), Math.cos(a) * R * 0.7 - r * 0.15);
      sp.rotation.set(Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9); sp.castShadow = true; g.add(sp);
    }
  }
  return g;
}

/* ---------------- montagem ---------------- */
const cap = (r, len, m) => { const c = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 14), m); c.castShadow = true; return c; };
const piv = (x, y, z) => { const g = new THREE.Group(); g.position.set(x, y, z); return g; };
const put = (o, x, y, z) => { o.position.set(x, y, z); return o; };

/* outfit: escolhido pelo jogador (save.outfit) ou null = conjunto da classe.
   A arma continua vindo da classe. "traits" liga/desliga traços da classe (olhos brilhantes, caveira, presas, cabelo). */
export function resolveLook(look, clsId, outfit) {
  const base = OUTFIT[clsId] || OUTFIT.viajante;
  const o = outfit || defaultOutfit(clsId);
  const tr = o.traits === true;          // traços da classe só se o jogador ligar
  const race = RACES[look.race] ? look.race : 'humano', R = RACES[race];
  const eye = (tr && base.eyes) || EYE_COLS[look.eye] || EYE_COLS[0];
  return {
    race, body: look.body, skin: (tr && base.skin) || R.tones[look.skin] || R.tones[0],
    hairStyle: look.hair, hairCol: (tr && base.hair) || HAIR_COLS[look.hairCol] || HAIR_COLS[1],
    eye, brow: look.brow || 0, detail: look.detail || 'none',
    face: tr ? base.face : undefined,
    glowEyes: (tr && base.glowEyes) || (R.glow || look.eyeGlow ? eye : undefined),
    fangs: (tr && base.fangs) || R.fangs,
    top: o.top, hat: o.hat, cape: o.cape, pants: o.pants || 'calca', x: o.x || [], c: o.c, glowTrim: o.glowTrim,
    wpn: base.wpn, dual: base.dual, glow: base.glow,
  };
}

/* texturas de tecido/couro/metal (relevo leve, compartilhadas: barato) */
const TEX = {};
function noiseTex(kind) {
  if (TEX[kind]) return TEX[kind];
  const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d'), img = g.createImageData(s, s);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    let v;
    if (kind === 'cloth') v = 128 + ((x % 4 < 2) ^ (y % 4 < 2) ? 30 : -30) + (Math.random() - 0.5) * 40; // trama
    else if (kind === 'leather') v = 128 + (Math.random() - 0.5) * 70 + Math.sin(x * 0.3 + y * 0.2) * 12;
    else v = 128 + (Math.random() - 0.5) * 18 + (y % 16 === 0 ? -40 : 0); // metal escovado
    const i = (y * s + x) * 4; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(kind === 'cloth' ? 6 : 3, kind === 'cloth' ? 6 : 3);
  return (TEX[kind] = t);
}
const MATS = new Map();
function cloth(color, kind = 'cloth', extra = {}) {
  const key = color + kind + JSON.stringify(extra);
  if (!MATS.has(key)) {
    const base = kind === 'metal' ? { metalness: 0.75, roughness: 0.32 } : kind === 'leather' ? { roughness: 0.62 } : { roughness: 0.86 };
    MATS.set(key, new THREE.MeshStandardMaterial(Object.assign({ color, bumpMap: noiseTex(kind), bumpScale: kind === 'cloth' ? 0.8 : 0.5 }, base, extra)));
  }
  return MATS.get(key);
}

/* pele, slime e cabelo (cache por cor: barato) */
function skinMat(color) {
  const k = 'skin' + color;
  if (!MATS.has(k)) MATS.set(k, new THREE.MeshPhysicalMaterial({ color, roughness: 0.58, sheen: 0.4, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffd0c0), 0.5), sheenRoughness: 0.6 }));
  return MATS.get(k);
}
function slimeMat(color) {
  const k = 'slime' + color;
  if (!MATS.has(k)) MATS.set(k, new THREE.MeshPhysicalMaterial({ color, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.86, emissive: color, emissiveIntensity: 0.18 }));
  return MATS.get(k);
}
function strandTex() {
  if (TEX.hair) return TEX.hair;
  const s = 128, cv = document.createElement('canvas'); cv.width = cv.height = s;
  const g = cv.getContext('2d'); g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
  for (let i = 0; i < 260; i++) { const x = Math.random() * s, v = 90 + Math.random() * 120; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 0.6 + Math.random(); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - 0.5) * 6, s); g.stroke(); }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 1);
  return (TEX.hair = t);
}
function hairMat(color, slime) {
  const k = 'hair' + color + (slime ? 's' : '');
  if (!MATS.has(k)) MATS.set(k, slime ? slimeMat(color) : new THREE.MeshPhysicalMaterial({ color, roughness: 0.42, bumpMap: strandTex(), bumpScale: 1.2, sheen: 1, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xffffff), 0.45), sheenRoughness: 0.35 }));
  return MATS.get(k);
}

export function buildAvatar(look, clsId, outfit) {
  const L = resolveLook(look, clsId, outfit);
  const fem = L.body === 'f';
  const root = new THREE.Group(), rig = new THREE.Group(); root.add(rig);
  const slime = L.race === 'slime';
  // pele: suave (leve brilho); slime = gelatinosa, translúcida e brilhante
  const skinM = slime ? slimeMat(L.skin) : skinMat(L.skin);
  const mainM = cloth(L.c.main);
  const trimM = L.glowTrim ? mat(L.c.trim, { emissive: L.c.trim, emissiveIntensity: 0.8 }) : mat(L.c.trim, { metalness: 0.4, roughness: 0.45 });
  const pantsM = cloth(L.c.pants ?? 0x333333);
  const leatherM = cloth(L.c.leather ?? 0x4a3020, 'leather');
  const metalM = cloth(L.c.metal ?? 0xb8c2cc, 'metal');
  const isArmor = L.top === 'armor' || L.top === 'heavy';
  const sleeveM = mainM;
  if (L.top === 'heavy' && !L.x.includes('pauldrons')) L.x = L.x.concat('pauldrons');
  const sw = fem ? 0.88 : 1;      // largura dos ombros
  const hw = fem ? 1.12 : 1;      // quadril

  // quadril e pernas
  const hips = piv(0, 0.96, 0); rig.add(hips);
  const pelvis = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), pantsM); pelvis.scale.set(1.2 * hw, 0.75, 0.9); pelvis.castShadow = true; hips.add(pelvis);
  const legs = [];
  // calça: reta | couro (costuras + joelheiras) | larga (presa no tornozelo) | saia (com meia-calça)
  const P = L.pants;
  const legM = P === 'couro' ? cloth(L.c.pants ?? 0x333333, 'leather') : P === 'saia' ? cloth(new THREE.Color(L.c.pants ?? 0x333333).multiplyScalar(0.45).getHex()) : pantsM;
  const thighR = P === 'larga' ? 0.098 : (fem ? 0.074 : 0.078), shinR = P === 'larga' ? 0.088 : 0.062;
  for (const s of [-1, 1]) {
    const leg = piv(s * 0.095 * hw, -0.04, 0); hips.add(leg);
    leg.add(put(cap(thighR, 0.3, legM), 0, -0.21, 0));
    const knee = piv(0, -0.43, 0); leg.add(knee);
    knee.add(put(cap(shinR, 0.3, legM), 0, -0.2, 0));
    if (P === 'couro') {
      for (const z of [-1, 1]) { const seam = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.36, 0.006), trimM); leg.add(put(seam, s * 0.078, -0.21, z * 0.01)); }
      const pad = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), leatherM); pad.rotation.x = Math.PI / 2; knee.add(put(pad, 0, 0.0, 0.045));
      const strap = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.008, 4, 16), leatherM); strap.rotation.x = Math.PI / 2; leg.add(put(strap, 0, -0.12, 0));
    }
    if (P === 'larga') { const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.014, 6, 14), trimM); wrap.rotation.x = Math.PI / 2; knee.add(put(wrap, 0, -0.24, 0)); }
    const boot = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.22, 12), leatherM); boot.castShadow = true; knee.add(put(boot, 0, -0.33, 0.005));
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.24), leatherM); foot.castShadow = true; knee.add(put(foot, 0, -0.43, 0.05));
    // botas com dobra
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.078, 0.074, 0.04, 12), leatherM); knee.add(put(cuff, 0, -0.22, 0.005));
    if (isArmor) { const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.24, 10), metalM); knee.add(put(gr, 0, -0.14, 0.01)); const kp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), metalM); knee.add(put(kp, 0, 0, 0.05)); }
    if (L.top === 'heavy') { const tp = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.08, 0.26, 10), metalM); leg.add(put(tp, 0, -0.2, 0)); }
    legs.push({ leg, knee });
  }
  if (P === 'saia' && !['robe', 'dress'].includes(L.top)) {
    const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * hw, 0.3, 0.3, 22, 2, true), cloth(L.c.pants ?? 0x333333, 'cloth', { side: THREE.DoubleSide }));
    { const p = sk.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.sin(a * 12) * 0.05; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } sk.geometry.computeVertexNormals(); }
    sk.scale.set(1.15, 1, 0.9); sk.position.y = -0.1; sk.castShadow = true; hips.add(sk);
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.01, 4, 30), trimM); hem.rotation.x = Math.PI / 2; hem.scale.set(1.15, 0.9, 1); hem.position.y = -0.25; hips.add(hem);
  }
  // cauda de fera (na cor do cabelo), com pivô para balançar
  if (L.race === 'fera') {
    const tail = piv(0, -0.02, -0.13); hips.add(tail);
    const furM = hairMat(L.hairCol);
    let px = 0, py = 0, pz = 0;
    for (let i = 0; i < 7; i++) {
      const r = 0.06 - i * 0.004 + (i > 4 ? 0.006 : 0);
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), i === 6 ? hairMat(new THREE.Color(L.hairCol).lerp(new THREE.Color(0xffffff), 0.55).getHex()) : furM);
      py -= 0.035 + i * 0.004; pz -= 0.05; px += 0;
      seg.position.set(px, py + i * i * 0.006, pz); seg.scale.set(1, 1, 1.35); seg.castShadow = true; tail.add(seg);
    }
    tail.rotation.x = -0.35;
    root.userData.tail = tail;
  }

  // tronco
  const spine = piv(0, 0.04, 0); hips.add(spine);
  const prof = fem
    ? [[0.135, 0], [0.13, 0.08], [0.12, 0.17], [0.15, 0.28], [0.16, 0.34], [0.15, 0.42], [0.13, 0.48], [0.07, 0.52], [0.0, 0.53]]
    : [[0.14, 0], [0.145, 0.1], [0.16, 0.22], [0.18, 0.32], [0.19, 0.42], [0.17, 0.48], [0.08, 0.53], [0.0, 0.54]];
  const torso = new THREE.Mesh(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p[0], p[1])), 20), mainM);
  torso.scale.set(1.3 * sw, 1, 0.78); torso.castShadow = true; spine.add(torso);
  if (isArmor) {
    const plate = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), metalM);
    plate.scale.set(1.22 * sw, 1.1, 0.72); plate.rotation.x = Math.PI; plate.position.y = 0.43; spine.add(plate);
    spine.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.05), trimM), 0, 0.3, 0.155));
    for (let i = 0; i < 3; i++) { const band = new THREE.Mesh(new THREE.TorusGeometry(0.16 - i * 0.004, 0.012, 4, 22), metalM); band.scale.set(1.28 * sw, 0.78, 1); band.rotation.x = Math.PI / 2; spine.add(put(band, 0, 0.1 + i * 0.05, 0)); }
  }
  if (L.top === 'heavy') {
    const gorget = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.11, 0.08, 14), metalM); spine.add(put(gorget, 0, 0.52, 0));
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.26; const t = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.2, 0.02), metalM); t.position.set(Math.sin(a) * 0.19 * 1.2, -0.1, Math.cos(a) * 0.19 * 0.85); t.rotation.y = a; t.rotation.x = 0.15 * Math.cos(a); hips.add(t); }
  }
  if (L.top === 'leather' || L.top === 'coat') { const v = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.02), trimM); spine.add(put(v, 0, 0.27, 0.152)); for (let i = 0; i < 4; i++) spine.add(put(new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 4), metalM), 0, 0.14 + i * 0.08, 0.162)); }
  if (L.top === 'shirt') { for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.015), trimM); l.rotation.z = s * 0.5; spine.add(put(l, s * 0.03, 0.46, 0.13)); } }
  if (L.top === 'dress') { for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.07, 0.008), trimM); l.rotation.z = s * 0.9; spine.add(put(l, 0, 0.2 + i * 0.06, 0.15)); } const wb = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.014, 4, 22), trimM); wb.scale.set(1.25 * sw, 0.78, 1); wb.rotation.x = Math.PI / 2; spine.add(put(wb, 0, 0.12, 0)); }
  if (L.top === 'gi') { for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.42, 0.02), trimM); l.rotation.z = s * 0.45; spine.add(put(l, s * 0.05, 0.3, 0.15)); } }
  // gola
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.016, 8, 18), trimM); collar.rotation.x = Math.PI / 2; spine.add(put(collar, 0, 0.53, 0));
  if (L.x.includes('belt') || L.x.includes('sash')) {
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.025, 6, 22), L.x.includes('sash') ? trimM : leatherM); belt.scale.set(1.25 * sw, 0.78, 1); belt.rotation.x = Math.PI / 2; spine.add(put(belt, 0, 0.04, 0));
    if (L.x.includes('belt')) spine.add(put(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.02), metalM), 0, 0.04, 0.142));
  }
  if (L.x.includes('straps')) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.6, 0.02), leatherM); st.rotation.z = 0.7; spine.add(put(st, 0, 0.28, 0.152)); }
  // saia/robe/sobretudo
  if (['robe', 'coat', 'gi', 'dress'].includes(L.top)) {
    const len = { robe: 0.82, coat: 0.58, gi: 0.28, dress: 0.55 }[L.top];
    const bottom = { robe: 0.33, coat: 0.25, gi: 0.25, dress: 0.38 }[L.top];
    // sobretudo: aberto na frente (theta 0 = frente no cilindro)
    const open = L.top === 'coat' ? 0.2 : 0;
    const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.17 * hw, bottom, len, 24, 3, true, Math.PI * open, Math.PI * (2 - 2 * open)), cloth(L.c.main, 'cloth', { side: THREE.DoubleSide }));
    { // pregas: ondula a barra
      const p = skirt.geometry.attributes.position;
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 0) { const a = Math.atan2(p.getX(i), p.getZ(i)); const k = 1 + Math.sin(a * 10) * 0.05 * (-y / len); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } }
      skirt.geometry.computeVertexNormals();
    }
    skirt.scale.set(1.2, 1, 0.85); skirt.castShadow = true;
    const sk = piv(0, 0.02, 0); sk.add(put(skirt, 0, -len / 2, 0)); hips.add(sk); root.userData.skirt = sk;
    if (!open) { const hem = new THREE.Mesh(new THREE.TorusGeometry(bottom, 0.012, 4, 30), trimM); hem.rotation.x = Math.PI / 2; hem.scale.set(1.2, 0.85, 1); sk.add(put(hem, 0, -len, 0)); }
    else for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.025, len, 0.012), trimM); const a = Math.PI * open * s; e.position.set(Math.sin(a) * 0.215 * 1.2, -len / 2, Math.cos(a) * 0.215 * 0.85); e.rotation.x = -0.1; sk.add(e); }
  }
  // capa
  if (L.cape && L.cape !== 'none') {
    const clen = { long: 1.15, tattered: 1.05, short: 0.62, fur: 0.75 }[L.cape] || 0.62;
    const cape = piv(0, 0.5, -0.12); spine.add(cape);
    const cg = new THREE.PlaneGeometry(0.5 * sw, clen, 10, 12);
    { // curva a capa (fica "em volta" das costas), alarga embaixo; a rasgada ganha barra irregular
      const p = cg.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i); let y = p.getY(i); const t = (clen / 2 - y) / clen;
        p.setX(i, x * (1 + t * 0.45)); p.setZ(i, -Math.pow(Math.abs(x) * 2.2, 2) * 0.08 + Math.sin(x * 18) * 0.012 * t);
        if (L.cape === 'tattered' && y < -clen / 2 + 0.01) { y += Math.abs(Math.sin(x * 47) * 0.16) + Math.abs(Math.sin(x * 13)) * 0.08; p.setY(i, y); }
      }
      cg.computeVertexNormals();
    }
    if (L.cape === 'fur') { // gola de pele: anel fofo de esferas claras
      const furM = mat(new THREE.Color(L.c.cape ?? 0x3a1a1a).lerp(new THREE.Color(0xe8dcc8), 0.75).getHex(), { roughness: 1 });
      for (let i = 0; i < 14; i++) { const a = Math.PI * (0.05 + i / 13 * 0.9); const f = new THREE.Mesh(new THREE.SphereGeometry(0.045, 7, 5), furM); f.position.set(Math.cos(a) * 0.15 * sw * 1.3, 0.04 + Math.sin(i * 2.1) * 0.01, -Math.sin(a) * 0.04 + 0.1 * Math.sin(a)); f.scale.set(1, 0.8, 1); f.castShadow = true; cape.add(f); }
    }
    const cm = new THREE.Mesh(cg, cloth(L.c.cape ?? 0x3a1a1a, 'cloth', { side: THREE.DoubleSide })); cm.position.y = -clen / 2; cm.castShadow = true; cape.add(cm);
    const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.11 * sw, 0.012, 4, 16, Math.PI), trimM); clasp.rotation.z = Math.PI; clasp.position.set(0, 0.02, 0.02); cape.add(clasp);
    root.userData.cape = cape;
  }

  // braços
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = piv(s * 0.235 * sw, 0.45, 0); spine.add(arm);
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), mainM); sh.castShadow = true; arm.add(sh);
    arm.add(put(cap(0.052, 0.19, sleeveM), 0, -0.14, 0));
    const elbow = piv(0, -0.28, 0); arm.add(elbow);
    const bare = ['gi', 'shirt'].includes(L.top) || isArmor;          // antebraço à mostra (manga curta/arregaçada)
    const fore = L.x.includes('gloves') ? leatherM : bare ? skinM : mainM;
    elbow.add(put(cap(0.045, 0.18, fore), 0, -0.12, 0));
    if (L.top === 'shirt') elbow.add(put(new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 6, 12), mainM), 0, 0.02, 0)).children.at(-1).rotation.x = Math.PI / 2;
    if (isArmor) elbow.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.16, 10), metalM), 0, -0.1, 0));
    else if (L.x.includes('bracers')) elbow.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.049, 0.14, 10), leatherM), 0, -0.11, 0));
    if (L.top === 'robe' || L.top === 'dress') { const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.12, 12, 1, true), cloth(L.c.main, 'cloth', { side: THREE.DoubleSide })); elbow.add(put(cuff, 0, -0.17, 0)); }
    const hand = piv(0, -0.26, 0.01); elbow.add(hand);
    const hm = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), L.x.includes('gloves') ? leatherM : skinM); hm.scale.set(0.9, 1.25, 0.7); hm.castShadow = true; hand.add(hm);
    if (L.x.includes('pauldrons')) { const pd = new THREE.Mesh(new THREE.SphereGeometry(0.082, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), metalM); pd.scale.set(1.05, 0.7, 1.0); pd.rotation.z = -s * 0.25; pd.castShadow = true; arm.add(put(pd, s * 0.012, 0.015, 0)); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.009, 4, 18), trimM); rim.rotation.set(Math.PI / 2, -s * 0.25, 0); rim.scale.set(1.05, 1.0, 1); arm.add(put(rim, s * 0.012, 0.015, 0)); }
    arms.push({ arm, elbow, hand });
  }

  // pescoço e cabeça
  spine.add(put(new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.054, 0.1, 12), skinM), 0, 0.57, 0));
  const head = piv(0, 0.7, 0.01); spine.add(head);
  const face = drawFace({ skin: L.skin, body: L.body, eye: L.eye, hairCol: L.hairCol, brow: L.brow, detail: L.detail, face: L.face, glowEyes: L.glowEyes, fangs: L.fangs });
  const headM = slime
    ? new THREE.MeshPhysicalMaterial({ map: face.map, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, transparent: true, opacity: 0.92, emissive: face.em ? 0xffffff : L.skin, emissiveMap: face.em, emissiveIntensity: face.em ? 1.4 : 0.12 })
    : new THREE.MeshPhysicalMaterial({ map: face.map, roughness: 0.55, sheen: 0.35, sheenColor: new THREE.Color(0xffd8c8), sheenRoughness: 0.6, emissive: face.em ? 0xffffff : 0x000000, emissiveMap: face.em, emissiveIntensity: face.em ? 1.6 : 0 });
  const HR = 0.118;
  const hg = new THREE.SphereGeometry(HR, 40, 28);
  { // afina a mandíbula e o queixo (a metade de baixo da esfera vai estreitando)
    const p = hg.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i) / HR;
      if (y < 0.05) { const k = 1 - Math.pow(Math.min(1, (0.05 - y) / 1.05), 1.4) * (fem ? 0.36 : 0.32); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * (0.94 + 0.06 * k)); }
      if (y < -0.7) p.setY(i, p.getY(i) * 1.04);
    }
    hg.computeVertexNormals();
  }
  const skull = new THREE.Mesh(hg, headM);
  skull.scale.set(fem ? 0.88 : 0.92, 1.12, 0.98); skull.castShadow = true; head.add(skull);
  // nariz 3D sutil
  // nariz: só pintado no rosto (luz na ponte + sombra), fica mais natural que uma peça 3D
  if (L.race !== 'fera') for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 8), skinM); ear.scale.set(0.45, 1, 0.75); head.add(put(ear, s * HR * 0.9, -0.005, -0.005)); }
  if (L.face !== 'skull' && !['hood', 'helmet', 'greathelm'].includes(L.hat)) { const hr = hairMesh(L.hairStyle, L.hairCol, HR, slime); hr.scale.set(fem ? 0.92 : 0.96, 1.08, 1); head.add(hr); }
  addRaceHead(head, L, HR, skinM);
  addHeadwear(head, L, HR, trimM, metalM, mainM);
  if (L.x.includes('scarf')) { const sc = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.035, 8, 18), trimM); sc.rotation.x = Math.PI / 2; spine.add(put(sc, 0, 0.57, 0)); const tail = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.3, 0.02), trimM); tail.rotation.z = 0.2; spine.add(put(tail, 0.06, 0.42, -0.13)); }

  attachWeapon(arms[1].hand, arms[0].hand, { wpn: L.wpn, dual: L.dual, glow: L.glow }, { shieldAt: [-0.07, 0.1, 0.06], shieldScale: 0.62 });

  Object.assign(root.userData, { rig, hips, spine, head, legs, arms, kind: 'avatar', height: 1.85, anim: animAvatar });
  return root;
}

/* traços de raça na cabeça: orelhas de elfo, chifres de demônio, orelhas de lobo */
function addRaceHead(head, L, HR, skinM) {
  if (L.race === 'elfo' || L.race === 'vampiro' || L.race === 'demonio') {
    const long = L.race === 'elfo' ? 1 : 0.45;
    for (const s of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(s * HR * 0.86, 0.0, -0.01);
      // orelha pontuda: cone achatado inclinado para trás e para cima + concha interna mais escura
      const outer = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12 * long + 0.04, 10), skinM); outer.scale.set(0.42, 1, 1);
      outer.rotation.set(-0.9, 0, -s * 1.05); outer.position.set(s * 0.04 * long, 0.03 * long, -0.025 * long); outer.castShadow = true; ear.add(outer);
      const inner = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.09 * long + 0.02, 8), mat(new THREE.Color(L.skin).multiplyScalar(0.78).getHex(), { roughness: 0.7 }));
      inner.scale.set(0.3, 1, 1); inner.rotation.copy(outer.rotation); inner.position.set(outer.position.x + s * 0.004, outer.position.y - 0.004, outer.position.z + 0.006); ear.add(inner);
      const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), skinM); lobe.scale.set(0.5, 1, 0.8); lobe.position.set(0, -0.012, 0); ear.add(lobe);
      head.add(ear);
    }
  }
  if (L.race === 'demonio') {
    // chifres curvos: segmentos que afinam seguindo uma curva para trás e para cima, com anéis
    const hornM = new THREE.MeshPhysicalMaterial({ color: 0x1e1418, roughness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.3 });
    const ringM = mat(0x3a2a2a, { roughness: 0.5 });
    for (const s of [-1, 1]) {
      let pos = new THREE.Vector3(s * HR * 0.48, HR * 0.78, HR * 0.18), dir = new THREE.Vector3(s * 0.45, 0.85, -0.15).normalize();
      for (let i = 0; i < 8; i++) {
        const r0 = 0.034 * (1 - i / 8.5), r1 = 0.034 * (1 - (i + 1) / 8.5), len = 0.04;
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.002, r1), r0, len, 10), hornM);
        seg.position.copy(pos).addScaledVector(dir, len / 2);
        seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); seg.castShadow = true; head.add(seg);
        if (i < 4 && i % 2 === 0) { const rg = new THREE.Mesh(new THREE.TorusGeometry(r0 * 1.02, 0.003, 4, 12), ringM); rg.position.copy(pos); rg.quaternion.copy(seg.quaternion); rg.rotateX(Math.PI / 2); head.add(rg); }
        pos = pos.clone().addScaledVector(dir, len * 0.95);
        dir.applyAxisAngle(new THREE.Vector3(1, 0, 0), -0.32).applyAxisAngle(new THREE.Vector3(0, 0, 1), -s * 0.08).normalize();
      }
    }
  }
  if (L.race === 'fera') {
    // orelhas de lobo no alto da cabeça (pelo na cor do cabelo, parte interna rosada)
    const fur = hairMat(L.hairCol), pink = mat(0xd89a9a, { roughness: 0.8 });
    for (const s of [-1, 1]) {
      const ear = new THREE.Group(); ear.position.set(s * HR * 0.55, HR * 1.0, -HR * 0.1); ear.rotation.set(-0.15, 0, -s * 0.32);
      const o = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 4), fur); o.scale.set(1, 1, 0.45); o.rotation.y = Math.PI / 4; o.position.y = 0.05; o.castShadow = true; ear.add(o);
      const i2 = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.085, 4), pink); i2.scale.set(1, 1, 0.3); i2.rotation.y = Math.PI / 4; i2.position.set(0, 0.04, 0.012); ear.add(i2);
      const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), fur); tuft.position.set(0, 0.0, 0.015); ear.add(tuft);
      head.add(ear);
    }
  }
}

function addHeadwear(head, L, HR, trimM, metalM, mainM) {
  const hc = mat(L.c.hat ?? L.c.main, { roughness: 0.8 });
  switch (L.hat) {
    case 'hood': {
      const hoodM = cloth(L.c.hat ?? L.c.cape ?? L.c.main, 'cloth', { side: THREE.DoubleSide });
      const h = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.32, 24, 18, Math.PI * 0.62, Math.PI * 1.76, 0, Math.PI * 0.68), hoodM);
      h.scale.set(1, 1.12, 1.08); h.position.set(0, 0.012, -0.012); h.castShadow = true; head.add(h);
      const drape = new THREE.Mesh(new THREE.CylinderGeometry(HR * 1.2, 0.26, 0.24, 20, 1, true), hoodM);
      drape.position.y = -HR * 1.6; head.add(drape);
      break;
    }
    case 'wizard': { const c = new THREE.Mesh(new THREE.ConeGeometry(HR * 1.15, 0.36, 18), hc); c.position.y = HR * 1.25 + 0.14; c.rotation.z = -0.15; head.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(HR * 2.3, HR * 2.3, 0.015, 24), hc); b.position.y = HR * 0.82; head.add(b); const band = new THREE.Mesh(new THREE.TorusGeometry(HR * 1.08, 0.012, 4, 20), trimM); band.rotation.x = Math.PI / 2; band.position.y = HR * 0.9; head.add(band); break; }
    case 'helmet': { const h = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.22, 24, 18, Math.PI * 0.72, Math.PI * 1.56, 0, Math.PI * 0.62), metalM); h.scale.set(1, 1.1, 1.05); head.add(h); const crest = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.24), trimM); crest.position.set(0, HR * 1.3, -0.01); head.add(crest); break; }
    case 'crown': { const ring = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.98, HR * 1.02, 0.04, 20, 1, true), mat(L.c.hat ?? 0xc9a94a, { metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide })); ring.position.y = HR * 0.95; head.add(ring); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; const sp = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.06, 4), ring.material); sp.position.set(Math.sin(a) * HR, HR * 1.12, Math.cos(a) * HR); head.add(sp); } const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.014), mat(L.glow ?? 0xb569ff, { emissive: L.glow ?? 0xb569ff, emissiveIntensity: 1.5 })); gem.position.set(0, HR * 0.97, HR * 1.0); head.add(gem); break; }
    case 'feather': { const b = new THREE.Mesh(new THREE.CylinderGeometry(HR * 1.9, HR * 1.9, 0.015, 24), hc); b.position.y = HR * 0.8; head.add(b); const t = new THREE.Mesh(new THREE.CylinderGeometry(HR * 0.95, HR * 1.05, 0.1, 20), hc); t.position.y = HR * 0.98; head.add(t); const f = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.26, 6), mat(0xffd34a)); f.position.set(HR * 0.7, HR * 1.4, -0.05); f.rotation.z = -0.6; head.add(f); break; }
    case 'bandana': { const b = new THREE.Mesh(new THREE.TorusGeometry(HR * 1.02, 0.016, 6, 24), hc.color ? mat(L.c.trim) : hc); b.rotation.x = Math.PI / 2 - 0.15; b.position.y = HR * 0.55; head.add(b); const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.01), mat(L.c.trim)); t.position.set(0.02, HR * 0.2, -HR * 1.02); t.rotation.z = 0.3; head.add(t); break; }
    case 'goggles': { for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.009, 6, 14), mat(L.c.hat ?? 0xc9a94a, { metalness: 0.7 })); g.position.set(s * 0.04, HR * 0.62, HR * 0.86); g.rotation.x = -0.4; head.add(g); } const st = new THREE.Mesh(new THREE.TorusGeometry(HR * 1.02, 0.008, 4, 24), mat(0x3a2a1a)); st.rotation.x = Math.PI / 2 - 0.4; st.position.y = HR * 0.55; head.add(st); break; }
    case 'mask': { const mk = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.03, 24, 14, Math.PI * 0.05, Math.PI * 0.9, Math.PI * 0.55, Math.PI * 0.3), hc); mk.scale.set(0.95, 1.1, 1); head.add(mk); break; }
    case 'greathelm': {
      const h = new THREE.Mesh(new THREE.SphereGeometry(HR * 1.25, 24, 18), metalM); h.scale.set(0.98, 1.12, 1.06); head.add(h);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(HR * 1.3, 0.012, 0.02), mat(0x050505)); visor.position.set(0, HR * 0.12, HR * 1.28); head.add(visor);
      const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.012, HR * 1.6, 0.02), trimM); ridge.position.set(0, -HR * 0.1, HR * 1.29); head.add(ridge);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.22, 8), mat(L.c.hat ?? L.c.trim)); plume.position.set(0, HR * 1.45, -0.04); plume.rotation.x = -0.6; head.add(plume);
      break;
    }
    case 'tiara': {
      const band = new THREE.Mesh(new THREE.TorusGeometry(HR * 1.0, 0.007, 6, 30, Math.PI * 1.1), mat(L.c.metal ?? 0xe0c070, { metalness: 0.85, roughness: 0.25 }));
      band.rotation.set(Math.PI / 2 - 0.25, 0, Math.PI * -0.05 + Math.PI); band.position.y = HR * 0.6; head.add(band);
      const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.014), mat(L.c.trim, { emissive: L.c.trim, emissiveIntensity: 1.2 })); gem.position.set(0, HR * 0.78, HR * 0.86); head.add(gem);
      break;
    }
    case 'horns': { const hm = mat(L.c.hat ?? 0xd9c9a0, { roughness: 0.5 }); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.16, 8), hm); h.position.set(s * HR * 0.6, HR * 0.95, -0.02); h.rotation.set(-0.5, 0, -s * 0.6); head.add(h); } break; }
    default: break;
  }
}

/* ---------------- animação ---------------- */
function animAvatar(model, t, move, attackT) {
  const u = model.userData;
  const ph = t * 9.5, sw = Math.sin(ph) * 0.65 * move;
  u.legs[0].leg.rotation.x = sw; u.legs[1].leg.rotation.x = -sw;
  u.legs[0].knee.rotation.x = Math.max(0, -Math.sin(ph)) * 0.9 * move + 0.05;
  u.legs[1].knee.rotation.x = Math.max(0, Math.sin(ph)) * 0.9 * move + 0.05;
  u.arms[0].arm.rotation.x = -sw * 0.75; u.arms[0].arm.rotation.z = -0.08;
  u.arms[0].elbow.rotation.x = -0.25 - move * 0.3;
  if (attackT > 0) {
    const k = 1 - attackT; // 0 → 1
    u.arms[1].arm.rotation.x = k < 0.35 ? -2.4 * (k / 0.35) : -2.4 + (k - 0.35) / 0.65 * 3.0;
    u.arms[1].arm.rotation.z = 0.25; u.arms[1].elbow.rotation.x = -0.4;
    u.spine.rotation.y = (k < 0.35 ? -0.3 : 0.35) * attackT;
  } else {
    u.arms[1].arm.rotation.x = sw * 0.75; u.arms[1].arm.rotation.z = 0.08; u.arms[1].elbow.rotation.x = -0.25 - move * 0.3;
    u.spine.rotation.y = 0;
  }
  const breathe = Math.sin(t * 2.2) * 0.012;
  u.rig.position.y = Math.abs(Math.sin(ph)) * 0.05 * move;
  u.spine.rotation.x = move * 0.08 + breathe;
  u.head.rotation.x = -move * 0.05 - breathe;
  if (u.cape) u.cape.rotation.x = 0.12 + move * 0.45 + Math.sin(t * 3) * 0.05;
  if (u.skirt) u.skirt.rotation.x = Math.sin(ph) * 0.06 * move;
  if (u.tail) { u.tail.rotation.y = Math.sin(t * 2.4) * 0.35 + Math.sin(ph) * 0.2 * move; u.tail.rotation.x = -0.35 - move * 0.25; }
}
