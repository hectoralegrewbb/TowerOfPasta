// Efectos de sonido sinteticos con WebAudio (sin archivos). Chiptune cortito y simpatico.
const storageKey = 'towerOfPasta.sound';

const presets = {
  shoot: [{ type: 'square', from: 520, to: 300, duration: 0.06, volume: 0.5 }],
  shootSpread: [{ noise: true, duration: 0.09, volume: 0.6 }, { type: 'square', from: 300, to: 160, duration: 0.07, volume: 0.4 }],
  shootHeavy: [{ type: 'triangle', from: 180, to: 70, duration: 0.14, volume: 0.9 }],
  shootRapid: [{ type: 'square', from: 900, to: 700, duration: 0.03, volume: 0.25 }],
  hit: [{ type: 'square', from: 240, to: 120, duration: 0.05, volume: 0.5 }],
  enemyDie: [{ noise: true, duration: 0.12, volume: 0.6 }, { type: 'square', from: 400, to: 90, duration: 0.14, volume: 0.5 }],
  hurt: [{ type: 'sawtooth', from: 300, to: 80, duration: 0.22, volume: 0.7 }],
  dash: [{ noise: true, duration: 0.14, volume: 0.45, filter: 1800 }],
  swing: [{ noise: true, duration: 0.11, volume: 0.5, filter: 2600 }],
  deflect: [{ type: 'square', from: 1200, to: 1600, duration: 0.07, volume: 0.45 }],
  lunge: [{ type: 'square', from: 200, to: 420, duration: 0.1, volume: 0.35 }],
  cry: [{ type: 'triangle', from: 700, to: 450, duration: 0.18, volume: 0.4 }],
  coin: [{ type: 'square', from: 988, duration: 0.05, volume: 0.4 }, { type: 'square', from: 1319, duration: 0.09, delay: 0.05, volume: 0.4 }],
  item: [
    { type: 'square', from: 523, duration: 0.08, volume: 0.45 },
    { type: 'square', from: 659, duration: 0.08, delay: 0.08, volume: 0.45 },
    { type: 'square', from: 784, duration: 0.08, delay: 0.16, volume: 0.45 },
    { type: 'square', from: 1047, duration: 0.18, delay: 0.24, volume: 0.45 },
  ],
  heal: [{ type: 'triangle', from: 440, to: 880, duration: 0.2, volume: 0.5 }],
  denied: [{ type: 'square', from: 160, duration: 0.08, volume: 0.4 }, { type: 'square', from: 120, duration: 0.1, delay: 0.09, volume: 0.4 }],
  doorClose: [{ type: 'triangle', from: 110, to: 60, duration: 0.18, volume: 0.9 }, { noise: true, duration: 0.08, volume: 0.4 }],
  doorOpen: [{ type: 'square', from: 330, duration: 0.07, volume: 0.35 }, { type: 'square', from: 494, duration: 0.12, delay: 0.07, volume: 0.35 }],
  clear: [
    { type: 'square', from: 659, duration: 0.08, volume: 0.4 },
    { type: 'square', from: 784, duration: 0.08, delay: 0.09, volume: 0.4 },
    { type: 'square', from: 988, duration: 0.16, delay: 0.18, volume: 0.4 },
  ],
  bossRoar: [{ type: 'sawtooth', from: 90, to: 160, duration: 0.35, volume: 0.6 }],
  bossSlam: [{ noise: true, duration: 0.25, volume: 0.9, filter: 600 }, { type: 'triangle', from: 90, to: 40, duration: 0.25, volume: 0.9 }],
  seedBurst: [{ type: 'square', from: 600, to: 900, duration: 0.06, volume: 0.3 }],
  summon: [{ type: 'triangle', from: 300, to: 600, duration: 0.2, volume: 0.4 }],
  bossDie: [{ noise: true, duration: 0.5, volume: 0.9, filter: 900 }, { type: 'sawtooth', from: 400, to: 40, duration: 0.7, volume: 0.6 }],
  stairs: [
    { type: 'square', from: 392, duration: 0.1, volume: 0.4 },
    { type: 'square', from: 523, duration: 0.1, delay: 0.1, volume: 0.4 },
    { type: 'square', from: 659, duration: 0.1, delay: 0.2, volume: 0.4 },
    { type: 'square', from: 784, duration: 0.3, delay: 0.3, volume: 0.4 },
  ],
  fuse: [{ type: 'square', from: 900, to: 1400, duration: 0.25, volume: 0.3 }],
  boom: [{ noise: true, duration: 0.3, volume: 0.9, filter: 900 }, { type: 'triangle', from: 120, to: 40, duration: 0.25, volume: 0.7 }],
  puff: [{ noise: true, duration: 0.07, volume: 0.35, filter: 3000 }],
  splat: [{ type: 'triangle', from: 260, to: 90, duration: 0.15, volume: 0.6 }, { noise: true, duration: 0.06, volume: 0.3 }],
  steam: [{ noise: true, duration: 0.5, volume: 0.45, filter: 4000 }],
  lid: [{ type: 'square', from: 1200, to: 800, duration: 0.12, volume: 0.4 }, { type: 'square', from: 1500, to: 1000, duration: 0.12, delay: 0.1, volume: 0.3 }],
  chill: [{ type: 'triangle', from: 1600, to: 2200, duration: 0.08, volume: 0.3 }],
  freeze: [{ type: 'square', from: 1800, to: 600, duration: 0.25, volume: 0.35 }, { noise: true, duration: 0.2, volume: 0.3, filter: 6000 }],
  crack: [{ noise: true, duration: 0.16, volume: 0.6, filter: 5000 }, { type: 'square', from: 900, to: 300, duration: 0.1, volume: 0.3 }],
  scoop: [{ type: 'triangle', from: 300, to: 520, duration: 0.12, volume: 0.45 }],
  clack: [{ type: 'square', from: 700, to: 500, duration: 0.04, volume: 0.35 }, { type: 'square', from: 900, duration: 0.04, delay: 0.05, volume: 0.3 }],
  slide: [{ noise: true, duration: 0.35, volume: 0.35, filter: 7000 }],
  cluck: [{ type: 'square', from: 500, to: 900, duration: 0.08, volume: 0.35 }, { type: 'square', from: 700, to: 400, duration: 0.1, delay: 0.09, volume: 0.35 }],
  death: [{ type: 'sawtooth', from: 440, to: 55, duration: 0.8, volume: 0.6 }],
};

