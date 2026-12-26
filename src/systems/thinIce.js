// Hielo fino del piso 3 (La Camara Frigorifica): baldosas por las que se ve el agua oscura.
// Al pisarlas se rajan (crac) y un instante despues se rompen: si seguis encima te caes al agua
// helada (te saca medio corazon y volves a donde estabas firme). El agujero se vuelve a
// congelar despues de un rato. El dash pasa por encima sin rajarlo.
import { depths, tileSize } from '../config/constants.js';

const crackMs = 520;
const brokenMs = 6500;
const half = tileSize / 2;

export class ThinIce {
  constructor(scene, { player, effects, sfx, onHurt }) {
    this.scene = scene;
    this.player = player;
    this.effects = effects;
    this.sfx = sfx;
    this.onHurt = onHurt;
    this.tiles = [];
    this.lastFirm = { x: player.x, y: player.y };
  }

  // Un grupito de baldosas finas (2 a 4) a partir de una celda libre del cuarto.
  placeIn(room, cells, count, rng) {
    if (!cells.length) return;
    const free = new Set(cells.map(([x, y]) => `${x},${y}`));
    const [sx, sy] = rng.pick(cells);
    const group = [[sx, sy]];
    const tries = rng.shuffle([[1, 0], [0, 1], [1, 1], [-1, 0], [0, -1], [2, 0]]);
    tries.forEach(([dx, dy]) => {
      if (group.length < count && free.has(`${sx + dx},${sy + dy}`)) group.push([sx + dx, sy + dy]);
    });
    group.forEach(([x, y]) => this.add(room.originX + x * tileSize + half, room.originY + y * tileSize + half));
  }

  add(x, y) {
    const sprite = this.scene.add.image(x, y, 'thinIce', 0).setDepth(depths.decals + 1);
    this.tiles.push({ sprite, x, y, state: 'solid', at: 0 });
  }

  over(tile, x, y) {
    return Math.abs(x - tile.x) < half - 1 && Math.abs(y - tile.y) < half - 1;
  }

  update(time) {
    if (!this.tiles.length) return;
    const p = this.player;
    const fx = p.x;
    const fy = p.y - 3; // los pies
    let onThin = false;
    this.tiles.forEach((tile) => {
      const on = !p.isDead && this.over(tile, fx, fy);
      if (on) onThin = true;
      if (tile.state === 'solid' && on && !p.isDashing) this.crack(tile, time);
      else if (tile.state === 'cracking' && time > tile.at) this.breakTile(tile, time);
      else if (tile.state === 'broken') {
        if (time > tile.at) this.refreeze(tile);
        else if (on && !p.isDashing) this.fall(tile);
      }
    });
    // lo firme es piso de verdad: nunca una baldosa fina (aunque este sana)
    if (!onThin && !p.isDashing && !p.isDead) this.lastFirm = { x: p.x, y: p.y };
  }

  crack(tile, time) {
    tile.state = 'cracking';
    tile.at = time + crackMs;
    tile.sprite.setFrame(1);
    this.sfx.play('crack');
    this.scene.tweens.add({ targets: tile.sprite, x: tile.x + 1, duration: 40, yoyo: true, repeat: 3, onComplete: () => tile.sprite.setX(tile.x) });
  }

  breakTile(tile, time) {
    tile.state = 'broken';
    tile.at = time + brokenMs;
    tile.sprite.setFrame(2);
    this.sfx.play('freeze');
    this.effects.splat(tile.x, tile.y, 0xbfe8ff, 6);

  }

  refreeze(tile) {
    tile.state = 'solid';
    tile.sprite.setFrame(0).setAlpha(0.3);
    this.scene.tweens.add({ targets: tile.sprite, alpha: 1, duration: 400 });
  }

  // Al agua: chapuzon, medio corazon menos (si no estas invulnerable) y de vuelta a lo firme.
  fall(tile) {
    const p = this.player;
    this.effects.splat(tile.x, tile.y, 0x8fc3e6, 10);
    this.effects.floatText(tile.x, tile.y - 18, '¡GLUP!', '#bfe8ff');
    this.sfx.play('splat');
    const { x, y } = this.lastFirm;
    if (p.hurt(1, tile.x, tile.y) && this.onHurt) this.onHurt();
    p.body.reset(x, y);
    p.body.setVelocity(0, 0);
    this.effects.poof(x, y - 8);
  }
}
