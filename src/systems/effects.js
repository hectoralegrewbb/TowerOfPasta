// "Jugo" visual: particulas, manchas de salsa, sacudones, textos flotantes y estelas.
import { depths, fontFamily } from '../config/constants.js';

const maxDecals = 70;

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.emitters = new Map();
    this.decals = [];
  }

  emitter(color) {
    if (!this.emitters.has(color)) {
      const emitter = this.scene.add.particles(0, 0, 'chunk', {
        speed: { min: 40, max: 140 },
        lifespan: { min: 220, max: 480 },
        scale: { start: 1, end: 0.3 },
        alpha: { start: 1, end: 0 },
        tint: color,
        emitting: false,
      });
      emitter.setDepth(depths.effects);
      this.emitters.set(color, emitter);
    }
    return this.emitters.get(color);
  }

  splat(x, y, color, count = 4) {
    this.emitter(color).explode(count, x, y);
  }

  burst(x, y, color, count = 12) {
    this.emitter(color).explode(count, x, y);
    this.emitter(0xfff6e8).explode(Math.ceil(count / 3), x, y);
  }

  decal(x, y, color, size = 1) {
    const stain = this.scene.add.image(x, y, 'dust').setTint(color).setAlpha(0.55).setDepth(depths.decals);
    stain.setScale(size * (2 + Math.random()), size * (1.2 + Math.random() * 0.6));
    this.decals.push(stain);
    if (this.decals.length > maxDecals) this.decals.shift().destroy();
  }

  dust(x, y, count = 3) {
    for (let i = 0; i < count; i += 1) {
      const puff = this.scene.add.image(x + (Math.random() - 0.5) * 8, y - 2, 'dust').setDepth(depths.effects).setAlpha(0.8);
      this.scene.tweens.add({
        targets: puff,
        y: puff.y - 4 - Math.random() * 4,
        x: puff.x + (Math.random() - 0.5) * 10,
        alpha: 0,
        scale: 1.8,
        duration: 260 + Math.random() * 160,
        onComplete: () => puff.destroy(),
      });
    }
  }

  poof(x, y) {
    const sprite = this.scene.add.sprite(x, y, 'poof').setDepth(depths.effects);
    sprite.play('poofAnim');
    sprite.once('animationcomplete', () => sprite.destroy());
  }

  afterimage(source) {
    const ghost = this.scene.add.image(source.x, source.y, source.texture.key, source.frame.name);
    ghost.setOrigin(source.originX, source.originY).setFlipX(source.flipX).setDepth(source.depth - 1);
    ghost.setTintFill(0xff9f1c).setAlpha(0.5);
    this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 180, onComplete: () => ghost.destroy() });
  }

  muzzle(x, y, angle) {
    const flash = this.scene.add.sprite(x, y, 'flash').setRotation(angle).setDepth(depths.effects);
    flash.play('flashAnim');
    flash.once('animationcomplete', () => flash.destroy());
  }

  impact(x, y) {
    const ring = this.scene.add.sprite(x, y, 'ring').setDepth(depths.effects);
    ring.play('ringAnim');
    ring.once('animationcomplete', () => ring.destroy());
  }

  trail(x, y, color) {
    const dot = this.scene.add.image(x, y, 'dust').setTint(color).setAlpha(0.6).setDepth(depths.bullets - 1);
    this.scene.tweens.add({ targets: dot, alpha: 0, scale: 0.3, duration: 160, onComplete: () => dot.destroy() });
  }

  // Micro pausa al matar: el golpe "pesa" mas.
  hitStop(ms = 40) {
    const world = this.scene.physics.world;
    if (world.isPaused) return;
    world.pause();
    this.scene.time.delayedCall(ms, () => world.resume());
  }

  swing(x, y, angle) {
    const arc = this.scene.add.sprite(x, y, 'swing').setRotation(angle).setDepth(depths.effects);
    arc.play('swingAnim');
    arc.once('animationcomplete', () => arc.destroy());
  }

  floatText(x, y, text, color = '#fff6e8', size = 8) {
    const label = this.scene.add
      .text(x, y, text, { fontFamily, fontSize: `${size}px`, color, stroke: '#2b1d2e', strokeThickness: 3 })
      .setOrigin(0.5)
      .setDepth(depths.overlay);
    this.scene.tweens.add({
      targets: label,
      y: y - 14,
      alpha: { from: 1, to: 0 },
      duration: 650,
      ease: 'Cubic.Out',
      onComplete: () => label.destroy(),
    });
  }

  shake(intensity = 0.008, ms = 120) {
    this.scene.cameras.main.shake(ms, intensity);
  }
}
