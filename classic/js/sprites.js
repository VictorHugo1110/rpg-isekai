'use strict';
/* ==========================================================
   SPRITES — pixel art gerada em runtime a partir de grades
   de caracteres. Cada letra = uma cor da paleta.
   Contorno escuro é adicionado automaticamente.
   ========================================================== */
(function () {
  const DEF_PAL = {
    s: '#f1c7a5', e: '#1a1a2e', h: '#3a2a1a', a: '#777', b: '#555', c: null,
    l: '#3b3346', f: '#221a28', k: '#444', m: '#b8c2cc', w: '#dfe7ee', g: '#e0b84a', t: '#7a4f2a',
  };

  const BODY = [
    '................',
    '......hhhh......',
    '.....hhhhhh.....',
    '.....hssssh.....',
    '.....sesses.....',
    '.....ssssss.....',
    '......ssss......',
    '...caaaaaaaac...',
    '..caaabbbbaaac..',
    '..caa.bbbb.aac..',
    '..css.aaaa.ssc..',
    '..c...bbbb...c..',
    '..c..aa..aa..c..',
    '..c..aa..aa..c..',
    '.....ll..ll.....',
    '....fff..fff....',
  ];
  const SLIMELING = [
    '................',
    '.......hh.......',
    '......hhhh......',
    '.....hhhhhh.....',
    '....hsssssshh...',
    '....hsesssesh...',
    '...hhssssssshh..',
    '...hhhssssshhh..',
    '..aahhhhhhhhhaa.',
    '..aaahhhhhhhaaa.',
    '...aaaaaaaaaaa..',
    '...abbbbbbbbba..',
    '....bbbbbbbbb...',
    '................',
    '................',
    '................',
  ];

  // Sobreposições: '.' mantém o pixel de baixo
  const HAT = {
    none: [], bald: ['................', '................', '.....ssssss.....', '.....ssssss.....'],
    bandana: ['................', '................', '.....kkkkkk.....', '....k...........'],
    hood: ['......kkkk......', '.....kkkkkk.....', '....kkkkkkkk....', '....kk....kk....', '....k......k....'],
    wizard: ['.......kk.......', '......kkkk......', '...kkkkkkkkkk...'],
    helmet: ['......mmmm......', '.....mmmmmm.....', '....mmmmmmmm....', '....mm....mm....', '....mm.mm.mm....'],
    crown: ['.....g.gg.g.....', '.....gggggg.....'],
    feather: ['..........gg....', '.....kkkkkkg....', '....kkkkkkkk....'],
    goggles: ['................', '................', '................', '.....mgmmgm.....'],
    mask: ['................', '................', '................', '................', '................', '.....kkkkkk.....', '......kkkk......'],
    horns: ['....g......g....', '....gg....gg....'],
  };
  const WPN = {
    none: [],
    sword: ['', '', '..............w.', '..............w.', '..............w.', '..............w.', '..............w.', '..............w.', '.............ggg', '..............g.', '..............g.'],
    staff: ['', '............ggg.', '............ggg.', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..', '.............t..'],
    bow: ['', '', '', '.............t..', '..............t.', '..............wt', '..............w.t', '..............w.t', '..............w.t', '..............wt', '..............t.', '.............t..'],
    dagger: ['', '', '', '', '', '', '', '', '..............w.', '..............w.', '..............g.'],
    shield: ['', '', '', '', '', '', '', '.mmm............', 'mmgmm...........', 'mgggm...........', 'mmgmm...........', '.mmm............', '..m.............'],
    whip: ['', '', '', '', '', '', '', '', '', '', '............tt..', '..............t.', '...............t', '..............t.', '...............t'],
    fists: ['', '', '', '', '', '', '', '', '', '', '..gg.......gg...'],
    lute: ['', '', '', '', '', '', '', '', '............tt..', '...........tttt.', '...........tgtt.', '............tt..', '.............t..'],
    flask: ['', '', '', '', '', '', '', '', '..............g.', '.............ggg', '.............ggg'],
  };
  const OFFHAND = ['', '', '', '', '', '', '', '', '.w..............', '.w..............', '.g..............'];

  const MONSTER = {
    skeleton: { pal: { b: '#e8e2d0', d: '#9a917c', e: '#ff3a3a', g: '#ffd34a' }, g: [
      '................', '......bbbb......', '.....bbbbbb.....', '.....bebbeb.....', '.....bbbbbb.....',
      '......bddb......', '.......bb.......', '.....bbbbbb.....', '....b.bddb.b....', '....b.bbbb.b...d',
      '....d.bddb.d..d.', '.......bb....d..', '......b..b......', '......b..b......', '......b..b......', '.....bb..bb.....'] },
    bat: { pal: { w: '#3a2448', b: '#5a3a6a', e: '#ff3a3a' }, g: [
      '................', '.w............w.', '.ww....bb....ww.', '.www..bbbb..www.', '.wwwwbebbebwwww.',
      '..wwwbbbbbbwww..', '...ww.bbbb.ww...', '....w..bb..w....'] },
    slime: { pal: { g: '#6ad04a', l: '#b8ff9a', m: '#2a6a1a', e: '#14200c' }, g: [
      '.......ll.......', '.....gggggg.....', '....gglggggg....', '...gglgggggggg..', '...gggegggeggg..',
      '..gggggggggggg..', '..ggggggmmgggg..', '..gggggggggggg..', '...gggggggggg...'] },
    ghost: { pal: { g: '#cfd8ff', l: '#8a9ad8', e: '#1a1a3a' }, g: [
      '.....gggggg.....', '....gggggggg....', '...gggggggggg...', '...ggeeggeegg...', '...ggeeggeegg...',
      '...gggggggggg...', '...ggggeegggg...', '...gggggggggg...', '...gggggggggg...', '...glgggglgggg..',
      '...g.lg.gl.gg...', '.....l...l......'] },
    wolf: { pal: { a: '#4a4a5a', b: '#2a2a36', e: '#ffd34a', w: '#e8e8f0' }, g: [
      '................', '..a.a...........', '..aaaa..........', '.aeaaa..........', 'waaaaaaaaaaaa...',
      'ww.aaaaaaaaaaa..', '....aaabbbaaaaa.', '....aa.bb..aa..a', '....a...b...a...', '....b...b...b...'] },
    spider: { pal: { a: '#3a2a3a', b: '#5a3a4a', e: '#ff3a3a' }, g: [
      '................', '.....aaaaaa.....', '....abbbbbba....', '....abbbbbba....', '.a..aaeaaeaa..a.',
      'a.a.aaaaaaaa.a.a', '...aaaaaaaaaa...', '..a.a.aaaa.a.a..', '.a..a......a..a.', 'a..a........a..a'] },
    golem: { pal: { a: '#6ac8e8', b: '#3a7aa8', e: '#ffffff' }, g: [
      '................', '.....aaaaaa.....', '.....aeaaea.....', '.....aaaaaa.....', '..aaaabbbbaaaa..',
      '.aaabbaaaabbaaa.', '.aa.abbbbbba.aa.', '.aa.aaaaaaaa.aa.', '.bb.abbbbbba.bb.', '....aaa..aaa....',
      '....aaa..aaa....', '...bbbb..bbbb...'] },
    eye: { pal: { a: '#8a2a4a', b: '#f2e6ea', e: '#1a0810', r: '#ff3a3a', t: '#5a1a3a' }, g: [
      '................', '.....aaaaaa.....', '...aabbbbbbaa...', '..abbbrrrrbbba..', '..abbrreerrbba..',
      '..abbrreerrbba..', '..abbbrrrrbbba..', '...aabbbbbbaa...', '.....aaaaaa.....', '....t..t..t.....',
      '...t..t....t....', '....t....t......'] },
    chest: { pal: { t: '#8a5a2a', g: '#e0b84a', e: '#ff3a3a', w: '#f2f2f2', m: '#3a1a0a' }, g: [
      '................', '..tttttttttttt..', '.tggttttttttggt.', '.tttttttttttttt.', '.teetttttttteet.',
      '.wmwmwmwmwmwmwm.', '.mmmmmmmmmmmmmm.', '.wmwmwmwmwmwmwm.', '.tttttggttttttt.', '.tggtttttttttggt.',
      '.tttttttttttttt.'] },
  };
  const HUMAN_EN = {
    zombie: { hat: 'none', wpn: 'none', pal: { s: '#8aa86a', h: '#3a4a2a', e: '#ff3a3a', a: '#5a4a3a', b: '#3a2e22' } },
    cultist: { hat: 'hood', wpn: 'staff', pal: { s: '#c9b0a0', e: '#ff3a3a', a: '#5a1a2a', b: '#3a0d18', k: '#3a0d18', c: '#2a0812', g: '#ff5a3a' } },
    knight: { hat: 'helmet', wpn: 'sword', pal: { s: '#2a2a2a', e: '#ff3a3a', a: '#3a3a4a', b: '#22222e', m: '#5a5a6a', c: '#4a0d18', w: '#c9c9d9' } },
    vampire: { hat: 'none', wpn: 'none', pal: { s: '#e8e0e6', h: '#111', e: '#ff3a3a', a: '#1a1a24', b: '#5a1020', c: '#7a1020' } },
    demon: { hat: 'horns', wpn: 'none', pal: { s: '#c03a3a', h: '#1a0808', e: '#ffd34a', a: '#3a0d0d', b: '#1a0808', c: '#2a0808', g: '#d9c9a0' } },
    gargoyle: { hat: 'horns', wpn: 'none', pal: { s: '#7a7a8a', h: '#5a5a6a', e: '#ffd34a', a: '#6a6a7a', b: '#4a4a5a', c: '#3a3a4a', g: '#9a9aaa' } },
  };

  function overlay(grid, ov) {
    const out = grid.slice();
    ov.forEach((row, y) => {
      if (!row) return;
      const base = (out[y] || '................').split('');
      for (let x = 0; x < row.length; x++) if (row[x] !== '.') base[x] = row[x];
      out[y] = base.join('');
    });
    return out;
  }

  function render(grid, pal, flip) {
    const h = grid.length, w = Math.max(...grid.map(r => r.length));
    const W = w + 2, H = h + 2;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const cx = cv.getContext('2d');
    const filled = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = grid[y][flip ? w - 1 - x : x];
        if (!ch || ch === '.') continue;
        const col = ch in pal ? pal[ch] : '#f0f';
        if (!col) continue;
        filled.push([x + 1, y + 1]);
        cx.fillStyle = col;
        cx.fillRect(x + 1, y + 1, 1, 1);
      }
    }
    // contorno automático
    const set = new Set(filled.map(p => p[0] + ',' + p[1]));
    cx.fillStyle = '#0b0710';
    for (const [x, y] of filled) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = (x + dx) + ',' + (y + dy);
        if (!set.has(k)) { set.add(k); cx.fillRect(x + dx, y + dy, 1, 1); }
      }
    }
    return cv.toDataURL();
  }

  function humanoid(spec, flip) {
    let g = spec.body === 'slimeling' ? SLIMELING.slice() : BODY.slice();
    if (spec.body !== 'slimeling') {
      g = overlay(g, HAT[spec.hat] || []);
      g = overlay(g, WPN[spec.wpn] || []);
      if (spec.wpn2) g = overlay(g, OFFHAND);
    }
    return render(g, Object.assign({}, DEF_PAL, spec.pal), flip);
  }

  const cache = {};
  G.heroSprite = function (clsId) {
    const k = 'h:' + clsId;
    if (!cache[k]) cache[k] = humanoid(G.CL[clsId].spr);
    return cache[k];
  };
  G.enemySprite = function (enId) {
    const k = 'e:' + enId;
    if (cache[k]) return cache[k];
    const en = G.EN[enId];
    const key = en.spr;
    if (MONSTER[key]) {
      const m = MONSTER[key];
      cache[k] = render(m.g, Object.assign({}, DEF_PAL, m.pal, en.pal || {}), true);
    } else {
      const base = HUMAN_EN[key];
      cache[k] = humanoid(Object.assign({}, base, { pal: Object.assign({}, base.pal, en.pal || {}) }), true);
    }
    return cache[k];
  };
})();
