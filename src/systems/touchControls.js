// Controles de celular. Lado izquierdo: stick flotante para moverse (aparece donde apoyas el pulgar).
// Lado derecho: el dedo funciona como un mouse, apuntas tocando el lugar y disparas mientras lo mantenes.
// Tocar un enemigo lo marca como blanco. Abajo a la derecha: DISPARO (auto apunta al marcado o al mas
// cercano), DASH y SARTENAZO, con la recarga dibujada alrededor del boton.
import { touchState } from './touchState.js';
import { haptics } from './haptics.js';

const stickRadius = 26;
const deadZone = 0.2;
const moveZone = 0.4; // fraccion del ancho que mueve

export class TouchControls {
  constructor(scene) {
    this.scene = scene;
    this.owners = new Map();
    this.visible = false;
    if (scene.input.manager.pointers.length < 4) scene.input.addPointer(4 - scene.input.manager.pointers.length);
    this.stick = this.createStick();
    this.buttons = [
      this.createButton('fire', 'btnFire', 25),
      this.createButton('dash', 'btnDash', 17),
      this.createButton('swing', 'btnPan', 15),
    ];
    this.bind();
    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (coarse) touchState.active = true;
    this.setVisible(touchState.active);
  }

  createStick() {
    const base = this.scene.add.circle(0, 0, stickRadius, 0xfff6e8, 0.1).setStrokeStyle(2, 0xfff6e8, 0.45);
    const knob = this.scene.add.circle(0, 0, 10, 0xfff6e8, 0.5);
    return { base, knob, homeX: 0, homeY: 0, x: 0, y: 0 };
  }

  createButton(key, iconKey, radius) {
    const circle = this.scene.add.circle(0, 0, radius, 0x2b1d2e, 0.45).setStrokeStyle(2, 0xfff6e8, 0.75);
    const ring = this.scene.add.graphics();
    const icon = this.scene.add.image(0, 0, iconKey);
    return { key, x: 0, y: 0, radius, hitRadius: radius + 6, circle, ring, icon, pct: 1 };
  }

  // Posiciones segun el tamano de pantalla: todo pegado a los bordes, donde caen los pulgares.
  layout(width, height) {
    const s = this.stick;
    s.homeX = 44;
    s.homeY = height - 42;
    if (!this.owners.size) this.resetStick();
    const [fire, dash, swing] = this.buttons;
    Object.assign(fire, { x: width - 36, y: height - 40 });
    Object.assign(dash, { x: width - 88, y: height - 22 });
    Object.assign(swing, { x: width - 30, y: height - 100 });
    this.buttons.forEach((b) => {
      b.circle.setPosition(b.x, b.y);
      b.icon.setPosition(b.x, b.y);
      this.drawRing(b);
    });
  }

  setVisible(value) {
    this.visible = value;
    [this.stick.base, this.stick.knob].forEach((o) => o.setVisible(value));
    this.buttons.forEach((b) => [b.circle, b.icon, b.ring].forEach((o) => o.setVisible(value)));
  }

  setCooldowns(dashPct, swingPct) {
    const [, dash, swing] = this.buttons;
    [[dash, dashPct], [swing, swingPct]].forEach(([b, pct]) => {
      if (Math.abs(b.pct - pct) < 0.01) return;
      const wasReady = b.pct >= 1;
      b.pct = pct;
      this.drawRing(b);
      b.icon.setAlpha(pct >= 1 ? 1 : 0.4);
      if (!wasReady && pct >= 1 && this.visible) this.scene.tweens.add({ targets: b.icon, scale: { from: 1.4, to: 1 }, duration: 160 });
    });
  }

  drawRing(button) {
    const g = button.ring;
    g.clear();
    if (button.pct >= 1) return;
    g.lineStyle(3, 0xffd23f, 0.9);
    g.beginPath();
    g.arc(button.x, button.y, button.radius + 3, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * button.pct, false);
    g.strokePath();
  }