export class Sfx {
  constructor(scene) {
    this.context = (scene.sound && scene.sound.context) || null;
    this.volume = 0.09;
    this.enabled = this.readEnabled();
    this.lastPlayed = new Map();
  }

  readEnabled() {
    try {
      return localStorage.getItem(storageKey) !== 'off';
    } catch (error) {
      return true;
    }
  }

  toggle() {
    this.enabled = !this.enabled;
    try {
      localStorage.setItem(storageKey, this.enabled ? 'on' : 'off');
    } catch (error) {
      // sin almacenamiento: dura la sesion
    }
    return this.enabled;
  }

  noise({ duration, volume = 1, delay = 0, filter = 1200 }) {
    const { context } = this;
    const start = context.currentTime + delay;
    const length = Math.floor(context.sampleRate * duration);
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const lowpass = context.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = filter;
    const gain = context.createGain();
    gain.gain.value = this.volume * volume;
    source.connect(lowpass).connect(gain).connect(context.destination);
    source.start(start);
  }

  tone({ type = 'square', from, to = from, duration = 0.1, delay = 0, volume = 1 }) {
    const { context } = this;
    const start = context.currentTime + delay;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(to, 1), start + duration);
    gain.gain.setValueAtTime(this.volume * volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  play(name) {
    const preset = presets[name];
    if (!preset || !this.enabled || !this.context) return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(name) || 0) < 35) return; // evita apilar el mismo sonido
    this.lastPlayed.set(name, now);
    if (this.context.state === 'suspended') this.context.resume().catch(() => {});
    preset.forEach((note) => (note.noise ? this.noise(note) : this.tone(note)));
  }
}
