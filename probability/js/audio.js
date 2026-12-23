// Web Audio API synthesized sound effects — zero external files needed

class SoundFX {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setEnabled(val) {
    this.enabled = !!val;
  }

  tone(freq, duration = 0.12, type = 'sine', gainVal = 0.14, delay = 0) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  click() {
    this.tone(540, 0.06, 'triangle', 0.09);
  }

  tick() {
    this.tone(780, 0.035, 'square', 0.05);
  }

  coin() {
    this.tone(987.77, 0.09, 'sine', 0.13, 0);
    this.tone(1318.51, 0.18, 'sine', 0.13, 0.07);
  }

  correct() {
    this.tone(523.25, 0.11, 'triangle', 0.15, 0);
    this.tone(659.25, 0.11, 'triangle', 0.15, 0.08);
    this.tone(783.99, 0.2, 'triangle', 0.16, 0.16);
  }

  wrong() {
    this.tone(260, 0.14, 'sawtooth', 0.09, 0);
    this.tone(205, 0.2, 'sawtooth', 0.09, 0.11);
  }

  teleport() {
    this.tone(440, 0.1, 'sine', 0.1, 0);
    this.tone(660, 0.1, 'sine', 0.1, 0.06);
    this.tone(880, 0.14, 'sine', 0.1, 0.12);
    this.tone(1174, 0.22, 'sine', 0.1, 0.18);
  }

  fanfare() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === 3 ? 0.42 : 0.14, 'triangle', 0.16, idx * 0.1);
    });
  }
}

export const sfx = new SoundFX();
