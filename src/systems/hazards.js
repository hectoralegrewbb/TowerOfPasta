// Peligros del piso que tocan al cocinero:
//   yema (piso 2): charco pegajoso que frena. Dura unos segundos y se seca.
//   hielo (piso 3): charco que resbala (patinas y te cuesta frenar). Los del cuarto son fijos;
//   los que dejan el helado y el jefe se derriten.
import { depths } from '../config/constants.js';

const kinds = {
  yolk: { texture: 'puddle', rx: 13, ry: 6, lifeMs: 4200 },
  ice: { texture: 'icePatch', rx: 17, ry: 7.5, lifeMs: 7000 },
};
const maxTemporary = 12;

export class Hazards {
  constructor(scene, player) {
    this.scene = scene;
    this.player = player;
    this.patches = [];
  }

  puddle(x, y) {
    return this.add('yolk', x, y);
  }

  ice(x, y, { permanent = false } = {}) {
    return this.add('ice', x, y, permanent);
  }

  add(kind, x, y, permanent = false) {
    const def = kinds[kind];
    const sprite = this.scene.add.image(x, y, def.texture).setDepth(depths.decals + 1);
    if (!permanent) {
      sprite.setScale(0.3);
      this.scene.tweens.add({ targets: sprite, scale: 1, duration: 180, ease: 'Back.Out' });
    }
    const entry = { kind, def, sprite, permanent, expiresAt: permanent ? Infinity : this.scene.time.now + def.lifeMs };
    this.patches.push(entry);
    const temporary = this.patches.filter((p) => !p.permanent);
    if (temporary.length > maxTemporary) this.remove(temporary[0]);
    return entry;
  }

  remove(entry) {
    this.patches = this.patches.filter((p) => p !== entry);
    this.scene.tweens.add({ targets: entry.sprite, alpha: 0, duration: 300, onComplete: () => entry.sprite.destroy() });
  }

  update(time) {
    let slowed = false;
    let onIce = false;
    const p = this.player;
    this.patches.slice().forEach((entry) => {
      if (time > entry.expiresAt) {
        this.remove(entry);
        return;
      }
      const dx = (p.x - entry.sprite.x) / entry.def.rx;
      const dy = (p.y - 2 - entry.sprite.y) / entry.def.ry;
      if (dx * dx + dy * dy > 1) return;
      if (entry.kind === 'yolk') slowed = true;
      else onIce = true;
    });
    p.slowed = slowed && !p.isDashing;
    p.onIce = onIce;
  }
}
