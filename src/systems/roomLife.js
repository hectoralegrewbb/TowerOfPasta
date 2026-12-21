// Detalles vivos del cuarto donde estas: las ollas largan vapor, las hornallas y hornos chisporrotean,
// lo metalico de la pared brilla de a ratos y el cocinero levanta polvito al caminar.
// Todo a pixel entero y de a pasos (sin movimiento suave ni transparencias degradadas).
import { tiles, tileSize, roomCols, roomRows, depths } from '../config/constants.js';

const shinyDecor = new Set(['decoPans', 'decoKnives', 'decoThermo', 'decoBottles', 'decoJars', 'decoPortrait', 'decoFlag', 'decoClock', 'decoIcicles']);
const stepEvery = 230;

export class RoomLife {
  constructor(scene, world, theme) {
    this.scene = scene;
    this.theme = theme;
    this.room = null;
    this.spots = [];
    this.nextStepAt = 0;
    this.cold = theme.ambient && theme.ambient.kind === 'snow';
    this.fiery = Boolean(theme.counterSparks);
    world.rooms.forEach((room) => {
      room.lifeSpots = this.findSpots(room);
    });
  }

  // Ollas (vapor) y mesadas de fuego (chispas) del cuarto, en coordenadas del mundo.
  findSpots(room) {
    const spots = [];
    const { solid } = room.layout;
    for (let y = 1; y < roomRows - 1; y += 1) {
      for (let x = 1; x < roomCols - 1; x += 1) {
        const cx = room.originX + (x + 0.5) * tileSize;
        const cy = room.originY + y * tileSize;
        if (solid[y][x] === tiles.pot) spots.push({ kind: 'steam', x: cx, y: cy + 3 });
        if (solid[y][x] === tiles.counter && this.fiery) spots.push({ kind: 'spark', x: cx, y: cy + 6 });
      }
    }
    return spots;
  }

  // La decoracion de pared avisa que puede brillar (roomDecor la registra).
  addShiny(room, sprite, key) {
    if (!shinyDecor.has(key)) return;
    room.lifeSpots.push({ kind: 'glint', x: sprite.x, y: sprite.y, w: sprite.width / 2, h: sprite.height / 2 });
  }

  enter(room) {
    this.room = room;
    const now = this.scene.time.now;
    this.spots = room.lifeSpots;
    this.spots.forEach((s) => {
      s.nextAt = now + Phaser.Math.Between(100, 1500);
    });
  }

  update(room, player, time) {
    if (!room) return;
    if (room !== this.room) this.enter(room);
    this.spots.forEach((s) => {
      if (time < s.nextAt) return;
      if (s.kind === 'steam') {
        s.nextAt = time + Phaser.Math.Between(700, 1500);
        this.puff(s.x + Phaser.Math.Between(-4, 4), s.y, this.cold ? 0xbfe6f7 : 0xffffff, -1);
      } else if (s.kind === 'spark') {
        s.nextAt = time + Phaser.Math.Between(500, 1400);
        this.spark(s.x + Phaser.Math.Between(-5, 5), s.y);
      } else {
        s.nextAt = time + Phaser.Math.Between(2200, 5200);
        this.glint(s.x + Phaser.Math.Between(-s.w, s.w), s.y + Phaser.Math.Between(-s.h, s.h));
      }
    });
    this.footsteps(player, time);
  }

  // Bocanada que sube (o polvo que queda en el lugar) de a un pixel por paso.
  puff(x, y, tint, rise) {
    const p = this.scene.add.sprite(Math.round(x), Math.round(y), 'puff').setTint(tint).setDepth(depths.effects - 20).play('puffAnim');
    if (rise) this.scene.time.addEvent({ delay: 90, repeat: 5, callback: () => (p.y += rise) });
    p.once('animationcomplete', () => p.destroy());
  }

  spark(x, y) {
    const g = this.scene.add.rectangle(Math.round(x), Math.round(y), 1, 1, Math.random() < 0.5 ? 0xffd23f : 0xff9f1c).setDepth(depths.effects - 20);
    let steps = 0;
    this.scene.time.addEvent({ delay: 70, repeat: 6, callback: () => {
      steps += 1;
      g.y -= 1;
      if (steps % 2) g.x += Math.random() < 0.5 ? -1 : 1;
      if (steps >= 7) g.destroy();
    } });
  }

  glint(x, y) {
    const spark = this.scene.add.sprite(Math.round(x), Math.round(y), 'sparkle').play('sparkleTwinkle').setDepth(depths.effects);
    spark.once('animationcomplete', () => spark.destroy());
  }

  footsteps(player, time) {
    const v = player.body.velocity;
    const moving = Math.abs(v.x) + Math.abs(v.y) > 40;
    if (!moving || player.isDead || player.isDashing || player.isClimbing || time < this.nextStepAt) return;
    this.nextStepAt = time + stepEvery;
    const side = Math.floor(time / stepEvery) % 2 ? -3 : 3;
    this.puff(player.x + side, player.y - 1, this.cold ? 0xbfe6f7 : 0xe9c98a, 0);
  }
}
