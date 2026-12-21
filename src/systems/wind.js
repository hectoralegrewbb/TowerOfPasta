// Piso 7: rafagas de viento en los cuartos de pelea. Primero una flecha parpadea en el medio del
// cuarto (para donde va a soplar) y despues el viento empuja al cocinero un rato.
// Se ven rayitas blancas cruzando el cuarto mientras sopla.
import { depths } from '../config/constants.js';

const warnMs = 900;
const roomW = 352;
const roomH = 208;
const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export class Wind {
  constructor(scene, player, sfx) {
    this.scene = scene;
    this.player = player;
    this.sfx = sfx;
    this.nextAt = 0;
    this.g = scene.add.graphics().setDepth(depths.effects);
    this.streaks = [];
    this.state = 'calm';
  }

  drawArrow(room, dir, time) {
    const cx = room.originX + roomW / 2;
    const cy = room.originY + 40;
    this.g.clear();
    if (Math.floor(time / 120) % 2) return;
    this.g.fillStyle(0xffffff, 0.85);
    // flecha de pixeles: palo de 3 de ancho y punta escalonada
    for (let i = -12; i <= 6; i += 1) this.g.fillRect(Math.round(cx + dir[0] * i - (dir[1] ? 1 : 0)), Math.round(cy + dir[1] * i - (dir[0] ? 1 : 0)), dir[0] ? 1 : 3, dir[1] ? 1 : 3);
    for (let k = 0; k < 6; k += 1) {
      const tipX = cx + dir[0] * (12 - k);
      const tipY = cy + dir[1] * (12 - k);
      this.g.fillRect(Math.round(tipX - (dir[1] ? k : 0)), Math.round(tipY - (dir[0] ? k : 0)), dir[0] ? 1 : k * 2 + 1, dir[1] ? 1 : k * 2 + 1);
    }
  }

  update(room, time, spec) {
    if (!this.nextAt) this.nextAt = time + 2500;
    if (this.state === 'calm' && time > this.nextAt) {
      this.state = 'warn';
      this.until = time + warnMs;
      this.dir = dirs[Math.floor(Math.random() * dirs.length)];
      this.sfx.play('steam');
    }
    if (this.state === 'warn') {
      this.drawArrow(room, this.dir, time);
      if (time > this.until) {
        this.state = 'gust';
        this.until = time + spec.gustMs;
        this.player.wind = { x: this.dir[0] * spec.force, y: this.dir[1] * spec.force };
        this.streaks = Array.from({ length: 16 }, () => ({ x: Math.random() * roomW, y: Math.random() * roomH }));
        this.sfx.play('slide');
      }
    } else if (this.state === 'gust') {
      this.drawStreaks(room);
      if (time > this.until) this.calm(time, spec);
    }
  }

  drawStreaks(room) {
    this.g.clear();
    this.g.fillStyle(0xffffff, 0.6);
    const [dx, dy] = this.dir;
    this.streaks.forEach((s) => {
      s.x = (s.x + dx * 5 + roomW) % roomW;
      s.y = (s.y + dy * 5 + roomH) % roomH;
      this.g.fillRect(Math.round(room.originX + s.x), Math.round(room.originY + s.y), dx ? 8 : 1, dy ? 8 : 1);
    });
  }

  calm(time, spec) {
    this.state = 'calm';
    this.player.wind = null;
    this.g.clear();
    this.nextAt = time + spec.everyMs * (0.8 + Math.random() * 0.4);
  }

  // al limpiar el cuarto se corta el viento y vuelve el respiro de entrada
  reset() {
    this.state = 'calm';
    this.player.wind = null;
    this.g.clear();
    this.nextAt = 0;
  }
}