  bind() {
    const input = this.scene.input;
    const down = (pointer) => {
      if (!pointer.wasTouch) return;
      if (!touchState.active) {
        touchState.active = true;
        this.setVisible(true);
      }
      const button = this.buttons.find((b) => Phaser.Math.Distance.Between(pointer.x, pointer.y, b.x, b.y) <= b.hitRadius);
      if (button) {
        if (button.key === 'fire') {
          this.owners.set(pointer.id, 'fire');
          touchState.fireHeld = true;
        } else {
          touchState[`${button.key}Queued`] = true;
        }
        haptics.play('tap');
        this.scene.tweens.add({ targets: [button.circle, button.icon], scale: { from: 0.82, to: 1 }, duration: 120 });
        return;
      }
      const role = pointer.x < this.scene.scale.width * moveZone ? 'move' : 'aim';
      if ([...this.owners.values()].includes(role)) return;
      this.owners.set(pointer.id, role);
      if (role === 'move') {
        this.stick.x = pointer.x;
        this.stick.y = pointer.y;
        this.stick.base.setPosition(pointer.x, pointer.y);
      } else {
        touchState.lockTap = { x: pointer.x, y: pointer.y };
        touchState.aimMoved = false;
        this.aimDown = { x: pointer.x, y: pointer.y };
      }
      this.track(role, pointer);
    };
    const move = (pointer) => {
      const role = this.owners.get(pointer.id);
      if (role) this.track(role, pointer);
    };
    const up = (pointer) => {
      const role = this.owners.get(pointer.id);
      if (!role) return;
      this.owners.delete(pointer.id);
      this.release(role);
    };
    const clearAll = () => {
      [...this.owners.values()].forEach((role) => this.release(role));
      this.owners.clear();
    };
    input.on('pointerdown', down);
    input.on('pointermove', move);
    input.on('pointerup', up);
    input.on('pointerupoutside', up);
    window.addEventListener('blur', clearAll);
    this.scene.events.once('shutdown', () => {
      input.off('pointerdown', down);
      input.off('pointermove', move);
      input.off('pointerup', up);
      input.off('pointerupoutside', up);
      window.removeEventListener('blur', clearAll);
      touchState.reset();
    });
  }

  track(role, pointer) {
    if (role === 'fire') return;
    if (role === 'aim') {
      touchState.aimScreen = { x: pointer.x, y: pointer.y };
      touchState.aiming = true;
      if (this.aimDown && Phaser.Math.Distance.Between(pointer.x, pointer.y, this.aimDown.x, this.aimDown.y) > 12) touchState.aimMoved = true;
      return;
    }
    const s = this.stick;
    let dx = pointer.x - s.x;
    let dy = pointer.y - s.y;
    const len = Math.hypot(dx, dy);
    if (len > stickRadius) {
      // el stick "persigue" al dedo si se pasa del borde, asi nunca se traba
      s.x += (dx / len) * (len - stickRadius);
      s.y += (dy / len) * (len - stickRadius);
      s.base.setPosition(s.x, s.y);
      dx = pointer.x - s.x;
      dy = pointer.y - s.y;
    }
    s.knob.setPosition(s.x + dx, s.y + dy);
    const nx = dx / stickRadius;
    const ny = dy / stickRadius;
    touchState.move = Math.hypot(nx, ny) > deadZone ? { x: nx, y: ny } : { x: 0, y: 0 };
  }

  // Red de seguridad: si el navegador se "comio" un pointerup, el dedo queda suelto igual.
  update() {
    const pointers = this.scene.input.manager.pointers;
    [...this.owners.entries()].forEach(([id, role]) => {
      const pointer = pointers.find((p) => p.id === id);
      if (!pointer || !pointer.isDown) {
        this.owners.delete(id);
        this.release(role);
      }
    });
  }

  release(role) {
    if (role === 'aim') {
      touchState.aiming = false;
      touchState.tapLocked = false;
    } else if (role === 'fire') {
      touchState.fireHeld = false;
    } else {
      this.resetStick();
    }
  }

  resetStick() {
    const s = this.stick;
    s.x = s.homeX;
    s.y = s.homeY;
    s.base.setPosition(s.x, s.y);
    s.knob.setPosition(s.x, s.y);
    touchState.move = { x: 0, y: 0 };
  }
}
