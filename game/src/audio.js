// audio.js — every sound in NORTHLIGHT, synthesized with WebAudio.
// One job: wind, chimes, bells, sled runners and a slow aurora pad. No files.

export class AuroraAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.windGain = null;
    this.padTimer = 0;
    this.stepFlip = false;
  }

  // Browsers require a user gesture before audio; main.js calls this on input.
  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startWind();
  }

  startWind() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { // pinkish noise for a soft polar wind
      const white = Math.random() * 2 - 1;
      last = last * 0.97 + white * 0.03;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 420;
    this.windGain = ctx.createGain(); this.windGain.gain.value = 0.10;
    src.connect(filter).connect(this.windGain).connect(this.master);
    src.start();
    // Slow breathing of the wind so the fjord never sounds like a loop.
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain(); lfoGain.gain.value = 0.045;
    lfo.connect(lfoGain).connect(this.windGain.gain);
    lfo.start();
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  // A music-box pluck in D major pentatonic — the sound of the aurora itself.
  pluck(step = 0) {
    const scale = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66];
    const f = scale[Math.abs(step) % scale.length];
    this.tone(f, 1.4, 'sine', 0.10);
    this.tone(f * 2, 0.7, 'sine', 0.035);
  }

  crystal(n) { this.pluck(n + 2); this.tone(1567.98, 0.9, 'sine', 0.06); }
  bell() { this.tone(1318.5, 1.6, 'sine', 0.12); this.tone(1975.5, 1.1, 'sine', 0.05); }
  brazier() {
    [392, 587.33, 783.99, 1174.66].forEach((f, i) => this.tone(f, 1.8, 'triangle', 0.10, null, i * 0.09));
  }
  talk() { this.tone(523.25, 0.18, 'triangle', 0.08); this.tone(659.25, 0.22, 'triangle', 0.07, null, 0.07); }
  mount() { this.tone(220, 0.25, 'triangle', 0.10, 330); this.bark(); }
  bark() { this.tone(340, 0.09, 'square', 0.035, 210); this.tone(360, 0.08, 'square', 0.03, 220, 0.13); }

  step(sledding) {
    this.stepFlip = !this.stepFlip;
    if (sledding) this.tone(this.stepFlip ? 140 : 120, 0.12, 'triangle', 0.028, 70);
    else this.tone(this.stepFlip ? 190 : 165, 0.07, 'triangle', 0.03, 90); // snow crunch
  }

  win() {
    [587.33, 739.99, 880, 1174.66, 1479.98, 1760].forEach((f, i) =>
      this.tone(f, 2.6, 'sine', 0.11, null, i * 0.16));
    this.bell();
  }

  // Called every frame; occasionally lets a soft pad chord bloom under the wind.
  tick(dt, auroraStrength) {
    if (!this.ctx) return;
    this.padTimer -= dt;
    if (this.padTimer <= 0) {
      this.padTimer = 7 + Math.random() * 6;
      const root = [146.83, 174.61, 196.0][Math.floor(Math.random() * 3)];
      [1, 1.5, 2].forEach((m) => this.tone(root * m, 6.5, 'sine', 0.018 + auroraStrength * 0.02));
      if (Math.random() < 0.6) this.pluck(Math.floor(Math.random() * 6));
    }
  }
}
