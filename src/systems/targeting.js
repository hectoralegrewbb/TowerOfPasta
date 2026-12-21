// Apuntado asistido para celular: el boton de disparo tira al enemigo mas cercano,
// o al que marcaste tocandolo (queda con un recuadro rojo hasta que muere).
import { depths } from '../config/constants.js';

const tapRadius = 26;

export class Targeting {
  constructor(scene, director, player) {
    this.scene = scene;
    this.director = director;
    this.player = player;
    this.locked = null;
    this.marker = scene.add.image(0, 0, 'lockMark', 0).setDepth(depths.overlay).setVisible(false);
    scene.tweens.add({ targets: this.marker, scale: { from: 1.08, to: 0.94 }, duration: 380, yoyo: true, repeat: -1 });
  }

  candidates() {
    const now = this.scene.time.now;
    return this.director.aliveEnemies().filter((e) => e.isAwake(now));
  }

  // Devuelve true si el toque cayo sobre un enemigo (y lo marca).
  tryLock(worldX, worldY) {
    let best = null;
    let bestDist = tapRadius;
    this.candidates().forEach((e) => {
      const d = Phaser.Math.Distance.Between(worldX, worldY, e.centerX, e.centerY);
      if (d < bestDist) {
        best = e;
        bestDist = d;
      }
    });
    if (!best) return false;
    this.locked = best;
    this.marker.setScale(1.6);
    return true;
  }

  target() {
    const list = this.candidates();
    if (this.locked && !list.includes(this.locked)) this.locked = null;
    if (this.locked) return this.locked;
    const p = this.player;
    let best = null;
    let bestDist = Infinity;
    list.forEach((e) => {
      const d = Phaser.Math.Distance.Between(p.centerX, p.centerY, e.centerX, e.centerY);
      if (d < bestDist) {
        best = e;
        bestDist = d;
      }
    });
    return best;
  }

  // Lo mas cercano al cocinero dentro de un radio: enemigo o bala enemiga (para el sartenazo asistido).
  nearest(range) {
    const p = this.player;
    let best = null;
    let bestDist = range;
    const consider = (x, y) => {
      const d = Phaser.Math.Distance.Between(p.centerX, p.centerY, x, y);
      if (d < bestDist) {
        best = { x, y };
        bestDist = d;
      }
    };
    this.candidates().forEach((e) => consider(e.centerX, e.centerY));
    const bullets = p.services.combat.enemyBullets.getChildren();
    bullets.forEach((b) => {
      if (b.active) consider(b.x, b.y);
    });
    return best;
  }

  // Punto al que conviene tirar: donde va a estar el blanco cuando llegue la bala.
  leadPoint(target, bulletSpeed) {
    const p = this.player;
    const dist = Phaser.Math.Distance.Between(p.centerX, p.centerY, target.centerX, target.centerY);
    const t = Math.min(0.6, dist / Math.max(60, bulletSpeed));
    const v = target.body ? target.body.velocity : { x: 0, y: 0 };
    return { x: target.centerX + v.x * t, y: target.centerY + v.y * t };
  }

  // Rojo = marcado a mano; amarillo = el que elige el auto apuntado mientras disparas.
  update(autoFiring) {
    const shown = this.locked && this.candidates().includes(this.locked) ? this.locked : autoFiring ? this.target() : null;
    this.marker.setVisible(Boolean(shown));
    if (!shown) return;
    this.marker.setFrame(shown === this.locked ? 0 : 1);
    this.marker.setPosition(Math.round(shown.centerX), Math.round(shown.centerY - 2));
  }
}
