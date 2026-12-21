// Peligros del piso: charcos de yema que frenan al cocinero. Duran unos segundos y se secan.
import { depths } from '../config/constants.js';

const puddleLifeMs = 4200;
const maxPuddles = 10;

export class Hazards {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.puddles = [];
  }

  puddle(x, y) {
    const sprite = this.scene.add.image(x, y, 'puddle').setDepth(depths.decals + 1).setScale(0.3);
    this.scene.tweens.add({ targets: sprite, scale: 1, duration: 180, ease: 'Back.Out' });
    const entry = { sprite, expiresAt: this.scene.time.now + puddleLifeMs };
    this.puddles.push(entry);
    if (this.puddles.length > maxPuddles) this.remove(this.puddles[0]);
  }

  remove(entry) {
    this.puddles = this.puddles.filter((p) => p !== entry);
    this.scene.tweens.add({ targets: entry.sprite, alpha: 0, duration: 300, onComplete: () => entry.sprite.destroy() });
  }

  update(time) {
    let slowed = false;
    const p = this.player;
    this.puddles.slice().forEach((entry) => {
      if (time > entry.expiresAt) {
        this.remove(entry);
        return;
      }
      const dx = (p.x - entry.sprite.x) / 13;
      const dy = (p.y - 2 - entry.sprite.y) / 6;
      if (dx * dx + dy * dy <= 1) slowed = true;
    });
    p.slowed = slowed && !p.isDashing;
  }

  clear() {
    this.puddles.slice().forEach((entry) => this.remove(entry));
  }
}
