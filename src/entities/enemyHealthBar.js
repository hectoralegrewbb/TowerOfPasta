// Mini barra de vida sobre cada enemigo. Aparece con el primer golpe: destella en blanco,
// la parte perdida queda marcada un momento y despues baja (como en los juegos de pelea).
import { depths } from '../config/constants.js';

const barWidth = 16;
const barHeight = 3;
const drainDelayMs = 380;

export class EnemyHealthBar {
  constructor(scene) {
    this.scene = scene;
    this.back = scene.add.rectangle(0, 0, barWidth + 2, barHeight + 2, 0x2b1d2e).setOrigin(0, 0.5);
    this.ghost = scene.add.rectangle(0, 0, barWidth, barHeight, 0xffd23f).setOrigin(0, 0.5);
    this.fill = scene.add.rectangle(0, 0, barWidth, barHeight, 0x5bd16a).setOrigin(0, 0.5);
    this.parts = [this.back, this.ghost, this.fill];
    this.parts.forEach((p) => p.setVisible(false).setDepth(depths.effects - 1));
    this.pct = 1;
  }

  hit(pct) {
    const scene = this.scene;
    this.parts.forEach((p) => p.setVisible(true));
    this.pct = Math.max(0, pct);
    this.fill.setScale(Math.round(barWidth * this.pct) / barWidth, 1);
    // destello: la barra entera se pone blanca un instante
    this.fill.setFillStyle(0xfff6e8);
    scene.time.delayedCall(70, () => {
      if (this.fill.active) this.fill.setFillStyle(this.pct > 0.5 ? 0x5bd16a : this.pct > 0.25 ? 0xff9f1c : 0xe63946);
    });
    scene.tweens.killTweensOf(this.ghost);
    scene.tweens.add({ targets: this.ghost, scaleX: this.pct, delay: drainDelayMs, duration: 260, ease: 'Quad.In' });
  }

  follow(x, y) {
    const left = Math.round(x - barWidth / 2);
    const top = Math.round(y);
    this.back.setPosition(left - 1, top);
    this.ghost.setPosition(left, top);
    this.fill.setPosition(left, top);
  }

  destroy() {
    this.parts.forEach((p) => p.destroy());
  }
}
