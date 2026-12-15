// Twinlight Trail — synthesized WebAudio sound, no audio files.
// The context is created on the first user gesture; M toggles mute.

export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(freq, dur = 0.16, type = 'sine', gain = 0.16, delay = 0, slideTo = null) {
    if (this.muted) return;
    this.ensure();
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  click() { this.tone(660, 0.07, 'triangle', 0.08); }

  found(streak = 1) {
    const base = 523 * Math.pow(2, Math.min(streak - 1, 7) / 12);
    this.tone(base, 0.18, 'sine', 0.18);
    this.tone(base * 1.5, 0.22, 'sine', 0.16, 0.07);
    this.tone(base * 2, 0.26, 'triangle', 0.12, 0.14);
  }

  wrong() { this.tone(180, 0.22, 'sawtooth', 0.07, 0, 120); }

  hint() {
    this.tone(880, 0.14, 'sine', 0.12);
    this.tone(1174, 0.18, 'sine', 0.12, 0.09);
    this.tone(1568, 0.24, 'sine', 0.1, 0.18);
  }

  tick() { this.tone(990, 0.06, 'square', 0.045); }

  complete() {
    [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.16, i * 0.13));
  }

  timeout() {
    [392, 330, 262].forEach((f, i) => this.tone(f, 0.32, 'triangle', 0.14, i * 0.18));
  }
}
