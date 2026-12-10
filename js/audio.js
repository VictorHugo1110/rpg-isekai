/* ==========================================================
   AUDIO — efeitos e música sintetizados (Web Audio, sem arquivos)
   ========================================================== */
let ctx = null, master = null, sfxBus = null, musicBus = null, musicTimer = null;
const vol = { sfx: 0.6, music: 0.35 };

export function initAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = vol.sfx; sfxBus.connect(master);
    musicBus = ctx.createGain(); musicBus.gain.value = vol.music; musicBus.connect(master);
  } catch (e) { ctx = null; }
}
export function setVolumes(sfx, music) {
  vol.sfx = sfx; vol.music = music;
  if (sfxBus) sfxBus.gain.value = sfx;
  if (musicBus) musicBus.gain.value = music;
}

function tone(freq, dur, type = 'square', gain = 0.2, slide = 0, bus = sfxBus, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.2, hp = 800) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = gain;
  s.connect(f); f.connect(g); g.connect(sfxBus); s.start();
}

export const sfx = {
  swing: () => noise(0.12, 0.15, 2000),
  hit: () => { noise(0.08, 0.25, 600); tone(140, 0.08, 'square', 0.12, 0.5); },
  crit: () => { noise(0.12, 0.3, 400); tone(520, 0.12, 'sawtooth', 0.12, 0.4); },
  magic: () => { tone(660, 0.25, 'sine', 0.12, 2); tone(990, 0.2, 'triangle', 0.06, 1.5); },
  boom: () => { noise(0.4, 0.35, 120); tone(90, 0.4, 'sine', 0.3, 0.4); },
  heal: () => { tone(523, 0.15, 'sine', 0.12); tone(784, 0.25, 'sine', 0.1, 1, sfxBus, 0.08); },
  hurt: () => tone(180, 0.15, 'sawtooth', 0.15, 0.5),
  die: () => { tone(220, 0.5, 'sawtooth', 0.15, 0.3); noise(0.3, 0.15, 300); },
  level: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.18, 'square', 0.1, 1, sfxBus, i * 0.09)),
  coin: () => { tone(988, 0.07, 'square', 0.08); tone(1318, 0.15, 'square', 0.08, 1, sfxBus, 0.06); },
  spin: () => [392, 466, 523, 622, 784].forEach((f, i) => tone(f, 0.1, 'triangle', 0.1, 1, sfxBus, i * 0.07)),
  rare: () => [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.25, 'triangle', 0.12, 1, sfxBus, i * 0.08)),
  ui: () => tone(700, 0.05, 'square', 0.05),
  dash: () => noise(0.18, 0.2, 1200),
  jump: () => tone(300, 0.12, 'square', 0.06, 1.8),
  portal: () => { tone(200, 0.6, 'sine', 0.12, 4); tone(300, 0.6, 'triangle', 0.06, 3); },
  boss: () => { tone(80, 1.2, 'sawtooth', 0.15, 0.7); tone(82, 1.2, 'sawtooth', 0.12, 0.7); },
};

/* Música: arpejo gótico em menor, 2 vozes, troca de clima por área */
const SCALES = {
  hub: [220, 261.6, 329.6, 392, 440, 392, 329.6, 261.6],
  dungeon: [196, 233.1, 293.7, 311.1, 293.7, 233.1, 196, 174.6],
  boss: [146.8, 174.6, 207.7, 220, 207.7, 174.6, 155.6, 146.8],
};
export function music(kind) {
  if (!ctx) return;
  if (musicTimer) clearInterval(musicTimer);
  const sc = SCALES[kind] || SCALES.hub;
  let i = 0;
  const step = kind === 'boss' ? 0.16 : 0.26;
  musicTimer = setInterval(() => {
    const f = sc[i % sc.length];
    tone(f, step * 1.8, 'triangle', 0.06, 1, musicBus);
    if (i % 4 === 0) tone(sc[0] / 2, step * 4, 'sine', 0.08, 1, musicBus);
    if (kind === 'boss' && i % 2 === 0) noise(0.05, 0.04, 3000);
    i++;
  }, step * 1000);
}
export function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }
