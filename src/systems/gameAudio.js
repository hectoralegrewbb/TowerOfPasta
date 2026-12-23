// Junta el sonido del juego: una mesa, un director de musica y un sintetizador de efectos para todas
// las escenas. "Sonido" silencia todo; "Musica" apaga solo la musica. Las dos quedan guardadas.
import { chipKitFor } from '../audio/chipKit.js';
import { MusicDirector } from '../audio/musicDirector.js';
import { EffectSynth } from '../audio/effectSynth.js';
import { menuSongs } from '../audio/songs/menuSongs.js';
import { floorSongs } from '../audio/songs/floorSongs.js';
import { settings } from '../core/settings.js';

const musicVolume = 0.85;
const effectsVolume = 0.8;

class GameAudio {
  constructor(context) {
    this.context = context;
    this.kit = chipKitFor(context);
    this.music = new MusicDirector(this.kit, { ...menuSongs, ...floorSongs });
    this.effects = new EffectSynth(this.kit, { chordSource: () => this.music.currentChord() });
    this.applyVolumes();
  }

  get soundOn() {
    return settings.get('sound', 'on') !== 'off';
  }

  get musicOn() {
    return settings.get('music', 'on') !== 'off';
  }

  toggle(key) {
    settings.set(key, settings.get(key, 'on') === 'off' ? 'on' : 'off');
    this.applyVolumes();
  }

  applyVolumes() {
    this.kit.setVolume('music', this.soundOn && this.musicOn ? musicVolume : 0);
    this.kit.setVolume('effects', this.soundOn ? effectsVolume : 0);
  }
}

let shared = null;

// Devuelve null si el navegador no tiene Web Audio: el juego sigue mudo.
export function gameAudio(scene) {
  const context = scene.sound && scene.sound.context;
  if (!context) return null;
  if (!shared || shared.context !== context) shared = new GameAudio(context);
  return shared;
}
