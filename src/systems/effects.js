// "Jugo" visual: particulas, manchas de salsa, sacudones, textos flotantes y estelas.
import { depths, fontFamily } from '../config/constants.js';
import { splatArt, splatKeys, splatColors } from '../art/splatArt.js';
import { PixelCanvas } from '../art/pixelCanvas.js';

const maxDecals = 160;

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

  // Textura de mancha pintada con el color del enemigo (se crea una vez por forma y color).
  splatTexture(key, color) {
    const name = `${key}_${color.toString(16)}`;
    if (this.scene.textures.exists(name)) return name;
    const def = splatArt[key];
    const pc = new PixelCanvas(def.width, def.height);
    def.draw(pc, splatColors(color));
    const texture = this.scene.textures.createCanvas(name, def.width, def.height);
    pc.drawTo(texture.getContext());
    texture.refresh();
    return name;
  }

  // Manchas al morir: es comida, salpica. Una mancha en el lugar y varias mas desparramadas en
  // cualquier direccion (mas cerca que lejos), con forma, giro y espejado al azar, mas gotitas
  // sueltas que llegan mas lejos. Giros de a 90 grados y escala entera: el pixel art no se deforma.
  decal(x, y, color, size = 1) {
    const big = size >= 2;
    const count = big ? 7 + Math.floor(Math.random() * 5) : 3 + Math.floor(Math.random() * 4);
    const spread = big ? 46 : 24;
    for (let i = 0; i < count; i += 1) {
      const key = splatKeys[Math.floor(Math.random() * splatKeys.length)];
      const [dx, dy] = i === 0 ? [0, 0] : this.scatter(spread);
      const stain = this.scene.add.image(Math.round(x + dx), Math.round(y + dy), this.splatTexture(key, color)).setAlpha(0.7).setDepth(depths.decals);
      stain.setFlip(Math.random() < 0.5, Math.random() < 0.5).setAngle([0, 90, 180, 270][Math.floor(Math.random() * 4)]);
      stain.setScale(big && i < 2 ? 2 : 1);
      this.decals.push(stain);
    }
    const drops = big ? 10 + Math.floor(Math.random() * 8) : 4 + Math.floor(Math.random() * 6);
    for (let i = 0; i < drops; i += 1) {
      const [dx, dy] = this.scatter(spread * 1.5);
      const s = Math.random() < 0.35 ? 2 : 1;
      this.decals.push(this.scene.add.rectangle(Math.round(x + dx), Math.round(y + dy), s, s, color, 0.75).setDepth(depths.decals));
    }
    while (this.decals.length > maxDecals) this.decals.shift().destroy();
  }

  // Desplazamiento al azar dentro de un ovalo (el piso se ve en perspectiva: mas ancho que alto).
  scatter(radius) {
    const a = Math.random() * Math.PI * 2;
    const r = radius * Math.sqrt(Math.random()) * (0.35 + Math.random() * 0.65);
    return [Math.cos(a) * r, Math.sin(a) * r * 0.65];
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
      duration: 1100,
      ease: 'Quad.In',
      onComplete: () => label.destroy(),
    });
  }

  shake(intensity = 0.008, ms = 120) {
    this.scene.cameras.main.shake(ms, intensity);
  }
}
