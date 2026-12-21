// Vida de las cosas para agarrar: sombra que sigue a cada una, brillitos al azar, aura que gira
// bajo los items y el "festejo" al juntarlas (la propina salta y se deshace en brillos).
// Solo mira los sprites de Pickups: no cambia que se agarra ni cuanto vale.
import { depths } from '../config/constants.js';

const glintEvery = { coin: [1600, 3400], bill: [1200, 2600], heart: [2200, 4200], item: [700, 1500] };

export class PickupFx {
  constructor(scene) {
    this.scene = scene;
    this.tracked = new Set();
  }

  attach(sprite) {
    const kind = sprite.kind;
    const big = kind === 'item';
    // los items ya apoyan en su pedestal: en vez de sombra llevan un aura de puntitos que gira
    if (big) sprite.fxHalo = this.scene.add.sprite(sprite.x, sprite.y + 11, 'itemHalo').play('itemHaloSpin').setDepth(depths.decals + 2);
    else sprite.fxShadow = this.scene.add.image(sprite.x, sprite.y, 'shadowSmall').setDepth(depths.decals + 2);
    if (kind === 'bill') sprite.play('billFlutter');
    if (kind === 'heart') sprite.play('croissantShine');
    sprite.fxBase = sprite.y;
    sprite.nextGlintAt = this.scene.time.now + Phaser.Math.Between(300, 1200);
    this.tracked.add(sprite);
  }

  // Al juntar: copia que sube 10 px de a pixel y se apaga en tres pasos, con un brillo.
  collected(sprite) {
    if (!sprite.active) return;
    const ghost = this.scene.add.image(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name).setDepth(depths.effects);
    const steps = [0, 3, 6, 8, 10];
    let i = 0;
    this.scene.time.addEvent({ delay: 40, repeat: steps.length - 1, callback: () => {
      ghost.y = sprite.y - steps[i];
      ghost.setAlpha(i < 3 ? 1 : i === 3 ? 0.6 : 0.3);
      i += 1;
      if (i >= steps.length) ghost.destroy();
    } });
    this.glint(sprite.x, sprite.y - 4);
    this.detach(sprite);
  }

  glint(x, y) {
    const spark = this.scene.add.sprite(Math.round(x), Math.round(y), 'sparkle').play('sparkleTwinkle').setDepth(depths.effects);
    spark.once('animationcomplete', () => spark.destroy());
  }

  detach(sprite) {
    if (sprite.fxShadow) sprite.fxShadow.destroy();
    if (sprite.fxHalo) sprite.fxHalo.destroy();
    sprite.fxShadow = null;
    sprite.fxHalo = null;
    this.tracked.delete(sprite);
  }

  update(time) {
    this.tracked.forEach((sprite) => {
      if (!sprite.active) {
        this.detach(sprite);
        return;
      }
      const isItem = sprite.kind === 'item';
      if (sprite.fxShadow) sprite.fxShadow.setPosition(Math.round(sprite.x), Math.round(sprite.y + 5));
      if (sprite.fxHalo) sprite.fxHalo.setPosition(Math.round(sprite.x), Math.round(sprite.restY + 11));
      if (time >= sprite.nextGlintAt) {
        const [min, max] = glintEvery[sprite.kind] || glintEvery.coin;
        sprite.nextGlintAt = time + Phaser.Math.Between(min, max);
        const r = isItem ? 9 : 4;
        this.glint(sprite.x + Phaser.Math.Between(-r, r), sprite.y + Phaser.Math.Between(-r, r - 2));
      }
    });
  }
}
