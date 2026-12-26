// Peligros del piso que tocan al cocinero:
//   yema (piso 2): charco pegajoso que frena. Dura unos segundos y se seca.
//   hielo (piso 3): charco que resbala (patinas y te cuesta frenar). Los del cuarto son fijos;
//   los que dejan el helado y el jefe se derriten.
//   rejillas del horno (piso 4): se ponen rojas (aviso) y largan una llamarada que quema.
//   bechamel (piso 6): como la yema, frena. Trampas para ratones (piso 6): si te paras encima, saltan.
import { depths } from '../config/constants.js';

const kinds = {
  yolk: { texture: 'puddle', rx: 13, ry: 6, lifeMs: 4200 },
  ice: { texture: 'icePatch', rx: 17, ry: 7.5, lifeMs: 7000 },
  bechamel: { texture: 'bechamel', rx: 14, ry: 6, lifeMs: 5000 },
  dulce: { texture: 'dulcePuddle', rx: 13, ry: 6, lifeMs: 4600 },
  fire: { texture: 'floorFire', rx: 7, ry: 5, lifeMs: 3200 },
  // charcos que dejan los que se rompen al morir
  brine: { texture: 'brinePuddle', rx: 13, ry: 6, lifeMs: 5200, slippery: true },
  coffee: { texture: 'coffeePuddle', rx: 13, ry: 6, lifeMs: 4600 },
  wine: { texture: 'winePuddle', rx: 13, ry: 6, lifeMs: 4600 },
};
const slowKinds = ['yolk', 'bechamel', 'dulce', 'coffee', 'wine'];
const trapArmMs = 260;
const trapResetMs = 2200;
const maxTemporary = 12;
const vent = { idleMs: 2600, glowMs: 700, fireMs: 900 };
const ventCycle = vent.idleMs + vent.glowMs + vent.fireMs;

export class Hazards {
  constructor(scene, player, { onHurt } = {}) {
    this.scene = scene;
    this.player = player;
    this.onHurt = onHurt;
    this.patches = [];
    this.vents = [];
    this.traps = [];
  }

  bechamel(x, y) {
    return this.add('bechamel', x, y);
  }

  // fuego de grasa (piso 7): quema si lo pisas
  fire(x, y, { permanent = false } = {}) {
    const entry = this.add('fire', x, y, permanent);
    entry.sprite.setOrigin(0.5, 0.75).play('floorFireBurn');
    return entry;
  }

  // Charco del que se rompio al morir (salmuera resbala; cafe y vino frenan).
  spill(kind, x, y) {
    if (!kinds[kind]) return null;
    this.scene.effects.splat(x, y - 2, kind === 'brine' ? 0xb8d870 : kind === 'coffee' ? 0x6b3420 : 0x8e2a52, 8);
    return this.add(kind, x, y);
  }

  // Cama de brasas debajo de un fuego fijo (piso 4).
  embers(x, y) {
    this.scene.add.sprite(x, y, 'embers', 0).setDepth(depths.decals).play('embersGlow');
  }

  trap(x, y) {
    const sprite = this.scene.add.sprite(x, y, 'mouseTrap', 0).setDepth(depths.decals + 1);
    this.traps.push({ sprite, x, y, state: 'open', at: 0 });
  }

  // Trampa: al pisarla hace "clic" y salta un instante despues; si seguis encima, duele.
  updateTraps(time) {
    const p = this.player;
    this.traps.forEach((t) => {
      const on = Math.abs(p.x - t.x) < 9 && Math.abs(p.y - (t.y + 3)) < 7 && !p.isDead;
      if (t.state === 'open' && on && !p.isDashing) {
        t.state = 'armed';
        t.at = time + trapArmMs;
        this.scene.sfx.play('clack');
        t.sprite.setTint(0xff9a8a);
      } else if (t.state === 'armed' && time > t.at) {
        t.state = 'snapped';
        t.at = time + trapResetMs;
        t.sprite.clearTint().setFrame(1);
        this.scene.sfx.play('lid');
        if (on && p.hurt(1, t.x, t.y) && this.onHurt) this.onHurt();
      } else if (t.state === 'snapped' && time > t.at) {
        t.state = 'open';
        t.sprite.setFrame(0);
      }
    });
  }

