// Particulas de ambiente del cuarto actual, segun el piso: polvo que flota, vapor, nieve,
// harina, hojas que vuela el viento o papelitos. Son pixeles de 1 o 2 px que se mueven
// de a pixel entero (sin desenfoque ni transparencias suaves).
import { roomWidth, roomHeight, tileSize, depths } from '../config/constants.js';

const motion = {
  motes: () => ({ vx: (Math.random() - 0.5) * 6, vy: -3 - Math.random() * 4, size: 1 }),
  steam: () => ({ vx: (Math.random() - 0.5) * 4, vy: -10 - Math.random() * 6, size: 2 }),
  snow: () => ({ vx: -6 - Math.random() * 6, vy: 14 + Math.random() * 10, size: Math.random() < 0.3 ? 2 : 1 }),
  flour: () => ({ vx: (Math.random() - 0.5) * 4, vy: 6 + Math.random() * 6, size: 1 }),
  leaves: () => ({ vx: 18 + Math.random() * 12, vy: 4 + Math.random() * 4, size: 2 }),
  paper: () => ({ vx: (Math.random() - 0.5) * 8, vy: 8 + Math.random() * 4, size: 2 }),
};

const leafColors = [0x5bd16a, 0xff9f1c, 0x2e8f4a];

export class Ambient {
  constructor(scene, spec) {
    this.scene = scene;
    this.spec = spec;
    this.g = scene.add.graphics().setDepth(depths.effects - 10);
    this.parts = [];
    this.room = null;
  }

  spawn(anywhere) {
    const m = motion[this.spec.kind]();
    const p = { ...m, x: Math.random() * roomWidth, y: Math.random() * roomHeight, phase: Math.random() * 6 };
    if (!anywhere) {
      // reaparece por el borde de donde viene
      if (m.vy > 0) p.y = tileSize;
      else p.y = roomHeight - tileSize;
      if (this.spec.kind === 'leaves') p.x = tileSize;
    }
    p.color = this.spec.kind === 'leaves' ? leafColors[Math.floor(Math.random() * leafColors.length)] : this.spec.color;
    return p;
  }

  update(room, delta) {
    if (!this.spec || !room) return;
    if (room !== this.room) {
      this.room = room;
      this.parts = Array.from({ length: this.spec.count }, () => this.spawn(true));
    }
    const dt = delta / 1000;
    const g = this.g;
    g.clear();
    this.parts.forEach((p, i) => {
      p.phase += dt * 2;
      p.x += (p.vx + Math.sin(p.phase) * 4) * dt;
      p.y += p.vy * dt;
      const out = p.x < tileSize || p.x > roomWidth - tileSize || p.y < tileSize || p.y > roomHeight - tileSize;
      if (out) {
        this.parts[i] = this.spawn(false);
        return;
      }
      g.fillStyle(p.color, 0.7);
      g.fillRect(Math.round(room.originX + p.x), Math.round(room.originY + p.y), p.size, p.size === 2 && this.spec.kind === 'leaves' ? 1 : p.size);
    });
  }
}
