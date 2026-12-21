// Piso 5: cada tanto un barril cruza rodando el cuarto de pelea por una fila sin obstaculos.
// Antes avisa: la fila parpadea con una linea de puntos. No se puede devolver con la sarten.
import { guideLine } from '../entities/bakeryBehaviors.js';

const warnMs = 900;
const speed = 190;

export class BarrelRoller {
  constructor(scene, { world, combat, sfx, player }) {
    this.scene = scene;
    this.world = world;
    this.combat = combat;
    this.sfx = sfx;
    this.player = player;
    this.nextAt = 0;
    this.pending = [];
  }

  freeRows(room) {
    const { solidLayer } = this.world;
    const ox = room.originX / 16;
    const oy = room.originY / 16;
    const rows = [];
    for (let y = 2; y <= 10; y += 1) {
      let free = true;
      for (let x = 1; x <= 20 && free; x += 1) if (solidLayer.getTileAt(ox + x, oy + y)) free = false;
      if (free) rows.push(y);
    }
    return rows;
  }

  update(room, time, everyMs) {
    if (!this.nextAt) this.nextAt = time + 2500; // respiro al entrar
    if (time < this.nextAt) return;
    this.nextAt = time + everyMs * (0.8 + Math.random() * 0.4);
    const rows = this.freeRows(room);
    if (!rows.length) return;
    // prefiere filas cerca del cocinero (si no, no asusta a nadie)
    const playerRow = Math.floor((this.player.y - 4 - room.originY) / 16);
    rows.sort((a, b) => Math.abs(a - playerRow) - Math.abs(b - playerRow));
    const row = rows[Math.floor(Math.random() * Math.min(2, rows.length))];
    const fromLeft = Math.random() < 0.5;
    const y = room.originY + (row + 0.5) * 16;
    const x = room.originX + (fromLeft ? 1.5 : 20.5) * 16;
    const angle = fromLeft ? 0 : Math.PI;
    const guide = guideLine(this.scene, 0xc95a86);
    const blink = this.scene.time.addEvent({ delay: 30, loop: true, callback: () => guide.draw(x, y, angle, 19 * 16, this.scene.time.now) });
    const entry = { guide, blink };
    this.pending.push(entry);
    this.sfx.play('fuse');
    this.scene.time.delayedCall(warnMs, () => {
      if (!this.pending.includes(entry)) return;
      this.cancel(entry);
      const barrel = this.combat.fireEnemy(x, y, angle, speed, 'roller', { lifeMs: ((19 * 16) / speed) * 1000 });
      if (!barrel) return;
      barrel.heavy = true;
      barrel.setFlipX(!fromLeft);
      barrel.play('rollerRoll');
      this.sfx.play('slide');
    });
  }

  cancel(entry) {
    entry.blink.remove(false);
    entry.guide.destroy();
    this.pending = this.pending.filter((e) => e !== entry);
  }

  // al limpiar el cuarto: se cancelan los avisos y vuelve el respiro de entrada
  reset() {
    this.pending.slice().forEach((e) => this.cancel(e));
    this.nextAt = 0;
  }
}
