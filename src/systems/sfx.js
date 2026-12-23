// Efectos de sonido de una escena. El como suena cada uno esta en data/sfxPresets.js.
import { sfxPresets, sfxDucks } from '../data/sfxPresets.js';
import { gameAudio } from './gameAudio.js';

const minGapMs = 35; // evita apilar el mismo sonido

export class Sfx {
  // boss: jefe del piso, para que "bossRoar" suene con su voz
  constructor(scene, { boss } = {}) {
    this.audio = gameAudio(scene);
    this.boss = boss;
    this.lastPlayed = new Map();
  }

  get enabled() {
    return Boolean(this.audio && this.audio.soundOn);
  }

  get musicEnabled() {
    return Boolean(this.audio && this.audio.musicOn);
  }

  toggle() {
    if (this.audio) this.audio.toggle('sound');
    return this.enabled;
  }

  toggleMusic() {
    if (this.audio) this.audio.toggle('music');
    return this.musicEnabled;
  }

  play(name) {
    const preset = (name === 'bossRoar' && sfxPresets[`roar_${this.boss}`]) || sfxPresets[name];
    if (!preset || !this.enabled) return;
    const now = performance.now();
    if (now - (this.lastPlayed.get(name) || 0) < minGapMs) return;
    this.lastPlayed.set(name, now);
    const { context } = this.audio;
    if (context.state !== 'running') {
      context.resume().catch(() => {});
      if (now > 3000 && context.currentTime > 0) return; // dormido: no juntar sonidos viejos
    }
    this.audio.effects.play(preset);
    if (sfxDucks[name]) this.audio.music.duck(...sfxDucks[name]);
  }
}
