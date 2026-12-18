// Tiny WebAudio synth: card snaps, coin chimes, volcano rumbles. No audio files, fully offline.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = "sine", gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => { tone(520, 0.09, "triangle", 0.09, 240); tone(1040, 0.06, "sine", 0.05); },
  attack: () => tone(180, 0.16, "sawtooth", 0.07, -110),
  hurt: () => tone(120, 0.2, "square", 0.06, -60),
  coin: () => { tone(1320, 0.07, "sine", 0.06); setTimeout(() => tone(1760, 0.1, "sine", 0.06), 60); },
  turn: () => tone(392, 0.1, "triangle", 0.06, 98),
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, "triangle", 0.09), i * 130)),
  loss: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, "triangle", 0.09), i * 150)),
  rumble: () => tone(55, 0.7, "sine", 0.12, -18),
};
