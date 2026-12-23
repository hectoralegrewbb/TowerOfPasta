// Que tema va en cada momento de Tower of Pasta.
import { gameAudio } from './gameAudio.js';
import { roomTypes } from '../world/floorGenerator.js';

const floorTracks = { 1: 'salon', 2: 'cocina', 3: 'camara', 4: 'panaderia', 5: 'bodega', 6: 'despensa', 7: 'terraza', 8: 'oficina' };
const bossRestMs = 3200; // aire despues de vencer a un jefe

// Para las escenas sueltas: titulo, intro, escalera, finales.
export function playSong(scene, id, options) {
  const audio = gameAudio(scene);
  if (audio) audio.music.play(id, options);
}

export function stopSong(scene, seconds) {
  const audio = gameAudio(scene);
  if (audio) audio.music.stop(seconds);
}

// Acompaña un piso: explorar liviano, pelea con todo, jefe con su tema, la Nonna con su bolero.
export class FloorMusic {
  constructor(scene, bus, floorNumber, finalFloor) {
    this.scene = scene;
    this.track = floorTracks[floorNumber] || floorTracks[1];
    this.bossTrack = finalFloor ? 'martino' : 'jefe';
    bus.on('room:entered', (room) => this.onEnter(room));
    bus.on('room:locked', (room) => this.onLock(room));
    bus.on('room:cleared', (room) => this.onClear(room));
    bus.on('player:dead', () => stopSong(scene, 0.25));
  }

  onEnter(room) {
    if (this.resting) return;
    playSong(this.scene, room.type === roomTypes.shop ? 'tienda' : this.track, { level: 0, resume: true });
  }

  onLock(room) {
    if (room.type === roomTypes.boss) playSong(this.scene, this.bossTrack, { level: 1, fade: 0.2 });
    else playSong(this.scene, this.track, { level: 1 });
  }

  onClear(room) {
    if (room.type !== roomTypes.boss) {
      playSong(this.scene, this.track, { level: 0 });
      return;
    }
    stopSong(this.scene, 0.3);
    this.resting = true;
    this.scene.time.delayedCall(bossRestMs, () => {
      this.resting = false;
      if (!this.scene.ended) playSong(this.scene, this.track, { level: 0, fade: 1.5, resume: true });
    });
  }
}
