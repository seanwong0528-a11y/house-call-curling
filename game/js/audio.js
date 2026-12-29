// Small synthesized rink sounds: stone clicks, sweeping hiss, score chime.
// No audio files, so the game stays fully offline.
let ctx = null;
let enabled = true;

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === "suspended") ctx.resume();
  return ctx;
}

export function setSound(on) { enabled = on; }
export function soundOn() { return enabled; }

export function click(strength) {
  if (!enabled || !ensure()) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1900 + strength * 900, t);
  osc.frequency.exponentialRampToValueAtTime(700, t + 0.07);
  gain.gain.setValueAtTime(0.05 + strength * 0.22, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t); osc.stop(t + 0.13);
}

export function sweepHiss() {
  if (!enabled || !ensure()) return;
  const t = ctx.currentTime;
  const len = Math.floor(ctx.sampleRate * 0.16);
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource(); src.buffer = buffer;
  const filter = ctx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 3200;
  const gain = ctx.createGain(); gain.gain.value = 0.05;
  src.connect(filter).connect(gain).connect(ctx.destination);
  src.start(t);
}

export function chime() {
  if (!enabled || !ensure()) return;
  [523, 659, 784].forEach((freq, i) => {
    const t = ctx.currentTime + i * 0.13;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine"; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.55);
  });
}
