// Avisos antes de un ataque: marca en el piso donde va a caer algo y tiros "de mortero"
// (suben, hacen la parabola y caen sobre la marca). Todo a pixeles enteros.
import { depths } from '../config/constants.js';

export class Telegraphs {
  constructor(scene) {
    this.scene = scene;
    this.live = new Set();
  }

  // Marca roja que parpadea en el piso durante ms. Devuelve el sprite (se borra solo).
  marker(x, y, ms) {
    const mark = this.scene.add.sprite(Math.round(x), Math.round(y), 'targetMark', 0).setDepth(depths.decals + 2);
    const blink = this.scene.time.addEvent({ delay: 110, loop: true, callback: () => mark.setFrame(mark.frame.name === 0 ? 1 : 0) });
    const entry = { mark, blink };
    this.live.add(entry);
    this.scene.time.delayedCall(ms, () => this.dropMark(entry));
    return entry;
  }

  dropMark(entry) {
    if (!this.live.has(entry)) return;
    this.live.delete(entry);
    entry.blink.remove(false);
    entry.mark.destroy();
  }

  // Proyectil de mortero: sale de (fx, fy), vuela flightMs y cae en (tx, ty) sobre una marca.
  // Al caer llama onLand(x, y). Mientras vuela no choca con nada (va "por el aire").
  mortar(fx, fy, tx, ty, texture, { flightMs = 900, height = 70, onLand } = {}) {
    const entry = this.marker(tx, ty, flightMs);
    const shell = this.scene.add.image(fx, fy, texture).setDepth(depths.effects - 1);
    const shadow = this.scene.add.image(tx, ty, 'shadow').setDepth(depths.shadows).setAlpha(0.5);
    const start = this.scene.time.now;
    const step = this.scene.time.addEvent({ delay: 16, loop: true, callback: () => {
      const t = Math.min(1, (this.scene.time.now - start) / flightMs);
      shell.setPosition(Math.round(fx + (tx - fx) * t), Math.round(fy + (ty - fy) * t - Math.sin(t * Math.PI) * height));
      if (t < 1) return;
      step.remove(false);
      shell.destroy();
      shadow.destroy();
      this.dropMark(entry);
      if (onLand) onLand(tx, ty);
    } });
    entry.cleanup = () => {
      step.remove(false);
      if (shell.active) shell.destroy();
      if (shadow.active) shadow.destroy();
    };
    return entry;
  }

  // Al limpiar el cuarto: se cancelan los morteros que todavia estaban en el aire.
  clear() {
    this.live.forEach((entry) => {
      if (entry.cleanup) entry.cleanup();
      this.dropMark(entry);
    });
  }
}
