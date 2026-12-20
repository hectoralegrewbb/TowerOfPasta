// Base de todo lo que camina: sombra, orden por profundidad (y) y destello al recibir golpe.
import { depths } from '../config/constants.js';

export class Actor extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, texture, { shadow = 'shadow', body } = {}) {
    super(scene, x, y, texture, 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    if (body) {
      this.body.setSize(body.w, body.h);
      this.body.setOffset(body.offsetX, body.offsetY);
    }
    this.shadow = scene.add.image(x, y, shadow).setDepth(depths.shadows);
    this.knockUntil = 0;
  }

  get centerX() {
    return this.body.center.x;
  }

  get centerY() {
    return this.body.center.y;
  }

  knock(angle, force, ms = 140) {
    this.knockUntil = this.scene.time.now + ms;
    this.body.setVelocity(Math.cos(angle) * force, Math.sin(angle) * force);
  }

  isKnocked() {
    return this.scene.time.now < this.knockUntil;
  }

  flash(ms = 70) {
    this.setTintFill(0xffffff);
    this.scene.time.delayedCall(ms, () => {
      if (this.active) this.clearTint();
    });
  }

  preUpdate(time, delta) {
    super.preUpdate(time, delta);
    this.shadow.setPosition(this.x, this.y - 1);
    this.setDepth(depths.actorsBase + this.y);
  }

  destroy(fromScene) {
    if (this.shadow) this.shadow.destroy();
    super.destroy(fromScene);
  }
}
