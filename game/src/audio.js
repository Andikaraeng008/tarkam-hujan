// All sound is synthesised: rain hush, wet kicks, whistle, crowd roar.
export function createRainAudio() {
  let ctx = null, master = null, muted = false;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    startRainLoop();
    return true;
  }
  function noiseBuffer(seconds) {
    const buf = ctx.createBuffer(1, Math.max(1, ctx.sampleRate * seconds), ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
      const white = Math.random() * 2 - 1;
      last = last * 0.72 + white * 0.28; // brownish rain, not harsh static
      data[i] = last * 1.6;
    }
    return buf;
  }
  function startRainLoop() {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(2.5); src.loop = true;
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 1400;
    const gain = ctx.createGain(); gain.gain.value = 0.05;
    src.connect(filter).connect(gain).connect(master); src.start();
  }
  function tone(freq, dur, type = 'sine', vol = 0.18, slideTo = null, delay = 0) {
    if (!ensure()) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(master); osc.start(t); osc.stop(t + dur + 0.02);
  }
  function burst(dur, vol, freq) {
    if (!ensure()) return;
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(dur);
    const filter = ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(filter).connect(gain).connect(master); src.start();
  }
  return {
    unlock: ensure,
    toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    get muted() { return muted; },
    kick(power = 0.5) { tone(120 + power * 60, 0.14, 'sine', 0.22, 55); burst(0.08, 0.1, 900); },
    splash() { burst(0.22, 0.16, 1800); },
    slip() { tone(420, 0.28, 'sine', 0.12, 140); burst(0.3, 0.12, 700); },
    whistle(long = false) { tone(2350, long ? 0.9 : 0.32, 'square', 0.05); tone(2470, long ? 0.9 : 0.32, 'square', 0.035); },
    post() { tone(880, 0.5, 'triangle', 0.16, 860); },
    goal() {
      burst(1.6, 0.34, 1100);
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.16, null, i * 0.11));
    },
    click() { tone(660, 0.07, 'triangle', 0.1); },
    thunder() { burst(1.8, 0.2, 160); tone(58, 1.6, 'sine', 0.14, 40); },
  };
}
