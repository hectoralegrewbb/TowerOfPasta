// Lanzallamas del piso 4 (La Panaderia): boquillas amuradas a las paredes que se calientan (se
// ponen rojas y una linea de puntos marca el carril), y despues largan un chorro de fuego que
// cruza parte del cuarto. Queman al cocinero y tambien a los enemigos que se metan en el carril.
// El chorro frena en el primer mueble. Con el dash se pasa a traves.
import { depths, tileSize, roomCols, roomRows, doorRows, doorCols } from '../config/constants.js';

const timing = { idleMs: 2800, warmMs: 850, fireMs: 1300, growMs: 45 };
const cycleMs = timing.idleMs + timing.warmMs + timing.fireMs;
const maxTiles = 7;
const enemyBurnEveryMs = 450;

export class FlameJets {
  constructor(scene, { player, combat, sfx, onHurt }) {
    this.scene = scene;
    this.player = player;
    this.combat = combat;
    this.sfx = sfx;
    this.onHurt = onHurt;
    this.jets = [];
  }

  // Elige donde amurar boquillas en un cuarto: paredes de los costados (filas lejos de las puertas)
  // o la de arriba (columnas lejos de la puerta). El carril tiene que tener al menos 3 tiles libres.
  placeIn(room, count, rng) {
    const solid = room.layout.solid;
    const sideRows = [2, 3, 9, 10].filter((y) => !doorRows.includes(y));
    const topCols = [3, 4, 5, 16, 17, 18].filter((x) => !doorCols.includes(x));
    const options = [
      ...sideRows.map((y) => ({ x: 0, y, dx: 1, dy: 0 })),
      ...sideRows.map((y) => ({ x: roomCols - 1, y, dx: -1, dy: 0 })),
      ...topCols.map((x) => ({ x, y: 0, dx: 0, dy: 1 })),
    ];
    const lane = (o) => {
      let n = 0;
      for (let i = 1; i <= maxTiles; i += 1) {
        const x = o.x + o.dx * i;
        const y = o.y + o.dy * i;
        if (y <= 0 || y >= roomRows - 1 || x <= 0 || x >= roomCols - 1) break;
        if (solid[y][x] >= 0) break;
        n += 1;
      }
      return n;
    };
    const picked = [];
    rng.shuffle(options).forEach((o) => {
      if (picked.length >= count) return;
      const tilesLong = lane(o);
      if (tilesLong < 3) return;
      // no dos boquillas en la misma pared pegadas
      if (picked.some((p) => p.dx === o.dx && p.dy === o.dy && Math.abs(p.x - o.x) + Math.abs(p.y - o.y) < 4)) return;
      picked.push({ ...o, tilesLong });
    });
    picked.forEach((o) => this.add(room, o, rng));
  }

  add(room, { x, y, dx, dy, tilesLong }, rng) {
    const wx = room.originX + (x + 0.5) * tileSize;
    const wy = room.originY + (y + 0.5) * tileSize;
    const angle = Math.atan2(dy, dx);
    const nozzle = this.scene.add.image(wx, wy, 'flameNozzle', 0).setRotation(angle).setDepth(depths.solid + 1);
    const flames = [];
    for (let i = 1; i <= tilesLong; i += 1) {
      const f = this.scene.add.sprite(wx + dx * i * tileSize, wy + dy * i * tileSize, 'jetFlame', 0).setRotation(angle).setVisible(false);
      f.setDepth(depths.actorsBase + f.y + 6);
      flames.push(f);
    }
    const guide = this.scene.add.graphics().setDepth(depths.decals + 2);
    this.jets.push({
      room, nozzle, flames, guide, x: wx, y: wy, dx, dy, tilesLong,
      offset: Math.floor(rng.next() * cycleMs), state: 'idle', reach: 0, burnAt: new Map(),
    });
  }

  // Rectangulo que esta quemando ahora (hasta donde llego el chorro).
  burningRect(jet) {
    const len = jet.reach * tileSize;
    const half = 5;
    const sx = jet.x + jet.dx * tileSize * 0.5;
    const sy = jet.y + jet.dy * tileSize * 0.5;
    const ex = sx + jet.dx * len;
    const ey = sy + jet.dy * len;
    return { x0: Math.min(sx, ex) - (jet.dx ? 0 : half), x1: Math.max(sx, ex) + (jet.dx ? 0 : half), y0: Math.min(sy, ey) - (jet.dy ? 0 : half), y1: Math.max(sy, ey) + (jet.dy ? 0 : half) };
  }

  update(currentRoom, time) {
    this.jets.forEach((jet) => {
      const live = jet.room === currentRoom && !currentRoom.cleared;
      const t = live ? (time + jet.offset) % cycleMs : 0;
      let state = 'idle';
      if (live && t > timing.idleMs + timing.warmMs) state = 'fire';
      else if (live && t > timing.idleMs) state = 'warm';
      if (state !== jet.state) this.enter(jet, state, time);
      if (state === 'warm') this.drawWarning(jet, time, t - timing.idleMs);
      if (state === 'fire') this.burn(jet, time);
    });
  }

  enter(jet, state, time) {
    jet.state = state;
    jet.guide.clear();
    jet.nozzle.setFrame(state === 'idle' ? 0 : state === 'warm' ? 1 : 2);
    if (state === 'fire') {
      jet.fireAt = time;
      jet.reach = 0;
      if (this.near(jet)) this.sfx.play('shootFlame');
    }
    if (state === 'warm' && this.near(jet)) this.sfx.play('fuse');
    if (state === 'idle') jet.flames.forEach((f) => f.setVisible(false).stop());
  }

  near(jet) {
    return Phaser.Math.Distance.Between(jet.x, jet.y, this.player.x, this.player.y) < 260;
  }

  // Aviso: la boquilla titila al rojo y una linea de puntos naranja marca hasta donde llega.
  drawWarning(jet, time, elapsed) {
    jet.nozzle.setFrame(Math.floor(time / 90) % 2 ? 1 : 2);
    const g = jet.guide;
    g.clear();
    const shown = Math.min(jet.tilesLong * tileSize, (elapsed / timing.warmMs) * jet.tilesLong * tileSize * 1.6);
    g.fillStyle(0xff9f1c, Math.floor(time / 90) % 2 ? 0.95 : 0.5);
    for (let d = 10; d <= shown; d += 8) {
      g.fillRect(Math.round(jet.x + jet.dx * d) - 1, Math.round(jet.y + jet.dy * d) - 1, 2, 2);
    }
  }

  burn(jet, time) {
    const reach = Math.min(jet.tilesLong, Math.floor((time - jet.fireAt) / timing.growMs) + 1);
    if (reach !== jet.reach) {
      for (let i = jet.reach; i < reach; i += 1) jet.flames[i].setVisible(true).play('jetFlameBurn', true);
      jet.reach = reach;
    }
    const r = this.burningRect(jet);
    const inside = (x, y) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1;
    const p = this.player;
    if (!p.isDead && inside(p.x, p.y - 4) && p.hurt(1, p.x - jet.dx * 10, p.y - jet.dy * 10) && this.onHurt) this.onHurt();
    this.combat.enemies.getChildren().forEach((enemy) => {
      if (enemy.isDead || enemy.def.isBoss || enemy.def.flying || !inside(enemy.centerX, enemy.centerY)) return;
      if (time < (jet.burnAt.get(enemy) || 0)) return;
      jet.burnAt.set(enemy, time + enemyBurnEveryMs);
      enemy.takeDamage(1, Math.atan2(jet.dy, jet.dx) + Math.PI / 2, 90, 'fire');
    });
  }
}
