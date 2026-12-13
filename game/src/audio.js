// Synthesized WebAudio cues: no assets, mute with M.
let ctx = null, muted = false;
export const isMuted = () => muted;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type = "sine", gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    g.gain.setValueAtTime(gain, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + dur);
  } catch { /* audio is optional */ }
}
export const sfx = {
  step: () => tone(220, 0.07, "triangle", 0.05),
  select: () => tone(660, 0.08, "sine", 0.07),
  hit: () => tone(160, 0.16, "square", 0.1, -70),
  crit: () => { tone(880, 0.2, "sawtooth", 0.1, 500); tone(1320, 0.24, "square", 0.06); },
  miss: () => tone(500, 0.14, "sine", 0.06, -260),
  heal: () => [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.22, "sine", 0.08), i * 90)),
  banner: () => [392, 523, 659].forEach((f, i) => setTimeout(() => tone(f, 0.3, "triangle", 0.1), i * 110)),
  skill: () => tone(340, 0.3, "sawtooth", 0.07, 620),
  victory: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.4, "triangle", 0.11), i * 150)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.45, "triangle", 0.1), i * 190)),
};
