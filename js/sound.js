// Wooden piece sounds, synthesized so there is nothing to download.
import { get } from './store.js';
let ctx;

function knock(when, freq, gain, noise) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(freq, when);
  o.frequency.exponentialRampToValueAtTime(freq * 0.55, when + 0.07);
  g.gain.setValueAtTime(gain, when);
  g.gain.exponentialRampToValueAtTime(0.0001, when + 0.11);
  o.connect(g).connect(ctx.destination);
  o.start(when); o.stop(when + 0.12);
  const n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  const f = ctx.createBiquadFilter(), ng = ctx.createGain();
  f.type = 'bandpass'; f.frequency.value = noise; f.Q.value = 1.1; ng.gain.value = gain * 0.9;
  n.buffer = b; n.connect(f).connect(ng).connect(ctx.destination); n.start(when);
}

export function playMove({ captured, san = '' } = {}) {
  if (!get('sound')) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const t = ctx.currentTime + 0.005;
    knock(t, captured ? 250 : 210, 0.2, captured ? 2600 : 1900);
    if (captured) knock(t + 0.055, 180, 0.16, 1500);
    if (/[+#]/.test(san)) knock(t + 0.12, 420, 0.09, 3200);
  } catch { /* sound is optional */ }
}