  vent(x, y) {
    const grate = this.scene.add.sprite(x, y, 'heatVent', 0).setDepth(depths.decals + 1);
    const fire = this.scene.add.sprite(x, y + 6, 'ventFire').setOrigin(0.5, 1).setVisible(false);
    fire.setDepth(depths.actorsBase + y + 6);
    this.vents.push({ grate, fire, x, y, offset: Math.floor(Math.random() * ventCycle), state: 'idle' });
  }

  updateVents(time) {
    const p = this.player;
    this.vents.forEach((v) => {
      const t = (time + v.offset) % ventCycle;
      let state = 'idle';
      if (t > vent.idleMs + vent.glowMs) state = 'fire';
      else if (t > vent.idleMs) state = 'glow';
      if (state !== v.state) {
        v.state = state;
        v.grate.setFrame(state === 'idle' ? 0 : state === 'glow' ? 1 : 2);
        v.fire.setVisible(state === 'fire');
        if (state === 'fire') {
          v.fire.play('ventFlames');
          if (this.nearPlayer(v, 120)) this.scene.sfx.play('fuse');
        }
      }
      if (state === 'glow') v.grate.setFrame(Math.floor(time / 90) % 2 ? 1 : 2); // parpadea: aviso
      if (state === 'fire' && !p.isDead && this.nearPlayer(v, 0) && p.hurt(1, v.x, v.y + 8) && this.onHurt) this.onHurt();
    });
  }

  // Patinando: sueltan polvito de escarcha los pies (se nota que no frena).
  skid(time) {
    const p = this.player;
    if (!p.onIce || p.isDashing || p.isDead || time < (this.nextSkidAt || 0)) return;
    const v = p.body.velocity;
    if (Math.abs(v.x) + Math.abs(v.y) < 40) return;
    this.nextSkidAt = time + 110;
    const chip = this.scene.add.image(Math.round(p.x - Math.sign(v.x) * 4), Math.round(p.y - 1), 'iceChip').setDepth(depths.decals + 2);
    this.scene.tweens.add({ targets: chip, y: chip.y - 3, alpha: 0, duration: 260, onComplete: () => chip.destroy() });
  }

  nearPlayer(v, extra) {
    const p = this.player;
    return Math.abs(p.x - v.x) < 10 + extra && Math.abs(p.y - (v.y + 4)) < 9 + extra;
  }

  // dulce de leche del churro (piso 4): frena como la yema
  dulce(x, y) {
    return this.add('dulce', x, y);
  }

  puddle(x, y) {
    return this.add('yolk', x, y);
  }

  ice(x, y, { permanent = false } = {}) {
    return this.add('ice', x, y, permanent);
  }

  add(kind, x, y, permanent = false) {
    const def = kinds[kind];
    const sprite = this.scene.add.sprite(x, y, def.texture).setDepth(depths.decals + 1);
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
    let burned = false;
    const p = this.player;
    this.patches.slice().forEach((entry) => {
      if (time > entry.expiresAt) {
        this.remove(entry);
        return;
      }
      const dx = (p.x - entry.sprite.x) / entry.def.rx;
      const dy = (p.y - 2 - entry.sprite.y) / entry.def.ry;
      if (dx * dx + dy * dy > 1) return;
      if (slowKinds.includes(entry.kind)) slowed = true;
      else if (entry.kind === 'fire') burned = true;
      else onIce = true;
    });
    p.slowed = slowed && !p.isDashing;
    p.onIce = onIce;
    this.skid(time);
    if (burned && !p.isDead && p.hurt(1, p.x, p.y + 6) && this.onHurt) this.onHurt();
    if (this.vents.length) this.updateVents(time);
    if (this.traps.length) this.updateTraps(time);
  }
}
