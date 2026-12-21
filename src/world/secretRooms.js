// Cuartos secretos: uno por piso, escondido detras de una pared rajada de un cuarto de pelea
// (o del inicio). Se rompe con un sartenazo cerca de la rajadura, con el cuarto ya limpio.
// Adentro hay premio: despensa (item gratis), caja fuerte de Martino (billetes) o rincon de la Nonna.
import { tileSize, roomCols, roomRows, tiles, depths, doorCols, doorRows } from '../config/constants.js';
import { roomTypes } from './floorGenerator.js';

const wallCells = {
  up: doorCols.map((x) => [x, 0]),
  down: doorCols.map((x) => [x, roomRows - 1]),
  left: doorRows.map((y) => [0, y]),
  right: doorRows.map((y) => [roomCols - 1, y]),
};

export class SecretRooms {
  constructor(scene, world, services) {
    this.scene = scene;
    this.world = world;
    this.s = services;
    this.hidden = [];
    world.rooms.filter((r) => r.type === roomTypes.secret).forEach((secret) => this.hide(secret));
    services.events.on('player:swing', (swing) => this.onSwing(swing));
  }

  hide(secret) {
    const host = secret.neighbors[0];
    const dir = host.secretDir;
    const cells = wallCells[dir].map(([x, y]) => [host.gx * roomCols + x, host.gy * roomRows + y]);
    const cracks = cells.map(([tx, ty], i) => this.scene.add
      .image(tx * tileSize + tileSize / 2, ty * tileSize + tileSize / 2, 'wallCrack', i % 2)
      .setDepth(depths.solid + 1));
    const cx = cells.reduce((a, [tx]) => a + tx, 0) / cells.length * tileSize + tileSize / 2;
    const cy = cells.reduce((a, [, ty]) => a + ty, 0) / cells.length * tileSize + tileSize / 2;
    this.hidden.push({ secret, host, cells, cracks, cx, cy });
  }

  // Pista: con el cuarto limpio, cada tanto se cae un poco de polvo de la rajadura.
  update(time) {
    const director = this.s.director();
    this.hidden.forEach((h) => {
      if (director.current !== h.host || director.locked) return;
      if (time < (h.nextDustAt || 0)) return;
      h.nextDustAt = time + 2600 + Math.random() * 1400;
      const [tx, ty] = h.cells[Math.floor(Math.random() * h.cells.length)];
      this.dust(tx * tileSize + 4 + Math.random() * 8, ty * tileSize + 6);
    });
  }

  dust(x, y) {
    const piece = this.scene.add.image(Math.round(x), Math.round(y), 'rubble', 1).setDepth(depths.solid + 2);
    let fall = 0;
    const step = this.scene.time.addEvent({ delay: 90, repeat: 7, callback: () => {
      fall += 1;
      piece.y += 1;
      if (fall >= 8) piece.destroy();
    } });
    return step;
  }

  // El sartenazo rompe la pared si pega cerca de la rajadura y el cuarto no esta trabado en pelea.
  onSwing({ x, y, radius }) {
    const director = this.s.director();
    this.hidden = this.hidden.filter((h) => {
      const near = Phaser.Math.Distance.Between(x, y, h.cx, h.cy) < radius + 14;
      if (!near) return true;
      if (director.locked) {
        this.s.effects.floatText(h.cx, h.cy + 20, 'Primero limpiá el cuarto', '#ff9a8a', 8);
        return true;
      }
      this.reveal(h);
      return false;
    });
  }

  reveal(h) {
    const { solidLayer, floorLayer } = this.world;
    h.cells.forEach(([tx, ty]) => {
      solidLayer.removeTileAt(tx, ty);
      floorLayer.putTileAt(tiles.doorway, tx, ty);
    });
    h.cracks.forEach((c) => c.destroy());
    for (let i = 0; i < 10; i += 1) this.chip(h.cx, h.cy);
    this.s.effects.shake(0.01, 220);
    this.s.effects.floatText(h.cx, h.cy + 22, '¡CUARTO SECRETO!', '#c9a2ff', 8);
    this.s.sfx.play('boom');
    this.s.haptics.play('doorClose');
    h.host.neighbors.push(h.secret);
    h.secret.seen = true;
    h.secret.hidden = false;
    this.s.events.emit('map:update', { rooms: this.world.rooms, current: h.host });
  }

  // Cascote que salta en parabola y queda en el piso (a pixeles enteros, sin rotar).
  chip(x, y) {
    const piece = this.scene.add.image(x, y, 'rubble', Math.random() < 0.5 ? 0 : 1).setDepth(depths.effects);
    const angle = Math.random() * Math.PI * 2;
    const tx = x + Math.cos(angle) * (10 + Math.random() * 20);
    const ty = y + Math.sin(angle) * (8 + Math.random() * 14);
    const start = this.scene.time.now;
    const step = this.scene.time.addEvent({ delay: 16, loop: true, callback: () => {
      const t = Math.min(1, (this.scene.time.now - start) / 420);
      piece.setPosition(Math.round(x + (tx - x) * t), Math.round(y + (ty - y) * t - Math.sin(t * Math.PI) * 14));
      if (t < 1) return;
      step.remove(false);
      piece.setDepth(depths.decals + 1);
    } });
  }
}
