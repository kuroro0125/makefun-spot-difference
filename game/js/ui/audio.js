// WebAudio sounds: find chimes that climb with combo, wrong buzz, hint, clear/fail, gentle BGM.
let ctx = null, master = null, muted = false, bgmTimer = null, bgmStep = 0;
function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  return ctx;
}
function tone(freq, dur = 0.18, type = 'sine', vol = 0.22, delay = 0, slideTo = null) {
  if (!ensure()) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator(), g = ctx.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g); g.connect(master);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}
const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5];
export const audio = {
  unlock() { ensure(); },
  setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.9; },
  isMuted() { return muted; },
  click() { tone(740, 0.07, 'triangle', 0.12); },
  find(combo = 0) {
    const base = PENTA[Math.min(combo, PENTA.length - 1)];
    tone(base, 0.22, 'sine', 0.26); tone(base * 1.5, 0.3, 'sine', 0.2, 0.07);
    tone(base * 2, 0.36, 'triangle', 0.13, 0.14);
  },
  wrong() { tone(196, 0.28, 'sawtooth', 0.13, 0, 130); tone(147, 0.3, 'square', 0.06, 0.02, 98); },
  hint() { tone(1046.5, 0.16, 'sine', 0.18); tone(1568, 0.24, 'sine', 0.15, 0.1); },
  tick() { tone(1174.7, 0.06, 'square', 0.06); },
  clear() { [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => tone(f, 0.42, 'triangle', 0.22, i * 0.13)); },
  fail() { [392, 349.23, 311.13, 261.63].forEach((f, i) => tone(f, 0.4, 'triangle', 0.2, i * 0.2)); },
  bgmStart() {
    if (bgmTimer || !ensure()) return;
    const chords = [[261.63, 329.63, 392, 523.25], [220, 261.63, 329.63, 440],
      [174.61, 220, 261.63, 349.23], [196, 246.94, 293.66, 392]];
    const play = () => {
      const chord = chords[Math.floor(bgmStep / 8) % chords.length];
      const note = chord[bgmStep % chord.length] * (bgmStep % 8 >= 4 ? 2 : 1);
      tone(note, 0.85, 'triangle', 0.045);
      if (bgmStep % 8 === 0) tone(chord[0] / 2, 2.6, 'sine', 0.05);
      bgmStep++;
    };
    play(); bgmTimer = setInterval(play, 460);
  },
  bgmStop() { if (bgmTimer) { clearInterval(bgmTimer); bgmTimer = null; } },
};
