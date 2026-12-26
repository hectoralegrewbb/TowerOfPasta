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
    this.motion = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  }

  emitter(color) {
    if (!this.emitters.has(color)) {
      const emitter = this.scene.add.particles(0, 0, 'chunk', {
        speed: { min: 38, max: 125 },
        gravityY: 220,
        rotate: { min: 0, max: 90 },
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
    this.emitter(color).explode(this.motion?.matches ? 1 : count, x, y);
  }

  burst(x, y, color, count = 12) {
    this.splat(x, y, color, count);
    if (!this.motion?.matches) this.emitter(0xfff6e8).explode(Math.ceil(count / 3), x, y);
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

  // Gotita que queda en el piso donde reventó algo liquido (1 o 2 px, como las manchas).
  drip(x, y, color) {
    for (let i = 0; i < 2; i += 1) {
      const [dx, dy] = this.scatter(5);
      const s = i === 0 ? 2 : 1;
      this.decals.push(this.scene.add.rectangle(Math.round(x + dx), Math.round(y + dy + 3), s, s, color, 0.7).setDepth(depths.decals));
    }
    while (this.decals.length > maxDecals) this.decals.shift().destroy();
  }

  // Al morir, el enemigo se parte en cuatro pedazos de su propio dibujo que saltan y caen.
  // Sin rotar ni escalar: los pedazos siguen siendo pixeles enteros.
  shatter(source) {
    if (this.motion?.matches || !source.frame) return;
    const { width, height } = source.frame;
    const hw = Math.ceil(width / 2);
    const hh = Math.ceil(height / 2);
    [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([qx, qy]) => {
      const piece = this.scene.add.image(source.x, source.y, source.texture.key, source.frame.name);
      piece.setOrigin(source.originX, source.originY).setFlipX(source.flipX).setDepth(source.depth);
      piece.setCrop(qx * hw, qy * hh, hw, hh);
      const side = (source.flipX ? 1 - qx : qx) ? 1 : -1;
      const dx = side * (6 + Math.random() * 10);
      const rise = qy ? 4 + Math.random() * 4 : 9 + Math.random() * 6;
      const startY = piece.y;
      this.scene.tweens.add({ targets: piece, x: Math.round(piece.x + dx), duration: 420, ease: 'Quad.Out' });
      this.scene.tweens.addCounter({
        from: 0, to: 1, duration: 420,
        onUpdate: (tw) => {
          const t = tw.getValue();
          piece.y = Math.round(startY - Math.sin(t * Math.PI) * rise + t * 4);
          piece.setAlpha(t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4);
        },
        onComplete: () => piece.destroy(),
      });
    });
  }

  // Brillito sobre la cabeza del que esta por atacar (se suma a su cara de aviso).
  windup(source) {
    if (!source.active) return;
    const spark = this.scene.add.sprite(Math.round(source.x + (source.flipX ? -4 : 4)), Math.round(source.y - source.height - 2), 'windupSpark', 0);
    spark.setDepth(depths.effects).play('windupSparkle');
    spark.once('animationcomplete', () => spark.destroy());
  }

  // Desplazamiento al azar dentro de un ovalo (el piso se ve en perspectiva: mas ancho que alto).
  scatter(radius) {
    const a = Math.random() * Math.PI * 2;
    const r = radius * Math.sqrt(Math.random()) * (0.35 + Math.random() * 0.65);
    return [Math.cos(a) * r, Math.sin(a) * r * 0.65];
  }

  dust(x, y, count = 3) {
    if (this.motion?.matches) return;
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
    if (this.motion?.matches) return;
    const ghost = this.scene.add.image(source.x, source.y, source.texture.key, source.frame.name);
    ghost.setOrigin(source.originX, source.originY).setFlipX(source.flipX).setDepth(source.depth - 1);
    ghost.setTintFill(0xffd23f).setAlpha(0.45);
    this.scene.tweens.add({
      targets: ghost, alpha: 0, duration: 165,
      onComplete: () => ghost.destroy(),
    });
    // La dirección del desplazamiento puede ser opuesta a la de la sartén.
    const dir = source.dashDir;
    if (!dir) return;
    const streak = this.scene.add.image(source.x - dir.x * 6, source.y - 9 - dir.y * 6, 'dashStreak')
      .setRotation(Math.atan2(dir.y, dir.x)).setDepth(source.depth - 0.5);
    this.scene.tweens.add({
      targets: streak, x: streak.x - dir.x * 9, y: streak.y - dir.y * 9,
      alpha: 0, duration: 150, ease: 'Quad.Out', onComplete: () => streak.destroy(),
    });
  }

  muzzle(x, y, angle) {
    if (this.motion?.matches) return;
    const flash = this.scene.add.sprite(x, y, 'flash').setRotation(angle).setDepth(depths.effects);
    flash.play('flashAnim');
    flash.once('animationcomplete', () => flash.destroy());
  }

  impact(x, y) {
    const ring = this.scene.add.sprite(x, y, 'ring').setDepth(depths.effects);
    ring.play('ringAnim');
    ring.once('animationcomplete', () => ring.destroy());
  }

  // Onda de una explosion: anillo de pixeles que se abre hasta el radio real del daño.
  boom(x, y, radius) {
    this.burst(x, y, 0xffd23f, 12);
    const ring = this.scene.add.graphics().setDepth(depths.effects);
    const start = this.scene.time.now;
    const tick = this.scene.time.addEvent({ delay: 16, loop: true, callback: () => {
      const t = Math.min(1, (this.scene.time.now - start) / 200);
      ring.clear();
      if (t >= 1) {
        tick.remove(false);
        ring.destroy();
        return;
      }
      ring.fillStyle(t < 0.5 ? 0xfff6e8 : 0xff9f1c, 1);
      const r = 6 + (radius - 6) * t;
      for (let k = 0; k < 20; k += 1) {
        const a = (k / 20) * Math.PI * 2;
        ring.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 3 - Math.floor(t * 2), 3 - Math.floor(t * 2));
      }
    } });
    this.shake(0.005, 90);
  }

  trail(x, y, color) {
    if (this.motion?.matches) return;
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
    // El arte usa el radio base de combate. Las mejoras ya están en las estadísticas del jugador.
    arc.setScale(this.scene.player?.stats?.swingRadiusMul ?? 1);
    if (this.motion?.matches) {
      arc.setFrame(1).setAlpha(0.8);
      this.scene.time.delayedCall(160, () => arc.destroy());
      return;
    }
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
    if (!this.motion?.matches) this.scene.cameras.main.shake(ms, intensity);
  }
}
